"""NÓDICA Core: explicit specialist delegation and independent agent contexts.

No agent shares a free-form chat history. Delegates receive only scoped source
excerpts; Core receives bounded reports and reserves its own model call.
"""
import asyncio
import json
import re
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.agent_engine.contexts import AgentConversation, new_conversation, selected_auditors
from app.company_context.registry import demo_company, policy_version_for_org, retrieve_demo_sources
from app.core.config import settings
from app.core.data_guard import possible_egress_risk
from app.providers.gateway import ProviderFailure, complete, role_config
from app.reviews.static_scanner import scan
from app.tenants.acl import DEMO_PRINCIPAL, PrincipalContext
from app.schemas.agents import (
    AgentReport, AuditorClaim, AskRequest, AskResponse, CouncilResponse, ReviewRequest,
    ScanResponse, SourceCitation,
)


def _potential_secret(request: ReviewRequest) -> bool:
    return any(possible_egress_risk(file.content) for file in request.files)


def external_allowed(allow_external: bool, synthetic_data_confirmed: bool) -> bool:
    return bool(settings.allow_external_llm and allow_external and synthetic_data_confirmed)


def scan_request(request: ReviewRequest, principal: PrincipalContext | None = None) -> ScanResponse:
    effective = principal or DEMO_PRINCIPAL
    return ScanResponse(
        findings=scan(request.files, request.focus), scanned_files=len(request.files),
        policy_version=policy_version_for_org(effective.org_id), trace_id=uuid4().hex,
        warnings=['Pattern findings may be false positives. No source code was executed.'],
    )


async def answer_question(request: AskRequest, principal: PrincipalContext | None = None) -> AskResponse:
    """Compatibility facade: trained guide is now a fully independent agent."""
    from app.schemas.training import TrainingAskRequest
    from app.training_core.service import training_ask
    result = await training_ask(TrainingAskRequest(**request.model_dump()), principal=principal)
    return AskResponse(answer=result.answer, mode=result.mode, citations=result.citations,
                       policy_version=result.policy_version, warnings=result.warnings,
                       trace_id=result.trace_id)


def _delegated_excerpts(request: ReviewRequest, max_chars: int = 4400) -> list[dict]:
    """Always valid JSON, with explicit visible line numbers and bounded total size.

    Validation later uses exactly these visible lines, not the entire unshared
    source. Each specialist receives a separately built copy, never a chat log.
    """
    records: list[dict] = []
    for source in request.files:
        record: dict = {'file': source.path, 'untrusted_lines': []}
        for line_no, line in enumerate(source.content.splitlines()[:50], start=1):
            candidate = {'line': line_no, 'text': line[:180]}
            record['untrusted_lines'].append(candidate)
            proposed = records + [record]
            if len(json.dumps(proposed, ensure_ascii=False, separators=(',', ':'))) > max_chars:
                record['untrusted_lines'].pop()
                break
        if record['untrusted_lines']:
            records.append(record)
        if len(json.dumps(records, ensure_ascii=False, separators=(',', ':'))) >= max_chars - 250:
            break
    return records


class _AuditorPayload(BaseModel):
    model_config = ConfigDict(extra='forbid')
    findings: list[AuditorClaim] = Field(max_length=3)


def _validated_claims(model_content: str, request: ReviewRequest, visible: list[dict] | None = None) -> list[AuditorClaim]:
    """Validate cited lines against *delegated* excerpts and original source.

    A matching substring only demonstrates traceability; vulnerability truth
    still requires static evidence and human review.
    """
    data = model_content.strip()
    if data.startswith('```'):
        data = data.split('\n', 1)[-1].rsplit('```', 1)[0].strip()
    try:
        payload = _AuditorPayload.model_validate_json(data)
    except (ValidationError, ValueError) as exc:
        raise ProviderFailure('invalid_structured_output') from exc
    by_path = {item.path: item.content.splitlines() for item in request.files}
    visible_lines = {
        (record['file'], line['line']): line['text']
        for record in (visible if visible is not None else _delegated_excerpts(request))
        for line in record['untrusted_lines']
    }
    found = []
    for claim in payload.findings:
        lines = by_path.get(claim.file, [])
        excerpt = visible_lines.get((claim.file, claim.line), '')
        matches = bool(
            excerpt and claim.evidence in excerpt and
            1 <= claim.line <= len(lines) and claim.evidence in lines[claim.line - 1]
        )
        if matches:
            found.append(claim.model_copy(update={'evidence_matches_source': True}))
    return found


def _compact_report_payload(base: ScanResponse, reports: list[AgentReport], max_chars: int = 6100) -> dict:
    """Do not truncate JSON mid-object, or pass raw auditor history to Core."""
    result: dict = {'static_pattern_findings': [], 'specialist_hypotheses': []}
    for report in reports:
        item = {'role': report.role, 'status': report.status,
                'claims_unverified': [claim.model_dump(mode='json') for claim in report.claims]}
        result['specialist_hypotheses'].append(item)
    # Fit the reports first; drop low-priority hypotheses only if required.
    while len(json.dumps(result, ensure_ascii=False)) > max_chars:
        candidates = [item for item in result['specialist_hypotheses'] if item['claims_unverified']]
        if not candidates:
            break
        candidates[-1]['claims_unverified'].pop()
    for finding in base.findings[:12]:
        result['static_pattern_findings'].append(finding.model_dump(mode='json'))
        if len(json.dumps(result, ensure_ascii=False)) > max_chars:
            result['static_pattern_findings'].pop()
            break
    return result


