"""AI endpoints protected by server-derived principal identity and RBAC."""
from typing import Annotated

from fastapi import APIRouter, Depends

from app.agent_engine.orchestrator import answer_question, review_council, scan_request
from app.agent_engine.contexts import PROMPT_VERSION
from app.auth.demo_guard import require_demo_access, require_permission
from app.company_context.registry import policy_version_for_org
from app.core.config import settings
from app.providers.gateway import APPROVED_ROLES, role_config
from app.schemas.agents import AskRequest, AskResponse, CouncilResponse, ReviewRequest, ScanResponse
from app.tenants.acl import PrincipalContext

router = APIRouter(prefix='/api/v1', dependencies=[Depends(require_demo_access)], tags=['agents (synthetic demo)'])


@router.get('/agents/status')
def agents_status(principal: Annotated[PrincipalContext, Depends(require_permission('agents:status'))]) -> dict:
    """Report configured capabilities without revealing credentials or hidden prompts."""
    return {
        'service': 'nodica-agent-foundation',
        'company_scope': principal.org_id,
        'auth_mode': principal.auth_mode,
        'prompt_version': PROMPT_VERSION,
        'policy_version': policy_version_for_org(principal.org_id),
        'external_llm_enabled': settings.allow_external_llm,
        'models': {role: {'configured': role_config(role).is_configured,
                          'provider': role_config(role).provider or None,
                          'model': role_config(role).model or None}
                   for role in APPROVED_ROLES},
        'semantic_rag': False, 'enterprise_authentication': bool(settings.jwt_secret),
        'code_execution': False, 'static_scanner': True,
        'agent_context_isolation': 'per_agent_invocation', 'persistent_agent_memory': False,
        'training_memory': 'ephemeral_demo_only', 'training_agent_independent': True,
        'queue_enabled': False, 'message_broker': 'optional_not_running',
        'oidc_jwks': False, 'production_ready': False,
        'knowledge_lab_enabled': settings.enable_demo_knowledge_api,
    }


@router.post('/assistant/ask', response_model=AskResponse)
async def ask(
    request: AskRequest,
    principal: Annotated[PrincipalContext, Depends(require_permission('training:ask'))],
) -> AskResponse:
    """Approved-source retrieval scoped to principal org, optional opted-in LLM mentor."""
    return await answer_question(request, principal=principal)


@router.post('/reviews/scan', response_model=ScanResponse)
def static_review(
    request: ReviewRequest,
    principal: Annotated[PrincipalContext, Depends(require_permission('reviews:scan'))],
) -> ScanResponse:
    """Read-only static patterns, independent of external models."""
    return scan_request(request, principal=principal)


@router.post('/reviews/council', response_model=CouncilResponse)
async def council(
    request: ReviewRequest,
    principal: Annotated[PrincipalContext, Depends(require_permission('reviews:council'))],
) -> CouncilResponse:
    """Core delegates selectively to isolated specialists and reserves its own context."""
    return await review_council(request, principal=principal)
