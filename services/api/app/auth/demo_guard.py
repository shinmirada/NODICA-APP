"""Authentication and authorization guard: JWT enterprise flow + isolated demo token."""
from hmac import compare_digest
from typing import Annotated

from fastapi import Depends, HTTPException, Security, status
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer

from app.auth.jwt_auth import decode_and_verify_jwt
from app.core.config import settings
from app.tenants.acl import DEMO_PRINCIPAL, PrincipalContext

_demo_header = APIKeyHeader(name='X-Nodica-Demo-Token', auto_error=False)
_bearer_scheme = HTTPBearer(auto_error=False)


def _resolve_principal(
    demo_token: Annotated[str | None, Security(_demo_header)],
    bearer: Annotated[HTTPAuthorizationCredentials | None, Security(_bearer_scheme)],
) -> PrincipalContext:
    if bearer is not None:
        if not settings.jwt_secret:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail='Enterprise JWT authentication is not configured on the server.',
            )
        return decode_and_verify_jwt(
            bearer.credentials,
            secret=settings.jwt_secret,
            issuer=settings.jwt_issuer,
            audience=settings.jwt_audience,
            algorithm=settings.jwt_algorithm,
        )

    if not settings.demo_token:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail='Demo API locked: set NODICA_DEMO_TOKEN on the server.',
        )
    if demo_token is None or not compare_digest(demo_token, settings.demo_token):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unauthorized demo access.')
    return DEMO_PRINCIPAL


def require_demo_access(principal: Annotated[PrincipalContext, Depends(_resolve_principal)]) -> PrincipalContext:
    return principal


def require_permission(permission: str):
    def _dependency(principal: Annotated[PrincipalContext, Depends(_resolve_principal)]) -> PrincipalContext:
        if not principal.has_permission(permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f'Missing required permission: {permission}.',
            )
        return principal

    return _dependency


DemoAccess = Annotated[PrincipalContext, Depends(require_demo_access)]
