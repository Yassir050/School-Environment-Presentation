// Generates tests/fixtures/protected-baseline.json. Run once on the untouched copy only.
// Fingerprints: every CSS rule whose selector mentions "cover" (any depth),
// the renderCover function source, and whole files/dirs that must not change.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const sha = (s) => createHash('sha256').update(s).digest('hex');

export function coverCssRules(css) {
  const out = [];
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  function walk(text) {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open === -1) break;
      const prelude = text.slice(i, open).trim();
      // find matching close brace
      let depth = 1;
      let j = open + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === '{') depth += 1;
        else if (text[j] === '}') depth -= 1;
        j += 1;
      }
      const body = text.slice(open + 1, j - 1);
      if (prelude.startsWith('@')) {
        walk(body);
      } else if (/cover/.test(prelude)) {
        out.push(`${prelude.replace(/\s+/g, ' ')}{${body.replace(/\s+/g, ' ').trim()}}`);
      }
      i = j;
    }
  }
  walk(stripped);
  return out;
}

export function renderCoverSource(js) {
  const start = js.indexOf('function renderCover(');
  const end = js.indexOf('export function renderSlide(');
  if (start === -1 || end === -1) throw new Error('renderCover boundaries not found');
  return js.slice(start, end).replace(/\s+/g, ' ').trim();
}

function filesUnder(dir) {
  const out = [];
  for (const name of readdirSync(join(root, dir))) {
    const p = join(root, dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(relative(root, p)));
    else out.push(relative(root, p).split('\\').join('/'));
  }
  return out.sort();
}

export function fingerprintFiles(paths) {
  const result = {};
  for (const p of paths) result[p] = sha(readFileSync(join(root, p)));
  return result;
}

if (process.argv[2] === 'write') {
  const legacy = ['js/scenes.js', 'js/activities.js', 'js/navigation.js', 'js/slides.js', 'css/style.css'];
  const baseline = {
    coverCssRules: coverCssRules(readFileSync(join(root, 'css/app.css'), 'utf8')).map((r) => sha(r)),
    coverCssRuleCount: coverCssRules(readFileSync(join(root, 'css/app.css'), 'utf8')).length,
    coverRendererSha: sha(renderCoverSource(readFileSync(join(root, 'js/ui/slide-view.js'), 'utf8'))),
    frozenFiles: fingerprintFiles([
      'index.html', 'js/main.js', 'js/config.js', 'css/tokens.css', 'css/base.css', 'css/fonts.css',
      ...filesUnder('js/scenes'), ...filesUnder('vendor/three'), ...filesUnder('assets/img'),
      'assets/img-src/cover-earth-fallback.svg'.replace('assets/img-src/', 'assets/img/'),
      ...legacy,
    ]),
    legacyFiles: fingerprintFiles(legacy),
  };
  writeFileSync(join(root, 'tests/fixtures/protected-baseline.json'), JSON.stringify(baseline, null, 2) + '\n');
  console.log('cover rules:', baseline.coverCssRuleCount, 'frozen files:', Object.keys(baseline.frozenFiles).length);
}
