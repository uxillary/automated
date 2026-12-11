# Consolidated owner setup checklist

No secret values should be pasted into chat, committed, written into generated public JSON or put into the browser. This checklist prepares a later approved activation. No external resource, permission expansion, workflow dispatch or schedule was performed here.

## Required before any activation

1. Review [implementation status](tracker-status.md) and [project evidence](project-inventory.md). Approve individual additional repositories/sites, not “all owned repositories.” Forks, archived/private/unrelated projects remain excluded. Confirm Font Size Tweak editions and conflicting Infinite Curios/404Cache/stock-site relationships explicitly.
2. Approve the registry change as a separate reviewed change. Retain `font-size-tweak` and `maintenance-goblin` historical IDs. Add stable resources/bindings only where verified; share a physical repository/property rather than duplicating it for editions. Profile collection needs a verified profile resource (proposed stable ID `uxillary-github-profile`, login `uxillary`) and explicit attachment to the Uxillary profile project. That proposed ID is not activated in the existing registry.
3. Review the local catalog extensions/new provider health needs in [architecture](architecture.md). Production promotion must register them explicitly; do not broaden legacy enums or workflows wholesale. Review public disclosure of **each** web/search aggregate before export.
4. Copy `config.example.json` to `planning/M09.2/local-config.json` locally. It is ignored. Enable only reviewed sources. Keep `activationApproved: false` until that review is complete. Property/account crosswalks belong in this ignored file, while `bindingId` refers to a reviewed public registry alias; no API token belongs in configuration JSON.
5. Run tests and plan mode. No network or credential lookup is needed:

```powershell
node --test planning/M09.2/collectors.test.cjs
node planning/M09.2/collect.cjs --config planning/M09.2/local-config.json
node planning/M09.2/preserve.cjs
```

6. After explicit owner activation approval, set `activationApproved: true` in the ignored local configuration and perform **one manual staging collection**, not a schedule:

```powershell
node planning/M09.2/collect.cjs --config planning/M09.2/local-config.json --collect --approval owner-reviewed
```

Provide secrets through an approved secret manager/environment or later GitHub Actions secret mapping; do not type token values into a command or save them in shell history. The command writes only `planning/M09.2/staging/observations.jsonl`, ignored and outside Pages. Partial endpoint failure exits non-zero; review the sanitized attempts and retained successes. Do not interpret a successful process alone as complete historical coverage.

## GitHub: reuse approved access first

