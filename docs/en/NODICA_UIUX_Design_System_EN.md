---
title: "NÓDICA | UI/UX Design and Visual System"
subtitle: "An enterprise workspace for contextual agents, guided onboarding and evidence-based engineering"
author: "NÓDICA · Product Design"
date: "November 2026"
---

> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

> **HISTORICAL UPDATE (v1.3, November 23, 2026):** the advanced frontend is published on its feature branch, the phase-04 backend is delivered as a synthetic demo package, and full-stack integration / enterprise controls are pending. See the addendum below and [implementation status](NODICA_Implementation_Status_EN.md). Earlier target-state sections are design intentions, not a deployed system.

> **Document status:** conceptual design specification, revision 1.3. The screenshots and flow descriptions are proposed interfaces. The starter web application implements only the branded foundation and a real API connectivity indicator; onboarding, company assistant, code judges and administration are not operational yet.

# 1. Design direction and principles

NÓDICA should be recognizable as a calm, precise enterprise workspace rather than a generic admin template or a chat screen. Users should immediately understand their organization, role, next useful action, verified source information and which agent or tool produced a result. The design combines approachable onboarding with clear engineering evidence.

**Brand direction:** *Operational calm + technical precision*. Deep navy and slate provide structure, sapphire communicates progression, cyan marks AI-assistance context, and pale mint visually differentiates source-backed knowledge. Company-specific branding can be configured without changing the platform's core accessible design system.

| Reference type | Adopt | Avoid copying |
| --- | --- | --- |
| Claude and conversational assistants | Clear reading rhythm, legible code blocks, source citations, obvious reply states | Proprietary icons, exact layouts, typography or trade dress |
| Linear and engineering tools | Focused hierarchy, fast navigation, task status, restrained density | Pixel-identical product elements |
| Notion-like workspaces | Modular content, source-based navigation, structured documents | Overcrowded block editing |
| OpenCode / coding agents | Traceable agent roles, permissions, explicit tool use | A terminal-only workflow for nontechnical employees |

# 2. Color system derived from the design references

## 2.1. Primary structure and depth

| Token | Hex | Primary use |
| --- | --- | --- |
| `navy` | `#1A1A44` | Main navigation, hero surfaces, prominent text |
| `ink` | `#0C0726` | Dark backgrounds and high-contrast text |
| `slate` | `#37406E` | Selected surfaces and contextual side panels |
| `muted-indigo` | `#5F6F92` | Metadata and quiet secondary copy |
| `neutral` | `#CED6DB` | Pale borders and neutral backgrounds |
| `cool-slate` | `#91A3B6` | Secondary decorative UI elements |
| `near-black` | `#000001` | Selective depth, not normal body backgrounds |

## 2.2. Interaction and assistance

| Token | Hex | Primary use |
| --- | --- | --- |
| `sapphire` | `#405FFA` | Primary button, progress and active actions |
| `cyan` | `#09BBC8` | AI-specific accents and informative states |
| `frozen-water` | `#D9FCED` | Gentle positive/context surfaces, assistant notes |
| `twilight-indigo` | `#3B3664` | Highlighted cards and restricted deep surfaces |
| `evergreen` | `#07240F` | Optional deep contextual accent, not generic success |

## 2.3. Blue and cool extensions

| Token | Hex | Primary use |
| --- | --- | --- |
| `icy-blue` | `#AED5F5` | Training guidance and informational tips |
| `azure-blue` | `#367ADF` | Secondary hover and information graphics |
| `fresh-sky` | `#4FACE5` | Illustrations and noncritical data graphics |
| `french-blue` | `#394988` | Contextual drawers |
| `charcoal-blue` | `#353A4C` | Quiet technical backgrounds |

**Important:** color alone never communicates confirmed/unverified/security status. Maintain text labels and icons. Check contrast for text, low-vision and disabled states; decorative illustrations may use a broader palette, but primary controls require reliable contrast.

# 3. Typography, density and geometry

**Primary font:** Inter; fallbacks `system-ui`, `Segoe UI`, `sans-serif`. Avoid decorative display typography in day-to-day screens. Suggested scale: page header 32–36 px, section heading 22–26 px, body 15–16 px/1.5 line-height, metadata 12–13 px and code 13–14 px in a monospace face. Use consistent numeric tabular alignment for metrics.

**Geometry:** 16–24 px corners for main surfaces, 10–14 px on compact controls; soft borders and subtle layered shadows. Maximize whitespace around major decisions, while keeping technical details compact and scannable. Preserve a consistent radius strategy across cards, search and the sidebar; avoid flat sharp rectangles in primary hero views.

