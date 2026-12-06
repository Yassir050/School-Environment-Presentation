// Activity logic for slides 8 and 16: selection, checking and results.
// The DOM behaviour (answers hidden until checked) is verified in tests/browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  createAnswerState, selectAnswer, isComplete, checkAnswers,
} from '../../js/activities/answer-state.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const slides = JSON.parse(readFileSync(join(root, 'content/slides.ar.json'), 'utf8')).slides;

function activityFromSlide(slide) {
  const rows = slide.type === 'matchingActivity' ? slide.items : slide.questions;
  return createAnswerState(rows.map((r) => r.id), slide.options.map((o) => o.id), slide.answerKey);
}

for (const number of [8, 16]) {
  const slide = slides[number - 1];
  const rows = slide.type === 'matchingActivity' ? slide.items : slide.questions;

  test(`slide ${number}: all correct answers score full marks`, () => {
    let s = activityFromSlide(slide);
    for (const row of rows) s = selectAnswer(s, row.id, slide.answerKey[row.id]);
    assert.equal(isComplete(s), true);
    s = checkAnswers(s);
    assert.equal(s.checked, true);
    assert.equal(s.result.score, rows.length);
    assert.ok(Object.values(s.result.results).every((r) => r === 'correct'));
  });

  test(`slide ${number}: all wrong answers score zero`, () => {
    const options = slide.options.map((o) => o.id);
    let s = activityFromSlide(slide);
    for (const row of rows) {
      const wrong = options.find((o) => o !== slide.answerKey[row.id]);
      s = selectAnswer(s, row.id, wrong);
    }
    s = checkAnswers(s);
    assert.equal(s.result.score, 0);
    assert.ok(Object.values(s.result.results).every((r) => r === 'incorrect'));
  });

  test(`slide ${number}: mixed answers score only the correct ones`, () => {
    const options = slide.options.map((o) => o.id);
    let s = activityFromSlide(slide);
    rows.forEach((row, i) => {
      const pick = i % 2 === 0 ? slide.answerKey[row.id] : options.find((o) => o !== slide.answerKey[row.id]);
      s = selectAnswer(s, row.id, pick);
    });
    s = checkAnswers(s);
    const expected = rows.filter((_, i) => i % 2 === 0).length;
    assert.equal(s.result.score, expected);
  });

  test(`slide ${number}: an incomplete activity cannot be checked`, () => {
    let s = activityFromSlide(slide);
    s = selectAnswer(s, rows[0].id, slide.answerKey[rows[0].id]);
    const after = checkAnswers(s);
    assert.equal(after.checked, false);
    assert.equal(after.result, null);
  });

  test(`slide ${number}: answers cannot change after checking and a second check changes nothing`, () => {
    let s = activityFromSlide(slide);
    for (const row of rows) s = selectAnswer(s, row.id, slide.answerKey[row.id]);
    const checked = checkAnswers(s);
    const again = checkAnswers(checked);
    assert.equal(again, checked);
    const changed = selectAnswer(checked, rows[0].id, slide.options[0].id);
    assert.equal(changed, checked);
  });

  test(`slide ${number}: the answer key matches every row and option`, () => {
    assert.doesNotThrow(() => activityFromSlide(slide));
  });
}

test('an answer key that names an unknown option is rejected', () => {
  const slide = slides[7];
  const rows = slide.items;
  const badKey = { ...slide.answerKey, [rows[0].id]: 'not-an-option' };
  assert.throws(() => createAnswerState(rows.map((r) => r.id), slide.options.map((o) => o.id), badKey));
});

test('state objects are frozen so a view cannot mutate them', () => {
  const s = activityFromSlide(slides[7]);
  assert.equal(Object.isFrozen(s), true);
  assert.equal(Object.isFrozen(s.answers), true);
});
