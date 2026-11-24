"""Demo-only AI endpoints. Explicitly not production enterprise authentication."""
from typing import Annotated

from fastapi import APIRouter, Depends

from app.agent_engine.orchestrator import answer_question, review_council, scan_request
from app.agent_engine.contexts import PROMPT_VERSION
from app.auth.demo_guard import require_demo_access
from app.company_context.registry import demo_company
from app.core.config import settings
from app.providers.gateway import APPROVED_ROLES, role_config
from app.schemas.agents import AskRequest, AskResponse, CouncilResponse, ReviewRequest, ScanResponse

router = APIRouter(prefix='/api/v1', dependencies=[Depends(require_demo_access)], tags=['agents (synthetic demo)'])


@router.get('/agents/status')
def agents_status() -> dict:
    """Report configured capabilities without revealing credentials or hidden prompts."""
    return {
        'service': 'nodica-agent-foundation', 'company_scope': 'demo-only',
        'prompt_version': PROMPT_VERSION, 'policy_version': demo_company().policy_version,
        'external_llm_enabled': settings.allow_external_llm,
        'models': {role: {'configured': role_config(role).is_configured,
                          'provider': role_config(role).provider or None}
                   for role in APPROVED_ROLES},
        'semantic_rag': False, 'enterprise_authentication': False,
        'code_execution': False, 'static_scanner': True,
        'agent_context_isolation': 'per_agent_invocation', 'persistent_agent_memory': False,
        'training_memory': 'ephemeral_demo_only', 'training_agent_independent': True,
        'queue_enabled': False, 'message_broker': 'optional_not_running',
    }


@router.post('/assistant/ask', response_model=AskResponse)
async def ask(request: AskRequest) -> AskResponse:
    """Approved-source demo retrieval, optional opted-in LLM mentor."""
    return await answer_question(request)


@router.post('/reviews/scan', response_model=ScanResponse)
def static_review(request: ReviewRequest) -> ScanResponse:
    """Read-only static patterns, independent of external models."""
    return scan_request(request)


@router.post('/reviews/council', response_model=CouncilResponse)
async def council(request: ReviewRequest) -> CouncilResponse:
    """Core delegates selectively to isolated specialists and reserves its own context."""
    return await review_council(request)