# 4. Information architecture

Navigation proposal:

- **Overview / Home** — role-sensitive workspace, next recommended action, learning progress and pending findings.
- **My Learning** — modules, prerequisites, source material and checkpoints.
- **AI Assistant** — conversation with verified source chips, uncertainty and memory controls.
- **Code Review** — authorized repository selection, scan stages, findings and human decisions.
- **Documents** — authorized versioned corporate materials.
- **Administration** — only visible with sufficient permission; organization settings, policies, roles, provider choices and audit events.

**Desktop layout:** 248–268 px sidebar, 72–88 px contextual topbar, central task canvas and an optional 320–380 px inspector when evidence needs extra space. Do not keep three wide panels visible when viewport space is insufficient.

# 5. Screen 01 — Role-aware overview

![NÓDICA enterprise workspace — conceptual UI](media/ui_workspace_en.png)


This is not a chart-heavy admin homepage. The first viewport establishes **identity, agency and a clear next step**: organization, user's role, onboarding stage, approved knowledge availability and recent authorized reviews. A contained hero region summarizes “Your next step”; a calm secondary column shows status and alerts.

Suggested content hierarchy: “Continue onboarding” primary call to action; supporting company policy excerpt; active learning progress; pending code-review tasks if the user is a developer; link to an assistant with known context. Empty states must give a real next action without fabricating usage metrics.

# 6. Screen 02 — Guided onboarding mentor

**Flow:** invitation → company welcome → role-specific path → current module → cited mentor guidance → evidence or learning checkpoint → next step.

Each module displays purpose, expected duration *when measured*, prerequisites, approved steps and source version. Progress is earned only when deterministic rules are satisfied. A sticky mentor panel supports questions in plain language but refuses to invent undocumented corporate procedures.

Required states: pending, in progress, completed, blocked by prerequisites, source not available/current, and escalation to a human owner. Provide an explicit “I'm not sure / request clarification” path.

# 7. Screen 03 — Multiagent engineering review

Layout proposals:

1. **Explorer:** accepted repository tree, file filters, omitted files and selection.
2. **Code canvas:** line numbers, readable syntax, context range and highlighted static evidence; Monaco may be used once integrated.
3. **Findings inspector:** severity, confidence, supporting excerpt, deterministic rule, security judge, architecture judge and arbiter status.

Top summary contains repository hash/version, job phase and measured duration, never a fabricated numerical “security score”. The user can examine disagreements and mark an item as confirmed, false positive or pending with authorization and audit trail. No automatic push or silent modification of files.

Status terminology is explicit: “verified by deterministic check”, “agreement between agents”, “pending human review” and “disputed”. Severity and confidence are separate fields; an LLM judgment is advisory, never a security guarantee.

# 8. Screen 04 — Company assistant with source inspector

Use a two-column conversation canvas and expandable evidence inspector. Each cited answer reveals source title, version, classification, effective date and authorized snippet. A missing or inaccessible source produces transparent uncertainty rather than invented citations. Session memory and optional saved preferences should be visible, configurable and removable; company knowledge is neither session memory nor personal data.

The assistant should indicate active approved provider or service status only if the backend can verify it. Timeouts or quota limits should show a controlled retry/alternate provider path when policy permits. Do not invent an “online” badge for agents that have not been implemented.

# 9. Screens 05–07 — Administration, policy and reports

| Screen | Core elements | Actions and safeguards |
| --- | --- | --- |
| Organization settings | Identity, roles, teams, policy versions, permitted providers | Draft, publish, review change log, revoke provider |
| Document center | Source, owner, version, access classification, indexing state | Upload, validate, publish, archive, reindex |
| Technical report | Findings by severity, proof, review status, export | Confirm, reject as false positive, assign responsibility |

A separate provider configuration flow allows a qualified administrator to select an approved adapter, set allowed data classifications, test a connection and disable it. **Never expose or display raw provider secrets on a regular UI screen.** An optional model-adjustment laboratory is an experimental P2 area, not an operational production status page.

# 10. Responsive behavior and accessibility

| Breakpoint | Proposed behavior | Limitation |
| --- | --- | --- |
| Desktop ≥ 1280 px | Permanent sidebar, centered canvas, conditional evidence inspector | At most three meaningful columns |
| Tablet 768–1279 px | Collapsible sidebar, fluid canvas, overlay inspector | Use tabs for code evidence when needed |
| Mobile < 768 px | Compact topbar, drawer navigation, one-column cards | Consume review reports; no forced three-pane code editor |