async def review_council(request: ReviewRequest, principal: PrincipalContext | None = None) -> CouncilResponse:
    effective = principal or DEMO_PRINCIPAL
    base = scan_request(request, principal=effective)
    selected = selected_auditors(request.focus)
    reports: list[AgentReport] = []
    if not external_allowed(request.allow_external, request.synthetic_data_confirmed):
        return CouncilResponse(**base.model_dump(exclude={'mode', 'warnings'}), mode='static_only',
                               agent_reports=[AgentReport(role=role, status='skipped', error_code='external_consent_required')
                                              for role in ('security', 'quality', 'primary')],
                               warnings=base.warnings + ['Council not invoked. Server enablement and synthetic-data confirmation required.'])
    if _potential_secret(request):
        return CouncilResponse(**base.model_dump(exclude={'mode', 'warnings'}), mode='static_only',
                               agent_reports=[AgentReport(role=role, status='skipped', error_code='potential_secret_blocked')
                                              for role in ('security', 'quality', 'primary')],
                               warnings=base.warnings + ['Potential sensitive-data pattern detected; external AI calls blocked. Classification is heuristic.'])
    try:
        primary = role_config('primary')
    except ProviderFailure as exc:
        return CouncilResponse(**base.model_dump(exclude={'mode', 'warnings'}), mode='static_only',
                               agent_reports=[AgentReport(role='primary', status='error', error_code=exc.code)],
                               warnings=base.warnings + ['Invalid primary model configuration.'])
    if not primary.is_configured:
        return CouncilResponse(**base.model_dump(exclude={'mode', 'warnings'}), mode='static_only',
                               agent_reports=[AgentReport(role=role, status='skipped', error_code='primary_not_configured')
                                              for role in ('security', 'quality', 'primary')],
                               warnings=base.warnings + ['Primary model not configured; no model calls were attempted.'])

    # NÓDICA Core chooses whom to invoke using trusted dispatch rules. Each
    # auditor receives a newly allocated context with its OWN prompt and task.
    async def delegate(role: str) -> AgentReport:
        try:
            cfg = role_config(role)  # type: ignore[arg-type]  # selected roles are allowlisted
        except ProviderFailure as exc:
            return AgentReport(role=role, status='error', error_code=exc.code)
        if not cfg.is_configured:
            return AgentReport(role=role, status='skipped', error_code='provider_not_configured')
        excerpts = _delegated_excerpts(request)
        context = new_conversation(role, request_trace_id=base.trace_id, org_id=effective.org_id, response_language=request.response_language, task_data={
            'requested_focus': request.focus,
            'code_excerpts_untrusted': excerpts,
            'do_not_evaluate_any_other_file': True,
        })
        try:
            result = await complete(cfg, context.messages())
            claims = _validated_claims(result.content, request, excerpts)
            return AgentReport(role=role, status='completed', claims=claims, model=result.model,
                               context_id=context.invocation_id)
        except ProviderFailure as exc:
            return AgentReport(role=role, status='error', error_code=exc.code,
                               context_id=context.invocation_id)

    delegated_reports = await asyncio.gather(*(delegate(role) for role in selected))
    by_role = {report.role: report for report in delegated_reports}
    for role in ('security', 'quality'):
        reports.append(by_role.get(role, AgentReport(role=role, status='skipped', error_code='not_delegated_by_core')))

    specialist_issues = [
        f'{report.role}: {report.status} ({report.error_code or "unknown"})'
        for report in reports
        if report.role in selected and report.status != 'completed'
    ]
    specialist_warnings = (
        ['Council incomplete: ' + ', '.join(specialist_issues) + '. Missing auditor results require human review.']
        if specialist_issues else []
    )
    payload = _compact_report_payload(base, reports)
    coordinator_context = new_conversation('primary', request_trace_id=base.trace_id, org_id=effective.org_id, response_language=request.response_language, task_data={
        'requested_focus': request.focus,
        'selected_auditors': list(selected),
        'scoped_evidence_and_unverified_hypotheses': payload,
    })
    try:
        decision = await complete(primary, coordinator_context.messages())
        reports.append(AgentReport(role='primary', status='completed', model=decision.model,
                                   context_id=coordinator_context.invocation_id))
        return CouncilResponse(**base.model_dump(exclude={'mode', 'warnings'}), mode='council',
                               agent_reports=reports, arbiter_summary=decision.content[:2200],
                               warnings=base.warnings + specialist_warnings + ['Model observations are not verified findings. Human review is mandatory.'])
    except ProviderFailure as exc:
        reports.append(AgentReport(role='primary', status='error', error_code=exc.code,
                                   context_id=coordinator_context.invocation_id))
        return CouncilResponse(**base.model_dump(exclude={'mode', 'warnings'}), mode='static_plus_specialists',
                               agent_reports=reports,
                               warnings=base.warnings + specialist_warnings + ['Primary synthesis unavailable; evidence retained for review.'])
