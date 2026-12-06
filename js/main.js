
import { CONFIG } from "./config.js";
import { loadContent, ContentError } from "./core/content.js";
import * as state from "./core/state.js";
import { indexFromHash, hashForIndex } from "./core/router.js";
import { renderSlide } from "./ui/slide-view.js";
import { createSceneController } from "./scenes/scene-mount.js";

const elements = {
  app: document.getElementById("main"),
  stage: document.getElementById("stage"),
  status: document.getElementById("app-status"),
  statusText: document.getElementById("app-status-text"),
  retry: document.getElementById("retry-btn"),
  previous: document.getElementById("prev-btn"),
  first: document.getElementById("first-btn"),
  next: document.getElementById("next-btn"),
  last: document.getElementById("last-btn"),
  counter: document.getElementById("counter"),
  live: document.getElementById("live"),
};

const App = {
  slides: [],
  strings: {},
  current: null,
  scenes: null,
  busy: false,

  async init() {
    try {
      this.validateElements();
      await this.boot();
      this.bindEvents();
      console.info("🌿 School Environment is ready.");
    } catch (error) {
      this.showError(error);
    }
  },

  validateElements() {
    for (const [name, element] of Object.entries(elements)) {
      if (!element) {
        throw new Error(`Required element missing: ${name}`);
      }
    }
  },

  async boot() {
    this.showLoading();

    const content = await loadContent(CONFIG);

    this.slides = content.slides;
    this.strings = content.strings;

    document.documentElement.lang = content.language || "ar";
    document.documentElement.dir = content.direction || "rtl";

    const initialIndex = indexFromHash(
      window.location.hash,
      this.slides.length
    );

    this.current = state.createState({
      total: this.slides.length,
      index: initialIndex,
    });

    this.scenes = createSceneController();

    elements.stage.hidden = false;
    elements.status.hidden = true;

    this.render(false);
  },

  showLoading() {
    elements.status.hidden = false;
    elements.statusText.textContent =
      document.body.dataset.loadingText || "جارٍ تجهيز العرض...";
    elements.retry.hidden = true;
  },

  showError(error) {
    console.error("Application error:", error);

    elements.status.hidden = false;
    elements.statusText.textContent =
      error instanceof ContentError
        ? "تعذر تحميل محتوى العرض. تحقق من تشغيل الموقع محلياً وسلامة ملفات المحتوى."
        : document.body.dataset.errorText || "حدث خطأ أثناء تشغيل العرض.";

    elements.retry.hidden = false;
    elements.stage.hidden = true;
  },

  render(animate = true) {
    if (!this.current) return;

    const index = this.current.index;
    const slide = this.slides[index];

    if (!slide) return;

    elements.stage.replaceChildren(
      renderSlide(slide, {
        doc: document,
        strings: this.strings,
      })
    );

    // Each slide starts at its top; the slide area keeps its own scroll position otherwise.
    elements.app.scrollTop = 0;

    document.body.classList.toggle(
      "is-cover",
      slide.type === "cover"
    );

    this.scenes?.sync(elements.stage);

    this.updateNavigation();
    this.updateCounter();
    this.updateHash();
    this.announceSlide(slide);

   
    if (animate) {
      elements.stage.classList.add("is-slide-entering");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
         elements.stage.classList.remove("is-slide-entering");
         });
       });
    } else {
      elements.stage.classList.remove("is-slide-entering");
    }

  },

  updateNavigation() {
    const first = state.isFirst(this.current);
    const last = state.isLast(this.current);

    elements.previous.hidden = first;
    elements.first.hidden = !first;

    elements.next.hidden = last;
    elements.last.hidden = !last;

    elements.previous.disabled = first;
    elements.next.disabled = last;
  },

  updateCounter() {
    const current = this.current.index + 1;
    const total = this.current.total;

    elements.counter.textContent = `${current} / ${total}`;
    elements.counter.setAttribute(
      "aria-label",
      `الشريحة ${current} من ${total}`
    );

    elements.counter.style.setProperty(
      "--progress",
      `${(current / total) * 100}%`
    );
  },

  updateHash() {
    const hash = hashForIndex(this.current.index);

    if (window.location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
  },

  announceSlide(slide) {
    const number = this.current.index + 1;
    elements.live.textContent =
      `الشريحة ${number}: ${slide.title || ""}`;
  },

  goTo(index) {
    if (!this.current || this.busy) return;

    const nextState = state.goTo(this.current, index);

    if (nextState.index === this.current.index) return;

    this.current = nextState;
    this.render(true);
  },

  next() {
    if (!this.current) return;
    this.goTo(state.next(this.current).index);
  },

  previous() {
    if (!this.current) return;
    this.goTo(state.prev(this.current).index);
  },

  first() {
    this.goTo(0);
  },

  last() {
    if (!this.current) return;
    this.goTo(this.current.total - 1);
  },

  bindEvents() {
    elements.previous.addEventListener("click", () => this.previous());
    elements.next.addEventListener("click", () => this.next());
    elements.first.addEventListener("click", () => this.first());
    elements.last.addEventListener("click", () => this.first());

    elements.retry.addEventListener("click", async () => {
      try {
        await this.boot();
      } catch (error) {
        this.showError(error);
      }
    });

    elements.stage.addEventListener("click", (event) => {
      const startButton = event.target.closest("#cover-start-btn");

      if (startButton) {
        this.next();
        return;
      }

      const fullscreenButton = event.target.closest(
        "#cover-fullscreen-btn"
      );

      if (fullscreenButton) {
        this.toggleFullscreen();
      }
    });

    window.addEventListener("hashchange", () => {
      if (!this.current) return;

      const index = indexFromHash(
        window.location.hash,
        this.current.total
      );

      this.goTo(index);
    });

    document.addEventListener("fullscreenchange", () => {
      const button = document.getElementById("cover-fullscreen-btn");

      if (button) {
        button.setAttribute(
          "aria-pressed",
          String(Boolean(document.fullscreenElement))
        );
      }
    });
  },

  async toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.warn("Fullscreen is unavailable:", error);
    }
  },
};

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
