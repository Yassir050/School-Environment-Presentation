# School Environment Presentation 🌿

An interactive, Arabic RTL classroom presentation exploring the school environment, pollution, environmental responsibility, and a plastic recycling initiative.

The project is built with **vanilla HTML, CSS, and JavaScript**, featuring a cinematic 3D Earth experience on the cover and a structured 18-slide educational presentation.

## ✨ Project Overview

| Feature | Details |
|---|---|
| Language | Arabic |
| Layout | Right-to-left (RTL) |
| Slides | 18 |
| Activities | Slides 6, 8, 12, and 16 |
| Closing slide | Slide 18 |
| Navigation | On-screen controls only |
| 3D experience | Three.js on the cover only |
| Architecture | Vanilla HTML, CSS, and JavaScript |

### Presentation Features

- An immersive cover featuring a Three.js 3D Earth scene.
- Structured educational content across 18 slides.
- Interactive classroom activities and exercises.
- Arabic typography using locally hosted fonts.
- Responsive layouts for desktop and mobile screens.
- A dedicated navigation bar below the presentation area.
- Independent slide scrolling when content exceeds the available height.
- No automatic slide transitions or playback.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Presentation structure |
| CSS3 | Layout, styling, and responsive design |
| JavaScript ES Modules | Application logic and interactions |
| Three.js 0.187.0 | 3D Earth cover experience |
| Node.js | Running the test suite |

**No build step, frontend framework, or runtime npm dependencies are required.**

Three.js is included locally in `vendor/three/` under its MIT license. It is loaded only on the cover slide. Slides 2–18 use static images and do not initialize 3D scenes.

Fonts and images are stored locally. The presentation makes no external network requests during playback.

## 🚀 Getting Started

### Requirements

- Python 3
- A modern web browser

Node.js 20 or newer is additionally required to run the unit tests.

### Run Locally

The project uses JavaScript ES modules, which do not work correctly when opened directly through `file://`.

Start a local HTTP server from the project root:

```bash
python -m http.server 8000
```

Open the following address in your browser:

```text
http://localhost:8000
```

## 🧪 Testing

### Unit Tests

Run the unit test suite using:

```bash
npm test
```

This executes the tests using Node.js `node:test` and covers the files in `tests/unit/`.

**Requirements:** Node.js 20 or newer.

The unit test command does not launch a browser.

### Browser Checks

Browser checks are maintained separately and require Playwright with Chromium.

```bash
PLAYWRIGHT_MODULE=<path-or-package-name> \
COVER_BASELINE_DIR=<path-to-approved-baseline> \
node tests/browser/run-browser-checks.mjs
```

The browser checks cover:

- Rendering of all displayable text.
- Introduction content on slide 2.
- Activity answer visibility and scoring.
- Correct, incorrect, and mixed-answer scenarios.
- Repeated answer checking.
- Navigation behavior and keyboard inactivity.
- Responsive layouts at 1280, 1366, 1440, 1920, and 390 pixels.
- Cover computed styles and masked screenshots.
- WebGL-disabled behavior.
- Reduced-motion preferences.
- Browser console errors.
- Failed and external network requests.

**Cover baseline:** `COVER_BASELINE_DIR` must point to a directory containing `baseline.json` and the corresponding `cover-<width>.png` reference images, captured from the approved version. Without this baseline, the cover comparison cannot be completed.

## 📁 Project Structure

```text
School-Environment/
│
├── index.html
├── README.md
├── package.json
│
├── assets/
│   ├── fonts/
│   ├── icons/
│   ├── img/
│   └── SOURCES.md
│
├── content/
│   ├── slides.ar.json
│   └── strings.ar.json
│
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── typography.css
│   ├── fonts.css
│   ├── app.css
│   └── style.css
│
├── design/
│   └── DESIGN.md
│
├── js/
│   ├── main.js
│   ├── config.js
│   ├── activities.js
│   ├── navigation.js
│   ├── scenes.js
│   ├── slides.js
│   │
│   ├── activities/
│   ├── core/
│   ├── scenes/
│   └── ui/
│
├── tests/
│   ├── unit/
│   ├── browser/
│   └── fixtures/
│
└── vendor/
    └── three/
```

### Core Directories

| Directory | Responsibility |
|---|---|
| `assets/` | Local images, fonts, icons, and asset sources |
| `content/` | Arabic slide content and interface strings |
| `css/` | Design tokens, typography, layouts, and component styles |
| `design/` | Design documentation |
| `js/activities/` | Activity state and rendering |
| `js/core/` | Application state, routing, and content validation |
| `js/scenes/` | Three.js scene definitions and lifecycle |
| `js/ui/` | Slide rendering and content components |
| `tests/` | Unit tests, browser checks, and protected-file fixtures |
| `vendor/three/` | Locally hosted Three.js distribution |

## 🧩 Application Architecture

The application uses native JavaScript ES modules without a framework.

- **`index.html`** — Application shell and navigation interface.
- **`js/main.js`** — Entry point, content loading, slide rendering, and URL hash synchronization.
- **`js/config.js`** — Slide count and content file locations.
- **`js/core/content.js`** — Content validation and renderable-content contract.
- **`js/core/state.js`** — Application state.
- **`js/core/router.js`** — Navigation and routing.
- **`js/ui/slide-view.js`** — Slide rendering.
- **`js/ui/content-blocks.js`** — Structured content rendering.
- **`js/activities/answer-state.js`** — Pure activity answer-state logic.
- **`js/activities/answer-view.js`** — Interactive answer activity rendering.
- **`js/activities/discussion-view.js`** — Discussion activity rendering.
- **`js/scenes/`** — Scene mapping, construction, and lifecycle management.

## 📝 Content Rules

The project uses a structured content system to ensure that every displayable text value has a corresponding renderer.

- All slide content is stored in `content/slides.ar.json`.
- Interface strings are stored in `content/strings.ar.json`.
- `js/core/content.js` defines the renderer contract for content paths.
- Loading fails with a clear error if a new displayable text field does not have a registered renderer.
- Technical fields are not displayed as presentation text.

Technical fields include:

`id`, `type`, `number`, `image`, `role`, and `answerKey`.

## 📦 Dependencies and Licenses

The project has no npm runtime dependencies.

| Dependency | Version | License | Location |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | `vendor/three/` |
| Cairo | Variable font | SIL Open Font License 1.1 | `assets/fonts/` |
| Reem Kufi | Variable font | SIL Open Font License 1.1 | `assets/fonts/` |

Third-party asset references and sources are documented in `assets/SOURCES.md`.

## 🚫 Scope and Limitations

The following features are intentionally not included:

- Presenter Panel and presenter notes.
- Sound and audio controls.
- Presenter Timer.
- Projector Mode.
- Automatic slide advancement.
- Keyboard shortcuts.
- Service worker and PWA installation.
- Offline infrastructure.

The arrow keys, Space, Home, End, O, H, F, and M keys do not control the presentation.

## 🌐 Deployment

**Planned deployment target:** GitHub Pages.

Deployment has not yet been configured. The project is intended to undergo local testing and approval before publication.

---

<p align="center">
  **School Environment Presentation** 🌱

  An educational experience promoting environmental awareness and responsibility.
</p>
