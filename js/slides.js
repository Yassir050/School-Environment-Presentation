
/* =========================================
   SCHOOL ENVIRONMENT
   Slide Management System
========================================= */

const SlideManager = {
  slides: [],
  currentIndex: 0,
  stage: null,

  async init(stage) {
    this.stage = stage;

    await this.loadSlides();

    this.render(0);
  },

  async loadSlides() {
    try {
      const response = await fetch("./content/slides.ar.json");

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data.slides) || data.slides.length !== 18) {
        throw new Error("The presentation must contain exactly 18 slides.");
      }

      this.slides = data.slides;

    } catch (error) {
      console.error("Failed to load slides:", error);
      throw error;
    }
  },

  render(index) {
    if (index < 0 || index >= this.slides.length) {
      return;
    }

    const slide = this.slides[index];

    const section = document.createElement("section");

    section.className = "slide";
    section.dataset.slideNumber = String(index + 1);
    section.dataset.slideType = slide.type || "content";

    section.setAttribute("aria-label", slide.title || `الشريحة ${index + 1}`);

    const title = document.createElement("h1");
    title.className = "t-display";
    title.textContent = slide.title || "";

    section.appendChild(title);

    if (slide.subtitle) {
      const subtitle = document.createElement("p");
      subtitle.className = "t-body";
      subtitle.textContent = slide.subtitle;
      section.appendChild(subtitle);
    }

    if (slide.content) {
      const content = document.createElement("p");
      content.className = "t-body";
      content.textContent = slide.content;
      section.appendChild(content);
    }

    this.stage.replaceChildren(section);

    this.currentIndex = index;

    this.updateProgress();

    document.dispatchEvent(
      new CustomEvent("slideChanged", {
        detail: {
          index,
          number: index + 1,
          total: this.slides.length,
          slide
        }
      })
    );
  },

  goTo(index) {
    this.render(index);
  },

  next() {
    if (this.currentIndex < this.slides.length - 1) {
      this.render(this.currentIndex + 1);
    }
  },

  previous() {
    if (this.currentIndex > 0) {
      this.render(this.currentIndex - 1);
    }
  },

  updateProgress() {
    document.documentElement.style.setProperty(
      "--slide-progress",
      `${((this.currentIndex + 1) / this.slides.length) * 100}%`
    );
  },

  getCurrentSlide() {
    return this.slides[this.currentIndex] || null;
  },

  getTotalSlides() {
    return this.slides.length;
  }
};

export function initSlides(stage) {
  return SlideManager.init(stage);
}

export { SlideManager };