Target **WCAG 2.2 AA**: meaningful landmarks, keyboard navigation, visible focus, form labels, screen-reader statuses, reduced-motion respect, adequate contrast and 200% zoom behavior. Color cannot be the only status indicator. Error copy identifies recoverable actions. Revalidate contrast instead of assuming every sourced palette combination passes.

# 11. Component library and visual contracts

| Component | Variants | Required states |
| --- | --- | --- |
| `Button` | primary, secondary, text, destructive | idle, hover, focus, loading, disabled |
| `NavItem` | active, inactive, collapsed | focus, selected, permission-hidden |
| `SourceCitation` | inline, card, drawer | loading, available, stale, denied |
| `FindingCard` | severity types | unverified, confirmed, false positive, disputed |
| `AgentBadge` | mentor, judge, arbiter | queued, running, done, failed |
| `ProgressStep` | training and review phase | pending, active, blocked, completed |
| `ProviderSelector` | approved provider list | enabled, unavailable, denied |
| `EmptyState` | content-specific | meaningful next action |

Every component must define keyboard behavior, screen-reader text, loading failure and permission states. Do not introduce visually inert buttons.

# 12. Trustworthy UX writing

| Scenario | Avoid | Recommended phrasing |
| --- | --- | --- |
| No approved evidence | “Confirmed” | “I could not find an approved source confirming this.” |
| LLM code warning | “Definite vulnerability” | “Potential risk — human verification required.” |
| Access denied | Raw `403` alone | “You do not have permission to view this resource.” |
| Document indexing | Endless “Processing…” | “Processing document 2 of 3; indexing is still running.” |
| Model provider fails | “AI is broken” | “The approved provider could not complete the request.” |
| Conflicting agent claims | “All agents agree” | “Specialists disagree; view evidence and decide.” |

# 13. Frontend implementation structure

```text
apps/web/src/
  app/                Shell, routing and cross-cutting providers
  features/           Learning, assistant, review and admin by feature
  components/ui/      Shared accessible design primitives
  design/             Visual tokens and brand rules
  hooks/              Data and state hooks
  lib/                API client and pure utilities
  styles/             CSS and Tailwind entry
```

The starter's `App.tsx` provides a branded, honest pre-MVP dashboard with an actual FastAPI health indicator. It does **not** simulate active agents. The visual tokens in `src/design/tokens.css` contain the core brand colors; new modules should consume them rather than introducing ad hoc palettes.

# 14. Initial design tokens

Suggested CSS:

```css
:root {
  --bg-canvas: #f5f8fd;
  --surface: #ffffff;
  --surface-ai: #d9fced;
  --text-primary: #1a1a44;
  --text-muted: #5f6f92;
  --action-primary: #405ffa;
  --ai-accent: #09bbc8;
  --border-subtle: #e2e9f2;
  --radius-card: 24px;
  --radius-control: 14px;
}
```

Tailwind CSS v4 uses CSS `@theme` for framework tokens. The starter defines those in the design directory and imports them from the app stylesheet. Preserve one token source and consistent semantic variants.

# 15. Core user journeys

| Role | Essential journey | Verifiable outcome |
| --- | --- | --- |
| New employee | Invitation → welcome → module → mentor → checkpoint | Progress and source reference |
| Developer | Authorized repo → scan → evidence → specialist contrast → export | Traced finding and verification status |
| Tech lead | Review findings → confirm/reject → assign remediation | Audit record of human decisions |
| Admin | Create tenant → roles → upload approved policy → publish path | Role-scoped approved sources |

**Provider setup journey:** admin → organization settings → provider configuration → terms/data policy confirmation → connectivity test → enable for approved classifications → monitoring. Never store or display raw keys in browser storage.

# 16. UX QA and definition of done

A screen is complete only when the happy path, empty/loading/error/unauthorized states, responsive behavior, keyboard traversal, and user-facing sources/evidence states are tested. Use at least three synthetic scenarios with different organization roles. Demonstrate tenant separation where data is queried, not merely by hiding menu items. An AI feature is not “working” until the service responds, citations are inspectable and failures are truthful.

# 17. Handoff deliverables

The UI handoff should include tokens, typographic hierarchy, responsive layouts, component states, navigation map, accessible copy, API schemas, example fixtures, and screenshots or prototype of overview/onboarding/code review. Designs are specifications; they become implemented features only after merged code and tests exist.

