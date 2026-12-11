# M08.3 verification

Completed 9 December 2026. No provider collectors were run against live services, workflows dispatched, commits created, or changes published/deployed. Tests use mocked APIs and temporary output directories. No production UI files changed and no M09 work began.

## Focused tests

**112 passed, 0 failed**:

```powershell
node --test tests/data_foundation.test.js tests/github_discovery_metrics.test.js tests/github_release_metrics.test.js tests/github_lifetime_stats.test.js tests/github_download_patterns.test.js tests/while_away.test.js
```

This includes 46 new foundation tests and the 66 existing dependency-free tests. Coverage includes registry shape/semantics, legacy mapping parity, unresolved bindings, shared repositories and provider-property deduplication, future source attachment compatibility, frozen-input adapters, null/zero/missing-day behavior, daily-versus-period unique counts, incompatible units/providers/timezones/grains, snapshot aggregation rejection, release gaps/resets/asset-scope changes, independent completed traffic windows, daily-unique coverage, endpoint failures, stale/unknown health, safe error projection and total-failure history preservation.

## Environment limitations

`npm test` ran 112 passing tests, but the test runner also reported one failed-to-load test file: `tests/project_previews.test.js` cannot import the absent `playwright` dependency. This is a dependency/environment blocker, not a failing project-preview assertion. No dependency or lockfile changes were made in M08.3.

Python tests could not start: `python -m unittest discover -s tests -p 'test_*.py'` reaches a pyenv shim with no selected interpreter; `py -0p` reports no installed Pythons. The shim can exit successfully despite not running tests, so this is recorded as **not executed**, not passed.

No browser checks were required or claimed for this data-only milestone. The edited workflow was inspected locally; it was not run on GitHub.

## Registry and adapter checks

- `node scripts/metrics/registry.js` passes: registry v1, 11 identities, 16 unique enabled metric scopes, unchanged legacy collector mappings. Nine added identities remain unresolved and have no assigned repositories/sites/sources.
- Read-only adapters were exercised against the complete existing JSON histories: 1,260 discovery records and 360 release total/daily records including explicit missing coverage slots. Parsed inputs were compared before/after and were unchanged.
- Legacy collection timestamps were not inferred. Adapter health remains unknown unless actual recorded endpoint health is supplied. No synthetic normalized records were written into original histories or public JSON.
- Discovery summary corrections were evaluated in memory only. Existing generated summaries were not regenerated. Future ordinary collection after owner acceptance will emit the corrected summary and begin recording endpoint health.

## Historical preservation

Before implementation, SHA-256 hashes and byte counts were inventoried for 25 tracked JSON/CSV/text data artifacts under `docs/`, `data/` and `youtube/`, including all existing history files. See [before inventory](checksums-before.json) and [after comparison](checksums-after.json).

**25 of 25 remain byte-for-byte identical. No independent collector updates or checksum exceptions were needed.** Recheck with:

```powershell
node scripts/metrics/checksums.js
```

Original dataset paths, historical project IDs, existing metric allow-lists, preview mappings, release collector behavior and production dashboard files remain unchanged. The four modified M08.2 planning documents were already present as working-tree edits when M08.3 began and were preserved.

## Scope and remaining decisions

Only the discovery workflow was adjusted: validate registry parity, include foundation tests, preserve safe summary health on collection failure, and still finish failed when collection failed. This is not a workflow-wide refactor or authorization to publish.

The owner still needs to verify Free/Pro attribution, Infinite Curios/404Cache/Virtual Stock Market mappings, and additional project sites/repositories/provider identities. Those decisions remain unresolved rather than guessed. See [foundation documentation](README.md).

`git diff --check` passes. No commits, pushes, deployment, UI redesign, private/revenue collection or M09 work was performed.
