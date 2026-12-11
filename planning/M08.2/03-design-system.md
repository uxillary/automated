# Visual design system specification

## Owner clarification — 9 December 2026

The M08.2 preview is **provisionally accepted for information architecture and interaction only**. Its visual styling, text density, palette, surface treatments and draft logo are not approved for production. The existing production dashboard is the primary visual reference for future GUI work. This clarification supersedes the earlier preference for flat monochromatic panels and the prohibition on gradients.

Aim for a visually rich, cohesive personal analytics application that feels rewarding to revisit. Preserve its dark navy character, coloured metric accents, depth and sense of achievement while improving hierarchy and consistency. Avoid an excessively minimalist, monochromatic, flat, corporate or text-heavy result. This document records future direction; it does not authorize a production GUI redesign during **M08.3, the data-foundation milestone**.

## Reference decisions

Use [Vercel's project and timeframe controls](https://vercel.com/docs/analytics/using-web-analytics), [Linear's dashboards](https://linear.app/docs/dashboards), [Plausible's metric selection and comparison model](https://plausible.io/docs/guided-tour), and [Grafana's dashboard guidance](https://grafana.com/files/building-advanced-grafana-dashboards.pdf) as usability and organisation references. They are not strict aesthetic templates, dependencies or proposed purchases. Develop Automated's identity from the current dashboard.

## Existing visual elements to preserve and enhance

The following source-backed inventory is a starting point for the required future visual audit, not a completed browser comparison. Before revising the GUI, inspect these elements in the current rendered dashboard and record what is retained, refined or replaced, with reasons.

| Existing element / evidence | Retain and enhance | Improvement target |
|---|---|---|
| Navy canvas and layered surfaces in `docs/css/modern-stats.css` | Dark navy foundation, surface separation and depth; retain a deliberate light counterpart | Consolidate tokens without neutralising the palette |
| Accent tokens in `docs/css/brand.css` and per-metric colours in `docs/index.html` | Indigo, teal, amber, red and violet metric/series identities | Stable semantic mapping, legible contrast and consistent use across cards/charts |
| `.kpi-card` gradients, shadows, tinted icon tiles and `.kpi-primary` treatment in `docs/index.html` | Visually distinct cards, subtle gradients, dimension and primary-number emphasis | Tighter hierarchy, consistent spacing/alignment and compact comparisons |
| Milestone/progress components and `docs/js/yt-overlays.js` | Progress bars, targets, achievements and recognisable reward cues | Show newly reached milestones and meaningful progress immediately, without lengthy narrative |
| `docs/js/github-patterns.js` and `docs/js/github-releases.js` | Heatmaps, historical activity, records and project comparisons | Keep missing/zero distinctions; add coherent sparklines and comparative views |
| Existing platform icons and project identity slots | Recognisable platforms and authentic project/application identities | Meaningful icon coverage, verified project logos and consistent sizing |

## Visual communication and return-visit experience

Lead with numbers, sparklines, chart series, icons, progress indicators and compact numerical comparisons. Put detailed definitions, methodology and limitations in keyboard/touch-accessible tooltips, disclosures and source-information panels. Keep units, scope and essential context beside the value; a tooltip must not be the only way to understand a metric.

**Important data-quality warnings remain visible.** Missing coverage, stale sources, failed collection, estimates/sampling and incompatible comparisons must be apparent on affected summaries. Disclosures can explain details, but cannot conceal a warning or make unavailable data look like zero.

Make growth, new records, observed milestone crossings and project activity easy to notice on return visits. Use restrained achievement accents, progress changes and optional local “since your last visit” summaries. Do not invent events, imply every increase is beneficial, or add distracting gamification, confetti, streak pressure or constant animation.

Improve navigation/discoverability and allow personalisation through theme, density, pinned projects, preferred metrics and optional visual emphasis. Primary summaries should remain compact and engaging in every configuration.

## Tokens

Use the existing production palette as the starting point below, not the prototype's near-monochrome palette. These are source-derived starting values, not newly contrast-certified final tokens. Final mappings and light-theme accents require browser comparison and explicit visual approval.

| Role | Dark | Light |
|---|---|---|
| Canvas | `#090D18` | `#F4F7FB` |
| Panel | `#111726` | `#FFFFFF` |
| Raised/soft surface | `#151D2F` | `#F6F9FF` |
| Primary text | `#E5E9F1` | `#0F172A` |
| Secondary text | `#9BA7BC` | `#5B6679` |
| Decorative border | `rgba(148,163,184,.22)` | `rgba(15,23,42,.10)` |
| Primary brand accent | `#7C8CFF` | Derive a contrast-safe indigo counterpart |
| Views / secondary accent | `#36C9A0` | Derive a contrast-safe teal counterpart |
| Videos / tertiary accent | `#F5B44C` | Derive a contrast-safe amber counterpart |
| Subscriber / platform accent | `#FF4D5A` | Derive a contrast-safe red counterpart |
| Efficiency / additional series | `#A78BFA` | Derive a contrast-safe violet counterpart |

Use semantic CSS variables, not literal colors within components. Preserve colourful metric indicators and chart series with stable identities; a selected series may be emphasised without desaturating the entire dashboard. Keep brand/metric colours conceptually separate from success/warning/error semantics. Pair status colour with text/icons; avoid green/red “good/bad” on arbitrary traffic changes. Subtle gradients, tinted surfaces, layered backgrounds, restrained shadows and selective highlights are supported where they reinforce hierarchy. Avoid competing effects on every element.

Borders above are decorative; essential controls must have a sufficiently contrasting boundary or fill. Confirm WCAG 2.2 AA: text 4.5:1 (3:1 large text), meaningful graphics/focus 3:1. Light theme is first-class with intentionally designed surfaces, accents and theme-aware chart redraws, not color inversion.

Typography: system UI stack initially, avoiding font network dependencies; optional self-hosted licensed Inter later. Body 14px/1.5, secondary 12–13px/1.5, page title 26px/1.2 at 600 weight, section title 15px/1.4 at 600, primary metric 30px/1.15 at 600. Tabular numerals for metrics/tables. No essential annotations below 12px. Sentence case; metric units never implied by icons.

Spacing uses 4px increments: 4/8/12/16/24/32. Begin with the existing 14–16px card radii and compare compact variants rather than imposing the prototype's flatter geometry. Use consistent controls, badges, borders and restrained card shadows to establish hierarchy. Page max content width 1440px, padding 24–32px, grid gap 16px are layout starting points for browser review. Prefer a small number of meaningful sections over nested cards. Rows approximately 44px standard, optional 36px dense. Hit areas at least 24px per WCAG and preferably 44px for touch.

## Components and behavior

| Component | Required anatomy / states |
|---|---|
| Metric card | Distinct metric accent/icon, prominent scoped value + unit, compact trend/sparkline and period comparison only with a compatible complete baseline; concise source/date and visible coverage warnings. Skeleton, zero, missing, partial, stale and error states; missing is “—” with accessible explanation. |
| Sparkline | One unit and fixed interval; no unlabeled comparison with a different scope; chronological spacing, gaps for missing observations; accessible summary and full values on drill-down. |
| Time-series panel | Title, selected metric, date window, unit-bearing axis, sparse neutral grid, native tooltip, comparison legend, table alternative and source note. Null gaps remain gaps. Cumulative totals and daily increments are separate modes; forecasts dashed and labeled estimates. |
| Heatmap | Monday-first UTC calendar, consistent quantile thresholds per selected metric, text legend for zero/unavailable/activity, roving keyboard focus and accessible date/value. Preserve existing download-pattern logic. |
| Project table | Identity/icon, source-specific metrics, coverage/status and sparkline. Native links/buttons for drill-down; sort buttons with `aria-sort`; do not rank incomplete measurements as zero. |
| Activity item | Event type, project, source, event time and observed time; milestones before baseline are “already reached when tracking began,” not invented achievement dates. |
| Progress / achievement | Visible progress toward a labeled target, latest observed crossing and new-record indicator where supported; colour/icon emphasis with accessible numerical alternatives. Keep reward cues compact and avoid excessive gamification. |
| Health indicator | Icon + textual state, newest successful collection AND newest data date, cadence and safe remediation. A warning must say which source/project is affected. |
| Filters | Visible labels, removable chips, keyboard menus, selected scope beside the title; clearing filters restores an explicit default. Unavailable history never causes silent range substitution. |

Use a consistent interface icon system throughout navigation, summaries, filters and actions; do not mandate replacing the existing Font Awesome library solely to achieve a minimal stroke aesthetic. Compare the current icons with a locally bundled subset or alternative before selecting a family. Starting sizes: 16px navigation, 18px controls, with larger tinted metric icons where useful. Keep decorative icons hidden from assistive technology; icon-only buttons need names and tooltips. Provider marks and project-specific logos/application icons retain recognisable identities and use verified approved assets and license attribution. A project monogram is an explicit temporary fallback, not an invented official product logo.

## Automated identity and icon pipeline

Develop Automated's own SVG logo, favicon and application icon in harmony with the existing navy/coloured palette. The prototype's open-frame “A”, violet accent and **Portfolio intelligence** descriptor are unapproved exploration only; provisional architecture acceptance does not approve a brand concept. Compare future mark proposals alongside the current header/platform/project identities and at favicon size before owner selection.

After approval, maintain one repo-native `logo.svg` source using viewBox `0 0 32 32`, no external resources/scripts/fonts. Derive monochrome and theme variants, SVG favicon, 16/32px ICO/PNG fallbacks, 180px Apple touch icon, 192/512px PWA icons and a maskable 512px icon with safe-zone padding. Use deterministic rasterization, a documented generation command and visual checks at 16px. Add manifest/theme-color only when installing a PWA is an agreed feature; avoid a service worker caching stale metric JSON by default. No production logo/icon pipeline is added in M08.2.

## Responsive and accessible composition

At ≥1200px: sidebar 208px, four KPI columns, trend/project summary 2:1. At 768–1199px: compact rail with names still discoverable, two KPI columns, full-width trend. Below 768px: visible compact navigation, stacked header and filters, two KPI columns until 420px then one; charts keep at least 220px height. Tables scroll within a labeled region or switch to cards; no page-level horizontal overflow at 320px. Keep source dates and coverage visible on mobile.

Include skip link, one h1, main/nav landmarks, correct language, keyboard focus restoration after navigation, visible focus, polite filter-result announcements and no excessive live regions. Provide actual data tables for charts. Theme and filter menus must work at 200% zoom and with keyboard alone. Support subtle, purposeful animations and microinteractions for selection, drill-down, trend updates and newly observed achievements. Keep motion brief, interruptible and nonessential; avoid looping effects, delayed access to values or distracting count-up sequences. Honor reduced motion and let users reduce visual effects. Persistent theme applies before first paint to avoid flashes. Empty states explain the next owner action, never simulate a connected source.

The preview is intentionally dependency-free and uses inline SVG charts to remain a standalone file. Future production may retain Chart.js, pinned to a reviewed version and hidden behind a reusable chart adapter; adopting a frontend framework is not necessary for this milestone.

## Future visual acceptance gate

Before any production dashboard replacement:

1. Audit the existing rendered visual elements worth retaining, including cards, accents, gradients, icons, progress, milestones, heatmaps and historical charts.
2. Compare current and proposed screens side by side at matching scopes, date ranges and viewport sizes; explain retained/refined/replaced elements and verify functional parity.
3. Produce a high-fidelity preview with actual available public/safely approved data where feasible. Preserve missing-data states and provenance; clearly label any illustrative fallback. Never include private business data or credentials.
4. Demonstrate dark and light themes, including chart colours, depth, empty states and visible data-quality warnings.
5. Verify desktop and mobile layouts in a real browser, including keyboard/touch interactions, overflow, zoom, contrast, reduced motion and personalisation. Record evidence and limitations; source-only or DOM-stub checks do not satisfy this gate.
6. Obtain **explicit owner approval of the visual revision before replacing production**. Architecture acceptance is not visual approval.

This gate belongs to a separately approved GUI milestone after the data foundation. Do not begin the production GUI redesign or treat visual follow-up as additional M08.3 scope. The existing M08.2 HTML remains an architecture/interaction reference, not a high-fidelity visual target.
