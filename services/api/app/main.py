"""ASGI entry point for the NÓDICA foundation API."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routes.health import router as health_router

app = FastAPI(
    title="NÓDICA API",
    version="0.1.0",
    summary="Initial API scaffold; enterprise agents are not enabled.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)
app.include_router(health_router)


@app.get("/health", include_in_schema=False)
def legacy_health() -> dict[str, str]:
    """Simple readiness endpoint for local monitoring."""
    return {"status": "ok"}
