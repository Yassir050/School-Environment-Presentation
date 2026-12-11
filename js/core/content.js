// js/core/content.js
// Loads and validates content/slides.ar.json and content/strings.ar.json.
// Validation failures are reported as ContentError so the UI can show the error state.

export class ContentError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'ContentError';
  }
}

export function validateSlides(slides, expectedCount) {
  if (!Array.isArray(slides)) throw new ContentError('slides must be an array');
  if (slides.length !== expectedCount) {
    throw new ContentError(`expected ${expectedCount} slides, found ${slides.length}`);
  }
  const ids = new Set();
  slides.forEach((slide, index) => {
    if (typeof slide?.id !== 'string' || slide.id === '') {
      throw new ContentError(`slide at position ${index + 1} has no id`);
    }
    if (ids.has(slide.id)) throw new ContentError(`duplicate slide id ${slide.id}`);
    ids.add(slide.id);
    if (slide.number !== index + 1) {
      throw new ContentError(`slide ${slide.id} has number ${slide.number}, expected ${index + 1}`);
    }
    if (typeof slide.title !== 'string' || slide.title.trim() === '') {
      throw new ContentError(`slide ${slide.id} has no title`);
    }
    if (typeof slide.type !== 'string' || slide.type === '') {
      throw new ContentError(`slide ${slide.id} has no type`);
    }
    validateActivitySlide(slide);
  });
  return slides;
}

// Checks the data that the activities depend on. Other slide types are not checked here.
export function validateActivitySlide(slide) {
  if (slide.type === 'matchingActivity' || slide.type === 'trueFalseActivity') {
    const rows = slide.type === 'matchingActivity' ? slide.items : slide.questions;
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new ContentError(`slide ${slide.id} has no activity rows`);
    }
    if (!Array.isArray(slide.options) || slide.options.length === 0) {
      throw new ContentError(`slide ${slide.id} has no options`);
    }
    const rowIds = rows.map((r) => r.id);
    const optionIds = slide.options.map((o) => o.id);
    if (new Set(rowIds).size !== rowIds.length) throw new ContentError(`slide ${slide.id} repeats a row id`);
    const keys = Object.keys(slide.answerKey ?? {});
    if (keys.length !== rowIds.length || !rowIds.every((id) => keys.includes(id))) {
      throw new ContentError(`slide ${slide.id} answer key does not match its rows`);
    }
    for (const [itemId, optionId] of Object.entries(slide.answerKey)) {
      if (!optionIds.includes(optionId)) {
        throw new ContentError(`slide ${slide.id} answer ${optionId} for ${itemId} is not an option`);
      }
    }
  }
  if (slide.type === 'comparisonActivity') {
    if (!Array.isArray(slide.media) || slide.media.length !== 2) {
      throw new ContentError(`slide ${slide.id} needs exactly two media panels`);
    }
    if (!Array.isArray(slide.questions) || slide.questions.length === 0) {
      throw new ContentError(`slide ${slide.id} has no discussion questions`);
    }
  }
  if (slide.type === 'scenarioActivity') {
    if (typeof slide.scenario !== 'string' || slide.scenario.trim() === '') {
      throw new ContentError(`slide ${slide.id} has no scenario`);
    }
    if (!Array.isArray(slide.questions) || slide.questions.length === 0) {
      throw new ContentError(`slide ${slide.id} has no discussion questions`);
    }
  }
}

// ---------------------------------------------------------------------------
// Renderable content contract.
// Every string leaf in slides.ar.json is either a technical field (never shown) or a
// path listed in RENDERABLE_PATHS with the renderer that displays it. Unknown text fails loudly.
// ---------------------------------------------------------------------------

// Keys whose strings are identifiers, types, image sources or answer data. Never displayed as text.
export const TECHNICAL_KEYS = new Set(['id', 'type', 'number', 'image', 'role', 'answerKey']);

