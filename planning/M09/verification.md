# M09 verification and acceptance status

9 December 2026. **Visual acceptance: HOLD — native 200% browser zoom remains unverified, and explicit owner visual approval is pending.**

## Real-browser matrix

Microsoft Edge was launched through the repository's restored Playwright dependency, using a fresh isolated profile, Chromium sandbox enabled, and an ephemeral loopback HTTP server. No browser security restriction was bypassed. Local `file:` navigation was not used for these checks. Production was inspected from the unchanged local `docs/` directory.

The [machine-readable report](evidence/browser-report.json) records **41 checks: 40 passed and one unverified native-zoom check**, with no JavaScript runtime errors. There are 23 screenshots. This is not a WCAG certification or a substitute for owner design approval.

| Check | Result / evidence |
|---|---|
| 1920, 1440, 1024, 768 and 390px | Dark and light screenshots captured; no page-level horizontal overflow at any tested width |
| Heatmap geometry | Every rendered cell measured exactly 12 × 12px with 4px gaps across viewport/theme checks; comfortable-density check also passed |
| Project/date scope | Seven-day selection changes calendar count; Maintenance Goblin shows 23 downloads; unresolved 404Cache remains unassigned |
| Charts | Daily/total controls work; views/clones toggle works; exact data tables and arrow/Home inspection work; creator SVG uses available width at 1440 and 390px |
| Keyboard | Main chart inspection and calendar arrow movement passed; focus remains available on named controls and native disclosures |
| Preferences | Collapse, pins, density, brand concept and saved-state reload passed; namespaces are separate from production |
| Themes/motion | System theme follows emulated device light theme; reduced motion removes transitions |
| Preview network | No external network requests needed by the preview; existing production alone uses its existing CDN scripts |
| Current dashboard | Chart.js loaded; both existing canvases rendered; dark/light/full/calendar captures recorded |
| 200% native zoom | **NOT VERIFIED.** Five Ctrl-plus shortcuts left headless Edge at 1440 CSS px / DPR 1. This check cannot be counted as passed. |
| Supplemental zoom-equivalent reflow | 720 CSS px at DPR 2, representing the layout/pixel relationship of 200% zoom on a 1440px display, passed overflow checks. This is explicitly not native browser zoom verification. |

The initial render review identified stretched chart-card whitespace, shrinking mobile SVG labels and a sparkline overlapping a coverage label. Those were corrected and screenshots refreshed. The final creator view was checked separately after its full-width layout refinement; its desktop/mobile images and two checks augment the main report. Reproduce with:

```powershell
node planning/M09/verify-browser.cjs
node planning/M09/verify-creator.cjs
```

The first command intentionally retains a HOLD if native zoom cannot be demonstrated. A real interactive-browser 200% zoom check is still required before visual acceptance. No screenshot or CSS/DPR emulation is presented as proof of an unperformed native action.

## Evidence index

- `preview-{dark,light}-{1920,1440,1024,768,390}.png`: viewport matrix.
- [Full proposed dark overview](evidence/proposed-full-dark-1440.png), [comfortable density](evidence/preview-comfortable-1440.png), [discovery](evidence/discovery-1440.png).
- [Creator desktop](evidence/youtube-1440.png) and [creator mobile](evidence/youtube-390.png).
- [Brand concepts in dark](evidence/brand-dark.png) and [light](evidence/brand-light.png), including actual 16/32/48px PNG specimens.
- [Current dark](evidence/current-dark-1440.png), [current light](evidence/current-light-1440.png), [full current dashboard](evidence/current-full-dark-1440.png) and [current calendar](evidence/current-calendar-1440.png).
- [Supplemental 200% equivalent reflow](evidence/preview-zoom-equivalent-200.png).
- [Side-by-side comparison](comparison.html). Measured drawing-element top: current canvas 835.3px, proposed SVG 548.9px, about 286px earlier at the matched desktop viewport.

The primary overview, mobile, light-theme, brand and full/current calendar images were visually inspected. Creator captures exposed and then verified the full-width chart refinement. No screen-reader session or exhaustive contrast audit was performed; compact secondary type and touch/focus polish remain owner/M10 review items.

## Unit tests and dependencies

- `npm ci --ignore-scripts` restored the exact declared lockfile dependencies after the sandboxed attempt encountered DNS resolution failure. The approved retry succeeded; `package.json` and `package-lock.json` are unchanged. No forced upgrades were applied. The install audit reported one high advisory in the existing dependency set; assessment/remediation was outside this visual milestone.
- `npm test`: **119 passed, 0 failed**, including the previously blocked project-preview tests.
- `node --test planning/M09/model.test.cjs`: **6 passed, 0 failed**. Checks cover source reconciliation, actual counter change versus partial daily totals, gaps, unresolved projects, non-additive unique counts, real milestone dates, read-only reduction, scope changes and PNG/ICO formats/sizes.
- UI script syntax checks passed. No production collector was invoked and no workflow was dispatched.

## Preservation

The [starting baseline](baseline.json) captured 85 existing tracked non-planning files from the current working tree, including the already uncommitted M08.3 changes. All 85 remain byte-for-byte unchanged. The separate M08.3 inventory still confirms **25 of 25 data/history artifacts unchanged**, with no independent updates or exceptions. See [final preservation report](evidence/preservation.json).

All M09 implementation/assets/evidence/documentation are under `planning/M09/`; `node_modules/` restoration is ignored development state. Prior M08.2/M08.3 working-tree edits were preserved, not reset or repackaged. No production UI, workflows, collectors, mappings, source observations or generated history were changed by M09. No commit, push, deployment, publication, private revenue tracking or M10 implementation occurred.
