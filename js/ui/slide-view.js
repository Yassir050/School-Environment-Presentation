
// js/ui/slide-view.js
// Builds the DOM for one slide. Every value is written with textContent (no HTML injection).
// Presenter notes are never rendered to the audience and this module never reads them.
// Slides 6 and 12 are discussion layouts; slides 8 and 16 are answer-checking activities.

import { renderAnswerActivity } from '../activities/answer-view.js';
import { renderComparison, renderScenario } from '../activities/discussion-view.js';
import { SCENE_BY_SLIDE_NUMBER } from '../scenes/scene-map.js';
import { altText } from './alt-text.js';
import { renderRecyclingProcess } from './recycling-view.js';
import {
  renderParagraphs, renderSections, renderSectionPoints, renderTerms, renderTypes,
  renderList, renderChallenges, renderSorting, renderSteps, renderGoals,
} from './content-blocks.js';

const TEXT_FIELDS = [
  'subtitle',
  'intro',
  'definition',
  'problem',
  'solution',
  'safetyNote',
  'appreciation',
  'closingMessage',
  'closingQuestion',
  'presenter',
  'school',
];

function textBlock(doc, tag, className, text, field) {
  const element = doc.createElement(tag);
  element.className = className;
  element.textContent = text;
  element.dataset.field = field;
  return element;
}

function stringList(doc, items, field) {
  const list = doc.createElement('ul');
  list.className = 't-body slide__list';
  list.dataset.field = field;

  for (const item of items) {
    const li = doc.createElement('li');
    li.textContent = item;
    list.append(li);
  }

  return list;
}

function imageFigure(doc, src, alt, className = 'slide__image') {
  const figure = doc.createElement('figure');
  figure.className = 'slide__image-figure';

  const image = doc.createElement('img');
  image.className = className;
  image.src = src;
  image.alt = alt;
  image.loading = 'lazy';
  image.decoding = 'async';

  figure.append(image);
  return figure;
}

function activityFor(slide, context) {
  switch (slide.type) {
    case 'comparisonActivity':
      return renderComparison(slide, context);
    case 'scenarioActivity':
      return renderScenario(slide, context);
    case 'matchingActivity':
    case 'trueFalseActivity':
      return renderAnswerActivity(slide, context);
    default:
      return null;
  }
}

// `context` carries the document and the loaded interface strings.
function iconSvg(doc, paths) {
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}

function renderCover(slide, doc) {
  const section = doc.createElement('section');
  section.className = 'slide cover';
  section.dataset.slideId = slide.id;
  section.dataset.slideType = 'cover';
  section.setAttribute('aria-labelledby', 'slide-title-1');

  const ambient = doc.createElement('div');
  ambient.className = 'cover__ambient';
  ambient.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 12; i += 1) {
    const particle = doc.createElement('span');
    particle.className = 'cover__particle';
    particle.dataset.particle = String(i + 1);
    ambient.append(particle);
  }
  section.append(ambient);

  const topbar = doc.createElement('div');
  topbar.className = 'cover__topbar';
 const school = textBlock(doc, 'p', 'cover__school t-ui', slide.school, 'school');
 const schoolLogo = doc.createElement('img');
 schoolLogo.className = 'cover__school-logo';
 schoolLogo.src = 'assets/img/school-logo.png';
 schoolLogo.alt = 'شعار مدرسة ابن بطوطة';
 schoolLogo.width = 58;
 schoolLogo.height = 58;
 school.prepend(schoolLogo);
 topbar.append(school);

  const controls = doc.createElement('div');
  controls.className = 'cover__controls';
  const fullscreen = doc.createElement('button');
  fullscreen.className = 'cover__icon-button';
  fullscreen.id = 'cover-fullscreen-btn';
  fullscreen.type = 'button';
  fullscreen.setAttribute('aria-label', 'ملء الشاشة');
  fullscreen.setAttribute('aria-pressed', 'false');
  fullscreen.append(iconSvg(doc, ['M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3']));
  controls.append(fullscreen);
  topbar.append(controls);
  section.append(topbar);

  const layout = doc.createElement('div');
  layout.className = 'cover__layout';
  const copy = doc.createElement('div');
  copy.className = 'cover__copy';

  const title = textBlock(doc, 'h1', 'cover__title', slide.title, 'title');
  title.id = 'slide-title-1';
  const subtitle = textBlock(doc, 'p', 'cover__subtitle', slide.subtitle, 'subtitle');
  const info = doc.createElement('div');
  info.className = 'cover__presenter';
  const presenter = textBlock(doc, 'p', 'cover__presenter-name', slide.presenter, 'presenter');
  const presenterLabel = textBlock(doc, 'p', 'cover__presenter-label', 'إعداد وتقديم', 'presenter-label');
  const schoolLine = textBlock(doc, 'p', 'cover__presenter-school', slide.school, 'school');
  info.append(presenterLabel, presenter, schoolLine);

  const start = doc.createElement('button');
  start.className = 'cover__start';
  start.id = 'cover-start-btn';
  start.type = 'button';
  start.textContent = 'ابدأ العرض';
  start.setAttribute('aria-label', 'ابدأ العرض وانتقل إلى الشريحة الثانية');

  copy.append(title, subtitle, info, start);

  const visual = doc.createElement('div');
  visual.className = 'cover__visual';
  visual.setAttribute('aria-label', 'كرة أرضية ثلاثية الأبعاد');
  const glow = doc.createElement('div');
  glow.className = 'cover__earth-glow';
  glow.setAttribute('aria-hidden', 'true');
  const earth = doc.createElement('div');
  earth.className = 'cover__earth scene-host';
  earth.dataset.scene = 'coverEarth';
  earth.dataset.sceneState = 'fallback';
  const image = doc.createElement('img');
  image.src = 'assets/img/cover-earth-fallback.svg';
  image.alt = 'كرة أرضية تمثل كوكب الأرض مع القارات والمحيطات والسحب';
  image.className = 'cover__earth-fallback';
  image.loading = 'eager';
  image.decoding = 'async';
  earth.append(image);
  visual.append(glow, earth);
  layout.append(copy, visual);
  section.append(layout);
  return section;
}

