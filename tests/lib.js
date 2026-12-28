// Shared helpers for the headless browser tests. Run any test with `node tests/<name>.test.js`, or all with `node tests/run.js`.
// Uses the pre-installed Playwright (require('playwright')); no package.json needed.
const path = require('path');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');

// Arrival scenes are off unless a test asks for them: they cover the map after every march.
async function open({ width = 420, height = 860, storage = null, scenes = false } = {}) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: false });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  if (!scenes) storage = { 'wardens-watch:settings': '{"scenes":false}', ...storage };
  await page.evaluate(st => { localStorage.clear(); if (st) for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); }, storage);
  await page.reload();
  await page.waitForTimeout(150);
  return { browser, page, errors };
}

// Start a fresh campaign vs. goblins, past the tavern, the hero pick and the faction pick. Tutorial off unless asked.
// hero = a species to play as; without it the run has no main character, so a test can post anyone with the full starting gold.
async function newRun(page, { tutorial = false, hero = null } = {}) {
  await page.evaluate(() => { oldCampaign = true; bookFor = () => null; });   // the older stories: Book One has its own test (book.test.js)
  await page.evaluate(tut => { if (!tut) { P.tutorial = 999; P.lessons = { merge: 1, ascend: 1 }; P.tips.stars = 1; saveProfile(); } }, tutorial);
  await page.click('#hPlay');
  await page.click(`#card .face[data-sp="${hero || 'human'}"]`);
  if (!hero) await page.evaluate(() => { const end = beginStory; beginStory = () => { G.mc = null; S.gold = S.start.gold += placeCost('human'); beginStory = end; end(); }; });
  await page.click('#card .opt[data-k="goblins"]');
  await page.waitForTimeout(50);
}

// Tap a world-space point on the map canvas.
async function tapWorld(page, x, y, button = 'left') {
  const p = await page.evaluate(([x, y]) => { const r = cv.getBoundingClientRect(); return [r.left + view.ox + x * view.s, r.top + view.oy + y * view.s]; }, [x, y]);
  await page.mouse.click(p[0], p[1], { button });
}

// Step the simulation without waiting for real time.
async function sim(page, seconds, dt = 1 / 60) {
  await page.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) update(dt); }, [Math.round(seconds / dt), dt]);
}

function check(cond, label) {
  if (!cond) throw new Error('FAIL: ' + label);
  console.log('  ok  ' + label);
}

async function run(name, fn) {
  console.log(name);
  const ctx = await open();
  try { await fn(ctx); if (ctx.errors.length) throw new Error('page errors: ' + ctx.errors.join(' | ')); }
  finally { await ctx.browser.close(); }
}

// Story films without the painting: readFilm(choose) in the page plays the open film to its end and returns [name, text, has a face or a
// head in the picture, kind of panel] per line, and ['*', 'answer | answer', 1, kind] per question. choose(buttons, last line) picks an answer.
async function films(page) {
  await page.evaluate(() => {
    panelPrep = p => { if (p && !p.quiet) { p.quiet = true; p.art = { ...PA.panel(p.kind, p.d), draw() {} }; } if (p && !p.art) p.quiet = false; return !p || p.quiet || panelPrep(p); };
    window.readFilm = (choose = () => 0) => { const out = []; let at = '', n = 0;
      while (panels && n++ < 600) { const m = panels; if (!m.ready) panelStep(0); m.T += 1; const p = m.list[m.i], l = p.lines[m.line];
        if (l && at !== m.i + ':' + m.line) { at = m.i + ':' + m.line; out.push([l.nar ? '' : l.name, l.text, !!(l.voice || l.big || p.art.heads[l.below ? 'below' : l.uid]), p.kind, l.note || '']); }
        if (m.ask) { const B = [...$('pnPick').querySelectorAll('button[data-i]')]; out.push(['*', B.map(b => b.textContent).join(' | '), true, p.kind, '']); B[Math.min(B.length - 1, choose(B, l?.text || ''))].click(); } else panelTap(); }
      if (panels) out.push(['!', 'never ends', false, '', '']); return out; };
    window.dropFilm = () => { panels = null; $('panels').classList.add('hidden'); $('pnPick').innerHTML = $('pnSay').innerHTML = ''; S.paused = false; };
  });
}

module.exports = { films, open, newRun, tapWorld, sim, check, run, URL };
