# Visual refinements

The production dashboard and accepted M09 preview remain the visual references. M09.1 retains the brand candidates, navy surfaces, light theme, colored cards, gradients, shadows and fixed square calendar cells. No production CSS or logo was replaced.

Changes in this preview:

- Overview now balances developer, creator and publishing signals. A compact account ribbon, selectable growth chart, project momentum and three milestone bars replace the download-only emphasis.
- YouTube has an equivalent dedicated workspace: colored KPI cards, compact channel chips, metric controls, single-source charts, pace overlays, comparison table and progression cards. Detailed legacy methodology stays in disclosures; missing coverage and source differences remain visible.
- Publishing has an amber content identity; optional Market watch stays independent. Project cards reuse retained thumbnails and monograms with visible qualification for unverified relationships.
- Tracker cards communicate active/available/unconfigured/planned states, source dates and coverage. Local visibility is a preference; future providers have requirements rather than fake connection buttons.
- Shared measure cards, compact search/filters, purposeful selected states, adaptive SVG charts and short activity entries improve visual communication. Exact values and definitions remain accessible by keyboard and disclosure.
- Hover lift is restrained. Focus rings, reduced-motion rules, dark/light themes, compact density and mobile stacking remain supported.

The SVG charts use a date spine shared by data and overlays, gap breaks, separate pace/cumulative units and keyboard inspection. Six comparison series use consistent colored legend entries. Sparse data does not acquire a zero baseline observation.

Review evidence: [dark desktop](evidence/overview-dark-desktop.png), [YouTube desktop](evidence/youtube-dark-desktop.png), [light mobile](evidence/overview-light-mobile.png). These are actual-data screenshots, not final owner visual acceptance. Native 200% browser zoom and final subjective readability approval remain outstanding.

Follow-up visual work needs separate approval: reviewed product-specific logos, verified website associations, customizable overview widgets, command palette, chart export and PWA assets/service worker. The current monograms and candidate Automated identity remain provisional.

## Owner critique follow-up

Navigation now groups Workspace, Analytics and Manage, with a fixed-height desktop rail, independently scrolling links, pinned projects and persistent bottom utilities. Compact breadcrumb/theme/preview controls reduce top-bar clutter. Mobile uses an explicit menu with Escape-to-close and focus restoration. Cross-year scope labels now show both years.

Typography uses self-hosted **Manrope** for interface text and **Space Grotesk** for headlines/numerals. A pinned subset of **Lucide 0.468.0** provides consistently drawn icons; the existing GitHub platform mark is retained. Google Fonts and jsDelivr were used only to acquire assets; rendering makes no external font/icon requests. Font OFL licenses are in `assets/fonts/`; Lucide's license is `ICONS-LICENSE.txt`.

Metric cards share aligned label, value, trend and source rows. Sparklines now show independently scaled recent observations, with gaps preserved; they communicate shape rather than comparable magnitudes between cards. The account ribbon uses compact icon actions.

The Overview explorer owns its source selector and project/period controls. Changing views restores those same controls to the page header without losing listeners/preferences. Charts now use rounded axis intervals, an explicit zero line for net changes, gradient bars/areas, compact coverage badges, a latest-observation readout and pointer/keyboard crosshair inspection. Source methods and exact values remain in disclosures; negative corrections and gaps remain visible. Cumulative and daily units remain separate.

Project momentum uses aligned identity/trend/value/action rows. Creator activity shows five concise signals, with older events disclosed and methodology stated once. The directory gives the two tracked projects full cards and the nine unresolved identities compact tiles, omitting empty metric blocks. No identities or website relationships were activated.

Targeted evidence: [momentum and activity](evidence/polish-momentum-feed.png), [project directory](evidence/polish-projects.png). [Polish regression report](evidence/polish-report.json) covers fonts, control relocation, cross-year labels, inspection, responsive navigation and runtime errors.
