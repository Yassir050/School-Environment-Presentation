// js/activities/answer-view.js
// DOM for matching (slide 8) and True/False (slide 16). Each row is a radio group.
// Text is written with textContent. Answers are revealed only after checking.
import { createAnswerState, selectAnswer, isComplete, checkAnswers } from './answer-state.js';

export function renderAnswerActivity(slide, { doc, strings }) {
  const rows = slide.type === 'matchingActivity' ? slide.items : slide.questions;
  const options = slide.options;
  const optionLabel = new Map(options.map((o) => [o.id, o.label]));

  let state = createAnswerState(
    rows.map((r) => r.id),
    options.map((o) => o.id),
    slide.answerKey,
  );

  const root = doc.createElement('div');
  root.className = 'activity activity--answers';
  root.dataset.activity = slide.type;

  const rowElements = new Map();
  const list = doc.createElement('div');
  list.className = 'activity__rows';

  for (const row of rows) {
    const fieldset = doc.createElement('fieldset');
    fieldset.className = 'activity__row';
    fieldset.dataset.itemId = row.id;

    const legend = doc.createElement('legend');
    legend.className = 'activity__legend t-ui';
    legend.textContent = row.text;
        fieldset.append(legend);

    // Show an illustration for matching items (slide 8).
    if (slide.type === 'matchingActivity' && row.image) {
      const image = doc.createElement('img');
      image.className = 'activity__image';
      image.src = row.image;
      image.alt = `صورة توضيحية: ${row.text}`;
      image.loading = 'lazy';
      image.decoding = 'async';
      fieldset.append(image);
    }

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
        state = selectAnswer(state, row.id, option.id);
        refreshCheckButton();
      });
      wrapper.append(input, label);
      group.append(wrapper);
    }
    fieldset.append(group);

    const mark = doc.createElement('p');
    mark.className = 'activity__mark t-ui';
    mark.hidden = true;
    const reveal = doc.createElement('p');
    reveal.className = 'activity__reveal t-ui';
    reveal.hidden = true;
    fieldset.append(mark, reveal);

    rowElements.set(row.id, { fieldset, mark, reveal, inputs: [...group.querySelectorAll('input')] });
    list.append(fieldset);
  }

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
  footer.append(check, result);

  function refreshCheckButton() {
    check.disabled = state.checked || !isComplete(state);
  }

  check.addEventListener('click', () => {
    if (state.checked) return;
    state = checkAnswers(state);
    if (!state.checked) return;
    showResults();
  });

  function showResults() {
    const { score, total } = state.result;
    for (const row of rows) {
      const els = rowElements.get(row.id);
      const outcome = state.result.results[row.id];
      const chosen = state.answers[row.id];
      const correctId = state.answerKey[row.id];
      els.fieldset.classList.add(outcome === 'correct' ? 'is-correct' : 'is-incorrect');
      els.mark.hidden = false;
      els.mark.textContent =
        outcome === 'correct' ? strings.activities.correct : strings.activities.incorrect;
      els.mark.className = `activity__mark t-ui activity__mark--${outcome}`;
      els.reveal.hidden = false;
      const parts = [];
      if (outcome === 'incorrect') {
        parts.push(`${strings.activities.yourAnswer}: ${optionLabel.get(chosen)}`);
      }
      parts.push(`${strings.activities.correctAnswer}: ${optionLabel.get(correctId)}`);
      els.reveal.textContent = parts.join(' — ');
      for (const input of els.inputs) input.disabled = true;
    }
    result.textContent = `${strings.activities.score}: ${score} ${strings.progress.of} ${total}`;
    refreshCheckButton();
  }

  refreshCheckButton();
  root.append(list, footer);
  return root;
}
