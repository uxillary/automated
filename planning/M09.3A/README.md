# M09.3A — approval gate

Owner approved the initial selection, public aggregate scope, daily GitHub-only collection and Free attribution on 10 December 2026. **Approved; a manual-only GitHub Actions diagnostic is now prepared for review.** See [diagnostic workflow instructions](diagnostic-workflow.md). Local-token injection is superseded; use existing repository secrets inside Actions. No live collector dry run, credential change, workflow dispatch, scheduled activation or GUI change has occurred.

## Activation evidence and coverage

- Reviewed M09.2 handover/inventory/setup, prepared GitHub collector, current registry and local GitHub workflow secret references.
- Read current public Font Size Tweak README and release metadata through GitHub. [Sanitized attribution evidence](font-size-evidence.json) includes source SHA, release IDs/tags and asset names, without author profiles or new download snapshots.
- Existing inventory verifies the proposed repositories are public, owned, non-fork and unarchived as of its capture. Re-check those flags immediately before any approved collection.
- Workflow references establish intended secret names only. Actual secret existence, expiry, selected repositories and effective token permissions remain unverified. Connector repository access is not evidence of workflow-token scopes.
- M09.2 recorded 40 mocked collector tests and 119 repository tests passing. Those are implementation evidence, not live collection or activation evidence. They were not redundantly rerun for this approval-only step.
- Existing release/discovery histories retain their original coverage. Follower/count snapshots begin at the first real collection; traffic can retrieve only the available 14-day window, public activity up to 30 days/300 events, Actions only retained runs, and releases expose historical publish facts separately from current download counters.
- M09.1 consumes embedded existing normalized data. New staging observations are **not yet consumable by its current build**. A tested read-only adapter/build attachment, privacy review and preview reconciliation are explicit post-approval gates before claiming compatibility.

## After approval only

1. Apply approved registry/resource changes, retaining stable historical IDs, and implement the explicit collection matrix (the prepared collector currently applies the same endpoints to all selected repositories).
2. Verify existing token scopes/selection without logging values; request any still-needed owner configuration separately.
3. Run a manual authorized dry run into isolated staging, validate each endpoint and inspect positive-field public output. No logs, actors, issue/commit text, raw referral paths or private business data.
4. Replay the same captured input to verify idempotency; compare historical checksums; deduplicate physical resources, event revisions and legacy/new overlap.
5. Add/test the read-only M09.1 adapter and reconcile known counts/coverage. Keep provider availability separate from workflow success.
6. Prepare the approved daily workflow and dedicated output paths. Schedule/publication requires the owner's explicit approval of the concrete repository/scope/credential plan and normal publishing path; do not silently push local work. Confirm an actual successful run **and persisted observations**, not just YAML configuration.

No later activation step is marked complete in advance. No Cloudflare, Search Console, Bing or other provider work will be started here. Stop at this first approval gate.
