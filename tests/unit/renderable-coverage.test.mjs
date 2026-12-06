// Dynamic coverage: every string leaf in content/slides.ar.json must be either
// a technical field (never displayed) or a path that has a named owner in the renderer map.
// Nothing here counts a fixed number of strings; the JSON itself is the source of truth.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  collectStringLeaves,
  RENDERABLE_PATHS,
  TECHNICAL_KEYS,
  findUnrenderableLeaves,
} from '../../js/core/content.js';
import * as blocks from '../../js/ui/content-blocks.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const slides = JSON.parse(readFileSync(join(root, 'content/slides.ar.json'), 'utf8')).slides;

test('every non-technical string in the JSON has a renderer owner', () => {
  const unknown = findUnrenderableLeaves(slides);
  assert.deepEqual(unknown, [], `unrendered content: ${JSON.stringify(unknown)}`);
});

test('the leaf walker sees the string fields it must cover', () => {
  const leaves = collectStringLeaves(slides);
  assert.ok(leaves.length > 0);
  const paths = new Set(leaves.map((l) => l.path));
  assert.ok(paths.has('title'));
  assert.ok(paths.has('sections[].heading'));
  assert.ok(paths.has('wasteSorting.categories[].description'));
});

test('technical keys are found by the walker but never reported as unrendered', () => {
  for (const key of ['id', 'type', 'number', 'image', 'role', 'answerKey']) {
    assert.ok(TECHNICAL_KEYS.has(key), `${key} must be marked technical`);
  }
  const leaves = collectStringLeaves(slides);
  assert.ok(leaves.some((l) => l.key === 'id'), 'the walker must see id fields');
  assert.ok(leaves.some((l) => l.path.startsWith('answerKey')), 'the walker must see answer key values');
  const reported = findUnrenderableLeaves(slides).join(' ');
  assert.equal(/:(id|type|number|image|role|answerKey)/.test(reported), false);
});

test('every renderer owner named in the map is implemented', () => {
  const owners = new Set(Object.values(RENDERABLE_PATHS));
  const implemented = new Set([
    ...Object.keys(blocks),
    // Owners implemented in the existing modules.
    'slide-view:title',
    'slide-view:text',
    'slide-view:cover',
    'slide-view:instructions',
    'slide-view:list',
    'answer-view',
    'discussion-view:comparison',
    'discussion-view:scenario',
    'discussion-view:question',
  ]);
  for (const owner of owners) {
    assert.ok(implemented.has(owner), `owner ${owner} is not implemented`);
  }
});

test('the renderer map has no stale paths that the JSON no longer contains', () => {
  const present = new Set(collectStringLeaves(slides).map((l) => l.path));
  const stale = Object.keys(RENDERABLE_PATHS).filter((p) => !present.has(p));
  assert.deepEqual(stale, [], `paths in the map but not in the JSON: ${stale.join(', ')}`);
});
