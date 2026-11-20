# Security policy / Política de seguridad

This is a pre-MVP prototype foundation, **not a security-certified product**. For a suspected vulnerability, contact the maintainers privately through the repository's security advisory feature, if enabled. Avoid public issues containing exploit details or secrets.

- Use synthetic organizations, sample documents and code by default.
- Do not commit `.env`, API keys, access tokens or user/company data.
- Validate organization boundaries, least privilege and provider privacy terms before connecting actual enterprise systems.
- Never execute untrusted user code/ZIP archives by default.
- Static and multiagent code review is advisory; human verification is required.
- If a secret is exposed, revoke/rotate it with its provider immediately; deleting the Git commit alone does not invalidate it.
