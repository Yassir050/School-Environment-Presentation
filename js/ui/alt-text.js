// js/ui/alt-text.js
// Arabic alternative text for images, keyed by the file name in strings.ar.json (accessibility.imageAlt).
// Falls back to the caller's text when a file has no entry, so no image ever has an empty alt.

export function altText(strings, src, fallback) {
  const key = String(src).split('/').pop().replace(/\.webp$/, '');
  const text = strings?.accessibility?.imageAlt?.[key];
  return typeof text === 'string' && text.trim() !== '' ? text : fallback;
}
