"""Training endpoints protected by principal identity and RBAC."""
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from app.auth.demo_guard import require_demo_access, require_permission
from app.schemas.training import TrainingAskRequest, TrainingAskResponse, ReviewHandoffRequest, ReviewHandoffResponse
from app.tenants.acl import PrincipalContext
from app.training_core.service import training_ask, training_review_handoff

router=APIRouter(prefix='/api/v1/training',tags=['independent training demo'],dependencies=[Depends(require_demo_access)])

@router.post('/ask',response_model=TrainingAskResponse)
async def ask(
    request: TrainingAskRequest,
    principal: Annotated[PrincipalContext, Depends(require_permission('training:ask'))],
) -> TrainingAskResponse:
    try:
        return await training_ask(request, principal=principal)
    except KeyError:
        raise HTTPException(status_code=404,detail='Training session unavailable.') from None

@router.post('/delegate-review',response_model=ReviewHandoffResponse)
async def delegate_review(
    request: ReviewHandoffRequest,
    principal: Annotated[PrincipalContext, Depends(require_permission('training:delegate'))],
) -> ReviewHandoffResponse:
    try:
        return await training_review_handoff(request, principal=principal)
    except KeyError:
        raise HTTPException(status_code=404,detail='Training session unavailable.') from None
