# Documentation Index

Essential engineering, architecture, and deployment documentation included with the Vercel deployment.

## Deployment & Operations
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Hosting targets, Vercel headers/rewrites, and release checklist.

## Architecture Decision Records (`docs/adr/`)
- [001-accent-theme.md](./adr/001-accent-theme.md) — Dual-accent HSL theming system (`data-accent`).
- [002-pwa-precache-strategy.md](./adr/002-pwa-precache-strategy.md) — Lean Workbox precache + runtime caching for media.
- [003-lazy-section-architecture.md](./adr/003-lazy-section-architecture.md) — Viewport-triggered code splitting via `LazySection`.
- [2026-12-02-remove-mascot-live-code-card.md](./adr/2026-12-02-remove-mascot-live-code-card.md) — Mascot removal & hero modernization.
- [2026-12-02-ui-deslop-pass.md](./adr/2026-12-02-ui-deslop-pass.md) — Visual refinement & real `HeroShowcase` integration.
- [2026-12-02-hamburger-sheet-cli-terminal.md](./adr/2026-12-02-hamburger-sheet-cli-terminal.md) — Navigation & CLI terminal modernization.

## NARA AI Assistant (`docs/nara/`)
- [04-ai-and-security-implementation.md](./nara/04-ai-and-security-implementation.md) — Prompt policy, topic guard, rate limiting, and response cache.
- [06-quality-and-performance-report.md](./nara/06-quality-and-performance-report.md) — Token budgets and performance telemetry.
- [08-reference-ui-port.md](./nara/08-reference-ui-port.md) — Thinking stream, typing reveal, and navbar motion architecture.
- [09-e2e-framework.md](./nara/09-e2e-framework.md) — End-to-end visual & functional verification suite (`e2e`).

## Security (`docs/security/`)
- [phase-11-final-hardening.md](./security/phase-11-final-hardening.md) — CSP, headers, and final hardening review.
- [phase-12-release-candidate.md](./security/phase-12-release-candidate.md) — Release candidate verification report.
