# M09 — Automated identity and high-fidelity visual evolution

Prepared 9 December 2026. **Isolated proposal; production is unchanged. Visual acceptance: HOLD.**

- [Interactive dashboard](index.html)
- [Three original brand concepts and asset downloads](brand.html)
- [Existing-versus-proposed screenshot comparison](comparison.html) and [comparison notes](comparison.md)
- [Icon specimens](icons.html) and [icon inventory](icon-inventory.md)
- [Visual tokens and component decisions](design-system.md), implemented in [tokens.css](tokens.css)
- [Real-browser evidence and limits](verification.md); [machine-readable report](evidence/browser-report.json)
- [M10 recommendations — no implementation started](M10-recommendations.md)

## Run locally

From the repository root:

```powershell
node planning/M09/server.cjs
```

Open [the local preview](http://127.0.0.1:4179/planning/M09/). The server binds to loopback only; this is not publication. It also serves the unchanged current dashboard at `/automated/` for comparison. Stop the server with Ctrl+C. The static preview also opens directly from `index.html`; HTTP is recommended for consistent browser preference storage and testing.

The preview needs no network requests, framework, external fonts or CDN scripts. Its data and assets are local. To rebuild candidates/snapshot using the restored declared development dependencies:

```powershell
node planning/M09/build-preview.cjs
node --test planning/M09/model.test.cjs
node planning/M09/verify-browser.cjs
```

The build writes only inside `planning/M09/`. Its review as-of date is explicitly 9 December 2026. The embedded public source data ends 8 December; this is an offline snapshot, not a live dashboard. Rebuilding after new collection requires reviewing the as-of date and newly available source coverage. Browser checks use a fresh Edge profile and ephemeral local HTTP server; the server/profile are closed afterwards.

## What is real

GitHub observations pass through the M08.3 read-only adapters: 1,260 discovery records and 360 release total/daily records, including unavailable coverage slots. Existing YouTube summary/history is read separately because M08.3 has no YouTube adapter. Provider secrets, private data and financial amounts are not included.

The default 30-day view ends 8 December 2026:

| Measure | Actual scope / interpretation |
|---|---|
| 2,043 downloads | Current cumulative uploaded-asset total across the two existing repositories |
| +289 counter change | Boundary snapshot difference, 8 Nov–8 Dec; not fabricated daily activity or unique users |
| 278 recorded daily downloads | Sum of the 28 valid daily intervals in the selected range; two intervals remain unavailable |
| 199 repository views; 293 clones | Recorded activity across 29 of 30 complete dates; marked partial, not a complete period total |
| 11 stars | Current observed repository total |
| 2,000-download milestone | First observed crossing on 3 December, not an invented exact achievement time |
| Best observed day: 29 downloads | 25 October, across valid adjacent snapshots since tracking began |
| Creator pulse | 824 subscribers, 938,845 views and 499 videos, in independent channel scope |

All displayed analytics are actual public observations or explicitly identified derivations. There are **no illustrative analytics fixtures**. Unknown endpoint health is labeled unknown; no successful collections are inferred from old files. Cloudflare, SEO and uptime remain unconnected. Unresolved project entries can be viewed/pinned but have no activated sources or guessed mappings. Monograms are deliberate project-icon fallbacks.

## What works in the preview

Navigation; global project/period selection; daily, cumulative and seven-day-mean download modes; views/clones discovery toggles; chart point/keyboard inspection and tables; square heatmap selection/arrow keys; milestone and record summaries; real device-local return-visit baselines; dark/light/system themes; compact/comfortable density; collapsed navigation; project pins; brand concept switching and preference reset. Preferences use `automated.m09.preferences.v1` and `automated.m09.visits.v1`, separate from production. Reduced motion follows the device setting.

## Candidate identity

**A — Resonance:** a continuous waveform, compact and creator-friendly. **B — Ascent:** a stepped growth ribbon, the boldest small-size silhouette. **C — Signal A:** an A monogram crossed by a waveform, the working preview default. The default is not an owner selection. The tagline “Your work. In motion.” is also a candidate.

Every concept has a transparent SVG mark, light counterpart, horizontal dark/light wordmarks, SVG favicon, multi-size ICO (16/32/48px), PNGs at 16/32/48/192/512px and a 512px maskable PNG. Assets remain under `assets/brand/{a,b,c}/`; none are installed in production. Wordmarks use system text rather than outlined proprietary fonts. Maskable artwork is inset within the central safe zone.

## Acceptance and stopping point

Edge verified both themes at 1920, 1440, 1024, 768 and 390px, plus the functional controls and fixed heatmap geometry. Native 200% zoom shortcuts did not change headless Edge's zoom. A 720-CSS-pixel / DPR-2 equivalent reflow capture passed, but does **not** substitute for native browser zoom verification. Therefore **visual acceptance remains HOLD**, alongside the required owner design decision.

Owner review: choose/refine A/B/C; approve the rich visual direction and information hierarchy; decide YouTube prominence and type/density preferences; review real-browser evidence and perform the remaining native 200% zoom check. Project mapping/icon questions remain unresolved. No production replacement follows implicitly from viewing or choosing a preview candidate.

No collectors, workflows, historical observations, application mappings or production dashboard files were changed by M09. Earlier uncommitted M08.2/M08.3 changes were preserved. No commit, deployment, publication, private revenue tracking or M10 implementation occurred.
