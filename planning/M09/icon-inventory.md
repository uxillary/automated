# Local icon inventory

See [rendered specimens](icons.html). The interface uses one original local outline family: 24-unit viewBox, 1.7-unit strokes, rounded caps/joins and `currentColor`. Actual glyph paths are in `preview.js`; `build-preview.cjs` exports the identical specimen set to `icons-data.js`. No icon library or runtime download is required.

| Interface meaning | Glyph key | Treatment |
|---|---|---|
| Overview | `overview` | Four panel cells |
| Projects | `projects` | Project folder |
| Downloads | `downloads` | Download arrow/tray |
| Repository views | `views` | Eye |
| Clones | `clones` | Duplicated repository-like sheets |
| Stars | `stars` | Outline star |
| Forks | `forks` | Branch nodes; established specimen for future detail UI |
| Website traffic | `web` | Globe; future source, no fabricated metrics |
| Search visibility | `search` | Search lens |
| YouTube | `youtube` | Consistent interface video glyph; provider logo also retained |
| Activity | `activity` | Waveform |
| Milestones/records | `milestone` | Trophy |
| Source health | `health` | Shield/check, always accompanied by actual textual state |
| Settings | `settings` | Gear-like outline |
| Future revenue | `revenue` | Lock; no amounts or authentication claim |
| Pinned project | `pin` | Pin with pressed state |
| Return-visit emphasis | `spark` | Four-point signal |
| Observation time | `clock` | Established auxiliary specimen |

GitHub and YouTube provider SVGs are local copies from **Font Awesome Free 6.7.2**, the same version used by production. Original copyright/license comments and [the package license](assets/providers/LICENSE.txt) are retained. Provider SVGs use CSS monochrome treatment in context; the underlying artwork is unchanged. Brand/provider artwork is not a second general interface icon family.

No reviewed standalone product/application icon assets were identified in this checkout. Website-preview WebPs were not mistaken for application logos. `Ft`, `Mg` and the registry's other monograms are explicit fallbacks, with consistent tinted tile geometry. No inferred project site/repository identity is activated to obtain artwork.

Decorative glyphs use `aria-hidden`. Controls retain visible or accessible names when the sidebar collapses; selected pins expose `aria-pressed`. Project identity text accompanies monograms. Small provider symbols are decorative where the same provider name appears in text.
