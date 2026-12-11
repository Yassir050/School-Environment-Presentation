// js/ui/content-blocks.js
// One renderer per structured content type (slides 2, 3, 7, 9, 10, 11, 14 and 15).
// Every value is written with textContent. No text is added here: labels come from the content.
// Each renderer returns DOM nodes that the caller appends to the slide, in order.

function el(doc, tag, className, text, field) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  if (field) node.dataset.field = field;
  return node;
}

function list(doc, className, items, field, itemClass = '') {
  const ul = el(doc, 'ul', className, undefined, field);
  for (const item of items) {
    ul.append(el(doc, 'li', itemClass, item));
  }
  return ul;
}

// A text value that may contain blank lines: each paragraph becomes its own <p>.
export function renderParagraphs(doc, text, className, field) {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map((part) => el(doc, 'p', className, part, field));
}

// Slide 2: sections with a heading and a text each.
export function renderSections(doc, sections) {
  const wrap = el(doc, 'div', 'content-sections');
  for (const section of sections) {
    const block = el(doc, 'section', 'content-section');
    block.append(
      el(doc, 'h3', 'content-section__heading t-h2', section.heading, 'sections'),
      el(doc, 'p', 'content-section__text t-body', section.text, 'sections'),
    );
    wrap.append(block);
  }
  return [wrap];
}

// Slide 9: two groups side by side, each with a heading and its points.
// The scientific caveat stays inside its own health point (same <li>, same text), but its clause is
// wrapped in a span so CSS can set it apart. Concatenated, the span and text equal the original string.
const SCIENTIFIC_CAVEAT = 'دون إثبات علاقة سببية';

function pointWithCaveat(doc, text) {
  const li = el(doc, 'li', '');
  const at = text.indexOf(SCIENTIFIC_CAVEAT);
  if (at <= 0) {
    li.textContent = text;
    return li;
  }
  li.append(doc.createTextNode(text.slice(0, at)), el(doc, 'span', 'slide__caveat', text.slice(at), 'sections'));
  return li;
}

export function renderSectionPoints(doc, sections) {
  const wrap = el(doc, 'div', 'content-columns');
  for (const section of sections) {
    const column = el(doc, 'section', 'content-column');
    const ul = el(doc, 'ul', 'slide__list t-body', undefined, 'sections');
    for (const point of section.points) ul.append(pointWithCaveat(doc, point));
    column.append(el(doc, 'h3', 'content-column__heading t-h2', section.heading, 'sections'), ul);
    wrap.append(column);
  }
  return [wrap];
}

// Slide 3: term and explanation pairs.
export function renderTerms(doc, elements) {
  const dl = el(doc, 'dl', 'content-terms');
  for (const item of elements) {
    const row = el(doc, 'div', 'content-term');
    row.append(
      el(doc, 'dt', 'content-term__name t-body', item.name, 'elements'),
      el(doc, 'dd', 'content-term__text t-body', item.description, 'elements'),
    );
    dl.append(row);
  }
  return [dl];
}

// Slide 7: PM2.5 scale values. They mirror the air description text, which states both values.
const PM25_SCALE_MAX = 70;
const PM25_WHO_GUIDELINE = 5;
const PM25_PAKISTAN_2025 = 67.3;

// Decorative scale for the air card. Hidden from screen readers because the description already
// states both values and their meaning. Position: 0 at the start edge (right in RTL), 70 at the end.
function pm25Scale(doc, labels) {
  const wrap = el(doc, 'div', 'pm-scale');
  wrap.setAttribute('aria-hidden', 'true');

  const track = el(doc, 'div', 'pm-scale__track');
  const markers = [
    ['who', PM25_WHO_GUIDELINE, labels.who, String(PM25_WHO_GUIDELINE)],
    ['pakistan', PM25_PAKISTAN_2025, labels.pakistan, String(PM25_PAKISTAN_2025)],
  ];
  for (const [name, value, label, shown] of markers) {
    const marker = el(doc, 'span', `pm-scale__marker pm-scale__marker--${name}`);
    marker.style.setProperty('--pm', String(value));
    marker.append(
      el(doc, 'span', 'pm-scale__value', shown),
      el(doc, 'span', 'pm-scale__name', label),
    );
    track.append(marker);
  }

  const bounds = el(doc, 'div', 'pm-scale__bounds');
  const maxLabel = el(doc, 'span', '', `${PM25_SCALE_MAX} µg/m³`);
  maxLabel.dir = 'ltr'; // keep the number and unit in reading order inside the RTL page
  bounds.append(el(doc, 'span', '', '0'), maxLabel);

  wrap.append(track, bounds);
  return wrap;
}

// Slide 7: pollution types as cards with a name and a description.
export function renderTypes(doc, types, strings) {
  const ul = el(doc, 'ul', 'content-cards');
  for (const item of types) {
    const li = el(doc, 'li', 'content-card');
    li.append(
      el(doc, 'h3', 'content-card__title t-h2', item.name, 'types'),
      el(doc, 'p', 'content-card__text t-body', item.description, 'types'),
    );
    if (item.id === 'air' && strings?.pollutionScale) {
      li.append(pm25Scale(doc, strings.pollutionScale));
    }
    ul.append(li);
  }
  return [ul];
}

// Slides 10 and others: a plain list of sentences.
export function renderList(doc, items, field) {
  return [list(doc, 'slide__list t-body', items, field)];
}

// Slide 11: a heading and a grid of sorting categories.
export function renderSorting(doc, wasteSorting) {
  const wrap = el(doc, 'section', 'content-sorting');
  wrap.append(el(doc, 'h3', 'content-sorting__title t-h2', wasteSorting.title, 'wasteSorting'));
  const grid = el(doc, 'ul', 'content-grid');
  for (const category of wasteSorting.categories) {
    const li = el(doc, 'li', 'content-card');
    li.append(
      el(doc, 'h4', 'content-card__title t-body', category.label, 'wasteSorting'),
      el(doc, 'p', 'content-card__text t-body', category.description, 'wasteSorting'),
    );
    grid.append(li);
  }
  wrap.append(grid);
  return [wrap];
}

// Slide 14: the process is a sequence, so the steps are an ordered list.
export function renderSteps(doc, stages) {
  const ol = el(doc, 'ol', 'content-steps');
  for (const stage of stages) {
    const li = el(doc, 'li', 'content-step');
    li.append(
      el(doc, 'h3', 'content-step__title t-h2', stage.title, 'stages'),
      el(doc, 'p', 'content-step__text t-body', stage.description, 'stages'),
    );
    ol.append(li);
  }
  return [ol];
}

// Slide 15: goals, then the school's role. Two lists, no invented headings.
export function renderGoals(doc, goals, schoolRole) {
  const wrap = el(doc, 'div', 'content-columns');
  if (Array.isArray(goals) && goals.length > 0) {
    wrap.append(list(doc, 'slide__list t-body content-goals', goals, 'goals'));
  }
  if (Array.isArray(schoolRole) && schoolRole.length > 0) {
    wrap.append(list(doc, 'slide__list t-body content-role', schoolRole, 'schoolRole'));
  }
  return [wrap];
}

// Slide 10: one tile per challenge, each statement as plain text in its own list item (no numbering).
export function renderChallenges(doc, items) {
  const ul = el(doc, 'ul', 'slide__challenges t-body', undefined, 'challenges');
  for (const item of items) ul.append(el(doc, 'li', 'slide__challenge', item));
  return [ul];
}
