
// js/activities/discussion-view.js
// Presenter-led discussion layouts for slides 6 and 12.
// No answer controls, no scoring.
// Images are loaded from the paths defined in slides.ar.json.

import { altText } from '../ui/alt-text.js';

function questionList(doc, questions) {
  const list = doc.createElement('ol');
  list.className = 'discussion__list t-body';

  for (const question of questions) {
    const item = doc.createElement('li');
    item.textContent = question;
    list.append(item);
  }

  return list;
}

function heading(doc, text) {
  const element = doc.createElement('h3');
  element.className = 'discussion__heading t-ui';
  element.textContent = text;
  return element;
}

function createImage(doc, src, alt, className) {
  const image = doc.createElement('img');
  image.className = className;
  image.src = src;
  image.alt = alt;
  image.loading = 'lazy';
  image.decoding = 'async';

  return image;
}

export function renderComparison(slide, { doc, strings }) {
  const root = doc.createElement('div');
  root.className = 'activity activity--discussion';
  root.dataset.activity = slide.type;

  const pair = doc.createElement('div');
  pair.className = 'media-pair';

  for (const item of slide.media) {
    const panel = doc.createElement('figure');
    panel.className = 'media-panel';
    panel.dataset.role = item.role;

    if (item.image) {
      const image = createImage(
        doc,
        item.image,
        altText(strings, item.image, item.description),
        'media-panel__image',
      );
      panel.append(image);
    }

    const caption = doc.createElement('figcaption');
    caption.className = 'media-panel__text t-body';
    caption.textContent = item.description;

    panel.append(caption);
    pair.append(panel);
  }

  root.append(
    pair,
    heading(doc, strings.activities.discuss),
    questionList(doc, slide.questions),
  );

  return root;
}

export function renderScenario(slide, { doc, strings }) {
  const root = doc.createElement('div');
  root.className = 'activity activity--discussion';
  root.dataset.activity = slide.type;

  const scenario = doc.createElement('p');
  scenario.className = 'discussion__scenario t-h2';
  scenario.textContent = slide.scenario;

  root.append(scenario);

  if (slide.image) {
    const figure = doc.createElement('figure');
    figure.className = 'discussion__figure';

    const image = createImage(
      doc,
      slide.image,
      altText(strings, slide.image, `صورة توضيحية: ${slide.title}`),
      'discussion__image',
    );

    figure.append(image);
    root.append(figure);
  }

  root.append(
    heading(doc, strings.activities.discuss),
    questionList(doc, slide.questions),
  );

  return root;
}