# 18. Interaction and operational feedback

For a document query: show queued → retrieving authorized sources → generating → checking citations → result, or explicit failure. For a code scan: show accepted input → static checks → judge runs → reconciliation → human review. Display real steps, not invented progress percentages. Users should be able to inspect source provenance, pause/cancel where supported and understand limitations.

# 19. Demonstration narrative

A reproducible future demo can show: a fictitious company admin publishes a policy; a new employee uses a guided path and asks a cited question; an engineer scans a synthetic repository; static evidence and judges produce a report; a reviewer confirms one finding and rejects another. Expose the boundaries of the product rather than making unsupported security or accuracy claims.

# 20. Acceptance criteria before implementation

- Approved source citations and tenant permissions are visible in the interface.
- Unavailable modules are not misrepresented as operational.
- Visual consistency follows the three supplied palette families and common tokens.
- Contrast, focus, spacing and mobile layouts are validated.
- Findings distinguish evidence, severity, confidence, agreement and human review.
- Provider selection respects explicit organizational permissions.
- Documentation and UI copy are maintainable in Spanish and English.

# Design and technology references

- [Vite](https://vite.dev/guide/)
- [Tailwind CSS v4 with Vite](https://tailwindcss.com/docs/installation/using-vite)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [OpenCode](https://opencode.ai/)
- [OWASP: LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/)

Reference date: November 2026. Conceptual screens, trademarks and references are for design orientation, not copied third-party product assets.


---

# UI/UX delivery addendum · revision 1.3 · November 23, 2026

The original cool-blue visual identity remains valid. The frontend is now an **interactive browser-only prototype** published on `feature/frontend`, commit `40875f6`; the planned AI interactions, identity flows and code judges are simulated and are **not integrated** with FastAPI.

## A. Screen-level implementation status

| Screen | Demonstrated locally | Not yet connected |
|---|---|---|
| Role-aware home | Navigation, dashboard and role preview | Server-authenticated identity/permissions |
| Training | Five modules, prerequisites, questions, local progress | Learning Core session and authorized persistence |
| Assistant | History, source/version UI and simulated failure cases | Real cited Learning Core responses and memory policy |
| Code review | Monaco, local files, staged synthetic reviewer traces | `reviews/scan` and `reviews/council`, trusted evidence, repo authorization |
| Reports | Human decision, JSON export and PDF printing | Persisted evidence, traceability and authorized approvals |
| Document library | TXT/Markdown, drafts and publishing demo | PDF/Word ingestion, ACL, scanning, permission-filtered RAG |
| Administration | Roles, invitations, provider and policy demo | Enterprise SSO, RBAC/ABAC, quotas and server-side audit logs |

## B. Separate product experiences for Learning and Code Cores

**Learning Core** receives a dedicated learning workspace with goals, syllabus, versioned sources, adaptive explanation, quiz states and explicit memory scope. Technical reviews require a clear user-confirmed **handoff to Code Core**; never silently transfer the entire learner chat.

**Code Core** presents a technical inspector: the analyzed file(s), declared focus, independent security/quality agent states, bounded line evidence, synthesized hypotheses, static findings and human verification. The UI must label a model claim as an unverified hypothesis, not a confirmed vulnerability or guarantee of safety.

## C. Safe incremental frontend integration

1. Preserve the current visual behavior while modularizing the large `src/App.tsx` and `src/styles.css` files into feature modules and stable components.
2. Reintroduce typed `src/lib/api.ts` and route-specific clients once integration begins; the starter API client was removed when the advanced demo replaced the scaffold.
3. Render real `loading`, `empty`, `error`, `quota_limited`, `provider_unavailable`, `needs_confirmation` and `not_configured` states.
4. Replace browser-only role gates with real backend identity and permissions before exposing enterprise content.
5. Keep human decisions, model opinions, company policy and static evidence visually separate, keyed by `trace_id`.
6. Lazy-load Monaco, optimize large worker bundles and test keyboard, screen readers, contrast and narrow screens.

## D. Color identity

Retain the brand anchors `#1A1A44`, `#37406E`, `#405FFA`, `#09BBC8`, `#D9FCED`. Enterprise personalization changes organizational data and content; global UI typography and brand tokens remain consistent unless design review approves a change.

**Current implementation matrix:** [`NODICA_Implementation_Status_EN.md`](NODICA_Implementation_Status_EN.md).
