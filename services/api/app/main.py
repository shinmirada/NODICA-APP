"""ASGI entrypoint for NÓDICA Phase 3 backend foundation."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routes.health import router as health_router
from app.routes.agents import router as agents_router
from app.routes.training import router as training_router
from app.routes.knowledge import router as knowledge_router

app = FastAPI(
    title='NÓDICA API', version='0.4.0',
    summary='Synthetic, bounded agent foundation. NOT production enterprise security.',
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=['GET', 'POST'],
    allow_headers=['Content-Type', 'X-Nodica-Demo-Token', 'Authorization'],
)
app.include_router(health_router)
app.include_router(agents_router)
app.include_router(training_router)
app.include_router(knowledge_router)


@app.get('/health', include_in_schema=False)
def legacy_health() -> dict[str, str]:
    return {'status': 'ok'}
