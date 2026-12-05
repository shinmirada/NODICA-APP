"""Separate Learning Core with independent provider, memory, scope and curriculum.
The legacy /assistant/ask facade can call this service without sharing Code Core state.
"""
from uuid import uuid4

from app.company_context.registry import policy_version_for_org, retrieve_sources_for_org
from app.core.config import settings
from app.core.data_guard import contains_prompt_injection, possible_egress_risk
from app.providers.gateway import ProviderFailure, complete, role_config
from app.schemas.agents import SourceCitation
from app.schemas.training import TrainingAskRequest, TrainingAskResponse, ReviewHandoffRequest, ReviewHandoffResponse
from app.agent_engine.orchestrator import review_council
from app.tenants.acl import DEMO_PRINCIPAL, PrincipalContext
from app.training_core.context import make_training_context
from app.training_core.memory import memory


def _scope_for(principal: PrincipalContext | None) -> tuple[str, str, str]:
    effective = principal or DEMO_PRINCIPAL
    return (effective.org_id, effective.user_id, 'training')


def _session(scope: tuple[str, str, str], session_id: str | None) -> str:
    return memory.open(scope, session_id)


async def training_ask(
    request: TrainingAskRequest,
    principal: PrincipalContext | None = None,
) -> TrainingAskResponse:
    effective = principal or DEMO_PRINCIPAL
    scope = _scope_for(effective)
    session_id = _session(scope, request.session_id)
    history = memory.history(scope, session_id)
    policy_ver = policy_version_for_org(effective.org_id)
    # No external transmission or memory write of an obvious secret-like string.
    # This is only a heuristic safety net, not a guarantee of data classification.
    if possible_egress_risk(request.question):
        return TrainingAskResponse(
            answer=('For safety, do not include credentials or personal data in your question.'
                    if request.response_language == 'en' else
                    'Por seguridad, no incluyas credenciales ni datos personales en la pregunta.'),
            mode='blocked_local', session_id=session_id, citations=[],
            policy_version=policy_ver, trace_id=uuid4().hex,
            warnings=['Potential sensitive data detected. No LLM call; question not stored. Heuristic only.'],
        )
    sources = retrieve_sources_for_org(request.question, org_id=effective.org_id, roles=effective.roles)
    trace = uuid4().hex
    citations = [SourceCitation(id=s.id,title=s.title,version=s.version) for s in sources]
    if not sources:
        answer = ('I could not find enough approved business sources to answer. Please ask your training lead for verified materials.'
                  if request.response_language == 'en' else
                  'No encontre fuentes empresariales aprobadas suficientes para responder. Solicita material verificado al responsable de capacitacion.')
        mode = 'grounded_local'
        warnings = ['No source matches the learner question.']
        context_id = None
    else:
        answer = (
            'Relevant approved sources were found. To request an explanation in English, enable external AI with authorized synthetic data, or consult the cited source documents.'
            if request.response_language == 'en' else
            'Orientacion inicial basada en los documentos de demostracion:\n' +
            '\n'.join(f'[{s.id}] {s.text[:360]}' for s in sources)
        )
        mode = 'grounded_local'
        warnings = ['Lexical demo retrieval only. This is not semantic RAG or an LLM response.']
        context_id = None
        if settings.allow_external_llm and request.allow_external and request.synthetic_data_confirmed:
            try:
                cfg = role_config('training')  # Separate from primary; never borrow Core credentials.
                if not cfg.is_configured:
                    raise ProviderFailure('training_provider_not_configured')
                ctx = make_training_context(request.question, sources, history, trace, org_id=effective.org_id, response_language=request.response_language)
                result = await complete(cfg, ctx.messages())
                answer, mode, context_id = result.content[:4300], 'llm', ctx.invocation_id
                warnings = ['Generated teaching content requires verification against cited sources.']
            except (ProviderFailure, ValueError) as exc:
                warnings.append('Training LLM unavailable: ' + getattr(exc,'code','context_budget_exceeded'))
    memory.append(scope, session_id, request.question, answer)
    if contains_prompt_injection(request.question):
        warnings = list(warnings) + ['Potential prompt-injection phrasing treated as untrusted text.']
    return TrainingAskResponse(answer=answer, mode=mode, session_id=session_id,
                               context_id=context_id, citations=citations,
                               policy_version=policy_ver,
                               trace_id=trace, warnings=warnings)


async def training_review_handoff(
    request: ReviewHandoffRequest,
    principal: PrincipalContext | None = None,
) -> ReviewHandoffResponse:
    # User-approved, typed, single-hop route; NEVER model-directed autonomous execution.
    effective = principal or DEMO_PRINCIPAL
    scope = _scope_for(effective)
    session_id = _session(scope, request.session_id)
    council = await review_council(request.review, principal=effective)
    # No code, private prompts or auditor history in the training session memory.
    count = len(council.findings)
    note = f'Revision tecnica {council.mode}: {count} posibles hallazgos locales. Revision humana requerida.'
    memory.append(scope, session_id, 'Solicitud estructurada de revision tecnica', note)
    return ReviewHandoffResponse(session_id=session_id, result=council)
