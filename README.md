# 🌿 School Environment Presentation

### Protecting Our School Environment, Building a Better Future

<p align="center">
  <img src="./assets/img/school-logo.png" width="110" alt="School Environment Logo">
</p>

<p align="center">
  <strong>An Interactive Educational Presentation About Environmental Awareness and Responsibility.</strong>
</p>

<p align="center">
  🌍 Environment · ♻️ Recycling · 🌱 Sustainability · 🏫 Education
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-School%20Environment-10b981?style=for-the-badge" alt="Project">
  <img src="https://img.shields.io/badge/Slides-18-059669?style=for-the-badge" alt="18 Slides">
  <img src="https://img.shields.io/badge/Language-Arabic-16a34a?style=for-the-badge" alt="Arabic">
  <img src="https://img.shields.io/badge/Layout-RTL-0d9488?style=for-the-badge" alt="RTL">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-Structure-orange?style=for-the-badge&logo=html5" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-Design-blue?style=for-the-badge&logo=css3" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-ES%20Modules-yellow?style=for-the-badge&logo=javascript" alt="JavaScript">
  <img src="https://img.shields.io/badge/Three.js-3D%20Experience-black?style=for-the-badge&logo=threedotjs" alt="Three.js">
  <img src="https://img.shields.io/badge/Dependencies-No%20Runtime%20Dependencies-22c55e?style=for-the-badge" alt="No Runtime Dependencies">
</p>

<p align="center">
  <a href="https://github.com/Yassir050/School-Environment-Presentation">
    <strong>📂 Source Code</strong>
  </a>
  &nbsp; • &nbsp;
  <a href="https://github.com/Yassir050/School-Environment-Presentation/issues">
    <strong>🐛 Report an Issue</strong>
  </a>
</p>

---

## 🌱 About the Project

**School Environment Presentation** is an interactive educational project designed to raise awareness about the importance of protecting the school environment and its surroundings.

Through an engaging 18-slide Arabic presentation, the project explores environmental challenges, different forms of pollution, responsible behavior, and practical ways to contribute to a cleaner and healthier school environment.

It combines educational storytelling, interactive classroom activities, modern visual design, and a Three.js-powered 3D cover experience.

### 🎯 Project Mission

To encourage students to understand their environmental responsibilities, recognize the impact of pollution, and actively participate in protecting their school surroundings.

## ✨ Key Features

| Feature | Description |
|---|---|
| 🌍 3D Earth Cover | Immersive Three.js experience on the opening slide |
| 📚 18 Educational Slides | Structured educational content in Arabic |
| ♻️ Interactive Activities | Classroom activities on slides 6, 8, 12, and 16 |
| 🎨 Dark Forest Design | Modern visual identity inspired by nature |
| 🧊 Glass-Inspired UI | Refined interface elements and visual styling |
| 🇲🇦 Arabic RTL Interface | Fully Arabic, right-to-left presentation |
| 🖼️ Local Visual Assets | Locally stored images, icons, and fonts |
| 📱 Responsive Layout | Adapted to desktop and mobile screen sizes |
| 🧭 Slide Navigation | On-screen navigation controls |
| 📜 Independent Scrolling | Long slides scroll independently of the navigation bar |
| ⚡ Lightweight Architecture | Native web technologies without a frontend framework |

## ♻️ Educational Content

The presentation covers several important environmental topics:

1. **Introduction** — Understanding the school environment and its importance.
2. **Environmental Awareness** — Recognizing our responsibility toward our surroundings.
3. **Pollution** — Exploring different types and their effects.
4. **School Cleanliness** — Understanding the importance of a clean educational space.
5. **Environmental Protection** — Discovering responsible habits and positive actions.
6. **Recycling** — Learning about waste separation and material reuse.
7. **Environmental Activities** — Applying knowledge through interactive classroom exercises.
8. **Conclusion** — Encouraging sustainable habits and collective responsibility.

*The educational material is distributed across 18 presentation slides.*

## 🎮 Interactive Activities

The presentation includes four dedicated activity slides:

| Slide | Activity |
|---|---|
| 6 | Interactive classroom activity |
| 8 | Interactive educational quiz |
| 12 | Interactive recycling activity |
| 16 | Interactive true-or-false activity |

These activities are designed to reinforce the educational content and encourage student participation.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Presentation structure |
| CSS3 | Visual design, layouts, and responsive styling |
| JavaScript ES Modules | Application logic and interactions |
| Three.js 0.187.0 | 3D Earth cover experience |
| Cairo | Arabic typography |
| Reem Kufi | Arabic display typography |
| Node.js | Unit testing environment |
| Playwright | Separate browser-check infrastructure |

The project uses native HTML, CSS, and JavaScript without a frontend framework, build system, or runtime npm dependencies.

Three.js is included locally under `vendor/three/` and is used only on the cover slide.

## 🧊 3D Cover Experience

The opening slide features a Three.js-powered 3D Earth experience.

The 3D scene is intentionally limited to the cover slide to keep the remaining educational slides focused on their content and static visual assets.

- Three.js version: `0.187.0`
- Distribution: Locally hosted
- License: MIT
- Location: `vendor/three/`

Slides 2–18 do not initialize 3D scenes.

## 🎨 Design Philosophy

The visual identity is inspired by natural environments and modern interface design.

### Design Direction

- **Dark Forest:** Deep, nature-inspired visual atmosphere.
- **Emerald Accents:** Green tones associated with sustainability.
- **Glass-Inspired Components:** Subtle transparency and layered surfaces.
- **Arabic Typography:** Local Cairo and Reem Kufi fonts.
- **Visual Consistency:** Consistent components and spacing across slides.
- **Responsive Experience:** Layout adaptation for different screen sizes.

