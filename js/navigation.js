
/* =========================================
   SCHOOL ENVIRONMENT
   Navigation System
========================================= */

import { SlideManager } from "./slides.js";

export function initNavigation() {
  const app = document.getElementById("app");

  if (!app) {
    throw new Error("Application container was not found.");
  }

  // Create persistent navigation outside #stage
  const navigation = document.createElement("nav");
  navigation.className = "presentation-navigation";
  navigation.setAttribute("aria-label", "التنقل بين الشرائح");

  navigation.innerHTML = `
    <button class="btn btn-secondary" data-action="previous">
      السابقة
    </button>

    <div class="navigation-progress">
      <span id="current-slide">1</span>
      <span class="progress-separator">/</span>
      <span id="total-slides">18</span>

      <div class="progress-track">
        <div class="progress-fill" id="progress-fill"></div>
      </div>
    </div>

    <button class="btn btn-primary" data-action="next">
      التالية
    </button>
  `;

  app.appendChild(navigation);

  const previousButton = navigation.querySelector(
    '[data-action="previous"]'
  );

  const nextButton = navigation.querySelector(
    '[data-action="next"]'
  );

  const currentSlide = navigation.querySelector("#current-slide");
  const totalSlides = navigation.querySelector("#total-slides");
  const progressFill = navigation.querySelector("#progress-fill");

  // Button actions
  previousButton.addEventListener("click", () => {
    SlideManager.previous();
  });

  nextButton.addEventListener("click", () => {
    SlideManager.next();
  });

  // Update navigation after every slide change
  document.addEventListener("slideChanged", (event) => {
    const { index, number, total } = event.detail;

    currentSlide.textContent = String(number);
    totalSlides.textContent = String(total);

    progressFill.style.width = `${(number / total) * 100}%`;

    previousButton.disabled = index === 0;
    nextButton.disabled = index === total - 1;
  });

  // Initial state
  const total = SlideManager.getTotalSlides();

  totalSlides.textContent = String(total);
  previousButton.disabled = true;
}
