// Browser checks (Playwright + Chromium). Not part of `npm test`.
// Requires Playwright: set PLAYWRIGHT_MODULE to its entry file if it is not resolvable from here.
// Optional: COVER_BASELINE=<path to baseline.json captured from the untouched copy>
//           COVER_BASELINE_DIR=<dir with cover-<width>.png from the same capture>
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
// Independent of js/core/content.js on purpose: the DOM check must not reuse the code it verifies.
const TECHNICAL_KEYS = new Set(['id', 'type', 'number', 'image', 'role', 'answerKey']);
function collectStringLeaves(slides) {
  const out = [];
  for (const slide of slides) {
    const walk = (value, path, key) => {
      if (typeof value === 'string') { out.push({ slideId: slide.id, path, key, value }); return; }
      if (Array.isArray(value)) { value.forEach((v) => walk(v, `${path}[]`, key)); return; }
      if (value && typeof value === 'object') for (const k of Object.keys(value)) walk(value[k], path ? `${path}.${k}` : k, k);
    };
    walk(slide, '', '');
  }
  return out;
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = process.env.BROWSER_OUT ?? join(tmpdir(), 'school-environment-browser-out');
mkdirSync(OUT, { recursive: true });
const WIDTHS = [1280, 1366, 1440, 1920, 390];
const LAYOUT_WIDTHS = [1280, 1366, 1440, 1920, 390, 768];
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

function startServer() {
  const server = createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = join(root, urlPath === '/' ? 'index.html' : urlPath);
    if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const norm = (s) => s.replace(/\s+/g, ' ').trim();

async function main() {
  const playwrightEntry = process.env.PLAYWRIGHT_MODULE ?? 'playwright';
  const playwright = await import(playwrightEntry.startsWith('/') ? pathToFileURL(playwrightEntry).href : playwrightEntry);
  const chromium = playwright.chromium ?? playwright.default.chromium;
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const slides = JSON.parse(readFileSync(join(root, 'content/slides.ar.json'), 'utf8')).slides;
  const strings = JSON.parse(readFileSync(join(root, 'content/strings.ar.json'), 'utf8'));

  const externalRequests = [];
  const failedRequests = [];
  const consoleErrors = [];
  const isKnownGpuWarning = (t) => /GL Driver Message|GPU stall/.test(t);

  async function openPage(opts = {}) {
    const context = await browser.newContext({ deviceScaleFactor: 1, ...opts.context });
    const page = await context.newPage();
    page.on('console', (m) => {
      if ((m.type() === 'error' || m.type() === 'warning') && !isKnownGpuWarning(m.text())) consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('request', (r) => { if (!r.url().startsWith(base)) externalRequests.push(r.url()); });
    return { context, page };
  }

  // 1. Boot and network
  {
    const { context, page } = await openPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${base}/#slide-01`);
    await page.waitForSelector('.cover .cover__copy', { state: 'attached' });
    await page.waitForTimeout(800);
    check('boot shows the cover', await page.locator('.cover').count() === 1);
    await context.close();
  }

  // 2. Coverage: every displayable string leaf appears in the rendered DOM of its slide
  {
    const leaves = collectStringLeaves(slides).filter((l) => !TECHNICAL_KEYS.has(l.key) && !l.path.startsWith('answerKey'));
    const { context, page } = await openPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    const missing = [];
    let checked = 0;
    for (const slide of slides) {
      const id = `slide-${String(slide.number).padStart(2, '0')}`;
      await page.goto(`${base}/#${id}`);
      await page.waitForSelector(`[data-slide-id="${id}"]`);
      await page.waitForTimeout(150);
      const domText = norm(await page.evaluate(() => document.querySelector('#stage').textContent));
      for (const leaf of leaves.filter((l) => l.slideId === slide.id)) {
        checked += 1;
        const parts = leaf.value.split(/\n\s*\n/).map(norm);
        const ok = parts.every((p) => domText.includes(p));
        if (!ok) missing.push(`${id}:${leaf.path}`);
      }
    }
    check(`coverage: ${checked} displayable strings are in the DOM`, missing.length === 0,
      missing.length ? `missing ${missing.length}: ${missing.slice(0, 12).join(', ')}` : '');
    await context.close();
  }

  // 3. Slide 2 verbatim intro: two paragraphs
  {
    const { context, page } = await openPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${base}/#slide-02`);
    await page.waitForSelector('[data-slide-id="slide-02"]');
    const paragraphs = await page.evaluate(() => [...document.querySelectorAll('[data-field="intro"]')].map((p) => p.textContent));
    const intro = slides[1].intro ?? '';
    const expected = intro.split(/\n\s*\n/);
    check('slide 2 intro renders as the approved two paragraphs', paragraphs.length === 2 && paragraphs.every((p, i) => p === expected[i]),
      `found ${paragraphs.length} paragraph(s)`);
    await context.close();
  }

  // 4. Activities: hidden answers before check, every case after
  for (const number of [8, 16]) {
    const slide = slides[number - 1];
    const rows = slide.type === 'matchingActivity' ? slide.items : slide.questions;
    const cases = {
      allCorrect: (row) => slide.answerKey[row.id],
      allWrong: (row) => slide.options.find((o) => o.id !== slide.answerKey[row.id]).id,
      mixed: (row, i) => (i % 2 === 0 ? slide.answerKey[row.id] : slide.options.find((o) => o.id !== slide.answerKey[row.id]).id),
    };
    const expectedScore = { allCorrect: rows.length, allWrong: 0, mixed: rows.filter((_, i) => i % 2 === 0).length };
    for (const [caseName, pick] of Object.entries(cases)) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${base}/#slide-${String(number).padStart(2, '0')}`);
      await page.waitForSelector('.activity--answers');
      const hiddenBefore = await page.evaluate(() => [...document.querySelectorAll('.activity__reveal, .activity__mark')].every((el) => el.hidden && el.textContent === ''));
      const checkBtn = page.locator('.activity--answers .activity__footer button');
      const disabledBefore = await checkBtn.isDisabled();
      check(`slide ${number} ${caseName}: answers hidden and check disabled before selection`, hiddenBefore && disabledBefore);
      for (const [i, row] of rows.entries()) {
        await page.locator(`label[for="${slide.id}-${row.id}-${pick(row, i)}"]`).click();
      }
      const enabledAfterAll = await checkBtn.isEnabled();
      await checkBtn.click();
      await page.waitForTimeout(100);
      const resultText = await page.locator('.activity__result').textContent();
      const score = Number((resultText.match(/(\d+)\s*\D+\s*(\d+)/) ?? [])[1]);
      const revealed = await page.evaluate(() => [...document.querySelectorAll('.activity__reveal')].every((el) => !el.hidden && el.textContent.length > 0));
      const locked = await page.evaluate(() => [...document.querySelectorAll('.activity--answers input')].every((i) => i.disabled));
      const disabledAfter = await checkBtn.isDisabled();
      check(`slide ${number} ${caseName}: score ${expectedScore[caseName]}/${rows.length}`,
        enabledAfterAll && score === expectedScore[caseName] && revealed && locked && disabledAfter, resultText);
      await checkBtn.click({ force: true }).catch(() => {});
      const scoreAgain = await page.locator('.activity__result').textContent();
      check(`slide ${number} ${caseName}: a second check does not change the result`, scoreAgain === resultText);
      await context.close();
    }
  }

  // 5. Navigation: buttons move; keyboard shortcuts do nothing
  {
    const { context, page } = await openPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${base}/#slide-01`);
    await page.waitForSelector('.cover');
    await page.click('#cover-start-btn');
    await page.waitForSelector('[data-slide-id="slide-02"]');
    let reached = 2;
    for (let i = 3; i <= 18; i += 1) {
      await page.click('#next-btn');
      await page.waitForSelector(`[data-slide-id="slide-${String(i).padStart(2, '0')}"]`);
      reached = i;
    }
    check('next button reaches slide 18', reached === 18);
    const counter = await page.locator('#counter').textContent();
    check('counter reads 18 / 18 on the last slide', /18/.test(counter) && /18\s*\/\s*18|18 من 18|18 of 18/.test(counter), counter);
    for (const key of ['ArrowLeft', 'ArrowRight', 'Space', 'Home', 'End', 'KeyO', 'KeyH', 'KeyF', 'KeyM']) {
      await page.keyboard.press(key);
    }
    await page.waitForTimeout(200);
    check('keyboard shortcuts do nothing', (await page.url()).endsWith('#slide-18'));
    await context.close();
  }

  // 6. Layout at every width: no horizontal overflow, text floor 18px inside slides
  {
    const layoutIssues = [];
    for (const width of LAYOUT_WIDTHS) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width, height: 800 });
      for (const slide of slides.slice(1)) {
        const id = `slide-${String(slide.number).padStart(2, '0')}`;
        await page.goto(`${base}/#${id}`);
        await page.waitForSelector(`[data-slide-id="${id}"]`);
        await page.waitForTimeout(120);
        const info = await page.evaluate(() => {
          const issues = [];
          if (document.documentElement.scrollWidth > window.innerWidth) issues.push('horizontal overflow');
          const slideEl = document.querySelector('#stage .slide');
          for (const el of slideEl.querySelectorAll('*')) {
            const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== '');
            if (!own) continue;
            const size = parseFloat(getComputedStyle(el).fontSize);
            if (size < 18) issues.push(`${el.tagName.toLowerCase()}.${el.className || ''} ${size}px`);
            const r = el.getBoundingClientRect();
            if (r.right > window.innerWidth + 1 || r.left < -1) issues.push(`${el.tagName.toLowerCase()} outside viewport`);
          }
          return issues;
        });
        if (info.length) layoutIssues.push(`${width} ${id}: ${info.slice(0, 3).join('; ')}`);
      }
      await context.close();
    }
    check('layout: no overflow and no body text below 18px at 1280, 1366, 1440, 1920 and 390', layoutIssues.length === 0,
      layoutIssues.slice(0, 6).join(' | '));
  }

  // 7. Cover: deterministic capture (fresh browser per width, animations paused at t=0) against the
  //    untouched baseline. Earth and particles are masked in the screenshot and are NOT claimed pixel-identical.
  {
    const baselineDir = process.env.COVER_BASELINE_DIR;
    if (!baselineDir || !existsSync(join(baselineDir, "baseline.json"))) {
      check("cover baseline available", false, "COVER_BASELINE_DIR not set or missing baseline.json");
    } else {
      const baseline = JSON.parse(readFileSync(join(baselineDir, "baseline.json"), "utf8"));
      const measure = () => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = 0; } };
      const styleOf = () => [...document.querySelectorAll(".cover, .cover *")].map((el) => {
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        return { tag: el.tagName, cls: typeof el.className === "string" ? el.className : "", fontSize: cs.fontSize, fontWeight: cs.fontWeight,
          lineHeight: cs.lineHeight, color: cs.color, fontFamily: cs.fontFamily, width: Math.round(r.width * 100) / 100,
          height: Math.round(r.height * 100) / 100, x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100 };
      });
      for (const width of WIDTHS) {
        const browserCover = await chromium.launch();
        const page = await browserCover.newPage({ deviceScaleFactor: 1, viewport: { width, height: 800 } });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(`${base}/#slide-01`);
        await page.waitForSelector(".cover .cover__copy", { state: "attached", timeout: 20000 });
        await page.waitForTimeout(1500);
        await page.evaluate(measure);
        const styles = await page.evaluate(styleOf);
        const same = JSON.stringify(styles) === JSON.stringify(baseline.widths[String(width)]);
        const shot = await page.screenshot({ animations: "disabled", mask: [page.locator(".cover__earth, .cover__earth-glow, .cover__ambient")] });
        const gotHash = createHash("sha256").update(shot).digest("hex");
        writeFileSync(join(OUT, `cover-${width}.png`), shot);
        const sceneState = await page.locator(".cover__earth").getAttribute("data-scene-state");
        await browserCover.close();
        check(`cover ${width}px: computed styles identical to baseline`, same);
        check(`cover ${width}px: masked screenshot bytes identical to baseline`, baseline.hashes[String(width)] === gotHash);
        check(`cover ${width}px: Earth scene ran without errors (state: ${sceneState})`, errors.length === 0, errors.slice(0, 2).join(" | "));
      }
    }
  }

  // 8. WebGL off: scene slides keep their 2D image
  {
    const browserNoGl = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
    const context = await browserNoGl.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1280, height: 800 });
    let allVisible = true;
    for (const n of [3, 6, 12]) {
      await page.goto(`${base}/#slide-${String(n).padStart(2, '0')}`);
      await page.waitForSelector(`[data-slide-id="slide-${String(n).padStart(2, '0')}"]`);
      await page.waitForTimeout(400);
      const img = page.locator('#stage img').first();
      allVisible = allVisible && await img.isVisible();
    }
    check('WebGL off: slides 3, 6 and 12 show their original images', allVisible && errors.length === 0);
    await browserNoGl.close();
  }

  // 9. Reduced motion: scene slides render without errors
  {
    const { context, page } = await openPage({ context: { reducedMotion: 'reduce' } });
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const n of [3, 6, 12]) {
      await page.goto(`${base}/#slide-${String(n).padStart(2, '0')}`);
      await page.waitForSelector(`[data-slide-id="slide-${String(n).padStart(2, '0')}"]`);
      await page.waitForTimeout(300);
    }
    check('reduced motion: scene slides render', consoleErrors.length === 0);
    await context.close();
  }

  // 10. Scroll region: the slide area scrolls above the navigation bar, which is part of the layout.
  //     No content is ever under the bar; the page itself does not scroll; each slide starts at its top.
  {
    const navBaselinePath = process.env.NAV_BASELINE;
    const navBaseline = navBaselinePath && existsSync(navBaselinePath) ? JSON.parse(readFileSync(navBaselinePath, "utf8")) : null;
    const layoutIssues = [];
    const sizeIssues = [];
    const orderIssues = [];
    const startIssues = [];
    const measure = () => {
      const main = document.getElementById("main").getBoundingClientRect();
      const nav = document.querySelector(".app-nav").getBoundingClientRect();
      const navStyle = getComputedStyle(document.querySelector(".app-nav"));
      const slide = document.querySelector("#stage .slide");
      const boxes = [...slide.querySelectorAll("*")]
        .filter((el) => !el.closest(".visually-hidden") && ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== "") || ["IMG", "CANVAS", "BUTTON", "INPUT", "LABEL"].includes(el.tagName)))
        .map((el) => el.getBoundingClientRect()).filter((q) => q.width > 0 && q.height > 0);
      const mainEl = document.getElementById("main");
      const visible = boxes.filter((q) => q.bottom > main.top && q.top < main.bottom);
      return {
        navPosition: navStyle.position,
        navOverlapsMain: nav.top < main.bottom && nav.bottom > main.top,
        navInViewport: nav.bottom <= window.innerHeight + 0.5 && nav.top >= 0,
        pageScrolls: document.documentElement.scrollHeight > window.innerHeight + 1,
        mainScrollable: mainEl.scrollHeight > mainEl.clientHeight + 1,
        scrollTop: Math.round(mainEl.scrollTop),
        maxScroll: mainEl.scrollHeight - mainEl.clientHeight,
        firstTop: boxes.length ? Math.min(...boxes.map((q) => q.top)) - main.top : null,
        lastBottom: boxes.length ? Math.max(...boxes.map((q) => q.bottom)) - main.bottom : null,
        mainTop: main.top, mainBottom: main.bottom, visibleCount: visible.length,
      };
    };
    for (const [width, height] of [[390, 844], [1280, 800]]) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width, height });
      for (const slide of slides.slice(1)) {
        const id = `slide-${String(slide.number).padStart(2, "0")}`;
        await page.goto(`${base}/#${id}`);
        await page.waitForSelector(`[data-slide-id="${id}"]`);
        await page.waitForTimeout(150);
        const top = await page.evaluate(measure);
        if (top.navPosition === "fixed") layoutIssues.push(`${width} ${id}: navigation is still fixed`);
        if (top.navOverlapsMain) layoutIssues.push(`${width} ${id}: navigation overlaps the slide area`);
        if (!top.navInViewport) layoutIssues.push(`${width} ${id}: navigation is outside the viewport`);
        if (top.pageScrolls) layoutIssues.push(`${width} ${id}: the page itself scrolls`);
        if (top.firstTop !== null && top.firstTop < -1) layoutIssues.push(`${width} ${id}: content starts above the slide area`);
        if (top.scrollTop !== 0) startIssues.push(`${width} ${id}: scroll not at top (${top.scrollTop})`);
        if (top.mainScrollable) {
          await page.evaluate(() => { document.getElementById("main").scrollTop = document.getElementById("main").scrollHeight; });
          await page.waitForTimeout(80);
          const end = await page.evaluate(measure);
          if (end.scrollTop < end.maxScroll - 2) layoutIssues.push(`${width} ${id}: could not reach the end`);
          if (end.lastBottom > 1) layoutIssues.push(`${width} ${id}: content ends below the slide area at the end (${end.lastBottom}px)`);
          if (end.navOverlapsMain) layoutIssues.push(`${width} ${id}: navigation overlaps at the end`);
        }
      }
      if (navBaseline) {
        await page.goto(`${base}/#slide-02`);
        await page.waitForSelector(`[data-slide-id="slide-02"]`);
        const buttons = await page.evaluate(() => ["prev-btn", "next-btn"].map((idv) => {
          const b = document.getElementById(idv); const bs = getComputedStyle(b); const br = b.getBoundingClientRect();
          return { id: idv, fontSize: bs.fontSize, width: Math.round(br.width), height: Math.round(br.height), top: br.top, left: br.left };
        }));
        for (const line of navBaseline[String(width)].filter((x) => x.startsWith("BUTTON|prev-btn") || x.startsWith("BUTTON|next-btn"))) {
          const [, idv, fs, , , w, h] = line.split("|");
          const got = buttons.find((b) => b.id === idv);
          if (!got || got.fontSize !== fs || got.width !== Number(w) || got.height !== Number(h)) sizeIssues.push(`${width} ${idv}`);
        }
        const prev = buttons[0], next = buttons[1];
        if (Math.abs(prev.top - next.top) < 5 && !(prev.left > next.left)) orderIssues.push(`${width}: previous is not on the right`);
      }
      await context.close();
    }
    check("scroll region: nav is in the layout, not overlapping the slide area, page does not scroll, end of every slide reachable (390x844 and 1280x800)",
      layoutIssues.length === 0, layoutIssues.slice(0, 6).join(" | "));
    check("scroll region: every slide starts at its top after rendering", startIssues.length === 0, startIssues.slice(0, 4).join(" | "));
    check("nav buttons: sizes and font sizes match the original; RTL order kept", (navBaseline === null || sizeIssues.length === 0) && orderIssues.length === 0,
      [navBaseline === null ? "NAV_BASELINE not set" : sizeIssues.slice(0, 4).join(" | "), orderIssues.join(" | ")].filter(Boolean).join(" ; "));
    // Scroll position resets when moving to another slide after scrolling down.
    {
      const { context, page } = await openPage();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${base}/#slide-14`); await page.waitForSelector(`[data-slide-id="slide-14"]`); await page.waitForTimeout(150);
      await page.evaluate(() => { document.getElementById("main").scrollTop = 400; });
      await page.waitForTimeout(80);
      await page.click("#next-btn");
      await page.waitForSelector(`[data-slide-id="slide-15"]`);
      await page.waitForTimeout(120);
      const reset = await page.evaluate(() => document.getElementById("main").scrollTop);
      check("scroll region: moving to the next slide returns the slide area to its top", reset === 0, `scrollTop ${reset}`);
      await context.close();
    }
    // The cover hides the bar and keeps its own layout.
    {
      const { context, page } = await openPage();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${base}/#slide-01`); await page.waitForSelector(".cover .cover__copy", { state: "attached" }); await page.waitForTimeout(300);
      const navHidden = await page.evaluate(() => getComputedStyle(document.querySelector(".app-nav")).display === "none");
      check("cover: navigation bar is hidden", navHidden);
      await context.close();
    }
  }

  // 11. WebGL on and off: the cover and the scene slides (3, 6, 12) keep working.
  {
    const baselineDir = process.env.COVER_BASELINE_DIR;
    const coverBaseline = baselineDir && existsSync(join(baselineDir, "baseline.json")) ? JSON.parse(readFileSync(join(baselineDir, "baseline.json"), "utf8")) : null;
    // WebGL on
    {
      const { context, page } = await openPage();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${base}/#slide-01`); await page.waitForSelector(".cover .cover__copy", { state: "attached" }); await page.waitForTimeout(1200);
      const coverState = await page.locator(".cover__earth").getAttribute("data-scene-state");
      check("WebGL on: cover Earth is live", coverState === "live", `state ${coverState}`);
      const offenders = [];
      for (let n = 2; n <= 18; n++) {
        const id = `slide-${String(n).padStart(2, "0")}`;
        await page.goto(`${base}/#${id}`);
        await page.waitForSelector(`[data-slide-id="${id}"]`);
        await page.waitForTimeout(300);
        const found = await page.evaluate(() => document.querySelectorAll("#stage .scene-host, #stage canvas").length);
        if (found) offenders.push(`${id}: ${found}`);
      }
      check("WebGL on: slides 2–18 have no 3D scene (no scene host, no canvas)", offenders.length === 0, offenders.join(" | "));
      await context.close();
    }
    // WebGL off
    {
      const browserNoGl = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] });
      const page = await browserNoGl.newPage({ deviceScaleFactor: 1, viewport: { width: 1280, height: 800 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`${base}/#slide-01`); await page.waitForSelector(".cover .cover__copy", { state: "attached" }); await page.waitForTimeout(1200);
      const fallbackVisible = await page.locator(".cover__earth-fallback").isVisible();
      check("WebGL off: cover shows its 2D Earth image", fallbackVisible && errors.length === 0, errors.slice(0, 2).join(" | "));
      if (coverBaseline) {
        const styles = await page.evaluate(() => [...document.querySelectorAll(".cover, .cover *")].filter((el) => !(typeof el.className === "string" && /cover__earth|scene-canvas/.test(el.className))).map((el) => {
          const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
          return { tag: el.tagName, cls: typeof el.className === "string" ? el.className : "", fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight, color: cs.color, fontFamily: cs.fontFamily, width: Math.round(r.width * 100) / 100, height: Math.round(r.height * 100) / 100, x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100 };
        }));
        const expected = coverBaseline.widths["1280"].filter((x) => !/cover__earth|scene-canvas/.test(x.cls));
        // Positions of animated text may differ with WebGL off; compare static typography only.
        const strip = (a) => a.map(({ tag, cls, fontSize, fontWeight, lineHeight, color, fontFamily }) => ({ tag, cls, fontSize, fontWeight, lineHeight, color, fontFamily }));
        check("WebGL off: cover typography identical to baseline (Earth excluded)", JSON.stringify(strip(styles)) === JSON.stringify(strip(expected)));
      }
      for (const n of [3, 6, 12]) {
        await page.goto(`${base}/#slide-${String(n).padStart(2, "0")}`);
        await page.waitForSelector(`[data-slide-id="slide-${String(n).padStart(2, "0")}"]`);
        await page.waitForTimeout(400);
        const ok = await page.evaluate(() => { const img = document.querySelector("#stage img"); return !!img && img.getBoundingClientRect().width > 0; });
        check(`WebGL off: slide ${n} keeps its 2D image`, ok && errors.length === 0);
      }
      await browserNoGl.close();
    }
  }

  // 12. Painted text and images on the affected slides, slide 6 caption contrast, slide 18 return to the cover
  {
    const AFFECTED = [2, 3, 6, 7, 9, 10, 11, 12, 14, 15];
    const VIEWPORTS = [[1280, 800], [390, 844]];
    const paintedProblems = (id) => {
      const stage = document.querySelector('#stage .slide');
      const leaves = [...stage.querySelectorAll('*')].filter((el) =>
        !el.closest('.visually-hidden') && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== ''));
      const problems = [];
      const clippedBy = (el, r) => {
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          const c = getComputedStyle(p);
          if (!/hidden|clip/.test(c.overflow + c.overflowX + c.overflowY)) continue;
          const pr = p.getBoundingClientRect();
          const w = Math.min(r.right, pr.right) - Math.max(r.left, pr.left);
          const h = Math.min(r.bottom, pr.bottom) - Math.max(r.top, pr.top);
          if (w <= 0 || h <= 0) return true;
        }
        return false;
      };
      for (const el of leaves) {
        const label = el.textContent.trim().slice(0, 30);
        let hiddenBy = null;
        for (let e = el; e && e !== document.body; e = e.parentElement) {
          const c = getComputedStyle(e);
          if (c.display === 'none' || c.visibility === 'hidden' || c.visibility === 'collapse' || parseFloat(c.opacity) === 0) { hiddenBy = e.tagName.toLowerCase() + '.' + e.className; break; }
        }
        if (hiddenBy) { problems.push(`hidden (${hiddenBy}): ${label}`); continue; }
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) { problems.push(`zero size: ${label}`); continue; }
        if (clippedBy(el, r)) problems.push(`clipped: ${label}`);
      }
      // Images inside a hidden ancestor (e.g. the Slide 14 phone scene, hidden by design) are not checked.
      const images = [...stage.querySelectorAll('img')].filter((img) => {
        for (let e = img; e; e = e.parentElement) if (getComputedStyle(e).display === 'none') return false;
        return true;
      });
      for (const img of images) {
        const r = img.getBoundingClientRect();
        if (!img.complete || img.naturalWidth === 0) problems.push(`image not loaded: ${img.getAttribute('src')}`);
        else if (r.width === 0 || r.height === 0) problems.push(`image zero size: ${img.getAttribute('src')}`);
      }
      return { id, leafCount: leaves.length, imageCount: images.length, problems };
    };
    for (const [width, height] of VIEWPORTS) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width, height });
      for (const n of AFFECTED) {
        const id = `slide-${String(n).padStart(2, '0')}`;
        await page.goto(`${base}/#${id}`);
        await page.waitForSelector(`[data-slide-id="${id}"]`);
        await page.waitForTimeout(700);
        const res = await page.evaluate(paintedProblems, id);
        check(`painted: ${id} at ${width}x${height} shows all its text and images (${res.leafCount} text blocks, ${res.imageCount} images)`,
          res.problems.length === 0 && res.leafCount > 0, res.problems.slice(0, 3).join(' | '));
      }
      await context.close();
    }

    // Slide 6 caption contrast: measured against the pixels actually rendered behind each caption.
    const lumOf = ([r, g, b]) => {
      const v = [r, g, b].map((x) => { const c = x / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const ratioOf = (a, b) => { const [hi, lo] = [a, b].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
    for (const [width, height] of VIEWPORTS) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width, height });
      await page.goto(`${base}/#slide-06`);
      await page.waitForSelector('[data-slide-id="slide-06"]');
      await page.waitForTimeout(700);
      const captions = page.locator('[data-slide-id="slide-06"] .media-panel__text');
      const count = await captions.count();
      const results = [];
      for (let i = 0; i < count; i++) {
        const el = captions.nth(i);
        const color = await el.evaluate((node) => getComputedStyle(node).color);
        const png = (await el.screenshot()).toString('base64');
        const bgLum = await page.evaluate(async (b64) => {
          const img = new Image();
          img.src = 'data:image/png;base64,' + b64;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const d = ctx.getImageData(0, 0, c.width, c.height).data;
          const lums = [];
          for (let p = 0; p < d.length; p += 4) {
            const v = [d[p], d[p + 1], d[p + 2]].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
            lums.push(0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]);
          }
          lums.sort((a, b) => a - b);
          return lums[Math.floor(lums.length / 2)];
        }, png);
        const rgb = color.match(/[\d.]+/g).slice(0, 3).map(Number);
        results.push(ratioOf(lumOf(rgb), bgLum));
      }
      const ok = count === 2 && results.every((r) => r >= 4.5);
      check(`slide 6 caption contrast ≥ 4.5:1 at ${width}x${height} (rendered pixels)`, ok, `ratios: ${results.map((r) => r.toFixed(2)).join(', ')}`);
      await context.close();
    }

    // Slide 18: the last-slide button returns to the cover, resets scroll, keeps the hash in sync.
    // The reset is only meaningful when the slide really scrolls, so that is asserted, not assumed.
    for (const [width, height] of [[1280, 800], [390, 844], [1280, 460]]) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width, height });
      await page.goto(`${base}/#slide-18`);
      await page.waitForSelector('[data-slide-id="slide-18"]');
      await page.waitForTimeout(700);
      await page.evaluate(() => { const m = document.querySelector('.app-main'); m.scrollTop = m.scrollHeight; });
      await page.waitForTimeout(150);
      const before = await page.evaluate(() => {
        const m = document.querySelector('.app-main');
        return { visible: !document.getElementById('last-btn').hidden, scrollable: m.scrollHeight > m.clientHeight + 1, scroll: Math.round(m.scrollTop) };
      });
      await page.click('#last-btn');
      await page.waitForTimeout(900);
      const after = await page.evaluate(() => ({
        hash: location.hash,
        scroll: Math.round(document.querySelector('.app-main').scrollTop),
        cover: !!document.querySelector('[data-slide-id="slide-01"]'),
        counter: document.getElementById('counter').textContent,
        lastHidden: document.getElementById('last-btn').hidden,
      }));
      check(`slide 18 "النهاية" returns to #slide-01 at ${width}x${height}`,
        before.visible && after.hash === '#slide-01' && after.cover && after.counter.startsWith('1 /') && after.lastHidden,
        `before: ${JSON.stringify(before)} after: ${JSON.stringify(after)}`);
      // At 1280x460 scrolling is forced and must be real before the reset is judged; at the other sizes the slide does not scroll.
      const forced = height === 460;
      check(`slide 18 return leaves scroll at the top at ${width}x${height}${forced ? ' (scroll forced first)' : ''}`,
        after.scroll === 0 && (!forced || before.scroll > 0),
        `scrollable before click: ${before.scrollable}, scrollTop before ${before.scroll}, after ${after.scroll}`);
      await context.close();
    }
  }

  // 13. Slide 18 closing content (approved): shown exactly, presenter and school removed
  {
    const { context, page } = await openPage();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${base}/#slide-18`);
    await page.waitForSelector('[data-slide-id="slide-18"]');
    await page.waitForTimeout(500);
    const text = await page.evaluate(() => document.querySelector('[data-slide-id="slide-18"]').textContent);
    const must = ['شكراً لكم', 'معاً من أجل بيئة نظيفة وصحية', 'وتحية تقدير وشكر خاص', 'هل لديكم أسئلة أو إضافات؟', 'لنحافظ على بيئتنا اليوم، من أجل مستقبل أفضل غداً.'];
    const forbidden = ['Yassir Boughaba', 'ابن بطوطة', 'شكراً على حسن انتباهكم'];
    const missing = must.filter((s) => !text.includes(s));
    const present = forbidden.filter((s) => text.includes(s));
    check('slide 18: approved closing content shown; presenter, school and old title removed', missing.length === 0 && present.length === 0,
      `missing: ${missing.join(' | ')} | present: ${present.join(' | ')}`);
    await context.close();
  }

  // 14. Rendered-pixel contrast: the activity check buttons (slides 8, 16) and card text on slides 7, 9, 11
  {
    const lumOf = ([r, g, b]) => { const v = [r, g, b].map((x) => { const c = x / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratioOf = (a, b) => { const [hi, lo] = [a, b].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
    const medianBgLum = (page, png) => page.evaluate(async (b64) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data; const l = [];
      for (let p = 0; p < d.length; p += 4) { const v = [d[p], d[p + 1], d[p + 2]].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); l.push(0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]); }
      l.sort((a, b) => a - b); return l[Math.floor(l.length / 2)];
    }, png);
    const worst = { };
    for (const [width, height] of [[1280, 800], [390, 844]]) {
      const { context, page } = await openPage();
      await page.setViewportSize({ width, height });
      for (const [id, sel] of [['slide-08', '.activity__footer > .btn--primary'], ['slide-16', '.activity__footer > .btn--primary'], ['slide-07', '.content-card'], ['slide-09', '.content-column'], ['slide-11', '.content-card']]) {
        await page.goto(`${base}/#${id}`);
        await page.waitForSelector(`[data-slide-id="${id}"]`);
        await page.waitForTimeout(600);
        const blocks = page.locator(`[data-slide-id="${id}"] ${sel} :is(p, li, dt, dd, h2, h3, h4, span, label)`);
        const btnText = sel.includes('btn') ? page.locator(`[data-slide-id="${id}"] ${sel}`) : null;
        const targets = btnText ? [btnText] : [];
        const n = await blocks.count();
        for (let i = 0; i < Math.min(n, 12); i++) targets.push(blocks.nth(i));
        let min = Infinity;
        for (const el of targets) {
          if (!(await el.isVisible())) continue;
          const color = await el.evaluate((node) => getComputedStyle(node).color);
          const png = (await el.screenshot()).toString('base64');
          const bg = await medianBgLum(page, png);
          const rgb = color.match(/[\d.]+/g).slice(0, 3).map(Number);
          min = Math.min(min, ratioOf(lumOf(rgb), bg));
        }
        worst[`${id} ${width}`] = min;
        check(`contrast ≥ 4.5:1 on ${id} (${sel.includes('btn') ? 'check button' : 'card text'}) at ${width}x${height}`, Number.isFinite(min) && min >= 4.5, `lowest ratio ${Number.isFinite(min) ? min.toFixed(2) : 'none'}`);
      }
      await context.close();
    }
  }

  check('no console errors during the run (GPU performance notices excluded)', consoleErrors.length === 0,
    consoleErrors.slice(0, 3).join(' | '));
  check('no failed requests during the run', failedRequests.length === 0, failedRequests.slice(0, 3).join(' | '));
  check('no external requests during the run', externalRequests.length === 0, externalRequests.slice(0, 3).join(' | '));

  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.ok);
  writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  console.log(`\n${results.length - failed.length}/${results.length} browser checks passed`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
