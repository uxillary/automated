# Current implementation audit

## Evidence and limits

Inspected source and stored data on 8 December 2026 at checkout `ba7a53c748e05f88725d88198a6287d48c8a3279`. Initial working tree was clean. No AGENTS.md was found in the workspace. References below are relative to the repository. File dates alone were not treated as collection timestamps.

Read-only GitHub Actions results independently confirm recent successful executions: [discovery, 8 December 15:26 UTC](https://github.com/uxillary/automated/actions/runs/48093530127), [release metrics, 13:40 UTC](https://github.com/uxillary/automated/actions/runs/48072588551), [lifetime statistics, 13:26 UTC](https://github.com/uxillary/automated/actions/runs/48070097643), and [Pages deployment, 19:59 UTC](https://github.com/uxillary/automated/actions/runs/48148378346). A successful workflow does not prove every provider endpoint succeeded. Secrets, account billing, token scopes and Cloudflare account settings were not inspected. The connector rejected the workflow-specific runs URL, but the repository-wide run listing supplied the linked discovery execution.

## Dashboard structure and hierarchy

`docs/index.html` is one long static page: header/theme control → Activity Pulse → local “While you were away” → GitHub downloads → patterns, projects, milestones and calendar → YouTube controls, growth, channel table and narrative insights. The reusable work already present is substantial: source timestamps, unavailable states, project comparisons, keyboard-operable release heatmap, milestone records and local return-visit comparisons.

The overview is currently two source silos, dominated by release downloads and YouTube. There is no compact app navigation, individual project route, global project/date filter, discovery/SEO page, unified source health page or authenticated business area. Cryptocurrency, blog totals and profile counters remain collected even where the main UI does not surface them. Preserve their datasets and compatibility consumers; move secondary material to an optional Activity/context section during a later UI change.

## CSS, icons and identity

Five local stylesheets load in order: `stats.css`, `modern-stats.css`, `brand.css`, `github-releases.css`, `dashboard.css`, followed by significant inline CSS. `stats.css` and `modern-stats.css` both define root palette/layout tokens. Component overrides use `!important`; injected component styling and inline declarations create additional ownership. This is an incremental cascade, not a single component/token system. Refactor only behind visual regression checks.

Dark-first and light palettes already exist. The title icon has a hard-coded red glow; metric cards mix red, green, amber and violet, gradients, badges and decorative surfaces. Font Awesome 6.7.2 supplies icons from a CDN; milestone widgets also use symbols/emoji. Inter is named but not loaded as a font asset, so the system fallback is often used. Chart.js is loaded from an **unversioned** CDN URL. No favicon link, logo SVG, web app manifest, PWA icons or service worker was found. The red chart icon is the current visual mark, not a reusable brand identity.

`project_context.json` is an old descriptive context map, not a registry: it contains inaccurate/placeholder summaries of numeric files. The actual stable metric identity lives in `scripts/project_metrics_config.js`, currently only `font-size-tweak` and `maintenance-goblin`; release config derives its allow-list from that file. Website preview identity lives separately in `data/project-previews.json`.

## Discovery: implemented and collecting, not integrated in UI

`scripts/github_discovery_metrics.js` requests views, clones and repository totals for both configured projects. It validates non-negative integers, upserts by project/date, retains aged-out rows, preserves valid endpoint results on partial failure, publishes null for missing fields and fails without writing when every request fails. Both dated JSON artifacts exist and a current successful workflow is verified above. No production browser script references either discovery JSON file: discovery is **not displayed**.

Each project has 90 dated observations, 10 September–8 December 2026; 89 have views through 7 December. The 8 December row holds current totals but null traffic. Current seven-day summaries consequently return null with 6/7 coverage. That is safer than zero, but the summary window is anchored to the latest row rather than the latest complete traffic day. A totals-only success can produce `ready` and a successful workflow even when traffic is unavailable. `coverage.state` also scans all historic rows, so one old null can leave it permanently `partial`. There are no per-endpoint last-success timestamps or persisted error categories. Add those later without rewriting observations. Stored early zeros are observations in the repository; this audit cannot independently attest to their original upstream responses.

## Historical coverage inventory

Counts are physical records excluding the header where present; neither row count nor min/max date proves complete daily coverage.

| Artifact | Stored coverage | Records / meaning |
|---|---|---|
| `docs/metrics/github_releases_history.json` | 10 Sep–8 Dec 2026 | 88 snapshots across 90 calendar dates; two missing dates; baseline 1,213, latest 2,043 tracked asset downloads |
| `docs/metrics/github_discovery_history.json` | 10 Sep–8 Dec 2026 | 180 project/day rows; 90 per project; current date traffic unavailable |
| `youtube/youtube-history.csv` | 8 Jun 2025–8 Dec 2026 | 3,007 channel records; 547 distinct dates |
| `docs/youtube/youtube-history-sum.csv` | 4 Jul 2025–8 Dec 2026 | 2,879 channel records; 523 distinct dates; dashboard growth input |
| `docs/youtube/youtube-history-summed.csv` | 3 Jul 2025–8 Dec 2026 | 524 aggregate records/dates; derived-metrics input recorded in summary |
| `docs/metrics/youtube_enriched.csv` | same aggregate interval | 524 derived rows; copied from `data/metrics/` |
| `data/xmr-btc/history.csv` | 3 Jun 2025–8 Dec 2026 | 1,574 records, no header |
| `docs/blog-total.csv` | 10 Aug 2025–8 Dec 2026 | 968 records, no header |

Latest derived YouTube summary is timestamped 8 December 09:08 UTC: 824 subscribers, 938,845 views, 499 videos. These are existing recorded aggregates, not deduplicated people. The raw channel snapshot updates on a separate schedule. Historical CSV families do not have identical coverage and must not be merged by appending all rows.

`docs/xmr-btc.json` is stale at 10 June 2025, whereas `data/xmr-btc/xmr-btc.json` is current at 8 December 2026. The crypto workflow writes only `data/`; README's public snapshot description is therefore inaccurate. Lifetime text counters are snapshots without their own timestamps. The lifetime release total scans all owned non-fork repositories; the release dashboard tracks two configured repositories, so those totals have different scopes.

## Workflows and deployment

Eleven workflow files exist. Cron expressions are UTC and schedules are best effort, not freshness guarantees.

| Workflow | Trigger/cadence | Outputs / concern |
|---|---|---|
| GitHub discovery | daily 04:11 + manual | history + summary; `METRICS_GITHUB_TOKEN`; focused mocked tests |
| GitHub releases | daily 02:41 + manual | history + summary; `API_GITHUB`; JSON parse validation |
| GitHub lifetime | daily 02:23 + manual | two integer text files; `API_GITHUB`; refuses zero contribution result |
| Update Stats | every 6h + manual | repo/contribution text; Node 18, checkout/setup v3, runtime npm install |
| YouTube Combined | daily 00:00 + manual + selected pushes | channel CSV + JSON; push filter names a different workflow filename |
| YouTube Summed | daily 00:00 + manual | separate channel and summed histories; declared push event skipped at job level |
| YouTube Derived | daily 02:07 + manual | pandas/numpy derived outputs, then public copies; two commits/pushes |
| Video Count | daily 00:00 + manual | reads raw history; no dependency on latest upstream run |
| Crypto | 08:00/14:00/20:00 + manual | data snapshot/CSV, not docs snapshot |
| Blog count | every 12h + manual | combined text + history; validates inputs in Python |
| Project previews | Monday 03:17 + manual | Playwright + sharp; main checkout; WebP + manifest |

Newer workflows use concurrency groups and pull/rebase. Their groups differ, so concurrent writers can still collide; older writers often lack serialization/retry. Scheduled derived jobs are not dependency-linked to their inputs. Several shell collectors use `curl -s` and unchecked jq output before writing, unlike the stricter Node collectors. A failure can leave misleading/null rows; plan validation before replacement, never delete questionable history silently.

Public deployment is static HTML/JS/JSON under `docs/`, backed by GitHub's dynamic Pages build/deployment runs (not a custom deploy workflow here). Exact Pages branch/folder settings were not accessible through the inspected connector endpoint; `/docs` is supported by layout and README rather than a verified settings read. No backend or Cloudflare deployment/IaC exists in this checkout. Existing `pages.dev` project URLs establish Cloudflare-hosted sites in configuration, not verified ownership or available account products.

## Charts, state, responsiveness and accessibility

Chart.js is created separately by `dashboard-controls.js` and `github-releases.js`; the YouTube chart is also mutated by `yt-overlays.js` through `window.ytChart` and polling. Formatting, fetching, CSV parsing and theme conversion are duplicated. Overlay code can expand chart labels using the entire enriched series after date-filtered chart creation; this creates an alignment risk requiring a focused future test. Extract pure series adapters first, then one chart renderer with declared units and time grain.

Release analysis already rejects baseline/gap/reset intervals for daily patterns and distinguishes zero from unavailable. Keep this logic and its tests. Collector-level rolling comparisons and UI calendar-safe analytics are separate implementations: reconcile their contracts rather than assuming identical semantics. YouTube derived Python rolling “7d/30d” averages count records, assume near-daily cadence and fill the first delta with zero. `find_input_csv()` chooses the longest matching CSV, including potential enriched output; pin canonical provenance later. Forecasts are linear scenarios, not promised achievement dates. Client ETA logic uses wall-clock time while summary projections use the observed timestamp; unify the anchor.

YouTube and release filters persist independently, using different localStorage contracts. “While away” persists a device-local baseline and handles corrupt/unavailable storage in tests. Theme always initializes dark and is not persisted. Some preference writes are unguarded. There is no common URL/filter model.

Existing responsive breakpoints collapse charts and metric grids, and table wrappers/heatmap scrolling exist. Positive accessibility work includes visible focus styling, labeled sections, live status regions and release heatmap keyboard behavior. Gaps found in source: `<html>` has no language, YouTube canvas has no accessible name/fallback table, click-to-sort headers/row drill-down lack equivalent native keyboard controls, and some annotations are around 11px or smaller. A light theme exists but all component/series contrast combinations need measured review. Do not claim WCAG conformance from source inspection alone.

## Tests and recommendations

Initial `npm test`: **66 passed, one test file failed to load** because local Playwright dependencies were absent (`tests/project_previews.test.js`). Python suite could not start because the local pyenv shim has no selected interpreter. This is an environment limitation, not a demonstrated assertion failure. Follow-up verification is recorded in `verification.md`.

Tests cover discovery preservation/partial failures/nulls, release normalization/allow-list/history, lifetime pagination and failure safety, download patterns/heatmaps, preview configuration and return-visit semantics. No repository-wide PR CI, automated browser accessibility suite, responsive screenshot suite, unified filter integration tests or YouTube derived-metrics tests were found. Do not add those during this planning milestone.

Priority findings: expose existing discovery with honest coverage; resolve identity mappings before expanding joins; add per-source freshness; protect histories through adapters; centralize filters and chart contracts; consolidate CSS incrementally; isolate private infrastructure before any business collection.
