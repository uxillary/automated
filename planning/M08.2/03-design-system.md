# Visual design system specification

## Reference decisions

Use [Vercel's project and timeframe controls](https://vercel.com/docs/analytics/using-web-analytics) for a persistent scope bar; [Linear's dashboards](https://linear.app/docs/dashboards) for a quiet compact shell and chart/table hierarchy; [Plausible's metric selection and comparison model](https://plausible.io/docs/guided-tour) for a readable primary trend; and [Grafana's dashboard guidance](https://grafana.com/files/building-advanced-grafana-dashboards.pdf) for grouping and restrained color. These are interaction/design references, not dependencies or a proposal to purchase those products. Keep Automated's own identity.

## Tokens

| Role | Dark | Light |
|---|---|---|
| Canvas | `#0B0D10` | `#F6F7F9` |
| Sidebar/panel | `#111419` | `#FFFFFF` |
| Raised/hover | `#191D24` | `#EEF1F5` |
| Primary text | `#EEF1F6` | `#18202D` |
| Secondary text | `#A3ADBC` | `#566173` |
| Decorative border | `#2A303A` | `#D9DEE7` |
| Active series / focus | `#A7A0FF` | `#5546C6` |
| Success | `#72D3AF` | `#146B4A` |
| Warning | `#E9C276` | `#785000` |
| Error | `#F2949D` | `#A92D42` |

Use semantic CSS variables, not literal colors within components. Borders above are decorative; essential controls must have a sufficiently contrasting boundary or fill. Confirm WCAG 2.2 AA: text 4.5:1 (3:1 large text), meaningful graphics/focus 3:1. Reserve color for a selected series or semantic status. Pair status color with text/icons; avoid green/red “good/bad” on arbitrary traffic changes. No gradients or glow in production cards. Light theme is first-class with theme-aware chart redraws, not color inversion.

Typography: system UI stack initially, avoiding font network dependencies; optional self-hosted licensed Inter later. Body 14px/1.5, secondary 12–13px/1.5, page title 26px/1.2 at 600 weight, section title 15px/1.4 at 600, primary metric 30px/1.15 at 600. Tabular numerals for metrics/tables. No essential annotations below 12px. Sentence case; metric units never implied by icons.

Spacing uses 4px increments: 4/8/12/16/24/32. Panel radius 10px, control 6px, badges 4px. Panel border 1px; minimal shadow on menus only. Page max content width 1440px, padding 24–32px, grid gap 16px. Prefer a small number of meaningful sections over nested cards. Rows approximately 44px standard, optional 36px dense. Hit areas at least 24px per WCAG and preferably 44px for touch.

## Components and behavior

| Component | Required anatomy / states |
|---|---|
| Metric card | Unit + scoped value, period change only with compatible complete baseline, source + through date, coverage; skeleton, zero, missing, partial, stale and error states. Missing is “—” with explanation. |
| Sparkline | One unit and fixed interval; no unlabeled comparison with a different scope; chronological spacing, gaps for missing observations; accessible summary and full values on drill-down. |
| Time-series panel | Title, selected metric, date window, unit-bearing axis, sparse neutral grid, native tooltip, comparison legend, table alternative and source note. Null gaps remain gaps. Cumulative totals and daily increments are separate modes; forecasts dashed and labeled estimates. |
| Heatmap | Monday-first UTC calendar, consistent quantile thresholds per selected metric, text legend for zero/unavailable/activity, roving keyboard focus and accessible date/value. Preserve existing download-pattern logic. |
| Project table | Identity/icon, source-specific metrics, coverage/status and sparkline. Native links/buttons for drill-down; sort buttons with `aria-sort`; do not rank incomplete measurements as zero. |
| Activity item | Event type, project, source, event time and observed time; milestones before baseline are “already reached when tracking began,” not invented achievement dates. |
| Health indicator | Icon + textual state, newest successful collection AND newest data date, cadence and safe remediation. A warning must say which source/project is affected. |
| Filters | Visible labels, removable chips, keyboard menus, selected scope beside the title; clearing filters restores an explicit default. Unavailable history never causes silent range substitution. |

Use one stroke icon family, preferably a locally bundled Lucide subset (16px navigation, 18px controls, 1.75–2px stroke). Keep decorative icons hidden from assistive technology; icon-only buttons need names and tooltips. Existing Font Awesome can remain during staged migration. Provider marks use approved brand assets and license attribution; a project monogram is explicitly a fallback, not an invented official product logo.

## Automated identity and icon pipeline

Proposed mark: a compact open-frame “A” made from two rising rails and a crossbar, suggesting tracked change without imitating a provider mark. Wordmark **Automated**, product descriptor **Portfolio intelligence**. Neutral mark with one violet accent. Preview includes a draft SVG concept; owner review is required before treating it as the brand.

After approval, maintain one repo-native `logo.svg` source using viewBox `0 0 32 32`, no external resources/scripts/fonts. Derive monochrome and theme variants, SVG favicon, 16/32px ICO/PNG fallbacks, 180px Apple touch icon, 192/512px PWA icons and a maskable 512px icon with safe-zone padding. Use deterministic rasterization, a documented generation command and visual checks at 16px. Add manifest/theme-color only when installing a PWA is an agreed feature; avoid a service worker caching stale metric JSON by default. No production logo/icon pipeline is added in M08.2.

## Responsive and accessible composition

At ≥1200px: sidebar 208px, four KPI columns, trend/project summary 2:1. At 768–1199px: compact rail with names still discoverable, two KPI columns, full-width trend. Below 768px: visible compact navigation, stacked header and filters, two KPI columns until 420px then one; charts keep at least 220px height. Tables scroll within a labeled region or switch to cards; no page-level horizontal overflow at 320px. Keep source dates and coverage visible on mobile.

Include skip link, one h1, main/nav landmarks, correct language, keyboard focus restoration after navigation, visible focus, polite filter-result announcements and no excessive live regions. Provide actual data tables for charts. Theme and filter menus must work at 200% zoom and with keyboard alone. Honor reduced motion; transitions ≤150ms and no initial count-up animations. Persistent theme applies before first paint to avoid flashes. Empty states explain the next owner action, never simulate a connected source.

The preview is intentionally dependency-free and uses inline SVG charts to remain a standalone file. Future production may retain Chart.js, pinned to a reviewed version and hidden behind a reusable chart adapter; adopting a frontend framework is not necessary for this milestone.
