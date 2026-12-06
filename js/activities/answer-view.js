
// js/activities/answer-view.js
// Enhanced answer activity renderer.
// Supports matching (slide 8) and True/False (slide 16).
// Preserves original questions, options, answer keys and scoring logic.

import {
  createAnswerState,
  selectAnswer,
  isComplete,
  checkAnswers,
} from './answer-state.js';

export function renderAnswerActivity(slide, { doc, strings }) {
  const rows =
    slide.type === 'matchingActivity' ? slide.items : slide.questions;

  const options = slide.options;
  const optionLabel = new Map(options.map((option) => [
    option.id,
    option.label,
  ]));

  const createFreshState = () =>
    createAnswerState(
      rows.map((row) => row.id),
      options.map((option) => option.id),
      slide.answerKey,
    );

  let state = createFreshState();

  const root = doc.createElement('div');
  root.className = 'activity activity--answers';
  root.dataset.activity = slide.type;

  // Progress header
  const progress = doc.createElement('div');
  progress.className = 'activity__progress';

  const progressLabel = doc.createElement('p');
  progressLabel.className = 'activity__progress-label t-ui';
  progressLabel.setAttribute('aria-live', 'polite');

  const progressTrack = doc.createElement('div');
  progressTrack.className = 'activity__progress-track';
  progressTrack.setAttribute('role', 'progressbar');
  progressTrack.setAttribute('aria-valuemin', '0');
  progressTrack.setAttribute('aria-valuemax', String(rows.length));
  progressTrack.setAttribute('aria-valuenow', '0');
  progressTrack.setAttribute('aria-label', 'تقدم الإجابة عن الأسئلة');

  const progressFill = doc.createElement('div');
  progressFill.className = 'activity__progress-fill';

  progressTrack.append(progressFill);
  progress.append(progressLabel, progressTrack);

  // Questions
  const rowElements = new Map();

  const list = doc.createElement('div');
  list.className = 'activity__rows';

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];

    const fieldset = doc.createElement('fieldset');
    fieldset.className = 'activity__row';
    fieldset.dataset.itemId = row.id;

    const legend = doc.createElement('legend');
    legend.className = 'activity__legend t-ui';
    legend.textContent = row.text;

    fieldset.append(legend);

    // Matching activity illustrations
    if (slide.type === 'matchingActivity' && row.image) {
      const image = doc.createElement('img');
      image.className = 'activity__image';
      image.src = row.image;
      image.alt = `صورة توضيحية: ${row.text}`;
      image.loading = 'lazy';
      image.decoding = 'async';

      fieldset.append(image);
    }

    // Answer options
    const group = doc.createElement('div');
    group.className = 'activity__options';

    for (const option of options) {
      const wrapper = doc.createElement('span');
      wrapper.className = 'activity__option';

      const input = doc.createElement('input');
      input.type = 'radio';
      input.name = `${slide.id}-${row.id}`;
      input.id = `${slide.id}-${row.id}-${option.id}`;
      input.value = option.id;

      const label = doc.createElement('label');
      label.htmlFor = input.id;
      label.textContent = option.label;

      input.addEventListener('change', () => {
        if (state.checked) return;

        state = selectAnswer(state, row.id, option.id);

        fieldset.classList.add('is-answered');
        refreshProgress();
        refreshCheckButton();
      });

      wrapper.append(input, label);
      group.append(wrapper);
    }

    fieldset.append(group);

    // Feedback elements
    const mark = doc.createElement('p');
    mark.className = 'activity__mark t-ui';
    mark.hidden = true;
    mark.setAttribute('aria-live', 'polite');

    const reveal = doc.createElement('p');
    reveal.className = 'activity__reveal t-ui';
    reveal.hidden = true;

    fieldset.append(mark, reveal);

    rowElements.set(row.id, {
      fieldset,
      mark,
      reveal,
      inputs: [...group.querySelectorAll('input')],
    });

    list.append(fieldset);
  }

  // Footer
  const footer = doc.createElement('div');
  footer.className = 'activity__footer';

  const check = doc.createElement('button');
  check.type = 'button';
  check.className = 'btn btn--primary';
  check.textContent = strings.activities.check;
  check.disabled = true;

  const result = doc.createElement('p');
  result.className = 'activity__result t-h2';
  result.setAttribute('role', 'status');
  result.setAttribute('aria-live', 'polite');

  // Retry button: shown only after checking
  const retry = doc.createElement('button');
  retry.type = 'button';
  retry.className = 'btn btn--secondary activity__retry';
  retry.textContent = 'إعادة المحاولة';
  retry.hidden = true;

  footer.append(check, retry, result);

  function refreshProgress() {
    const answered = Object.keys(state.answers).length;
    const percentage = (answered / rows.length) * 100;

    progressLabel.textContent =
      `تمت الإجابة عن ${answered} من ${rows.length}`;

    progressFill.style.width = `${percentage}%`;
    progressTrack.setAttribute('aria-valuenow', String(answered));
    progressTrack.setAttribute('aria-valuetext',
      `${answered} من ${rows.length}`);
  }

  function refreshCheckButton() {
    check.disabled = state.checked || !isComplete(state);
  }

  function showResults() {
    const { score, total } = state.result;

    for (const row of rows) {
      const elements = rowElements.get(row.id);
      const outcome = state.result.results[row.id];

      const chosen = state.answers[row.id];
      const correctId = state.answerKey[row.id];

      elements.fieldset.classList.remove(
        'is-correct',
        'is-incorrect',
      );

      elements.fieldset.classList.add(
        outcome === 'correct' ? 'is-correct' : 'is-incorrect',
      );

      elements.mark.hidden = false;
      elements.mark.textContent =
        outcome === 'correct'
          ? strings.activities.correct
          : strings.activities.incorrect;

      elements.mark.className =
        `activity__mark t-ui activity__mark--${outcome}`;

      elements.reveal.hidden = false;

      const parts = [];

      if (outcome === 'incorrect') {
        parts.push(
          `${strings.activities.yourAnswer}: ${optionLabel.get(chosen)}`,
        );
      }

      parts.push(
        `${strings.activities.correctAnswer}: ${optionLabel.get(correctId)}`,
      );

      elements.reveal.textContent = parts.join(' — ');

      for (const input of elements.inputs) {
        input.disabled = true;
      }
    }

    result.textContent =
      `${strings.activities.score}: ${score} ${strings.progress.of} ${total}`;

    result.dataset.score = String(score);
    result.dataset.total = String(total);

    footer.classList.add('is-complete');
    retry.hidden = false;

    refreshCheckButton();
  }

  // Check answers
  check.addEventListener('click', () => {
    if (state.checked || !isComplete(state)) return;

    state = checkAnswers(state);

    if (!state.checked) return;

    showResults();
  });

  // Reset the activity without leaving the slide
  retry.addEventListener('click', () => {
    state = createFreshState();

    for (const row of rows) {
      const elements = rowElements.get(row.id);

      elements.fieldset.classList.remove(
        'is-correct',
        'is-incorrect',
        'is-answered',
      );

      elements.mark.hidden = true;
      elements.mark.textContent = '';
      elements.mark.className = 'activity__mark t-ui';

      elements.reveal.hidden = true;
      elements.reveal.textContent = '';

      for (const input of elements.inputs) {
        input.checked = false;
        input.disabled = false;
      }
    }

    result.textContent = '';
    result.removeAttribute('data-score');
    result.removeAttribute('data-total');

    footer.classList.remove('is-complete');
    retry.hidden = true;

    refreshProgress();
    refreshCheckButton();

    // Return focus to the first question
    const firstInput = rowElements.get(rows[0].id)?.inputs[0];
    firstInput?.focus();
  });

  refreshProgress();
  refreshCheckButton();

  root.append(progress, list, footer);

  return root;
}
