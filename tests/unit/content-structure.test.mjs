// Content contract for slide 2 and the slide list as a whole.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { validateSlides } from '../../js/core/content.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const file = JSON.parse(readFileSync(join(root, 'content/slides.ar.json'), 'utf8'));
const slides = file.slides;

// Approved introduction, verbatim (two paragraphs separated by one blank line).
const APPROVED_INTRO =
  'تُعدّ البيئة المدرسية فضاءً أساسياً للتعلم والتربية، فهي المكان الذي يقضي فيه التلاميذ جزءاً مهماً من يومهم. لذلك، فإن المحافظة على نظافتها وحمايتها من التلوث مسؤولية مشتركة بين جميع أفراد المجتمع المدرسي.\n\nومن خلال هذا العرض، سنتعرف على أهمية البيئة المدرسية، وأبرز المشكلات التي تهددها، والطرق العملية للمساهمة في حمايتها.';

const SECTION_3_TEXT = 'تساهم المدرسة في ترسيخ عادات النظافة والمحافظة على الموارد لدى التلاميذ.';

test('there are 18 slides with valid numbering and ids', () => {
  assert.equal(file.totalSlides, 18);
  assert.doesNotThrow(() => validateSlides(slides, 18));
});

test('slide 2 carries the approved introduction verbatim', () => {
  const slide2 = slides[1];
  assert.equal(slide2.number, 2);
  assert.equal(slide2.intro, APPROVED_INTRO);
});

test('slide 2 keeps sections 1 and 2 unchanged and replaces section 3 text', () => {
  const sections = slides[1].sections;
  assert.equal(sections.length, 3);
  assert.equal(sections[0].heading, 'البيئة أساس الحياة');
  assert.equal(sections[0].text, 'توفر لنا البيئة الهواء والماء والغذاء والموارد الضرورية لاستمرار الحياة.');
  assert.equal(sections[1].heading, 'تحديات بيئية');
  assert.equal(sections[1].text, 'تواجه بيئتنا تحديات عديدة، من بينها التلوث وتراكم النفايات والاستعمال غير المسؤول للموارد.');
  assert.equal(sections[2].heading, 'دور المدرسة');
  assert.equal(sections[2].text, SECTION_3_TEXT);
});

test('slide 2 is still one introduction slide, not a duplicate', () => {
  const introductions = slides.filter((s) => s.type === 'introduction');
  assert.equal(introductions.length, 1);
});

test('the five legacy files stay in the package', async () => {
  const { existsSync } = await import('node:fs');
  for (const path of ['js/scenes.js', 'js/activities.js', 'js/navigation.js', 'js/slides.js', 'css/style.css']) {
    assert.equal(existsSync(join(root, path)), true, `${path} must not be removed`);
  }
});
