"""Local demonstration guard. NOT enterprise authentication / tenant isolation."""
from hmac import compare_digest
from typing import Annotated

from fastapi import Depends, HTTPException, Security, status
from fastapi.security import APIKeyHeader

from app.core.config import settings

_demo_header = APIKeyHeader(name='X-Nodica-Demo-Token', auto_error=False)


def require_demo_access(token: Annotated[str | None, Security(_demo_header)]) -> None:
    if not settings.demo_token:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                            detail='Demo API locked: set NODICA_DEMO_TOKEN on the server.')
    if token is None or not compare_digest(token, settings.demo_token):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unauthorized demo access.')


DemoAccess = Annotated[None, Depends(require_demo_access)]
