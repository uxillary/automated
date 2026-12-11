# Owner approval and configuration

## First gate — approve the selection

**Approved by the owner on 10 December 2026:** the six repository rows plus the Uxillary profile, Free alias resolution, public metric scope and daily GitHub-only collection. This is an extensible initial batch, not a permanent hard-coded allow-list. The current blocker is credential availability, described in [activation status](activation-status.md); selection approval is not requested again.

## Existing credential wiring

- Discovery workflow: Actions secret **`METRICS_GITHUB_TOKEN`**, supplied under the same environment name to `scripts/github_discovery_metrics.js`.
- Release/lifetime/account workflows: **`API_GITHUB`**, mapped into their respective environment names.
- Prepared M09.2 collector currently reads **`API_GITHUB`**. It must be explicitly wired to the approved token(s); it does not automatically reuse the discovery credential.

This corrects the overly broad M09.2 setup statement that existing GitHub workflows all use `API_GITHUB`. No secret value was inspected, copied or exposed. No new permissions have been granted.

## Permission target, if existing access is insufficient

1. In GitHub Settings → Developer settings → Personal access tokens, inspect the existing approved token(s), their expiry, resource owner and selected repositories. Do not paste their values into chat.
2. For fine-grained tokens, select only the six approved repositories (existing selections for unrelated workflows must not be removed without review). Metadata read is baseline; use **Contents read** for releases and **Actions read** for run data. [Actions read requirements](https://docs.github.com/en/rest/actions/workflow-runs).
3. Repository views/clones require repository write access and fine-grained **Administration read**. Read-only metadata/Contents alone does not provide traffic. Retain the existing traffic token if its scope already covers approved targets; otherwise request approval for those selected repositories and this exact read permission. [Traffic requirements](https://docs.github.com/en/rest/metrics/traffic).
4. Public profile follower/count reads need no extra repository write permission. No new broad classic-token `repo` grant, admin-write permission, workflow-edit token scope or organisation access is proposed.
5. Only if approved token configuration changes, update the appropriate repository Actions secret at Repository Settings → Secrets and variables → Actions. Keep `METRICS_GITHUB_TOKEN` for the existing discovery workflow and `API_GITHUB` for current callers unless a reviewed wiring change says otherwise. Secret values remain in GitHub, never in configuration JSON, command arguments or logs.
6. The scheduled writer needs workflow **Contents write** via its normal `GITHUB_TOKEN` to persist reviewed outputs. This is separate from the read token's provider permissions. No workflow file or permission was changed in this approval step.

The exact *delta* cannot be known until the owner verifies the existing token's scope/selection or an approved endpoint probe succeeds. Do not rotate or expand credentials pre-emptively. After repository/scope approval, probe endpoints first and request only missing settings. Availability of the connector is not a substitute for that test.

## Still outstanding after this gate

No authorized collector dry run, output/privacy inspection, replay test, scheduled run, persisted new dataset or M09.1 consumption test has occurred. These remain the ordered post-approval steps in the README. Other providers and production GUI replacement remain excluded.
