# School-Environment

Arabic (RTL) classroom presentation on the school environment, pollution, and a plastic recycling initiative.

- **Language:** Arabic only, right-to-left.
- **Length:** 18 slides. Activities are on slides 6, 8, 12 and 16. Slide 18 is the closing slide.
- **Navigation:** the on-screen buttons only. The presentation does not advance by itself. The navigation bar sits below the slide area; the slide area scrolls on its own when a slide is taller than the screen.

## What the project contains

- Vanilla HTML, CSS and JavaScript (ES modules). No build step, no framework, no runtime dependencies.
- Three.js 0.187.0 (MIT), vendored in `vendor/three/`. It loads only on the cover (slide 1). Slides 2–18 show static images and have no 3D scenes.
- Local fonts (Reem Kufi and Cairo, OFL 1.1) and local images. No external requests during playback.

## Running the site

Modules do not load from `file://`. Serve the folder over localhost:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Tests

```bash
npm test
```

Requires Node.js 20 or newer. `npm test` runs `node:test` unit tests in `tests/unit/`. It does not open a browser.

Browser checks are separate and need Playwright with Chromium. They are not part of `npm test`:

```bash
PLAYWRIGHT_MODULE=<path or name of the playwright package> \
COVER_BASELINE_DIR=<folder with baseline.json and cover-<width>.png> \
node tests/browser/run-browser-checks.mjs
```

The browser checks cover: every displayable text reaches the DOM; slide 2 introduction paragraphs; activities (hidden answers before checking, all-correct, all-wrong and mixed cases, repeated checks); navigation and keyboard inactivity; layout at 1280, 1366, 1440, 1920 and 390 px; cover computed styles and masked screenshots against a baseline; WebGL off; reduced motion; console, failed and external requests.

`COVER_BASELINE_DIR` must point to a capture made from the approved version. Without it, the cover check reports that no baseline is available.

## Project layout

- `index.html`: the shell and the navigation bar.
- `js/main.js`: entry point. Loads content, renders one slide, keeps the hash in sync.
- `js/config.js`: slide count and content file locations.
- `js/core/`: state, router, content loading and validation. `content.js` holds the renderable-content contract.
- `js/ui/`: slide rendering (`slide-view.js`), structured content renderers (`content-blocks.js`), image alternative text.
- `js/activities/`: answer state (pure), answer view, discussion view.
- `js/scenes/`: scene map, scene builders and the scene lifecycle.
- `css/`: tokens, base styles, typography, fonts and components.
- `content/`: slide text (`slides.ar.json`) and interface text (`strings.ar.json`).
- `assets/`: images, SVG sources, fonts, favicon. `assets/SOURCES.md` records each asset.
- `vendor/three/`: pinned Three.js build and its licence.
- `tests/unit/`: unit tests. `tests/browser/`: browser checks. `tests/fixtures/`: fingerprints of protected files.
- `design/`: design notes (`DESIGN.md`).

## Text rules

Every text value in `content/slides.ar.json` must have a renderer. `content.js` lists the renderer for each path, and loading fails with a clear error if a new text field has none. Technical fields (`id`, `type`, `number`, `image`, `role`, `answerKey`) are never displayed.

## Dependencies

| Name | Version | Licence | Location |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | `vendor/three/three.module.js`, `vendor/three/three.core.js`, `vendor/three/LICENSE` |

There are no npm dependencies. `package.json` declares only the test script.

## Not included

- Presenter Panel, presenter notes, sound, Presenter Timer, Projector Mode and Auto-Advance.
- Keyboard shortcuts. The arrow, space, Home, End, O, H, F and M keys do nothing.
- Service worker, PWA installation and offline infrastructure.

## Deployment

GitHub Pages is the planned target after local testing and approval. Not configured yet.
