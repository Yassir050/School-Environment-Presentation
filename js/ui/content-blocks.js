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
export function renderSectionPoints(doc, sections) {
  const wrap = el(doc, 'div', 'content-columns');
  for (const section of sections) {
    const column = el(doc, 'section', 'content-column');
    column.append(
      el(doc, 'h3', 'content-column__heading t-h2', section.heading, 'sections'),
      list(doc, 'slide__list t-body', section.points, 'sections'),
    );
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

// Slide 7: pollution types as cards with a name and a description.
export function renderTypes(doc, types) {
  const ul = el(doc, 'ul', 'content-cards');
  for (const item of types) {
    const li = el(doc, 'li', 'content-card');
    li.append(
      el(doc, 'h3', 'content-card__title t-h2', item.name, 'types'),
      el(doc, 'p', 'content-card__text t-body', item.description, 'types'),
    );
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