## 📂 Project Structure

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

## 🏗️ Application Architecture

The project follows a modular architecture based on native JavaScript ES modules.

| File / Directory | Responsibility |
|---|---|
| `index.html` | Application shell and navigation interface |
| `js/main.js` | Application entry point and slide rendering |
| `js/config.js` | Presentation configuration |
| `js/core/` | State management, routing, and content validation |
| `js/ui/` | Slide rendering and structured content components |
| `js/activities/` | Activity state and rendering |
| `js/scenes/` | Three.js scene construction and lifecycle |
| `content/` | Arabic slide content and interface strings |
| `css/` | Design tokens, typography, layouts, and styling |
| `tests/` | Unit tests and browser-check infrastructure |
| `vendor/` | Locally hosted third-party libraries |

### Content Validation

The presentation uses a structured content-rendering contract.

- Slide content is stored in `content/slides.ar.json`.
- Interface strings are stored in `content/strings.ar.json`.
- `js/core/content.js` defines which content fields can be rendered.
- Loading fails with a clear error when a new displayable text field has no registered renderer.
- Technical fields such as `id`, `type`, `number`, `image`, `role`, and `answerKey` are not displayed as presentation text.

## 🚀 Getting Started

### Requirements

- Python 3
- A modern web browser
- Node.js 20 or newer for unit tests

### 1. Clone the Repository

```bash
git clone https://github.com/Yassir050/School-Environment-Presentation.git
```

### 2. Open the Project Directory

```bash
cd School-Environment-Presentation
```

### 3. Start a Local Server

Run the following command from the project root:

```bash
python -m http.server 8000
```

### 4. Open the Presentation

Visit:

```text
http://localhost:8000
```

**Important:** The project uses JavaScript ES modules, which require an HTTP server rather than direct `file://` access.

## 🧪 Testing

The project includes a Node.js unit test suite and a separate Playwright browser-check suite.

### Unit Tests

Run:

```bash
npm test
```

The unit tests use Node.js `node:test` and cover the files in `tests/unit/`.

**Requirement:** Node.js 20 or newer.

### Browser Checks

Browser checks require Playwright with Chromium and an approved cover baseline.

```bash
PLAYWRIGHT_MODULE=<path-or-package-name> \
COVER_BASELINE_DIR=<path-to-approved-baseline> \
node tests/browser/run-browser-checks.mjs
```

The browser-check suite covers:

- Displayable text rendering.
- Slide content and structure.
- Activity answer visibility and scoring.
- Correct, incorrect, and mixed-answer scenarios.
- Navigation behavior.
- Responsive layouts at 1280, 1366, 1440, 1920, and 390 pixels.
- Cover styling and screenshot comparison.
- WebGL-disabled behavior.
- Reduced-motion preferences.
- Browser console errors.
- Failed and external network requests.

**Cover baseline:** The directory must contain `baseline.json` and the corresponding `cover-<width>.png` reference images from the approved version.

Browser checks are separate from `npm test` and are not executed by that command.

## 📦 Dependencies & Licenses

The project has no npm runtime dependencies.

| Dependency | Version | License | Location |
|---|---|---|---|
| Three.js | 0.187.0 | MIT | `vendor/three/` |
| Cairo | Variable font | SIL Open Font License 1.1 | `assets/fonts/` |
| Reem Kufi | Variable font | SIL Open Font License 1.1 | `assets/fonts/` |

Third-party asset sources are documented in `assets/SOURCES.md`.

## 🚫 Scope & Limitations

The following features are not included:

- Presenter Panel and presenter notes.
- Sound and audio controls.
- Presenter Timer.
- Projector Mode.
- Automatic slide advancement.
- Keyboard shortcuts.
- Service Worker and PWA installation.
- Offline infrastructure.

The presentation advances only through its on-screen navigation controls.

Keyboard shortcuts such as Arrow Keys, Space, Home, End, O, H, F, and M do not control the presentation.

## 🌐 Deployment

**Planned deployment target:** GitHub Pages.

Deployment has not yet been configured. The project is intended to undergo local testing and approval before publication.

## 🎯 Project Goals

- Promote environmental awareness among students.
- Explain the impact of pollution on school surroundings.
- Encourage cleanliness and responsible behavior.
- Introduce recycling and waste separation.
- Support interactive classroom learning.
- Inspire students to contribute to a healthier school environment.

## 🔮 Future Development

Potential areas for future improvement:

- Additional interactive educational activities.
- Enhanced presentation animations.
- Further visual and responsive refinements.
- Expanded accessibility improvements.
- More comprehensive browser testing.
- Additional educational visualizations.

## 👨‍💻 Author

**Yassir Boughaba**

Student · Technology Enthusiast
1337

Interested in programming, artificial intelligence, modern web technologies, and digital experiences.

GitHub: [@Yassir050](https://github.com/Yassir050)

---

<p align="center">
  <strong>🌿 Protect Our Environment. Inspire Change. Build a Better Future.</strong>
</p>

<p align="center">
  Made with 💚 for education and environmental awareness.
</p>
---

<p align="center">
  <img src="./assets/icons/favicon.svg" width="76" height="76" alt="School Environment Project Logo">
</p>

<p align="center">
  <strong>🌿 Protect Our Environment. Inspire Change. Build a Better Future.</strong>
</p>

<p align="center">
  <sub>School Environment Presentation · Made with 💚 for education and environmental awareness.</sub>
</p>

