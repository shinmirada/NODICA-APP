# Contributing to NÓDICA / Colaboración

## Branch policy

`main` is the stable integration branch. Initialize `feature/frontend` and `feature/backend` from the same commit on `main`; both branches contain the **whole monorepo**, not only their named directory. For subsequent work, prefer short-lived `feature/<scope>-<task>` branches branching from up-to-date `main`. Never create separate frontend/backend repositories for this starter.

```bash
git switch main
git pull origin main
git switch -c feature/frontend
git push -u origin feature/frontend
git switch main
git switch -c feature/backend
git push -u origin feature/backend
```

Use GitHub Pull Requests with review before merge. Resolve frontend/backend interface contracts in `packages/contracts/` and review both sides. Recommended commit format: `feat(web): ...`, `feat(api): ...`, `docs: ...`, `fix(api): ...`, `test: ...`.

## Checks / Verificaciones

- Web: `cd apps/web && npm run build`
- API: `cd services/api && python -m pytest`
- CI: `.github/workflows/ci.yml`

## Definition of done

A change is done when its behavior is demonstrable, tests pass, inputs and errors are validated, design constraints are respected, and affected English/Spanish documentation is updated. Planned features should never be represented as already delivered.

## Translation / Traducción

`docs/es/` and `docs/en/` have parallel architecture and UX specifications. Preserve technical meaning, status labels and identifiers when updating translations. UI text is authored for localization; do not assume every company shares the same policy wording.
