"""Separate Learning Core with independent provider, memory, scope and curriculum.
The legacy /assistant/ask facade can call this service without sharing Code Core state.
"""
from uuid import uuid4

from app.company_context.registry import demo_company, retrieve_demo_sources
from app.core.config import settings
from app.core.data_guard import possible_credential
from app.providers.gateway import ProviderFailure, complete, role_config
from app.schemas.agents import SourceCitation
from app.schemas.training import TrainingAskRequest, TrainingAskResponse, ReviewHandoffRequest, ReviewHandoffResponse
from app.agent_engine.orchestrator import review_council
from app.training_core.context import make_training_context
from app.training_core.memory import DEMO_SCOPE, memory


def _session(session_id: str | None) -> str:
    return memory.open(DEMO_SCOPE, session_id)


async def training_ask(request: TrainingAskRequest) -> TrainingAskResponse:
    session_id = _session(request.session_id)
    history = memory.history(DEMO_SCOPE, session_id)
    # No external transmission or memory write of an obvious secret-like string.
    # This is only a heuristic safety net, not a guarantee of data classification.
    if possible_credential(request.question):
        return TrainingAskResponse(
            answer='Por seguridad, no incluyas credenciales ni datos confidenciales en la pregunta.',
            mode='blocked_local', session_id=session_id, citations=[],
            policy_version=demo_company().policy_version, trace_id=uuid4().hex,
            warnings=['Potential credential detected. No LLM call; question not stored. Heuristic only.'],
        )
    sources = retrieve_demo_sources(request.question)
    trace = uuid4().hex
    citations = [SourceCitation(id=s.id,title=s.title,version=s.version) for s in sources]
    if not sources:
        answer = 'No encontre fuentes empresariales aprobadas suficientes para responder. Solicita material verificado al responsable de capacitacion.'
        mode = 'grounded_local'
        warnings = ['No source matches the learner question.']
        context_id = None
    else:
        answer = ('Orientacion inicial basada en los documentos de demostracion:\n' +
                  '\n'.join(f'[{s.id}] {s.text[:360]}' for s in sources))
        mode = 'grounded_local'
        warnings = ['Lexical demo retrieval only. This is not semantic RAG or an LLM response.']
        context_id = None
        if settings.allow_external_llm and request.allow_external and request.synthetic_data_confirmed:
            try:
                cfg = role_config('training')  # Separate from primary; never borrow Core credentials.
                if not cfg.is_configured:
                    raise ProviderFailure('training_provider_not_configured')
                ctx = make_training_context(request.question, sources, history, trace)
                result = await complete(cfg, ctx.messages())
                answer, mode, context_id = result.content[:4300], 'llm', ctx.invocation_id
                warnings = ['Generated teaching content requires verification against cited sources.']
            except (ProviderFailure, ValueError) as exc:
                warnings.append('Training LLM unavailable: ' + getattr(exc,'code','context_budget_exceeded'))
    memory.append(DEMO_SCOPE, session_id, request.question, answer)
    return TrainingAskResponse(answer=answer, mode=mode, session_id=session_id,
                               context_id=context_id, citations=citations,
                               policy_version=demo_company().policy_version,
                               trace_id=trace, warnings=warnings)


async def training_review_handoff(request: ReviewHandoffRequest) -> ReviewHandoffResponse:
    # User-approved, typed, single-hop route; NEVER model-directed autonomous execution.
    session_id = _session(request.session_id)
    council = await review_council(request.review)
    # No code, private prompts or auditor history in the training session memory.
    count = len(council.findings)
    note = f'Revision tecnica {council.mode}: {count} posibles hallazgos locales. Revision humana requerida.'
    memory.append(DEMO_SCOPE, session_id, 'Solicitud estructurada de revision tecnica', note)
    return ReviewHandoffResponse(session_id=session_id, result=council)
