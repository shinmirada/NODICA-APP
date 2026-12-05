from typing import Literal
from pydantic import Field
from app.schemas.agents import StrictModel, SourceCitation, ReviewRequest, CouncilResponse

class TrainingAskRequest(StrictModel):
    question: str = Field(min_length=3, max_length=1200)
    response_language: Literal["es", "en"] = "es"
    session_id: str | None = Field(default=None, pattern=r'^[a-f0-9]{32}$')
    allow_external: bool = False
    synthetic_data_confirmed: bool = False

class TrainingAskResponse(StrictModel):
    answer: str
    mode: str
    session_id: str
    context_id: str | None = None
    citations: list[SourceCitation]
    policy_version: str
    trace_id: str
    warnings: list[str] = Field(default_factory=list)
    independent_agent: str = 'training'

class ReviewHandoffRequest(StrictModel):
    # Explicit action approved by the API client; NEVER inferred from generated LLM text.
    review: ReviewRequest
    session_id: str | None = Field(default=None, pattern=r'^[a-f0-9]{32}$')

class ReviewHandoffResponse(StrictModel):
    session_id: str
    delegated_to: str = 'nodica-code-core'
    training_agent: str = 'training'
    human_review_required: bool = True
    result: CouncilResponse
    warning: str = 'Technical review is independent; no model controls the other agent prompts.'