1. Existing workflows reference **`API_GITHUB`**. Reuse it only after checking its existing selected repositories/scopes in GitHub settings. No value or secret list was read in this task. If the current permission is inadequate, stop that endpoint; any expansion needs separate approval.
2. Public profile/repository/release/event reads can work without a token at lower rate limits. Authenticated reads use the same existing secret name. Fine-grained release listing uses Contents read; Actions listing uses Actions read. Views/clones require repository write access plus fine-grained Administration read. Connector access does not prove the workflow token has these permissions. [Traffic permissions](https://docs.github.com/en/rest/metrics/traffic), [Actions listing](https://docs.github.com/en/rest/actions/workflow-runs).
3. Initially use the two existing verified resources. `github.enabled` opts into staging collection; `profileId` remains null until a verified profile resource is reviewed. `includeTraffic: false` avoids duplicate traffic work by default. If approved, set it true for staging permission/backfill verification, not as a concurrent writer to the old files.
4. Default `lookbackDays: 29` covers the public-event horizon and recent Actions attempts. For an approved retained Actions backfill, choose the actual retained window; narrow queries if the 1,000-result cap is reached. The events feed remains partial regardless of requested range.
5. Verify independent endpoint attempts, stable resource IDs, zero/null handling, no actor/log/body fields and correct run attempt identities. Check one known release's publish date/download scope and one known completed run. Do not sum multiple revisions of an event/run; use `currentEvents()`.
6. Proposed ongoing frequency: once daily for profile/repository/release/event/Actions; traffic daily with rolling overlap. No schedule file was added. Reuse existing concurrency and runtime only in a separately approved workflow change.

## Cloudflare: highest setup priority

1. Open the existing Cloudflare account → Web Analytics / Real user monitoring → Manage Site for each of the four beacon-bearing configured targets listed in the inventory. Match the real hostname to its canonical project first. The two conflicting preview labels must not become source bindings as they stand.
2. Record the correct account ID/site tag **privately**. A beacon tag visible in HTML is not an API bearer token and does not establish account permission. No tag/token was extracted into this repository. Check that the full property does not cover unrelated hosts/projects; otherwise design an explicit partition before binding it. Do not combine edge HTTP request metrics with RUM pageviews.
3. Reuse a token only if its existing scope is suitable. Otherwise, after owner permission, create a scoped custom token: **Account → Account Analytics → Read**, restricted to the relevant account. Save it as GitHub Actions secret **`CLOUDFLARE_ANALYTICS_TOKEN`**. Do not grant DNS/Workers edit or use a Global API Key. [Authentication](https://developers.cloudflare.com/analytics/graphql-api/getting-started/authentication/), [token scopes](https://developers.cloudflare.com/fundamentals/api/how-to/account-owned-token-template/).
4. Optional property discovery through `GET /accounts/{account_id}/rum/site_info/site_tag/list` needs **Account Settings Read**; it is not required if IDs are obtained manually. Do not grant Account Settings Write or create sites merely to read analytics. [Read endpoint](https://developers.cloudflare.com/api/rum/site-info/methods/list-site-tags/).
5. In Cloudflare's authenticated GraphQL explorer, inspect the account's `rumPageloadEventsAdaptiveGroups` filter, count, `sum.visits` and `avg.sampleInterval` fields. Confirm `siteTag` filtering and the exact input type used by `collectors/cloudflare.cjs`. The collector is mock-tested, **not account-schema verified**. If the plan/schema differs, update the local query and fixture before enabling it. Check node settings for retention/query-span limits. Do not set `schemaVerified` merely to bypass a failure.
6. Add a verified website and enabled `cloudflare.pageviews` binding in the separately reviewed registry. Use a stable public alias such as a chosen property alias, not a secret. In ignored configuration add a `cloudflare.sites` entry with `resourceId`, matching `bindingId`, private `accountId`, private `siteTag`, and reviewed flags `approved`, `schemaVerified`, `publicAggregatesApproved`, `fullPropertyScopeApproved` all true. No live values are supplied by this milestone.
7. Set `cloudflare.from` and `.to` to one completed UTC day first. Verify totals/coverage/sampling against that same site/date in Cloudflare. Empty results must be null, not zero. Then backfill the recent seven days and oldest still available days in <=31-day batches (one day/query). Retain staged versions when re-querying revised/sampled results.
8. Proposed frequency once daily, overlapping recent days, with an initial retained-history export. Costs: no new infrastructure; Web Analytics free offering, account-specific GraphQL eligibility/quota unverified. Never assume old data is unsampled or that the API exposes the full dashboard horizon.

## Google Search Console

1. Confirm exact verified property from Search Console's property selector / `sites.list`, including URL prefix or `sc-domain:` identity. Review which hosts it covers. Grant the authenticating owner appropriate property access; do not assume website deployment proves Search Console access.
2. Reuse an existing approved Google project/OAuth client if available. If none exists, the owner must separately approve/create the project/client and enable Search Console API; this task creates none. Configure only **`https://www.googleapis.com/auth/webmasters.readonly`**, then authorize offline access through Google's OAuth flow. [Authorization](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing).
3. Save **`GSC_CLIENT_ID`**, **`GSC_CLIENT_SECRET`**, **`GSC_REFRESH_TOKEN`** in approved secrets. `collectors/auth.cjs` refreshes an access token in memory per run. An external OAuth app left in Testing can have short-lived refresh authorization; resolve consent-app eligibility and token policy before scheduling. **`GSC_ACCESS_TOKEN`** is supported only as a short-lived manual-test override, not a durable scheduled credential.
4. Add a verified website/approved enabled `search.clicks` + `search.impressions` registry source (no query/page dimensions). In ignored configuration set `resourceId`, matching public `bindingId`, exact private `property`, `approved`, `propertyVerified`, `publicAggregatesApproved`, `fullPropertyScopeApproved`.
5. Query a known finalized day at least three days behind UTC now. Check clicks/impressions, ratio and provider position against the same native Pacific reporting day, `web` type and property grouping. Missing rows remain unavailable. Then retrieve oldest available dates, normally within the 16-month API horizon, in <=31-day batches. Property availability may be shorter.
6. Proposed frequency once daily with a short overlap over finalizing dates. API usage has no added fee; quotas apply. No BigQuery export or paid storage was provisioned. Publication of raw search terms/URLs remains outside this aggregate implementation.

## Bing Webmaster — preparation, not a runnable provider

1. Verify exact sites and existing API access in Bing Webmaster Tools. Prefer read-only/delegated OAuth where available. Capture a **redacted, current REST aggregate schema**, native timezone and returned date coverage for the account; no secret values are needed in chat.
2. Legacy SOAP/POX retired 31 August 2026. Do not activate an old tutorial's endpoint blindly. Current daily site traffic and weekly query-position endpoints can have different semantics. The supplied normalizer expects a reviewed canonical aggregate; it is not an HTTP collector. [Current API guidance](https://learn.microsoft.com/en-us/bingwebmaster/).
3. After a network adapter is approved, reserve secret **`BING_WEBMASTER_ACCESS_TOKEN`** for OAuth. **It is not consumed by this milestone and should not be created yet.** An account-wide API key would require a separate review; do not place it in logged URLs.
4. Confirm retained dates before promising a backfill. Proposed daily collection after implementation, free API/quota subject to account limits. Property verification/client/catalog/health work remains outstanding.

## Optional lightweight improvements

| Tracker | Owner evidence/action needed | Credentials / frequency / backfill |
|---|---|---|
| Availability | Approve exact HTTPS endpoints and handling of redirects/auth. Implement DNS/private-address rejection and pinned safe transport before running the request plan | No credential for public endpoints; proposed daily single-location GET; no prior uptime history |
| Lab performance | Approve URL, mobile/desktop strategy and PSI project/quota; implement transport around the supplied normalizer | Optional future `PAGESPEED_API_KEY` (not currently consumed); weekly lab run; no fabricated earlier scores |
| TLS/domain | Confirm owned domains and authoritative registrar/registry semantics; implement safe public DNS/TLS/RDAP requests | Public checks usually need no secret; daily TLS / weekly RDAP; only current observations, no registrar contacts |
| Package downloads | Supply exact actually published package IDs and stable resource mapping. Repo package/dependency names are insufficient | No token for public npm downloads; daily if useful, versions urgent seven-day window; request/normalizer helpers only |

No Stripe/Store/private business collection, paid monitoring, PWA or GUI work is included. No browser tests/screenshots were needed for these collector-only changes.
