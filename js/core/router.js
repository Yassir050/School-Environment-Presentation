// js/core/router.js
// Slide addressing through the URL hash: "#slide-01" … "#slide-18". A bare number ("#5") is also accepted.
// Pure functions only; the browser binding lives in js/main.js.

const HASH_PATTERN = /^#(?:slide-)?(\d{1,2})$/;

// Returns a zero-based index, or null when the hash does not name a slide in range.
export function indexFromHash(hash, total) {
  if (typeof hash !== 'string') return null;
  const match = hash.match(HASH_PATTERN);
  if (!match) return null;
  const number = Number(match[1]);
  if (number < 1 || number > total) return null;
  return number - 1;
}

export function hashForIndex(index) {
  return `#slide-${String(index + 1).padStart(2, '0')}`;
}
