# Implementation versus connection

“Implemented” means callable local code exists. “Tested” means mocked responses passed; it does not mean provider credentials or account entitlements were checked. “Connected” requires a real authenticated provider test. “Collecting” requires approved running collection. No new collector satisfies those last two states here.

| M09.1 tracker ID / source | Implemented | Mock-tested | Connected / collecting | Awaiting |
|---|---|---|---|---|
| `github-followers` | Profile followers + public repository-count snapshots | Yes | No / no | Verified profile resource/binding, activation review; no past follower observations exist |
| `github-account`, `github-discovery` | Registry-scoped repository stars/forks/subscribers; optional views/clones and daily uniques | Yes | New implementation: no / no | Current `API_GITHUB` endpoint permissions verified by owner; traffic opt-in. Original collectors remain unchanged |
| `github-releases`, `release-events` | Paginated non-draft releases, versions/publish facts, current asset totals | Yes | New implementation: no / no | Activation review; expanded projects require approved registry mappings first |
| `repository-activity` | Paginated public event facts, IDs/types/timestamps only | Yes | No / no | Scope approval; source feed is capped/partial and bot activity is not productivity |
| `actions-reliability` | Run/attempt/status/conclusion and observed elapsed interval; revision reducer | Yes | No / no | Actions-read check, retained date range and failure denominator policy; no logs downloaded |
| `cloudflare` | Account/site RUM daily aggregate request and parser, sampling, bounded backfill | Yes | No / no | Account/tag crosswalk, read token, actual schema/plan/history verification, approved website/full-property/public aggregate binding |
| `search-console` | Native-date property aggregate requests; clicks/impressions/CTR/position; OAuth refresh | Yes | No / no | Verified property/access/OAuth and approved aggregate binding |
| `bing` | Canonical aggregate normalizer and documented approach | Yes, normalizer only | No / no | Current REST response/auth fixture, verified site/timezone/coverage, network adapter and health/catalog extension. No legacy SOAP/POX client shipped |
| `uptime` | Approved-website request plan and single-probe normalizer | Yes, helpers only | No / no | Endpoint approval, DNS/private-address-safe transport, health/catalog integration. No monitoring/probes scheduled |
| `performance` | Lighthouse lab result normalizer | Yes, normalizer only | No / no | Approved PSI endpoint/project/quota; request client and measurement conditions. Not CrUX field data |
| `domain-expiry` | TLS validity and RDAP event normalizers | Yes, normalizers only | No / no | Exact owned domains, pinned public DNS/TLS/RDAP transport, extension contracts. No personal RDAP entities retained |
| `package-downloads` | Verified npm request builder and per-day response normalizer | Yes, helpers only | No / no | Exact published package IDs and stable resource schema/client approval. Repo dependency names are not published-package evidence |

The unchanged M09.1 UI still reports its existing/local/planned states. This backend preparation does not change them to “connected.” Its data-only tracker IDs, supported scope/metrics, visibility semantics and public/private boundaries are retained as the integration crosswalk. Future production promotion needs explicit adapters/catalog/health registration and owner approval, not a UI toggle.

Discovery alone is live-verified: public GitHub repository metadata and selected public README content, plus single public HTML reads of configured targets. No token permissions, Cloudflare account, GSC property or Bing account was verified. Original workflows have not been dispatched; their runtime health is not inferred from configured schedules.
