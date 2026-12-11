# Focused verification — 10 December 2026

## Data and compatibility tests

- `node --test planning/M09.1/foundation.test.cjs planning/M09/model.test.cjs`: **27/27 passed** (21 new tests, six existing M09 checks).
- `npm test`: **119/119 passed**. Existing M08.3/collector/calendar/pattern/While Away tests remain operational.
- New cases cover headerless first observations, intraday deduplication, null versus zero, channel launch gaps, empty/subset cohorts, raw/published/reported compatibility, calendar rolling windows, date-aligned overlays, missing adjacent observations, signed corrections, complete previous-period comparison, observation-anchored estimates, pre-history milestones, actual dataset coverage, canonical versus stale market source, unknown freshness, tracker visibility and private activation rejection.
- All milestone `.js`/`.cjs` files pass `node --check`; snapshot rebuild succeeds from existing files without provider calls. No dependencies or root package scripts changed.

One initial new assertion compared a numeric-string canonical market JSON field with a number. It was corrected to explicitly parse the inspected `BTC` field (without a fallback); the final tests above pass. This was a test assumption, not a collector/data failure.

## Browser regression

[Machine-readable report](evidence/browser-report.json), isolated Microsoft Edge via existing Playwright, local HTTP only. No runtime errors or remote requests in the final run. Representative 1440×1000 desktop and 390×844 mobile checks cover:

- All dedicated views, source-family/date filters, empty channel selection and reported-family disabling of inferred channel controls.
- YouTube metric/growth/rolling/comparison interaction and individual channel focus; GitHub daily/cumulative/7-day chart modes; release/asset disclosure and daily unique-resource table.
- Keyboard SVG inspection, search, pins, saved density, sidebar collapse, reversible tracker hiding/showing and optional market activation. Hidden Overview headline cards follow tracker preference; full widget customization remains deferred.
- Dark desktop/light mobile, no page-wide horizontal overflow, fixed 12×12 heatmap cells with normal calendar gaps. Wide source tables scroll inside their containers.

Initial evidence used three screenshots: [Overview dark desktop](evidence/overview-dark-desktop.png), [YouTube dark desktop](evidence/youtube-dark-desktop.png), [Overview light mobile](evidence/overview-light-mobile.png). The Overview desktop capture is refreshed by the polish checks below. The YouTube/mobile captures show the earlier M09.1 styling; they are not current-navigation screenshots. The mobile capture is at the main content scroll position, not a claim that all content fits within one screen.

This is a representative regression, not exhaustive assistive-technology certification. Important null/source warnings stay visible; exact chart values are available in disclosures and keyboard inspection. Final visual acceptance remains with the owner.

## Environment limitation

**Native 200% browser zoom: HOLD.** In headless Edge the keyboard command changed neither CSS viewport width nor device pixel ratio (1440 / DPR 1 before and after). This is not a test failure or proof of zoom support. The owner must perform the normal browser 200% page-zoom check before production promotion. Narrow viewport/reflow checks are not presented as equivalent evidence. No Python dependency was needed.

## Preservation and scope

[preservation.json](preservation.json): **195/195 pre-existing inventoried files match their baseline SHA256**, including original histories, production, workflows and prior uncommitted milestone work. No independent source updates occurred during this milestone. `git diff --check` reports no whitespace errors; Git prints only pre-existing LF→CRLF notices for earlier changed files.

All new work is under `planning/M09.1/`. No original collector, dataset, registry binding or dashboard was edited. No new external collector, scheduler, credential, private record, revenue value, infrastructure, commit, publication or deployment was introduced. Existing unrelated working-tree changes are preserved.

## Owner-requested visual polish verification

`node planning/M09.1/verify-polish.cjs`: **22/22 browser checks passed**. The original 54-check preview regression also passed after the chart/navigation changes. Focused checks verify self-hosted font loading, chart/control co-location, cross-year date formatting, hover/keyboard inspection, five-row activity disclosure, momentum grid alignment, separate tracked/pending directories, overflow at 1440/1024/768/390 widths, mobile menu selection/Escape/focus, light theme and absence of runtime/HTTP errors or remote requests. No provider network requests were introduced.

Updated [Overview](evidence/overview-dark-desktop.png), [momentum/activity](evidence/polish-momentum-feed.png) and [project cards](evidence/polish-projects.png) were inspected. Tests and preservation checks remain passing. Native 200% zoom is still the separate manual hold described above.
