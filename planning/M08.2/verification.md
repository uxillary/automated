# Verification record

8 December 2026. No production collectors were run and no production files were edited.

## Repository and implementation check

- Initial checkout: `ba7a53c748e05f88725d88198a6287d48c8a3279`; initial tracked working tree clean.
- Source inventory, current workflows, registry/configuration, browser scripts, styles and historical records inspected directly. Layout/accessibility conclusions are source-derived, not a completed visual or assistive-technology audit.
- Read-only GitHub repository run listing confirms successful current discovery, release, lifetime and Pages runs; specific links are in the audit. No credentials or transactions were read.
- Final `git diff --exit-code -- docs data youtube scripts tests .github package.json package-lock.json` verifies that production code/configuration and histories match the starting checkout. Only `planning/M08.2/` is added.

## Existing tests

- `npm test`: 66 passing tests, one test file could not load due to missing local `playwright`. This does not establish a project-preview assertion failure.
- Focused dependency-free rerun: `node --test tests/github_discovery_metrics.test.js tests/github_download_patterns.test.js tests/github_lifetime_stats.test.js tests/github_release_metrics.test.js tests/while_away.test.js` — **66 passed, 0 failed**.
- `npm ci --ignore-scripts` attempted to restore the declared development dependencies; failed with DNS `ENOTFOUND registry.npmjs.org`. No lockfile change. Any partially created `node_modules/` is ignored and not part of delivery.
- Python test discovery could not run: pyenv has no configured interpreter; Windows Python launcher reports no installed Pythons. No derived-metrics regeneration was attempted.

## Local preview check

- Inline JavaScript parses with Node's `vm.Script`; JSON Schema parses as JSON.
- In-memory DOM-stub checks exercised initial rendering, seven-day chart/table changes, unavailable download state for a website-only project, navigation, theme selection, saved preference restoration, reset and blocked localStorage. All checks passed. These validate script/state behavior only, not browser layout or full DOM/accessibility semantics.
- Static check confirms no external script/style/media resources, API requests or browser network clients in the standalone file. Data is embedded synthetic fixtures and labeled illustrative throughout. SEO and revenue are left unavailable, not fabricated.
- A headless browser attempt did not produce a render and was stopped. The available in-app browser then rejected the local `file:` URL under its security policy. No alternate route was used after that rejection. **Screenshots, responsive overflow, contrast measurements and keyboard/assistive-technology browser checks remain unverified.** Open `preview.html` locally for owner review; production acceptance must include the browser checks listed in the roadmap.
- Proposed schema is not connected to production; no full JSON Schema validator was installed. Cross-reference, uniqueness and provider-compatibility validation is explicitly deferred to registry implementation.

## Scope boundary

No collector added or changed. No deployment, commit, push, infrastructure provisioning or publication. All current historical observations remain in place. Future phases require a separate owner-approved implementation scope.
