# M08.3 — Reliable data foundation

Implemented 9 December 2026. No production GUI changes, new providers, revenue collection, deployment or M09 work.

## Delivered interfaces

| File | Contract |
|---|---|
| [`data/project-registry.json`](../../data/project-registry.json) | Data-only registry v1: two existing aggregate identities/bindings and nine explicitly unresolved identities |
| [`data/project-registry.schema.json`](../../data/project-registry.schema.json) | Schema based on M08.2, extended with optional explicit profile/channel resources |
| [`scripts/metrics/registry.js`](../../scripts/metrics/registry.js) | Shape + semantic validation, legacy mapping parity and shared-resource selection |
| [`scripts/metrics/catalog.js`](../../scripts/metrics/catalog.js) | Versioned metric definitions, provider/resource compatibility, units and aggregation semantics |
| [`scripts/metrics/adapters.js`](../../scripts/metrics/adapters.js) | Read-only `adaptDiscovery`, `adaptReleases` and guarded `summarizePeriod` |
| [`scripts/metrics/health.js`](../../scripts/metrics/health.js) | Validated endpoint health, safe attempt updates and separately evaluated freshness |
| [`scripts/github_discovery_metrics.js`](../../scripts/github_discovery_metrics.js) | Corrected complete-day summary windows and additive live collection-health metadata |
| [`tests/data_foundation.test.js`](../../tests/data_foundation.test.js) | Focused registry, compatibility, deduplication, integrity, freshness and health tests |

The existing `project_metrics_config.js` allow-list and `github_release_config.js` remain unchanged. `assertLegacyMappings()` checks that the registry preserves their repository mappings and historical IDs. No preview registry or project URLs were remapped. Existing release collection/summary behavior and all production UI files remain unchanged; the new release adapter adds stricter read-only daily semantics without changing that collector.

## Registry and future source attachment

Projects refer to physical resources and metric source bindings by stable IDs. Existing `font-size-tweak` and `maintenance-goblin` remain the historical aggregate IDs. Their verified records mean **the legacy repository-level mappings were checked against local collector configuration and stored manifests**, not that edition ownership or canonical websites were newly verified. All additional identities have empty resource/source lists, unresolved verification and no assumed parent relationship.

Validate with `node scripts/metrics/registry.js`. The dependency-free validator implements the keywords used by the checked-in schema; it is not a general-purpose JSON Schema library. It also rejects duplicate IDs/physical repository identities (including known numeric provider IDs), dangling references, parent cycles/non-family parents, unattached source resources, unverified enabled bindings, incompatible providers/metrics and duplicate physical metric bindings. One analytics property's metric cannot be duplicated under different website resource aliases. One source binding may be referenced by multiple verified projects; `selectBindings()` returns that physical scope once with its selected project aliases. Full-repository data cannot be partitioned into Free/Pro metrics using a label: non-null `scopeKey` is deliberately rejected until a real partition definition is implemented.

Future attachment procedure (no new collector is included here):

1. Verify the canonical resource and document evidence/time; add one resource record, reusing its ID when projects share it. Do not infer relationships from names or URLs.
2. Add a compatible metric definition to `catalog.js` when needed. Definitions must specify provider, resource type, unit, aggregation, endpoint and meaning; do not overload a metric key with another provider's semantics.
3. Add a disabled `metricSources` record with explicit resource ID, metric keys and verification metadata, and attach it to the project and its resource list. Enable only after the source, resource and project relationship are verified. Secrets never belong in this public registry.
4. Validate semantics, legacy mapping parity and deduplicated selection; implement/test an adapter before consuming a new source.

| Provider | Stable attachment | Required treatment |
|---|---|---|
| GitHub repository/profile | `repositories[].id` with exact `fullName`; future `profiles[].id` with verified `login` | Reuse the physical repository ID across aliases/editions; preserve historical project IDs in provenance. Profile followers are not repository subscribers. |
| Cloudflare Web Analytics | `websites[].id` plus explicit non-secret site/property ID on the source | Exact account authorization belongs in private runtime configuration. Preserve sampling metadata and beacon-vs-edge definitions. An enabled binding requires a property identifier. |
| Google Search Console | `websites[].id` plus exact verified API property string on the source | Explicit domain/URL-prefix identity; preserve native Pacific-time date buckets. A future adapter must not relabel them UTC or sum average CTR/position. An enabled binding requires a property identifier. |
| YouTube | `channels[].id` with verified provider channel ID, explicitly attached through `projects[].channels` | No automatic project/channel mapping. Channel totals are snapshots, not unique audience; existing channel collection remains untouched. |

Example source structure after verification: `{ id, provider, resourceType, resourceId, metrics, scopeKey: null, enabled, publicPropertyId, verification }`. Provider secrets, private account/product mappings, Stripe and revenue data remain outside this public repository.

## Normalized observations and aggregation

```js
const fs = require('node:fs');
const { loadRegistry } = require('./scripts/metrics/registry');
const { adaptDiscovery, adaptReleases, summarizePeriod } = require('./scripts/metrics/adapters');
const registry = loadRegistry();
const history = JSON.parse(fs.readFileSync('docs/metrics/github_discovery_history.json', 'utf8'));
const output = adaptDiscovery(history, registry, {
  projectIds: ['font-size-tweak'], from: '2026-12-01', to: '2026-12-07', asOf: '2026-12-09'
});
const metric = 'github.repo.views';
const summary = summarizePeriod(output.records.filter(r => r.metric === metric), {
  metric, from: '2026-12-01', to: '2026-12-07', resourceIds: ['font-size-tweak-repo']
});
```

The example runs from the repository root (for example in a Node REPL). Adapters return objects only: no network, filesystem writes, collector invocation, history repair or publication. They can accept parsed frozen inputs. They do not add browser scripts or generate public artifacts automatically.

