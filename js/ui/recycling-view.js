// js/ui/recycling-view.js
// Slide 14 (recyclingProcess): title, four stage buttons, one photo per stage, safety note.
// Text comes only from content/slides.ar.json. Images are local WebP files. They load only on
// tablet and desktop widths; mobile shows the steps alone. The selected image crossfades in.

const WIDE_QUERY = '(min-width: 768px)';

// Local images, one per stage, in stage order. Alt text describes the stage, not the picture.
const STAGE_IMAGES = Object.freeze([
  { src: 'assets/img/slide-14/slide-14-stage-1-collection.webp', alt: 'حاويات تجميع بلاستيكية ملونة تحتوي على زجاجات بلاستيكية، لجمع البلاستيك لإعادة تدويره' },
  { src: 'assets/img/slide-14/slide-14-stage-2-sorting.webp', alt: 'عاملون يفرزون زجاجات بلاستيكية على سير ناقل داخل منشأة لإعادة التدوير' },
  { src: 'assets/img/slide-14/slide-14-stage-3-reprocessing.webp', alt: 'رقائق وحبيبات بلاستيكية تتساقط من آلة صناعية في منشأة لإعادة المعالجة' },
  { src: 'assets/img/slide-14/slide-14-stage-4-products.webp', alt: 'منتجات متنوعة مصنوعة من بلاستيك معاد تدويره' },
]);

function el(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function wantsImages(doc) {
  const win = doc.defaultView;
  return Boolean(win?.matchMedia && win.matchMedia(WIDE_QUERY).matches);
}

export function renderRecyclingProcess(doc, slide) {
  // The slide title is written by renderSlide; this block starts after it.
  const nodes = [];

  const layout = el(doc, 'div', 'recycling');
  layout.dataset.field = 'stages';

  // Image area: one figure per stage, stacked; only the active one is visible.
  const imageArea = el(doc, 'div', 'recycling__scene');
  const figures = STAGE_IMAGES.map((item, index) => {
    const figure = el(doc, 'figure', 'recycling__figure');
    figure.dataset.stage = String(index);
    const image = el(doc, 'img', 'recycling__image');
    image.alt = item.alt;
    image.decoding = 'async';
    image.width = 1600;
    image.height = 900;
    // src is set only on tablet and desktop widths, so phones never fetch the images.
    image.dataset.src = item.src;
    figure.append(image);
    if (index === 0) figure.classList.add('is-current');
    imageArea.append(figure);
    return figure;
  });
  const loadImages = () => {
    if (!wantsImages(doc)) return;
    figures.forEach((figure) => {
      const image = figure.querySelector('img');
      if (!image.getAttribute('src')) image.src = image.dataset.src;
    });
  };
  loadImages();
  // Resizing from phone to tablet or desktop loads the images without a reload.
  const win = doc.defaultView;
  if (win?.matchMedia) {
    const query = win.matchMedia(WIDE_QUERY);
    if (query.addEventListener) query.addEventListener('change', loadImages);
    else if (query.addListener) query.addListener(loadImages);
  }

  // Stage buttons: one per stage, in source order.
  const list = el(doc, 'ol', 'recycling__steps');
  const buttons = slide.stages.map((stage, index) => {
    const item = el(doc, 'li', 'recycling__step');
    const button = el(doc, 'button', 'recycling__button');
    button.type = 'button';
    button.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    button.dataset.stage = String(index);
    button.append(
      el(doc, 'span', 'recycling__num', String(stage.number)),
      el(doc, 'span', 'recycling__text'),
    );
    const text = button.querySelector('.recycling__text');
    text.append(
      el(doc, 'span', 'recycling__step-title t-h2', stage.title),
      el(doc, 'span', 'recycling__step-desc t-body', stage.description),
    );
    item.append(button);
    list.append(item);
    return button;
  });
  // The number is decorative: it comes from the source's stage.number and is hidden from screen readers.
  list.querySelectorAll('.recycling__num').forEach((node) => node.setAttribute('aria-hidden', 'true'));

  // Progress: four segments, filled up to the active stage (decorative; the buttons carry the state).
  const progress = el(doc, 'div', 'recycling__progress');
  progress.setAttribute('aria-hidden', 'true');
  const segments = slide.stages.map(() => el(doc, 'span', 'recycling__segment'));
  progress.append(...segments);

  const select = (index) => {
    segments.forEach((segment, i) => segment.classList.toggle('is-done', i <= index));
    buttons.forEach((button, i) => {
      const on = i === index;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.parentElement.classList.toggle('is-active', on);
    });
    figures.forEach((figure, i) => figure.classList.toggle('is-current', i === index));
  };
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  buttons[0]?.parentElement.classList.add('is-active');

  layout.append(imageArea, progress, list);
  nodes.push(layout);

  // Safety note: exact text, after the steps.
  if (typeof slide.safetyNote === 'string' && slide.safetyNote.trim() !== '') {
    const note = el(doc, 'p', 't-ui slide__text recycling__safety', slide.safetyNote);
    note.dataset.field = 'safetyNote';
    nodes.push(note);
  }

  return nodes;
}
