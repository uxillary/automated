# Manual Actions diagnostic — review and execution

Prepared 11 December 2026. This replaces the proposed local-token setup; **do not expose Actions secrets to the local execution environment**. Owner selection/activation approval remains in force. The workflow itself is prepared locally, not committed, pushed or dispatched.

Review [workflow](../../.github/workflows/github-access-diagnostic.yml), [diagnostic script](../../scripts/github_access_diagnostic.cjs) and [mocked tests](../../tests/github_access_diagnostic.test.cjs).

## What it does

- Trigger is **workflow_dispatch only**, with `contents: read`, no persisted checkout credential and no schedule/push/PR trigger.
- Existing repository secrets `API_GITHUB` and `METRICS_GITHUB_TOKEN` are passed only to the diagnostic step. Only availability booleans are reported. Missing secrets do not cause unauthenticated fallback or a request for new credentials.
- Each available token is checked separately by the prepared read-only collector, using an in-memory diagnostic registry containing only the six approved repositories and Uxillary profile. The real registry and historical IDs are not changed.
- GET requests are restricted to approved GitHub repository metadata, release lists/assets, public events, Actions run listing, daily views/clones, and the Uxillary public profile. Redirects, other hosts, other repositories and mutation methods are rejected.
- Metadata eligibility is checked before other repository requests. A repository that is no longer eligible is skipped rather than exposing private content.
- Dry runs validate provider data and construct observations **only in memory**. They exercise the M09.2 collector's pagination, parsing, source scope and normalization. They do not call its CLI, journal writer or public exporter.
- Results report fixed repository/endpoint names, success/failure/skipped, numeric HTTP status, safe error category and count of validated in-memory records. No token values, raw exceptions, response bodies, actors, log contents, release bodies or metric values are logged/uploaded.
- Both tokens' results are combined by required endpoint. A failed check on one token does not imply additional permissions if the other already succeeds. A 403 can be rate limiting or access policy, not necessarily a missing permission; a 404 can mean selection/availability. A successful empty response validates access, not historical data coverage.
- SHA256 comparison checks all files under `data/`, `docs/`, `youtube/`, `generated/` before/after; a final Actions step checks tracked/untracked checkout changes. The only written output is the GitHub-provided job summary outside the checkout. No artifact is uploaded.

## Manual execution

1. Review these files. The current checkout contains earlier uncommitted foundation work, so do not blindly publish the whole working tree. Use your normal reviewed GitHub process to place the **current versions of the required files** in [diagnostic-manifest.json](diagnostic-manifest.json) on the intended ref. This includes the existing local M08.3/M09.2 dependencies; uploading only the YAML is insufficient. The workflow must exist on the default branch for GitHub's manual trigger UI to offer it; you may then select a reviewed ref containing the complete dependency set. This task has not performed that publication.
2. In `uxillary/automated` → Settings → Secrets and variables → Actions, check only that the two existing secret **names** are available to repository workflows. Do not rotate, broaden, reveal or copy them for this diagnostic. If one is absent, let the diagnostic report that fact; the other may still cover the approved scope.
3. Open Actions → **GitHub Tracker Access Diagnostic** → **Run workflow**, select the reviewed branch/ref, and confirm Run workflow. No inputs or token values are required.
4. Open the run → job summary. Inspect each token's endpoint matrix and the combined result. A failed run intentionally preserves its safe summary: it may mean some required endpoint is uncovered or a schema/eligibility/coverage check failed, not necessarily bad credentials.
5. Share the run URL or sanitized summary, never a token. Continue M09.3A from those actual results. Only if an endpoint remains uncovered should the precise missing permission/selection be investigated. Nothing here activates the later schedule or public metrics publication.

For traffic, verify the effective existing access only after seeing results; do not pre-emptively grant Administration read or expand repository selection. For Actions, this diagnostic calls listing endpoints only, never reruns, cancels or downloads logs.

## Local verification

```powershell
node --test tests/github_access_diagnostic.test.cjs
```

**11 focused tests passed**, with no live credentials/API requests. They cover missing secrets, split token access, uncovered traffic endpoints, private-repository guards, credential/body redaction, bounded failures, endpoint/method allowlists, unchanged registry and manual-only/read-only workflow configuration. In-memory replay deduplication is diagnostic evidence only; full persisted-history idempotency and M09.1 new-data compatibility remain later activation gates.

No real run, credential access verification or scheduled collection success is claimed until this workflow has actually run on GitHub. No Cloudflare/Search Console/Bing provider work or GUI replacement is included.

Existing repository suite: **119/119 passed**. SHA256 comparison of **52 pre-existing data/docs/youtube/generated files** against the M09.2 preservation baseline found zero changes. No staging directory or metric output was created.
