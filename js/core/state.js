
// js/core/state.js
// Pure presentation state. Every function returns a new object and never mutates its input.
// Navigation never wraps: the first and last slides are hard limits.

export function createState({ total, index = 0 } = {}) {
  if (!Number.isInteger(total) || total < 1) {
    throw new RangeError('total must be a positive integer');
  }

  return Object.freeze({
    total,
    index: clampIndex(index, total),
  });
}

export function clampIndex(index, total) {
  if (!Number.isInteger(index)) return 0;
  return Math.min(Math.max(index, 0), total - 1);
}

export function goTo(state, index) {
  return createState({ total: state.total, index });
}

export function next(state) {
  return goTo(state, state.index + 1);
}

export function prev(state) {
  return goTo(state, state.index - 1);
}

export function first(state) {
  return goTo(state, 0);
}

export function last(state) {
  return goTo(state, state.total - 1);
}

export function isFirst(state) {
  return state.index === 0;
}

export function isLast(state) {
  return state.index === state.total - 1;
}
