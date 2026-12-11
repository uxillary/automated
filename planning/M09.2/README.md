# M09.2 — Inactive collector expansion

Implemented locally for owner review, 10 December 2026. All changes are in this folder. Production workflows, original histories, existing allow-lists and the completed M09.1 preview remain unchanged. No schedule, provider permission, external resource, production collection or deployment was activated.

Read:

- [Verified public inventory and mapping decisions](project-inventory.md)
- [Implementation and connection status](tracker-status.md)
- [Historical retention and backfill priorities](retention-backfill.md)
- [One consolidated owner setup checklist](owner-setup.md)
- [Collector architecture and data contracts](architecture.md)
- [Verification](verification.md)
- [Roadmap](roadmap.md)

Safe local commands from the repository root:

```powershell
node planning/M09.2/collect.cjs
node --test planning/M09.2/collectors.test.cjs
node planning/M09.2/preserve.cjs
```

The first command only prints a plan. It neither reads credential values nor makes network requests or writes metrics. All providers are disabled in `config.example.json`. `collect.cjs` has a separate explicit collection gate and writes only an ignored local staging journal after owner-reviewed configuration; it never exports to Pages. See the setup checklist before using that gate.

Actual read-only discovery completed: 67 public owned repositories inventoried, with 25 forks and five archived repositories identified; 29 excluded by the union of exclusion flags. Two existing allow-listed repositories remain unchanged; 36 other public, non-fork, non-archived candidates require individual relevance/identity approval. Public README evidence was checked for selected candidates. Four configured public website targets returned Cloudflare beacon markup; this does not establish account/property access or canonical project identity.

Implemented and mock-tested: GitHub profile/repository snapshots, release timelines/downloads, repository events, Actions run attempts, optional traffic; Cloudflare RUM daily aggregate backfill; Google Search Console daily property aggregates and OAuth refresh; shared bounded transport, endpoint health and append-only staging. Bing and lightweight trackers have preparation/normalizers only, explicitly documented as incomplete network integrations.

No new analytics provider is claimed connected or collecting. No secret values are requested in chat. Stop here for owner review before activation or M10.
