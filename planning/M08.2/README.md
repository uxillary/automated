# M08.2 — Dashboard evolution review pack

Prepared 8 December 2026. **Proposal only; owner approval required before implementation.**

1. [Current implementation audit](01-current-audit.md)
2. [Information architecture and security boundaries](02-architecture.md)
3. [Visual design system](03-design-system.md)
4. [Data-source feasibility and priority](04-data-sources.md)
5. [Unified project registry proposal](05-project-registry.md) and [JSON Schema](project-registry.schema.json)
6. [Phased roadmap and owner actions](06-roadmap.md)
7. [Standalone interactive design preview](preview.html)

[Verification results and limitations](verification.md)

Open `preview.html` directly in a browser. It contains embedded illustrative fixtures, works without a server, makes no network requests, and uses a separate local preference key. Navigation, project/date selection, theme selection, chart data tables, and preference reset are interactive. It is a design prototype, not a production implementation or evidence of provider connections. It deliberately lives outside `docs/`, the existing public Pages directory.

Scope: current checked-out implementation at `ba7a53c748e05f88725d88198a6287d48c8a3279`, stored datasets, read-only GitHub Actions evidence and current official provider documentation. Prior milestone prose is context only. No production files, historical observations, collectors, workflows or deployment configuration are changed. No new collector, commit, deployment or publication is authorized by this pack.