// Normalized leaf path (array indices written as []) -> owner that displays it.
export const RENDERABLE_PATHS = Object.freeze({
  'title': 'slide-view:title',
  'subtitle': 'slide-view:text',
  'intro': 'renderParagraphs',
  'definition': 'slide-view:text',
  'problem': 'slide-view:text',
  'solution': 'slide-view:text',
  'safetyNote': 'slide-view:text',
  'sourceNote': 'slide-view:text',
  'appreciation': 'slide-view:text',
  'closingMessage': 'slide-view:text',
  'closingQuestion': 'slide-view:text',
  'presenter': 'slide-view:text',
  'school': 'slide-view:text',
  'instructions': 'slide-view:instructions',
  'points[]': 'slide-view:list',
  'statements[]': 'slide-view:list',
  'scenario': 'discussion-view:scenario',
  'questions[]': 'discussion-view:question',
  'questions[].text': 'answer-view',
  'media[].description': 'discussion-view:comparison',
  'items[].text': 'answer-view',
  'options[].label': 'answer-view',
  'sections[].heading': 'renderSections',
  'sections[].text': 'renderSections',
  'sections[].points[]': 'renderSectionPoints',
  'elements[].name': 'renderTerms',
  'elements[].description': 'renderTerms',
  'types[].name': 'renderTypes',
  'types[].description': 'renderTypes',
  'challenges[]': 'renderList',
  'wasteSorting.title': 'renderSorting',
  'wasteSorting.categories[].label': 'renderSorting',
  'wasteSorting.categories[].description': 'renderSorting',
  'stages[].title': 'renderSteps',
  'stages[].description': 'renderSteps',
  'goals[]': 'renderGoals',
  'schoolRole[]': 'renderGoals',
});

// Yields { slideId, path, key, value } for every string inside every slide.
export function collectStringLeaves(slides) {
  const out = [];
  for (const slide of slides) {
    const walk = (value, path, key) => {
      if (typeof value === 'string') {
        out.push({ slideId: slide.id, path, key, value });
        return;
      }
      if (Array.isArray(value)) {
        for (const item of value) walk(item, `${path}[]`, key);
        return;
      }
      if (value !== null && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) walk(v, path ? `${path}.${k}` : k, k);
      }
    };
    walk(slide, '', '');
  }
  return out;
}

// Returns the displayable leaves that have no renderer (empty when the contract holds).
export function findUnrenderableLeaves(slides) {
  const unknown = new Set();
  for (const leaf of collectStringLeaves(slides)) {
    if (TECHNICAL_KEYS.has(leaf.key)) continue;
    if (leaf.path === 'answerKey' || leaf.path.startsWith('answerKey.')) continue;
    if (!(leaf.path in RENDERABLE_PATHS)) unknown.add(`${leaf.slideId}:${leaf.path}`);
  }
  return [...unknown];
}

export function validateRenderable(slides) {
  const unknown = findUnrenderableLeaves(slides);
  if (unknown.length > 0) {
    throw new ContentError(`text without a renderer: ${unknown.join(', ')}`);
  }
  return slides;
}

// Strings the first version of the interface reads. Missing keys fail loudly.
const REQUIRED_STRING_PATHS = [
  'app.title',
  'navigation.next',
  'navigation.previous',
  'progress.slide',
  'progress.of',
  'messages.loading',
  'messages.error',
  'activities.tryAgain',
  'activities.check',
  'activities.score',
  'activities.discuss',
  'activities.correct',
  'activities.incorrect',
  'activities.correctAnswer',
  'activities.yourAnswer',
];

function valueAt(object, path) {
  return path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);
}

export function validateStrings(strings) {
  if (strings === null || typeof strings !== 'object') {
    throw new ContentError('strings must be an object');
  }
  for (const path of REQUIRED_STRING_PATHS) {
    const value = valueAt(strings, path);
    if (typeof value !== 'string' || value.trim() === '') {
      throw new ContentError(`missing interface string: ${path}`);
    }
  }
  return strings;
}

async function fetchJson(url, fetchImpl) {
  let response;
  try {
    response = await fetchImpl(url);
  } catch (cause) {
    throw new ContentError(`could not reach ${url}`, { cause });
  }
  if (!response.ok) {
    throw new ContentError(`${url} returned HTTP ${response.status}`);
  }
  try {
    return await response.json();
  } catch (cause) {
    throw new ContentError(`${url} is not valid JSON`, { cause });
  }
}

export async function loadContent(config, fetchImpl = globalThis.fetch) {
  const [slidesFile, strings] = await Promise.all([
    fetchJson(config.contentUrls.slides, fetchImpl),
    fetchJson(config.contentUrls.strings, fetchImpl),
  ]);
  const slides = validateSlides(slidesFile.slides, config.slideCount);
  validateRenderable(slides);
  validateStrings(strings);
  return { slides, strings, language: slidesFile.language, direction: slidesFile.direction };
}
