"""Server-derived principal identity, organization isolation and RBAC permissions."""
from dataclasses import dataclass

ROLE_PERMISSIONS: dict[str, frozenset[str]] = {
    'learner': frozenset({'agents:status', 'training:ask', 'training:delegate', 'knowledge:read'}),
    'developer': frozenset({'agents:status', 'training:ask', 'training:delegate', 'reviews:scan', 'reviews:council', 'knowledge:read'}),
    'reviewer': frozenset({'agents:status', 'reviews:scan', 'reviews:council', 'knowledge:read'}),
    'admin': frozenset({'agents:status', 'training:ask', 'training:delegate', 'reviews:scan', 'reviews:council', 'knowledge:read', 'knowledge:write'}),
}


@dataclass(frozen=True)
class PrincipalContext:
    user_id: str
    org_id: str
    roles: frozenset[str]
    auth_mode: str

    def has_permission(self, permission: str) -> bool:
        return any(permission in ROLE_PERMISSIONS.get(role, frozenset()) for role in self.roles)

    def can_access_org(self, target_org_id: str) -> bool:
        return bool(self.org_id and self.org_id == target_org_id)


DEMO_PRINCIPAL = PrincipalContext(
    user_id='demo-principal',
    org_id='demo-only',
    roles=frozenset({'learner', 'developer'}),
    auth_mode='demo',
)
