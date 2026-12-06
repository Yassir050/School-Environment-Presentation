
/* =========================================
   SCHOOL ENVIRONMENT
   Interactive Activities System
========================================= */

const Activities = {
  stage: null,

  init(stage) {
    if (!stage) {
      throw new Error("Activity stage was not found.");
    }

    this.stage = stage;

    // Handle activity buttons through event delegation
    this.stage.addEventListener("click", (event) => {
      const checkButton = event.target.closest("[data-check-answers]");

      if (checkButton) {
        this.checkActivity(checkButton);
      }

      const resetButton = event.target.closest("[data-reset-activity]");

      if (resetButton) {
        this.resetActivity(resetButton);
      }
    });

    // Clear old feedback when changing slides
    document.addEventListener("slideChanged", () => {
      this.clearFeedback();
    });

    console.info("✅ Activities system initialized.");
  },

  normalize(value) {
    return String(value ?? "")
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/\s+/g, " ");
  },

  getQuestionValue(question) {
    const selected = question.querySelector(
      'input[type="radio"]:checked, input[type="checkbox"]:checked'
    );

    if (selected) {
      return selected.value;
    }

    const select = question.querySelector("select");

    if (select) {
      return select.value;
    }

    const input = question.querySelector("input:not([type='radio']):not([type='checkbox'])");

    if (input) {
      return input.value;
    }

    return null;
  },

  checkActivity(button) {
    const activity = button.closest("[data-activity]");

    if (!activity) return;

    const questions = [
      ...activity.querySelectorAll("[data-question]")
    ];

    if (questions.length === 0) return;

    let correctCount = 0;
    let answeredCount = 0;

    questions.forEach((question) => {
      const expected = question.dataset.correct;
      const actual = this.getQuestionValue(question);

      question.classList.remove("answer-correct", "answer-wrong");

      if (actual === null || actual === "") {
        return;
      }

      answeredCount++;

      const isCorrect =
        this.normalize(actual) === this.normalize(expected);

      if (isCorrect) {
        correctCount++;
        question.classList.add("answer-correct");
      } else {
        question.classList.add("answer-wrong");
      }
    });

    this.showResult(
      activity,
      correctCount,
      answeredCount,
      questions.length
    );
  },

  showResult(activity, correct, answered, total) {
    let result = activity.querySelector("[data-activity-result]");

    if (!result) {
      result = document.createElement("p");
      result.dataset.activityResult = "";
      result.className = "activity-result";
      result.setAttribute("role", "status");
      result.setAttribute("aria-live", "polite");

      activity.appendChild(result);
    }

    if (answered < total) {
      result.textContent =
        `أجبت عن ${answered} من ${total}. أكمل الإجابات أولاً.`;

      return;
    }

    if (correct === total) {
      result.textContent =
        `أحسنت! جميع الإجابات صحيحة (${correct}/${total}).`;
      result.dataset.status = "success";
    } else {
      result.textContent =
        `نتيجتك: ${correct} من ${total}. حاول مراجعة إجاباتك.`;
      result.dataset.status = "retry";
    }
  },

  resetActivity(button) {
    const activity = button.closest("[data-activity]");

    if (!activity) return;

    activity.querySelectorAll("input").forEach((input) => {
      if (input.type === "radio" || input.type === "checkbox") {
        input.checked = false;
      } else {
        input.value = "";
      }
    });

    activity.querySelectorAll("select").forEach((select) => {
      select.selectedIndex = 0;
    });

    activity.querySelectorAll("[data-question]").forEach((question) => {
      question.classList.remove("answer-correct", "answer-wrong");
    });

    const result = activity.querySelector("[data-activity-result]");

    if (result) {
      result.textContent = "";
      delete result.dataset.status;
    }
  },

  clearFeedback() {
    if (!this.stage) return;

    this.stage.querySelectorAll(
      ".answer-correct, .answer-wrong"
    ).forEach((element) => {
      element.classList.remove("answer-correct", "answer-wrong");
    });

    this.stage.querySelectorAll("[data-activity-result]").forEach((result) => {
      result.textContent = "";
      delete result.dataset.status;
    });
  }
};

export function initActivities(stage) {
  Activities.init(stage);
}

export { Activities };
