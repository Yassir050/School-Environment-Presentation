# 🌱 School Environment Presentation

An interactive, Arabic RTL classroom presentation exploring the school environment, environmental pollution, and the importance of plastic recycling.

The project combines a clean presentation interface, structured educational content, interactive classroom activities, and a dedicated plastic recycling process.

## ✨ Overview

- **Language:** Arabic (RTL).
- **Slides:** 18.
- **Presentation format:** Interactive, browser-based slideshow.
- **Navigation:** On-screen navigation controls.
- **Content:** Environmental awareness, pollution, recycling, and classroom activities.
- **Technology:** Vanilla HTML, CSS, and JavaScript.

### Presentation Structure

- **Slides 1–5:** Introduction to the school environment and environmental topics.
- **Slide 6:** Interactive classroom activity.
- **Slides 7–11:** Environmental awareness and related topics.
- **Slide 12:** Interactive classroom activity.
- **Slides 13–15:** Plastic recycling initiative and process.
- **Slide 16:** Interactive classroom activity.
- **Slides 17–18:** Final content and closing slide.

Additional activities are included on slides 8. Slide 18 is the closing slide.

## 🎯 Key Features

- **Arabic RTL interface:** Designed specifically for Arabic educational content.
- **Interactive navigation:** Move between slides using the on-screen controls.
- **Independent slide scrolling:** Long slides scroll within their own presentation area.
- **Manual presentation control:** Slides do not advance automatically.
- **Interactive activities:** Classroom questions with answer-checking functionality.
- **Plastic recycling process:** A visual explanation of the recycling journey, from collection and sorting to reprocessing and new products.
- **Locally hosted assets:** Images and fonts are stored within the project.
- **Lightweight architecture:** No framework or application build step is required.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Presentation structure |
| CSS3 | Layout, styling, and animations |
| JavaScript (ES Modules) | Application logic and slide rendering |
| Three.js 0.187.0 | 3D cover experience |
| JSON | Slide content and interface text |
| Python HTTP Server | Local development server |
| Node.js | Automated unit testing |

### Three.js

Three.js 0.187.0 is vendored locally under `vendor/three/` and is loaded only on the cover slide (slide 1).

Slides 2–18 use static visual assets without additional 3D scenes.

## 🚀 Getting Started

### Prerequisites

- Python 3
- Node.js 20 or newer (for running tests)

### 1. Clone the repository

```bash
git clone https://github.com/Yassir050/School-Environment-Presentation.git
cd School-Environment-Presentation
```

### 2. Start the local server

JavaScript ES modules cannot be loaded directly through `file://`. Run the project using a local HTTP server:

```bash
python -m http.server 8000
```

On Windows, you can also use:

```powershell
py -m http.server 8000
```

### 3. Open the presentation

Visit:

```text
http://localhost:8000
```

The presentation will open in your browser.

## 🧪 Testing

The project includes automated unit tests and separate browser checks.

### Unit Tests

Run:

```bash
npm test
```

This executes the Node.js test suite using `node:test` from:

```text
tests/unit/
```

Requirements: Node.js 20 or newer.

The unit tests validate:

- Slide structure and content.
- Activity logic and answer checking.
- Answer visibility and correctness states.
- Content rendering coverage.
- Protected project files.
- Runtime module constraints.
- External dependency restrictions.

### Browser Checks

Browser checks are maintained separately and require Playwright with Chromium.

They are not included in `npm test`.

Run:

```bash
PLAYWRIGHT_MODULE=<path-or-package-name> \
COVER_BASELINE_DIR=<path-to-approved-baseline> \
node tests/browser/run-browser-checks.mjs
```

The browser checks cover:

- Text rendering and DOM content.
- Introduction paragraphs and slide structure.
- Interactive activity states.
- Navigation and keyboard inactivity.
- Responsive layouts at 390, 1280, 1366, 1440, and 1920 pixels.
- Cover styles and screenshot comparison.
- WebGL behavior and reduced-motion settings.
- Console errors and failed or external requests.

`COVER_BASELINE_DIR` must contain the approved `baseline.json` and corresponding cover screenshots.

Without an approved baseline, the cover comparison cannot be completed.

## 📁 Project Structure

```text
School-Environment-Presentation/
│
├── .github/
│   └── workflows/        # GitHub automation
│
├── assets/
│   ├── img/              # Presentation images
│   ├── fonts/            # Local font assets
│   └── SOURCES.md        # Asset sources and licenses
│
├── content/
│   ├── slides.ar.json    # Arabic slide content
│   └── strings.ar.json   # Arabic interface strings
│
├── css/
│   ├── style.css         # Main stylesheet
│   └── app.css           # Application styling
│
├── design/
│   └── DESIGN.md         # Design documentation
│
├── js/
│   ├── main.js           # Application entry point
│   ├── config.js         # Application configuration
│   ├── core/             # State, routing, and content logic
│   ├── ui/               # Slide and content rendering
│   ├── activities/       # Interactive activity logic
│   └── scenes/           # 3D scene management
│
├── tests/
│   ├── unit/             # Unit tests
│   ├── browser/          # Browser checks
│   └── fixtures/         # Protected file fingerprints
│
├── vendor/
│   └── three/            # Local Three.js distribution
│
├── index.html
├── package.json
└── README.md
```

## 📝 Content Architecture

Presentation content is stored separately from the application logic.

- `content/slides.ar.json` contains the Arabic slide content.
- `content/strings.ar.json` contains interface labels and messages.
- `js/core/content.js` defines the renderable-content contract.

Every displayable text field must have a corresponding renderer.

If a new text field is added without a registered renderer, content validation reports an error.

Technical fields such as `id`, `type`, `number`, `image`, `role`, and `answerKey` are not displayed as presentation text.

## 📦 Dependencies & Licenses

The project has no npm runtime dependencies.

| Dependency | Version | License | Location |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | `vendor/three/` |
| Reem Kufi | Local font | OFL 1.1 | `assets/` |
| Cairo | Local font | OFL 1.1 | `assets/` |

`package.json` contains the test script only.

Third-party asset sources and licensing information are documented in `assets/SOURCES.md`.

## 🚫 Current Scope

The following features are not part of the current presentation:

- Presenter Panel and presenter notes.
- Presenter Timer.
- Projector Mode.
- Automatic slide advancement.
- Keyboard navigation shortcuts.
- Sound and audio playback.
- Service worker and PWA installation.
- Offline infrastructure.

The arrow keys, Space, Home, End, O, H, F, and M do not trigger presentation actions.

## 🌐 Deployment

GitHub Pages is the intended hosting platform.

Deployment configuration is maintained separately from the local development workflow. Check the repository's GitHub Actions and Pages settings for the current deployment status.

## 📄 License

Project-specific source code, presentation content, and original assets are maintained in this repository.

Third-party libraries, fonts, and assets remain subject to their respective licenses. See `assets/SOURCES.md` and the relevant license files for details.

---

**School Environment Presentation**  
*Learn about our environment. Understand the challenges. Take action.* 🌍
