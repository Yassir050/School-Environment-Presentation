// js/activities/answer-state.js
// Pure state for the two assessment activities: matching (slide 8) and True/False (slide 16).
// Every function returns a new frozen object. A fresh state is created each time a slide is rendered,
// so leaving a slide and coming back always starts from a clean activity.

export function createAnswerState(itemIds, optionIds, answerKey) {
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    throw new RangeError('itemIds must be a non-empty array');
  }
  if (!Array.isArray(optionIds) || optionIds.length === 0) {
    throw new RangeError('optionIds must be a non-empty array');
  }
  for (const id of itemIds) {
    if (!(id in answerKey)) throw new RangeError(`no answer key for ${id}`);
  }
  for (const [itemId, optionId] of Object.entries(answerKey)) {
    if (!itemIds.includes(itemId)) throw new RangeError(`answer key names unknown item ${itemId}`);
    if (!optionIds.includes(optionId)) throw new RangeError(`answer key uses unknown option ${optionId}`);
  }
  return Object.freeze({
    itemIds: Object.freeze([...itemIds]),
    optionIds: Object.freeze([...optionIds]),
    answerKey: Object.freeze({ ...answerKey }),
    answers: Object.freeze({}),
    checked: false,
    result: null,
  });
}

// Chooses or changes the answer for one item. Ignored after checking.
export function selectAnswer(state, itemId, optionId) {
  if (state.checked) return state;
  if (!state.itemIds.includes(itemId)) throw new RangeError(`unknown item ${itemId}`);
  if (!state.optionIds.includes(optionId)) throw new RangeError(`unknown option ${optionId}`);
  return Object.freeze({
    ...state,
    answers: Object.freeze({ ...state.answers, [itemId]: optionId }),
  });
}

export function isComplete(state) {
  return state.itemIds.every((id) => state.answers[id] !== undefined);
}

// Scores the answers once. Returns the same state when incomplete or already checked,
// so repeated checks cannot add to a result.
export function checkAnswers(state) {
  if (state.checked || !isComplete(state)) return state;
  const results = {};
  let score = 0;
  for (const id of state.itemIds) {
    const correct = state.answers[id] === state.answerKey[id];
    results[id] = correct ? 'correct' : 'incorrect';
    if (correct) score += 1;
  }
  return Object.freeze({
    ...state,
    checked: true,
    result: Object.freeze({ score, total: state.itemIds.length, results: Object.freeze(results) }),
  });
}