Every record declares schema version, source, metric/definition version, unit, physical scope + selected project IDs, observation period/timezone/grain, value, availability, coverage, quality and provenance. `observedAt` and `collectedAt` are null for legacy histories because only a date was recorded. `observationPrecision: day` prevents UTC bucket boundaries being mistaken for actual collection timestamps. Health attempts are operational metadata, not a way to fabricate original collection times.

Missing requested dates yield explicit null **coverage slots**, with `reason: missing_observation`; they are not new historical observations and never get written back. Recorded zero remains zero. Current/future UTC traffic days are partial; period aggregation requires every requested physical resource/date to be complete. It returns null with coverage if data is missing and never silently shifts a requested range. Snapshot metrics cannot be period-summed; daily unique visitors/cloners cannot become multi-day or cross-resource unique counts. Exact duplicate physical rows are deduplicated; conflicting duplicates and incompatible provider/unit/grain/timezone/definition versions fail.

The implemented adapters and period reducer cover GitHub UTC data only. Future catalog/registry definitions do not activate collection or normalization. A future provider needs its own tested adapter/period rules before aggregation is enabled; Search Console's native dates cannot pass through the GitHub UTC reducer.

Release totals retain stored per-repository counts unchanged. Derived daily gains require adjacent calendar dates and compatible asset scopes; baseline, missing day, gap, decreasing counters and changed asset membership are unavailable, not zero or redistributed daily estimates. A snapshot spanning a gap does not establish on which day downloads happened. The original collector's aggregate/daily semantics are not rewritten in this milestone.

## Discovery summary freshness

`buildSummary(history, { now })` now uses independent latest **completed UTC-day** windows for views and clones. A newer totals-only row or incomplete current traffic day cannot anchor a seven-day traffic period. Windows remain seven consecutive calendar dates; internal gaps are never filled. Historical nulls outside the current windows no longer leave current coverage permanently partial.

- Existing `latestObservationDate` still means latest row of any kind, preserving its meaning.
- New traffic, complete-traffic, totals and per-endpoint window start/end dates make differing scopes explicit.
- `dataFreshness` reports unavailable/current/delayed relative to yesterday, independently of coverage and operational health. An old complete window can be delayed; it is not presented as current merely because it is complete.
- Latest daily views/clones now mean their respective latest completed traffic days; consumers must display their associated dates. Unique values stay arrays of daily observations; there is no period-unique total.
- Metadata-only data yields `status: partial`, not `ready`. Coverage also records availability of daily uniques separately.

Existing JSON history files and generated summaries were not regenerated locally. The corrected legacy summary and new health metadata will be produced by the next normal collector run **after these changes are accepted and deployed through the owner's usual process**. Calling the pure builder/adapters already exposes corrected results in memory.

## Endpoint health contract

`{ schemaVersion: 1, endpoints: [...] }` is stored additively as `collectionHealth` inside the existing discovery summary, not in historical observation rows. Endpoint identity is `{ source, resourceType, resourceId, resourceKey, endpoint }`; `resourceId` is null for injected/test configurations not found in the registry. Each endpoint has `status: unknown|success|failure`, `lastAttemptAt`, `lastSuccessAt`, `lastFailureAt`, `lastObservationDate` and a fixed allow-listed `errorCategory`.

`updateHealth()` projects only safe fields, rejects out-of-order attempts and retains the last known successful data date when a request fails or succeeds with no rows. No response bodies, credentials, headers, arbitrary error messages or customer information are serialized. Discovery endpoint attempts use the run's captured UTC start timestamp; these are not per-request durations or exact data-observation times. Before instrumentation, all attempt timestamps are null and status is unknown. Adapters expose unknown release health; this milestone does not pretend release endpoints were instrumented or reconstruct previous incident history. Discovery health begins with actual subsequent collector attempts only.

`healthState()` returns operational unknown/healthy/partial/error and per-endpoint current/stale/unknown freshness (default 36h since last success). Healthy means latest endpoint attempts succeeded; it does not assert complete, current source data. Data freshness/coverage must be inspected separately. A success with no traffic rows cannot be converted into observed zero activity. Missing credentials before any API attempt remain a workflow/configuration failure, not an invented endpoint attempt.

The discovery workflow alone now validates registry/legacy mapping parity before collection, runs the focused foundation tests alongside its existing tests, and continues past a failed collection step long enough to validate/preserve safe summary health, then exits failed after the existing commit step. The collector still throws on total API failure, preserves history byte-for-byte on that path, and does not turn the workflow green. Partial endpoint failures remain supported. No other workflow was refactored; no workflow was dispatched here.

## Owner decisions still unresolved

- Confirm whether the existing Font Size Tweak aggregate repository belongs to Free, Pro, both, or another release scope. `font-size-tweak-free` and `font-size-tweak-pro` have no repository/site/parent attribution.
- Resolve Infinite Curios, 404Cache and Virtual Stock Market's conflicting preview mappings before assigning any canonical website. Existing preview mappings are untouched.
- Verify Zenplay, Ember, Hex Labs, Repo Doctor and Uxillary profile resource/provider bindings. Configured/known names are not sufficient evidence of every relationship.
- Supply verified canonical sites and source properties where needed; no credential values are requested in documentation or commits.

## Validation and preservation

See [verification results](verification.md), [before inventory](checksums-before.json) and [after comparison](checksums-after.json). `node scripts/metrics/checksums.js` compares the original 25 artifacts read-only. Any future independent collector changes must be reviewed as real observations, not accepted by blanket checksum exceptions. New registry/schema files are not historical observations and are outside that original inventory.

Stop at this foundation milestone. The M08.2 visual acceptance gate and M08.3 GUI exclusion remain in force. No M09 work begins.
