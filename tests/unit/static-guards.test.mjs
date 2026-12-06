// Static guards over the active application code (the modules reachable from js/main.js).
// Legacy files are checked only for being unchanged.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { coverCssRules, renderCoverSource, fingerprintFiles } from '../fixtures/make-protected-baseline.mjs';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const sha = (s) => createHash('sha256').update(s).digest('hex');
const baseline = JSON.parse(read('tests/fixtures/protected-baseline.json'));

function activeModules() {
  const seen = new Set();
  const queue = ['js/main.js'];
  while (queue.length) {
    const rel = queue.shift();
    if (seen.has(rel) || !existsSync(join(root, rel))) continue;
    seen.add(rel);
    const src = read(rel);
    for (const m of src.matchAll(/(?:import|export)\s+[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      const spec = m[1] || m[2];
      if (!spec.startsWith('.')) continue;
      queue.push(join(dirname(rel), spec).split('\\').join('/'));
    }
  }
  return [...seen].map((p) => resolve(root, p).slice(root.length + 1).split('\\').join('/'));
}

const active = activeModules();

test('active modules are discovered from js/main.js', () => {
  assert.ok(active.includes('js/main.js'));
  assert.ok(active.includes('js/ui/slide-view.js'));
  assert.ok(active.includes('js/scenes/scene-mount.js'));
});

test('no keyboard, presenter, sound, timer or auto-advance code in active modules', () => {
  // The teacher's name is the content field "presenter"; only presenter-mode code is forbidden.
  const forbidden = /addEventListener\(\s*['"](keydown|keyup|keypress)['"]|presenter[-_ ]?(panel|timer|notes|mode|model|slot|sound)|PresenterPanel|AudioContext|webkitAudioContext|projector|auto-?advance|autoAdvance/i;
  for (const rel of active) {
    const src = read(rel).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    assert.equal(forbidden.test(src), false, `${rel} contains a forbidden control`);
  }
});

test('no external URLs and no innerHTML in active modules', () => {
  for (const rel of active) {
    const src = read(rel);
    assert.equal(/https?:\/\//.test(src.replace(/https?:\/\/www\.w3\.org\/2000\/svg/g, '')), false, `${rel} has an external URL`);
    assert.equal(/\binnerHTML\b|insertAdjacentHTML|outerHTML\s*=/.test(src), false, `${rel} writes HTML`);
  }
});

test('no new runtime dependency or CDN import is introduced', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(Object.keys(pkg.dependencies ?? {}).length, 0);
  assert.equal(Object.keys(pkg.devDependencies ?? {}).length, 0);
  for (const rel of active) {
    assert.equal(/cdn\.|jsdelivr|unpkg\.com|cdnjs/.test(read(rel)), false, `${rel} imports from a CDN`);
  }
});

test('the cover CSS rules are byte-identical to the approved baseline', () => {
  const rules = coverCssRules(read('css/app.css'));
  assert.equal(rules.length, baseline.coverCssRuleCount);
  assert.deepEqual(rules.map(sha), baseline.coverCssRules);
});

test('the cover renderer source is unchanged', () => {
  assert.equal(sha(renderCoverSource(read('js/ui/slide-view.js'))), baseline.coverRendererSha);
});

test('frozen files (cover, scenes, vendor, images, legacy) are unchanged', () => {
  const now = fingerprintFiles(Object.keys(baseline.frozenFiles));
  const changed = Object.keys(baseline.frozenFiles).filter((p) => now[p] !== baseline.frozenFiles[p]);
  assert.deepEqual(changed, []);
});

test('the five legacy files are unchanged', () => {
  const now = fingerprintFiles(Object.keys(baseline.legacyFiles));
  assert.deepEqual(now, baseline.legacyFiles);
});

test('no slide-level CSS sets body text below 18px', () => {
  const css = read('css/typography.css');
  const scoped = css.match(/\.slide:not\(\.cover\)\s+\.t-body\s*\{[^}]*\}|\.slide:not\(\.cover\)\s+\.t-ui\s*\{[^}]*\}/g) ?? [];
  assert.equal(scoped.length, 2, 'both scoped typography rules must exist');
  for (const rule of scoped) {
    const min = Number(rule.match(/clamp\((\d+)px/)?.[1]);
    assert.ok(min >= 18, `scoped rule below 18px: ${rule}`);
    assert.equal(/\b(14|16)px\b/.test(rule), false, `scoped rule uses 14px or 16px: ${rule}`);
  }
});

test('the approved interface sizes are declared', () => {
  const css = read('css/typography.css');
  assert.match(css, /\.slide:not\(\.cover\)\s+\.t-body\s*\{[^}]*clamp\(18px,\s*1\.4vw,\s*24px\)/);
  assert.match(css, /\.slide:not\(\.cover\)\s+\.t-ui\s*\{[^}]*clamp\(18px,\s*1\.2vw,\s*22px\)/);
});
