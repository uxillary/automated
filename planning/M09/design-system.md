# M09 visual specification

## Reference hierarchy and retained character

The current production dashboard is the aesthetic source. Its navy canvas, tinted metric indicators, surface depth, Chart.js colour personality, milestones/progress, records, calendar, return-visit summary and platform identities were inspected in the rendered browser and retained conceptually. M08.2 supplies organisation and interaction intent. Vercel/Linear/Plausible/Grafana remain usability references; no external aesthetic was copied into a generic monochrome panel system.

## Candidate tokens

Implemented in `tokens.css`; candidate values require owner approval.

| Role | Dark | Light |
|---|---|---|
| Canvas | `#090D18` | `#F0F4FC` |
| Panel / elevated surface | `#111A2C` / `#151F35` | `#FFFFFF` / `#EAF0FB` |
| Primary / secondary text | `#EAF0FC` / `#A4B3CF` | `#192640` / `#526582` |
| Violet / indigo | `#AD9BFF` / `#8A9CFF` | `#7049CD` / `#485DC2` |
| Cyan / teal | `#67DCED` / `#54D4AD` | `#087B8B` / `#14785B` |
| Achievement amber | `#F4C374` | `#875800` |
| Creator accent | `#FF8D9E` | `#B53951` |
| Radius / gap | 16px / 16px | Same geometry |
| Comfortable density | 25px panel padding, 22px gap, 44px control height | Same geometry |

Use violet for Automated/download emphasis; cyan for repository views; teal for clones; amber for stars/achievements; creator red for YouTube. Status meaning always includes text. Primary values use tabular numerals. Body is 14px system UI, headings 15–30px, metrics 30–37px; compact secondary labels vary from 10–12px. Small secondary type and owner density preference remain acceptance decisions; no WCAG conformance is claimed from these checks.

Surfaces combine restrained radial tints, navy gradients, tinted icon tiles, thin boundaries and soft shadows. The main metric has stronger emphasis than its peers. Panels no longer stretch to match an unrelated column's height; stacked panels provide useful content rather than empty surface. No count-up, confetti, XP, artificial badges or looping animation. Selection, progress and sidebar transitions are brief and disabled under reduced motion.

## Chart grammar

| Visual | Use and integrity rule |
|---|---|
| Daily bars | Actual adjacent-snapshot release deltas. A zero is a small zero mark; null is a gap, not a zero bar. |
| Cumulative line + subtle area | Actual counter snapshots. Axis may follow the observed range; ticks remain visible. No interpolation over missing dates. |
| Seven-day mean | Seven complete consecutive calendar-date deltas only; unavailable when any required input is absent. |
| Sparklines | Real metric series with broken segments at gaps. Supporting summary only; chart/table inspection provides exact values. |
| Project comparison | Scoped cumulative counts and recorded activity with coverage. Shared physical resource IDs are deduplicated. |
| Distribution bars | Share of the actual cumulative tracked-asset total, with exact count and percent labels. Not audience composition. |
| Milestone progress | Observed cumulative value toward a clearly stated numerical threshold. Crossings are first-observed dates; pre-baseline crossings are not assigned dates. |
| Calendar | Monday-first UTC slots, **12 × 12px cells, 4px gaps** in all densities. Four positive intensity bands relative to the selected range, zero fill and a distinct unavailable hatch. Fixed/min/max geometry and padding overrides isolate cells from global buttons. |

SVG plots use the actual available column width, preserving readable label sizes on mobile. All charts support a data disclosure; the main SVG responds to left/right/Home/End, and pointer selection updates an adjacent inspection readout. Heatmaps use a roving tab stop and arrow keys. Unknown data stays unavailable throughout tooltips, tables and derived summaries.

## Composition and preferences

The overview prioritises downloads and discovery, with milestones and source signals beside the main chart, project rows beneath, then calendar/activity/distribution and independent creator scope. Desktop uses a compact sidebar and two content columns; tablets/mobile collapse to stacked content and scrollable compact navigation. Each theme has intentional accents and surfaces rather than inversion.

Project/range controls apply to compatible metrics. YouTube remains explicitly independent of project scope. Pins, density, theme, sidebar state and candidate identity persist in separate preview storage. Tooltips/disclosures hold methodology; incomplete coverage, source dates and unknown health remain visible. Production keys and authenticated data are never read.

## Identity and raster rules

Three original code-native SVG candidates are generated from simple geometry, not stock marks or emojis. Small icons use a navy tile and the same violet/indigo/cyan identity; light UI uses darker standalone mark variants. PNG and ICO outputs are deterministic Sharp rasterizations of the SVG source. Maskable artwork is scaled/inset on an opaque full-bleed background. No production favicon, web manifest or service worker is added.

The wordmark's system-font text is editable. Outline production wordmarks only after selecting the identity and confirming final font/weight. Provider marks remain separate from Automated's identity; project monograms are fallbacks until verified artwork exists.