export function renderSlide(slide, { doc = document, strings } = {}) {
  if (!strings) {
    throw new TypeError('renderSlide needs the interface strings for activity labels');
  }

  if (slide.type === 'cover') return renderCover(slide, doc);

  const section = doc.createElement('section');
  section.className = 'slide';
  section.dataset.slideId = slide.id;
  section.dataset.slideType = slide.type;

  const titleId = `slide-title-${slide.number}`;
  section.setAttribute('aria-labelledby', titleId);

  const isCover = slide.type === 'cover';
  const title = doc.createElement(isCover ? 'h1' : 'h2');
  title.id = titleId;
  title.className = isCover ? 't-display slide__title' : 't-h1 slide__title';
  title.textContent = slide.title;
  section.append(title);

  for (const field of TEXT_FIELDS) {
    // Slide 14 renders its safety note after the steps (renderRecyclingProcess).
    if (slide.type === 'recyclingProcess' && field === 'safetyNote') continue;
    // Slide 17: the closing message follows the statements (appended below), not precedes them.
    if (slide.type === 'conclusion' && field === 'closingMessage') continue;
    // Slide 18: the question and closing message follow the appreciation, in source order (appended below).
    if (slide.type === 'thanks' && (field === 'closingQuestion' || field === 'closingMessage')) continue;
    if (typeof slide[field] === 'string' && slide[field].trim() !== '') {
      if (field === 'intro') {
        // Blank lines separate paragraphs; each paragraph is its own element.
        section.append(...renderParagraphs(doc, slide[field], 't-body slide__text', field));
        continue;
      }
      const className =
        field === 'subtitle' ? 't-h2 slide__subtitle' : 't-body slide__text';

      section.append(textBlock(doc, 'p', className, slide[field], field));
    }
  }

  // Display the main illustration for slides that define a slide-level image.
  // Scenario images are rendered inside their activity layout instead.
  if (slide.image && slide.type !== 'scenarioActivity') {
    section.append(
      imageFigure(doc, slide.image, altText(strings, slide.image, `صورة توضيحية: ${slide.title}`)),
    );
  }

  if (typeof slide.instructions === 'string') {
    section.append(
      textBlock(doc, 'p', 't-ui slide__text', slide.instructions, 'instructions'),
    );
  }

  for (const field of ['points', 'statements']) {
    const value = slide[field];

    if (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((item) => typeof item === 'string')
    ) {
      section.append(stringList(doc, value, field));
    }
  }

  if (slide.type === 'conclusion' && typeof slide.closingMessage === 'string' && slide.closingMessage.trim() !== '') {
    section.append(textBlock(doc, 'p', 'slide__closing t-h2', slide.closingMessage, 'closingMessage'));
  }

  if (slide.type === 'thanks') {
    if (typeof slide.closingQuestion === 'string' && slide.closingQuestion.trim() !== '') {
      section.append(textBlock(doc, 'p', 'slide__question t-body', slide.closingQuestion, 'closingQuestion'));
    }
    if (typeof slide.closingMessage === 'string' && slide.closingMessage.trim() !== '') {
      section.append(textBlock(doc, 'p', 'slide__closing t-h2', slide.closingMessage, 'closingMessage'));
    }
  }

  // Structured content: each type has its own renderer (js/ui/content-blocks.js).
  if (Array.isArray(slide.sections)) {
    const render = slide.type === 'effects' ? renderSectionPoints : renderSections;
    section.append(...render(doc, slide.sections));
  }
  if (Array.isArray(slide.elements)) section.append(...renderTerms(doc, slide.elements));
  if (Array.isArray(slide.types)) section.append(...renderTypes(doc, slide.types, strings));
  if (typeof slide.sourceNote === 'string' && slide.sourceNote.trim() !== '') {
    section.append(textBlock(doc, 'p', 't-ui slide__source', slide.sourceNote, 'sourceNote'));
  }
  if (Array.isArray(slide.challenges)) section.append(...renderChallenges(doc, slide.challenges));
  if (slide.wasteSorting) section.append(...renderSorting(doc, slide.wasteSorting));
  if (slide.type === 'recyclingProcess' && Array.isArray(slide.stages)) {
    section.append(...renderRecyclingProcess(doc, slide));
  } else if (Array.isArray(slide.stages)) {
    section.append(...renderSteps(doc, slide.stages));
  }
  if (Array.isArray(slide.goals) || Array.isArray(slide.schoolRole)) {
    section.append(...renderGoals(doc, slide.goals, slide.schoolRole));
  }

  const activity = activityFor(slide, { doc, strings });
  if (activity) section.append(activity);

  // Mark the element that a 3D scene may replace. The 2D image inside it stays as the fallback.
  const sceneName = SCENE_BY_SLIDE_NUMBER[slide.number];
  if (sceneName) {
    const host = section.querySelector('.slide__image-figure, .media-pair, .discussion__figure');
    if (host) {
      host.classList.add('scene-host');
      host.dataset.scene = sceneName;
    }
  }

  return section;
}
