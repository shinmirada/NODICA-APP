"""Health endpoint: the public liveness route; other endpoints are synthetic and guarded."""
from fastapi import APIRouter
from pydantic import BaseModel

from app.core.config import settings

router = APIRouter(prefix="/api/v1", tags=["system"])


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    environment: str


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    """Readiness response, without claiming AI capabilities."""
    return HealthResponse(status="ok", service="nodica-api", version="0.4.0", environment=settings.environment)
