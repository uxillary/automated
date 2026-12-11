# Tracker/module contract

`trackers.js` is a dependency-free version-1 data contract: stable ID, name/icon, provider, supported metrics, applicable resource/project scopes, adapter identifier, visualisations, configuration requirements, public/private classification, enabled/availability/connection states, freshness and coverage. `validate()` rejects duplicate IDs and enabled private/unconfigured modules. `evaluate()` combines explicit local UI preferences with actual source dates and adapter coverage; it does not contact providers.

20 module definitions cover eight existing local integrations and 12 future integrations. The future combined uptime/performance priority uses two module definitions; release events are already local. Local means existing files, not a successful current endpoint call. Active means visible on this device, available means locally supported but hidden; unconfigured/planned never become active through a saved preference. Market watch begins available rather than active.

Show/hide controls affect dedicated tracker views and Overview headline cards. This is **not** a full customizable widget system: shared overview context, source disclosures and comparisons remain inspectable. Hiding a source never deletes its data or suppresses the source's important warning when that data is shown. Tracker filters/search and all local preferences persist under `automated.m091.*`, independent of M09 and production.

Read-only architecture:

```text
Existing local histories + stable M08.3 registry
    → original M08.3 GitHub adapters / M09.1 CSV adapters
    → data.js snapshot + inventory.json source SHA256/coverage
    → pure calendar/cohort calculations
    → shared cards / charts / tables / source disclosures
```

Adapters attach source file, unit, scope, observation timestamps/period, coverage/availability and definition. Unknown collection times stay null. Daily-latest reduction is a view over intraday snapshots, not a rewrite of history. `analytics.js` requires compatible dates and complete fixed cohorts; net changes preserve negative corrections, unknown remains null, previous-period comparisons require complete coverage, estimates are labeled and anchored to observations. Generic CSV readers are deliberately scoped to these inspected simple CSV files, not a general quoted-field CSV parser.

`while-away.js` copies the existing production comparison utility with only the browser export changed to expose the pure API. It does not instantiate the production dashboard or read production preferences. `docs/js/github-patterns.js` is reused as a read-only pure helper. Earlier files remain unchanged.

Future attachment rules:

| Provider | Stable identity / observations | Constraints |
|---|---|---|
| GitHub | Existing `font-size-tweak`, `maintenance-goblin` project IDs and verified repository resource IDs | Deduplicate shared repos before summing downloads; keep profile and repository scopes distinct; no guessed edition ownership |
| Cloudflare | Verified website resource ID → explicit account/site-tag binding | Record RUM versus edge metric definition, sampling, timezone, period, coverage, endpoint state; no beacon or token in public JSON |
| Search Console / Bing | Verified website → exact verified property/provider ID | Keep native reporting dates/timezone and dimensions; CTR derives from compatible sums; position needs weights. Query/URL details need disclosure review |
| YouTube | Stable channel resource IDs plus verified provider channel IDs | Current preview uses existing CSV labels as source identifiers; adding canonical channel IDs/project bindings requires owner evidence. Freeze cohort membership for comparisons |
| Uptime / performance / expiry / package | Verified endpoint/domain/package resource → explicit provider binding | Timestamp individual probes; outages and performance are different metrics; no historical uptime from thumbnails |
| Store / Stripe | Verified application or business resource, **private** classification | Separate authenticated backend/storage and approval; no raw customer, payment, order, private revenue or private analytics in Pages/public commits |

Future source health must reuse the M08.3 endpoint contract: source/resource/endpoint, attempt and observation times, success/error/unavailable state, sanitized error, coverage, and a derived partial state. A successful metadata endpoint never makes failed traffic successful. Existing legacy data only supplies observation availability, so no historic successes/failures are backfilled.

For future integration, add a validated provider definition/adapter and explicit resource binding first; then tests for null/zero, coverage, source compatibility, dimensions and deduplication; then allowlisted public output. Configuration is not an executable collector. No automatic enabling, permissions, scheduler or network mechanism is part of this milestone.
