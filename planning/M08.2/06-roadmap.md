# Phased implementation roadmap and manual owner actions

These are future phases, gated by approval of M08.2. Do not implement or deploy them as part of this audit.

| Phase | Scope / dependencies | Acceptance criteria and rollback |
|---|---|---|
| **0 — Approve direction and identity** | Review preview, metric priorities, public/private boundary and project mapping conflicts. Inventory currently enabled providers. | Owner accepts navigation/theme/brand concept or requests revisions; all ten requested identities have verified or explicitly unresolved records. Free/Pro shared-repository scope decided. No guessed property IDs. No production changes. |
| **1 — Preserve and establish contracts** | Checksum inventory of histories, coverage audit, source adapter contracts, registry semantic validation and per-endpoint health design. Pin canonical inputs before normalization. | Existing files/URLs still served; pre/post raw checksums match unless separately approved collection runs appended legitimate observations. Missing ≠ zero tests, timezone/grain tests, shared-resource deduplication and old preference migration pass. Roll back adapter/registry consumers without touching raw histories. |
| **2 — Public shell and existing data parity** | Compact navigation, tokens, light/dark/system, shared URL filters; wrap current chart/pattern functions. Render existing discovery data and health. No new provider required. | Existing release, YouTube, milestones, heatmap, channel sorting/filtering and return-visit functionality retained. Global filters update every applicable panel and state why others are inapplicable. Discovery null/6-of-7 coverage stays honest. Chart values reconcile with source fixtures; no silent range changes. Keyboard/320px/200% zoom/light theme/browser checks pass. Old dashboard remains available until accepted. Rollback restores previous static entry point. |
| **3 — Approved public data expansion** | Prioritize Cloudflare enabled-property export and traffic continuity, then GSC/Bing and forward uptime/performance. Implement each source separately after permission/retention probes. | Owner verifies identifiers and explicit public aggregates; dry-run uses private output; token/log redaction and negative/error/429 tests pass. Backfill only actual upstream dated observations, preserving original timezone and sampling metadata. Recent dates are requeryable; older history never disappears. No enabled registry binding without verified access. Rollback disables new collector only; keep its valid history. |
| **4 — Project views and observed activity** | Registry joins, verified assets/edition mapping, release events and first-observed milestone feed. | Project totals deduplicate shared providers; unresolved Free/Pro attribution stays unavailable. Feed labels first observed vs occurred vs estimated, and never assigns achievement dates before baseline. Screens and accessible tables agree. No causal conversion claims. Rollback hides new views, retains data. |
| **5 — Private business foundation** | Confirm owned Cloudflare account, Access policy, private Worker/D1/R2 and budget. Separate private repo/config/secrets; synthetic financial fixtures first. | Anonymous/expired/unauthorized requests fail on all hostnames and preview routes; API validates access; caches cannot disclose data. Static public export bundle contains no secrets, customer fields, private provider IDs or amounts. Backup/restore and least-privilege key revocation verified. Owner approves security evidence before live business ingestion. Rollback revokes routes/credentials, not public history. |
| **6 — Private revenue and Store** | Stripe authoritative backfill + reconciliation/webhooks; verified Store app identities/endpoint trials. | Currency, gross/net/refund/fee/tax definitions agreed; totals reconcile to owner reports for a closed period; missing data remains missing. No automatic public export. Store acquisitions remain separate from downloads/installs. Paid features require explicit budget decision. Rollback stops ingest, preserves encrypted/private backups. |

Implementation should stay incremental: no framework rewrite is required to gain shared state, registry validation or chart adapters. Address the stale crypto public copy, Python row-window semantics, overlay alignment and workflow writer races in separately reviewed maintenance changes, not opportunistically during a visual refresh. Run all Node and Python tests after establishing the supported toolchain; add browser/accessibility checks when UI implementation begins, and meaningful adapter/security tests when those features exist.

## Required manual owner actions

| When | Action | Evidence needed / why manual |
|---|---|---|
| Approval now | Review `preview.html`; approve or revise shell, information density, navigation and SVG mark concept. | Owner design decision; preview values are illustrative and do not prove source readiness. |
| Before registry migration | Confirm canonical repos/sites for every requested project, Free/Pro relationship, missing Zenplay/Ember/Repo Doctor IDs, and 404Cache/Infinite Curios/Virtual Stock Market mapping. | Owner identity knowledge; avoid joining metrics to the wrong product. Existing configured links are evidence only. |
| Promptly | Inspect existing discovery workflow endpoint logs, token expiration/selected repositories and least-privilege traffic permission; keep current scheduled collector enabled. | Secret values are not needed in chat. A successful workflow permits partial endpoint failures. |
| Promptly | Inventory Cloudflare Web Analytics installations, exact accounts/sites, plan and oldest/newest available data; identify whether Store listings or Stripe payments already exist. | Determines retention urgency. Approve private exports if appropriate; do not paste raw financial/customer exports into this public repo. |
| Before Google/Bing collection | Verify properties/DNS or URL-prefix access, authorize a read-only machine identity/OAuth app, confirm consent/token renewal and exact API site IDs; export oldest available performance dates. | Account ownership/authorization cannot be inferred from a URL or tool availability. Validate Bing API vs dashboard history. |
| Before public expansion | Approve the public metric allow-list, project grouping and granularity; decide whether query/page/referrer breakdowns may be public. | Aggregates can still disclose sensitive business activity. |
| Before uptime/performance | Approve owned URLs, check interval, location/device presets, acceptable budget and incident rules. | Avoid misleading percentages or unnecessary service load. |
| Before private features | Confirm Cloudflare account control, intended owner identity/IdP, private deployment destination, account entitlements and monthly budget. | Access and storage must exist and be tested before live sensitive data. No infrastructure is provisioned here. |
| Before Stripe | Choose reporting definitions/timezone/currencies and restricted read-only permissions; create separate sandbox credentials for development, stored in platform secrets. | Business/account decision. Never send a secret in a commit or public JSON. |
| Before Store | Supply verified Store App IDs, product type, Partner Center/Entra permissions and reporting role; authorize endpoint retention/limit probes. | Store metrics/API support vary; no app listings are assumed. |

## Owner approval checklist

- [ ] Approve navigation and compact dark/light visual direction.
- [ ] Approve the proposed identity mark for refinement (not production adoption yet).
- [ ] Approve registry approach and resolve identity conflicts.
- [ ] Approve the public metric allow-list and private-only revenue boundary.
- [ ] Approve phase order; confirm retention inventory urgency.
- [ ] Authorize a separately scoped implementation milestone.

**Stop condition:** deliver this pack and the local preview, then wait for owner review. No collector implementation, publication, commit or deployment occurs in M08.2.
