# M09.1C — Clarity, conciseness & readability

Owner review preview, 10 December 2026. Production, collectors, workflows, identities and earlier milestone files are unchanged. No new provider connections, credentials, revenue collection or deployment.

From the repository root, run:

```powershell
node planning/M09.1/server.cjs
```

Open **http://127.0.0.1:4181/planning/M09.1/**. Stop the server with Ctrl+C. Use the server rather than double-clicking HTML so original source links and thumbnails resolve correctly. No network APIs are called by the preview.

Try Overview's growth explorer, YouTube's channels/source families/metric modes/overlays, Publishing, Projects search and pins, and the Tracker Library. Market watch is optional: choose **Show this local tracker**. Theme, density, pins, sidebar and tracker preferences stay in this preview's local-storage namespace.

Review documents:

- [Existing data and feature coverage](coverage-matrix.md)
- [Visual refinements](visual-refinements.md)
- [Tracker contract and attachment rules](tracker-contract.md)
- [Future source feasibility and priorities](feasibility-priorities.md)
- [Owner actions](owner-actions.md)
- [Roadmap and acceptance criteria](roadmap.md)
- [Verification and environment limitation](verification.md)

The preview uses actual public observations, mostly through 8 December 2026. It deliberately shows missing data, unknown collection health, unresolved identities and source-family differences. It does not claim a live connection. Raw YouTube's latest all-six-channel views are 938,867; the earlier published/reported family is 938,845. Neither is silently substituted for the other.

To verify locally:

```powershell
node --test planning/M09.1/foundation.test.cjs planning/M09/model.test.cjs
npm test
node planning/M09.1/preservation.cjs
```

Optional browser regression, using the existing Playwright dependency and installed Microsoft Edge:

```powershell
node planning/M09.1/verify-browser.cjs
node planning/M09.1/verify-polish.cjs
node planning/M09.1/verify-aesthetic.cjs
```

Each browser script starts and stops its own localhost server and writes screenshots and a report to `evidence/`. It needs permission to launch Edge in a restricted environment. Native **200% zoom passed in headed Edge**, using native Ctrl+Plus and the browser menu’s 200% indicator. Navigation, chart controls, calendar alignment and exact daily selection were checked; original 100% zoom was restored. The headless keyboard attempt alone does not change native zoom. No Python is required.

`build.cjs` refreshes only this folder's `data.js` and `inventory.json` from local files; it never fetches providers or rewrites histories. The preserved snapshot's baseline is in `baseline.json`; `preservation.json` compares all 195 inventoried files to that older snapshot. Its current differences are 19 collector updates already committed before M09.1C; [current-checkout preservation](evidence/clarity-preservation.json) confirms no data, production, collector, workflow or M09.3A changes in this pass, and no change to the embedded preview snapshot. If independent collectors subsequently update a source, investigate the changed file rather than resetting it to pass this check.

Approval is pending. Do not promote this preview to production or start M10 automatically.

M09.1C preserves M09.1B’s layout, navigation and palette. It adds plain-language labels with keyboard-accessible definitions, larger and higher-contrast chart text, compact channel rankings, an enlarged download calendar, aligned remaining-target summaries, consistent project icons, styled missing/failed thumbnail fallbacks and concise settings/source disclosures. No features or observations were removed.

Review [desktop](evidence/m091c-overview-desktop.png), [mobile](evidence/m091c-overview-mobile.png), [light theme](evidence/m091c-overview-light.png), the [focused regression](evidence/clarity-report.json) and [native zoom result](evidence/native-zoom-report.json). Owner approval is required before deployment.
