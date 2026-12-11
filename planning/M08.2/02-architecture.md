# Proposed information architecture

Owner clarification, 9 December 2026: this architecture/interaction direction is provisionally accepted. Its shell dimensions and prototype styling are starting points, not final visual approval. The current production dashboard is the primary aesthetic reference; apply the updated [design specification](03-design-system.md) and [future visual acceptance gate](06-roadmap.md). M08.3 remains a data-foundation milestone with no production GUI redesign.

## Shared shell

Use a compact 208px sidebar, a 64px header and one content scroll area. Navigation: Overview, Projects, Discovery & SEO, YouTube, Activity, Sources. Preferences lives in the sidebar footer. A future separate private application provides Revenue; a public lock/description may explain availability but must never preload private data. Keep the current dashboard reachable until parity is accepted.

The header owns project scope and absolute date range. Presets: last 7, 30, 90 days, year, all available; default is 30 complete UTC dates ending yesterday. Display exact dates and “UTC”; source cards also show their actual coverage and newest observation. Include today only with an explicit incomplete-day label. Date ranges must remain selected when a source lacks history, showing coverage rather than silently changing the range.

Represent navigation and filters in URL parameters (`view`, stable `project`, `from`, `to`). URL wins over saved defaults. One validated state store drives every applicable panel; source-specific filters (channel, search engine, device) are subordinate and visible. Distinguish “not applicable to project” from “not connected” and “no observations in range.” Global project selection does not filter unrelated YouTube channels without a verified mapping.

Persist theme (dark/light/system), density, default range, pinned projects and reduced chart detail in versioned localStorage with guarded reads/writes and reset. Keep visit baselines separate. Never store secrets, login tokens, customer data or private revenue there. Preserve existing preference keys until an explicit migration is tested. With storage blocked, the UI still works in memory.

## Views and primary questions

| View | Question | Content and drill-down |
|---|---|---|
| Overview | What changed and what needs attention? | Four scoped KPIs with source/coverage; one selected-metric trend; compact project table; recent observed milestones; source health summary. Avoid a combined “total audience.” |
| Projects | How is each product performing? | Registry directory; project detail with identity, verified links, source connections, downloads, repository traffic, stars/forks, web/SEO trends and project activity. Unconnected sources remain explanatory empty states. |
| Discovery & SEO | Where is visibility growing? | Separate GitHub views/clones, website pageviews and Google/Bing search panels. Queries/pages/devices only after public-disclosure review. Clicks, impressions, CTR and impression-weighted position retain provider definitions. No funnel claiming a clone became a purchase. |
| YouTube | How are channel totals and observed changes developing? | Existing channel selection, cumulative/growth toggles, channel table, record/milestone history, estimated scenarios. Do not claim watch time, RPM or audience demographics from the public Data API. |
| Activity | What happened and when was it observed? | Release events, first-observed milestone crossings, collection incidents, optional blog/profile counters; filters for project/type. Separate source occurrence, first observed and estimated dates. Existing return-visit summary stays local. |
| Sources | Can these numbers be trusted? | Per provider/project: last attempt, last success, data-through date, next expected attempt, expected cadence, coverage, endpoint-specific state and safe error category. Link public workflow runs only where appropriate. |
| Revenue (private, future) | What was earned after fees/refunds? | Authenticated cash/revenue definitions, currencies, refunds, fees and reconciliation. Private project/product mapping. No public totals by default. |

KPI contract: label, value+unit, source, scope, observation date, coverage and compatible comparison. A period gain and a lifetime total must never share an unlabeled number. Totals can be summed only when definitions and project membership agree. Do not sum unique counts across days/projects/channels. A project with two editions sharing a repository counts that repository once in portfolio aggregates.

Prioritise visual communication in every view: compact metric summaries, meaningful icons, coloured series, sparklines, progress, achievements and comparative graphics. Keep detailed definitions/methodology in accessible tooltips, disclosures and source-information panels. Important data-quality warnings remain visible beside the affected metrics. Preserve the current dashboard's visual richness and reward cues while making growth, new records, milestones and activity immediately noticeable without excessive gamification.

## Data pipeline proposal

```mermaid
flowchart LR
  A[Existing public collectors] --> H[Preserved historical artifacts]
  H --> N[Read-only normalized adapters]
  R[Verified public project registry] --> N
  N --> P[Allowlisted public summaries]
  P --> G[GitHub Pages dashboard]
  B[Future business providers] --> W[Private Worker scheduled ingestion]
  W --> D[Private D1 / private R2 backups]
  D --> API[Authenticated aggregate API]
  U[Owner] --> X[Cloudflare Access]
  X --> API
```

Keep existing file formats and paths initially. Adapters emit `source`, `metric`, `projectId`, `siteId`, `periodStart`, `periodEnd`, `timezone`, `value`, `unit`, `aggregation`, `quality`, `coverage`, `observedAt`, `collectedAt`, `schemaVersion` and optional sampling metadata. Quality: observed, derived, estimated; availability: available, partial, unavailable. Preserve provider revisions and transformation version. Source totals and user-summed subsets must be separately named.

Record run/endpoint health independently of observations. A source can be healthy with delayed data, or a workflow can succeed with one failed endpoint. Use cadence-aware stale thresholds; e.g. daily collection warns after 36h without success, error after two missed expected runs. Those are proposed operational rules, not provider SLAs. Show pending authorization, not configured, delayed, partial, stale and error in text. No “all systems healthy” based solely on workflow success.

## Private infrastructure and publication boundary

Cloudflare reuse is feasible in principle: configured portfolio sites use `pages.dev`, but account ownership, budget, Zero Trust setup and current Worker/D1/R2 availability need owner confirmation. Keep public GitHub Pages as-is. Create a separate private Worker-hosted application/API with Access restricting the owner's identity, Worker secrets for credentials, and non-public D1/R2 bindings for business data. A protected SPA alone does not protect its API. Every private endpoint must validate the expected Access identity/audience or use a verified Worker-level Access boundary; use defense in depth for authorization.

Protect all custom domains, workers.dev and preview URLs. Cloudflare now supports [Worker-level Access protection across associated domains](https://developers.cloudflare.com/workers/configuration/cloudflare-access/); test the actual account feature and anonymous requests on every route. Block bypasses, deny unauthorized identities, expire sessions, use secure cookies, return `Cache-Control: private, no-store`, and do not route private responses through public caches. CORS is not authorization. Scheduled ingestion uses service credentials without creating a public ingestion endpoint.

No private raw records, amounts, customer names/emails/IDs, query strings, tokens, provider secrets or private product mappings in this public repository, Actions artifacts, build outputs, browser bundles, logs, generated JSON or Git history. A file outside `docs/` is still public if committed to this public repo. Private processing therefore runs in separate infrastructure and a private configuration location, not a “private” directory here. Public export is an explicit positive allow-list and disclosure decision; no automatic private-to-public synchronization. Raw search queries/referrer paths may be sensitive even when described as analytics.

Before rollout, test anonymous direct JSON/API access, alternate hostname access, expired sessions, cross-user isolation, public export contents, source maps, log redaction and cache behavior. Never demonstrate authentication by hiding a revenue component with CSS.
