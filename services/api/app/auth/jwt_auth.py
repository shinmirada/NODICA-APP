"""Server-side JWT verification (HS256) with strict claim validation."""
import base64
import hashlib
import hmac
import json
import time

from fastapi import HTTPException, status

from app.tenants.acl import PrincipalContext


def _b64url_decode(segment: str) -> bytes:
    padding = '=' * (-len(segment) % 4)
    try:
        return base64.urlsafe_b64decode(segment + padding)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Malformed bearer token encoding.',
        ) from exc


def decode_and_verify_jwt(
    token: str,
    *,
    secret: str,
    issuer: str = '',
    audience: str = '',
    algorithm: str = 'HS256',
    now: int | None = None,
) -> PrincipalContext:
    """Validate JWT signature, temporal claims, issuer, audience and tenant claims."""
    if algorithm != 'HS256':
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail='Unsupported server JWT algorithm configuration.',
        )
    if len(token) > 8192 or not token.isascii():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid bearer token size or encoding.')
    parts = token.split('.')
    if len(parts) != 3 or not all(parts):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid bearer token format.')

    header_b64, payload_b64, sig_b64 = parts
    try:
        header = json.loads(_b64url_decode(header_b64).decode('utf-8'))
        payload = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid bearer token JSON.') from exc

    if not isinstance(header, dict) or not isinstance(payload, dict):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid bearer token claims.')

    if header.get('alg') != 'HS256':
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unsupported token algorithm.')

    signing_input = f'{header_b64}.{payload_b64}'.encode('ascii')
    expected_sig = hmac.new(secret.encode('utf-8'), signing_input, hashlib.sha256).digest()
    actual_sig = _b64url_decode(sig_b64)
    if not hmac.compare_digest(actual_sig, expected_sig):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid token signature.')

    current_time = int(time.time()) if now is None else now
    exp = payload.get('exp')
    if not isinstance(exp, (int, float)) or isinstance(exp, bool):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Token missing expiration.')
    if current_time >= exp:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Token expired.')

    nbf = payload.get('nbf')
    if nbf is not None:
        if not isinstance(nbf, (int, float)) or isinstance(nbf, bool) or current_time < nbf:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Token not yet valid.')

    if issuer and payload.get('iss') != issuer:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid token issuer.')

    if audience:
        aud = payload.get('aud')
        valid_aud = aud == audience if isinstance(aud, str) else (isinstance(aud, list) and audience in aud)
        if not valid_aud:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid token audience.')

    sub = payload.get('sub')
    org_id = payload.get('org_id')
    if not isinstance(sub, str) or not sub.strip() or not isinstance(org_id, str) or not org_id.strip():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Token missing subject or org_id.')

    raw_roles = payload.get('roles', [])
    if not isinstance(raw_roles, list) or not all(isinstance(r, str) and r.strip() for r in raw_roles):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid token roles claim.')

    return PrincipalContext(
        user_id=sub.strip(),
        org_id=org_id.strip(),
        roles=frozenset(r.strip() for r in raw_roles),
        auth_mode='jwt',
    )
