"""Training endpoints; protected by shared demo guard until real Auth/RBAC exists."""
from fastapi import APIRouter, Depends, HTTPException
from app.auth.demo_guard import require_demo_access
from app.schemas.training import TrainingAskRequest, TrainingAskResponse, ReviewHandoffRequest, ReviewHandoffResponse
from app.training_core.service import training_ask, training_review_handoff

router=APIRouter(prefix='/api/v1/training',tags=['independent training demo'],dependencies=[Depends(require_demo_access)])

@router.post('/ask',response_model=TrainingAskResponse)
async def ask(request: TrainingAskRequest) -> TrainingAskResponse:
    try:
        return await training_ask(request)
    except KeyError:
        raise HTTPException(status_code=404,detail='Training session unavailable.') from None

@router.post('/delegate-review',response_model=ReviewHandoffResponse)
async def delegate_review(request: ReviewHandoffRequest) -> ReviewHandoffResponse:
    try:
        return await training_review_handoff(request)
    except KeyError:
        raise HTTPException(status_code=404,detail='Training session unavailable.') from None
