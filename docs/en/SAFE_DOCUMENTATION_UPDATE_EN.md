> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

# Safe documentation update · NÓDICA revision 1.3

This ZIP contains documentation and contributor rules only. No web or API code is included. The phase 04 backend package is separate and should be integrated using its own `README_FASE04.md`.

1. Open Git CMD at the repository root. Run `git status`, `git switch feature/backend`, `git branch --show-current`, and `git status --short`. Continue only with a clean working tree. Do not reset or delete to force a clean state.
2. Extract this ZIP **outside** the repository. Copy its contents to the **repository root**, retaining folder paths; merge `docs/` without deleting it. Do not extract into `docs/` or `services/api/`.
3. Replace matching names only: root `README.md`, `README.es.md`, `AGENTS.md`; the 4 architectural/UI documents in `docs/es/` and `docs/en/` (both `.md` and `.docx`), and both documentation `README.md` files.
4. Add the new implementation-status, update-guide and diagram files. Preserve all existing `docs/*/media/` assets, historical phase-03/phase-04 docs, the companion's Word guide, web code, API code, contracts, infrastructure and CI.
5. Review `git status --short`, `git diff --check` and `git diff --stat`. Expected modified scope: `docs/`, root `README.md`, `README.es.md`, `AGENTS.md` only.
6. After inspection, stage only those files: `git add README.md README.es.md AGENTS.md docs/es docs/en`, then check `git diff --cached --stat`, commit and push to `feature/backend`.

The UI is published separately on `feature/frontend` (`40875f6`). The phase-04 backend ZIP being available does **not** prove that backend is already committed. Do not describe non-merged, undeployed functionality as production-ready.
