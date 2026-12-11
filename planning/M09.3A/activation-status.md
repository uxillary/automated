# Approved; credential access required

**Superseded execution approach, 11 December 2026:** the owner requested a workflow_dispatch-only Actions diagnostic using the existing secrets on the runner. Follow [diagnostic-workflow.md](diagnostic-workflow.md), not the local-token injection steps retained below as historical context. No additional credential or permission is requested before diagnostic results establish a need. The diagnostic is prepared locally and awaits reviewed publication/manual execution.

Owner approval received 10 December 2026 for the initial six repositories plus profile, public metric scope, daily GitHub-only collection and Font Size Tweak Free attribution with historical IDs/counting preserved. No additional provider is approved by this activation.

## Checked without exposing values

- `API_GITHUB`, `METRICS_GITHUB_TOKEN`, `GH_TOKEN`, `GITHUB_TOKEN`: none set in the collector execution environment. Only presence booleans were printed.
- Git credential helper is `manager`; non-interactive credential lookup for github.com returned no cached credential. No sign-in window was requested and no credential value was printed or written.
- GitHub CLI is not installed/on PATH. The connected GitHub tools cannot retrieve Actions secret values or inject them into this local Node process. Existing workflow secret references are not proof of a locally available token.
- No token-authenticated endpoint probe has occurred; current token expiry, selected repositories and effective permissions remain unknown. There is no evidence yet that permission expansion or token replacement is required.

## Exact manual setup to resume the local authorised dry run

1. Use your existing approved credential manager/secret manager to inject the existing account/release token into the collector process as **`API_GITHUB`**, and the existing discovery token as **`METRICS_GITHUB_TOKEN`**. Keep them process-scoped where possible; do not commit them, place them in a config file, type values into a logged command, or paste them into chat. Restart the Codex execution environment if necessary so its child processes receive the secure environment.
2. If the existing token cannot be securely reused, stop rather than recreate it automatically. The owner can review its settings in GitHub Settings → Developer settings → Personal access tokens. The selected-repository target is `uxillary/font-size-tweak`, `maintenance-goblin`, `clipsift`, `zenplay`, `repo-doctor`, `automated` (all under uxillary). Preserve unrelated existing selections used by other workflows.
3. Do **not** broaden permissions merely because local access is missing. After secure access is available, test existing scopes first. Only if a probe fails, check the documented endpoint requirements: Metadata read; Contents read for releases; Actions read for authenticated run listing; Administration read and repository write access for traffic. No Administration write is proposed. Public follower/count reads do not need a private-repository grant.
4. Tell the agent that the secure execution environment is ready, without sending token values. Existing owner approval persists; do not re-approve the same selection. Endpoint verification and any truly missing permission decision come next.

GitHub Actions is an alternative execution environment because repository secrets are available to authorised jobs there; they cannot be read back from GitHub for a local run. A reviewed runner-side dry-run workflow could use those existing secret names without rotating them. Such a workflow has **not** been created/dispatched here; current prepared M09.2 code reads only `API_GITHUB` and still needs explicit discovery-token routing before traffic verification. No instruction here asks the owner to run a nonexistent workflow.

## State at the required stop

| Gate | State |
|---|---|
| Owner selection/scope/daily activation approval | Approved |
| Secure credential availability to local collector | Blocked |
| Effective API permissions / current repository eligibility | Not yet probed |
| Registry activation / expanded allow-list | Not changed |
| Authenticated dry run / privacy inspection / replay | Not run |
| New scheduled workflow / manual execution / persisted observations | Not activated / not run / none |
| M09.1 new-data consumption verification | Pending |

**New projects actively collecting from this activation: none.** Existing collectors/schedules remain untouched; no new operational success is claimed. Existing history IDs and files remain unchanged. Font Size Tweak Pro, Ember, Hex Labs, Infinite Curios and 404Cache remain in the existing registry as unresolved entries; none was activated. Further projects will attach through registry resources/bindings, not hard-coded dashboard logic. No Cloudflare activation or M10 GUI integration was started.
