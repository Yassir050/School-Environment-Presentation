# Design notes

## Look

- **Background:** Dark Forest `#061A13` (`--color-bg`) on the cover; slides 2–18 use the static cover-inspired atmosphere described below.
- **Surfaces:** Soft Liquid Glass, using the existing glass tokens (`--glass-fill-flat`, `--glass-border-outer`, `--glass-blur`). Glass is used only on cards and columns.
- **Accent:** `--color-accent` for headings inside slides. Body text uses `--color-text`.

## Reading sizes

| Role | Declared size | Scope |
|---|---|---|
| Body text | `clamp(18px, 1.4vw, 24px)` | Slides only: `.slide:not(.cover) .t-body` |
| Interface labels | `clamp(18px, 1.2vw, 22px)` | Slides only: `.slide:not(.cover) .t-ui` |
| Navigation buttons and counter | unchanged | Outside `.slide`, not affected |
| Cover school line | unchanged | `.cover` is excluded from the scoped rules |

Inside slides, no text is smaller than 18px. The 14px and 16px values in the mobile block of `typography.css` apply only outside slides, because the scoped rules take precedence.

## Structured content

Each content type has one renderer in `js/ui/content-blocks.js`. Text is written with `textContent`.

| Slide | Content | Renderer | Layout |
|---|---|---|---|
| 2 | `intro`, `sections` | `renderParagraphs`, `renderSections` | Paragraphs, then headed sections separated by a rule |
| 3 | `elements` | `renderTerms` | Term and explanation pairs |
| 7 | `types` | `renderTypes` | Cards |
| 9 | `sections` with `points` | `renderSectionPoints` | Two columns, each with a heading and a list |
| 10 | `challenges` | `renderList` | List |
| 11 | `wasteSorting` | `renderSorting` | Heading and a grid of categories |
| 14 | `stages` | `renderSteps` | Numbered steps in process order |
| 15 | `goals`, `schoolRole` | `renderGoals` | Two lists, no invented headings |

The renderer map and the leaf walker live in `js/core/content.js`.

## Layout

- `body` is a viewport-high column. The slide area (`.app-main`) takes the space above the navigation bar and scrolls by itself.
- The navigation bar is part of the layout, not a floating layer. No slide content is ever under it.
- Each slide starts at its top (`main.js` resets the slide area scroll on render).
- The cover hides the navigation bar and keeps its own rules.

## Protected elements

- The cover (`renderCover`, the `.cover` rules and the Earth scene) is not changed by this design.
- Slides 2–18 have no 3D scenes. Slides 3, 6 and 12 show their original images at their natural aspect ratio.

## Slide atmosphere and glass (slides 2–18)

- Selector: `.stage:has(> [data-slide-id]:not([data-slide-id="slide-01"]))`. The cover (slide 1) never matches it, so the cover keeps its own rules.
- Tokens (defined in `css/app.css`, not in `tokens.css`): `--slide-bg-deep`, `--slide-bg-mid`, `--slide-bg-low`, `--slide-glow-green`, `--slide-glow-forest`, `--slide-glow-blur`, `--slide-card-fill`, `--slide-card-border`, `--slide-card-blur`.
- Ambient light is one static, blurred layer (`::before` on the stage). It contains no content and no motion.
- Glass applies only to content cards (`.content-column`, `.content-card`, `.discussion__scenario`) and to short bullet lists directly under a slide. Text and images are never filtered or blurred.
- Coloured state cards (`.activity__row`, `.media-panel`) keep their own styling.

## Slide layout rules

- Images keep their natural aspect ratio. Only the height is capped (300px desktop, 220px phone), so the width follows the ratio.
- The slide 3 glossary is a two-column grid on wide screens. The same terms in the same order.
- Slides that fit the slide area show without scrolling. Longer slides keep the scroll region, and nothing is hidden under the navigation bar.
- Text stays at 18px or larger. Layout changes never shrink typography to fit.

## Scene scope

- `js/scenes/scene-map.js` maps only slide 1 (`coverEarth`). Slides 3, 6 and 12 lost their individual scenes by approval.
