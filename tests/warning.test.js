// The warning before a new kind of foe (js/warning.js): a card in the bottom bar and marks on the map, once per run and book, before that foe can walk.
const { run, open, newRun, check } = require('./lib');

const SETUP = () => { oldCampaign = false; settings.scenes = false; P.tutorial = 999; P.tips.stars = 1; P.lessons = { merge: 1, ascend: 1 }; yearNew = { names: {} }; startYear(); panels = null; $('panels').classList.add('hidden'); closeModal(); leaveHome();
  S.gold = 1e6; const at = { dwarf: [240, 300], elf: [160, 190], human: [300, 300], halfling: [240, 440] }; for (const sp of YEAR_ORDER) { G.build = sp; const [x, y] = freeSpot(...at[sp]); tryPlace(x, y); }
  loadRegion(3, { gold: 900, towers: S.towers }); S.arrive = false; S.paused = false; S.placing = false; S.selected = null; S.banner = 0; closeModal(); nameRowOpen() && $('yrRow').querySelector('.go').click();
  window.bring = (...tr) => { S.nextQueue = [{ role: 'scout', traits: tr, j: .5 }, ...Array.from({ length: 5 }, () => ({ role: 'scout', traits: ['flying'], j: .5 }))]; $('next')._q = null; renderNext(); newsStep(); };
  window.look = () => { newsStep(); return { on: !$('foeNews').classList.contains('hidden'), text: $('foeNews').textContent, yes: [...$('foeNews').querySelectorAll('.yes')].map(e => e.title), no: $('foeNews').querySelectorAll('.no').length }; }; };

run('warning', async ({ page }) => {
  const table = await page.evaluate(() => ({ miss: Object.keys(TRAITS).filter(k => !FOE_NEWS[k]), long: Object.values(FOE_NEWS).flatMap(n => [n.text, n.none || '']).filter(t => t.length > 52), icons: Object.values(FOE_NEWS).filter(n => n.icon && !ICONS[n.icon]).length }));
  check(!table.miss.length && !table.long.length && !table.icons, 'every trait has its card ' + JSON.stringify(table));
  await page.evaluate(SETUP); await page.waitForTimeout(200);
  const a = await page.evaluate(() => { $('foeNews').style.animation = 'none'; G.warned = { '1:flying': 1 }; bring('flying', 'invisible'); const o = look(), c = $('foeNews').getBoundingClientRect(), m = cv.getBoundingClientRect(); o.clear = c.top >= m.bottom; o.at = [c.top, m.bottom, c.bottom, $('bWave').getBoundingClientRect().top]; o.above = c.bottom <= $('bWave').getBoundingClientRect().top + 1; o.strip = $('next').textContent;
    const jack = heroWho('jack'); jack.abil = ['keenEye']; o.two = look().yes; jack.abil = []; const puck = heroWho('puck'); puck.sp = 'human'; o.none = look(); puck.sp = 'elf'; return o; });
  check(a.on && /Invisible/.test(a.text) && a.yes.join() === 'Puck' && a.no === 3, 'an invisible flyer among known flyers gets the card, and only Puck can hit it');
  check(a.clear && a.above, 'the card lies in the bottom bar: the map and Start wave stay clear ' + a.at);
  check(/1 invisible foe .*Puck can hit them/.test(a.strip), 'the wave strip names it before the more common flyers: ' + a.strip);
  check(a.two.join() === 'Puck,Jack' && !a.none.yes.length && /No .*yet: Elf, Cleric, True Sight/.test(a.none.text), 'True Sight adds Jack, and a party that can\'t see them is told so');

  const b = await page.evaluate(() => { const o = {}, t = S.towers[0]; S.selected = t; o.sel = look().on; S.selected = null; o.back = look().on; settings.autoWave = true; S.autoT = .01; for (let i = 0; i < 30; i++) update(1 / 60); o.held = !S.waveActive;
    $('foeNews').click(); o.gone = !look().on; o.due = newsDue('invisible'); for (let i = 0; i < 5; i++) update(1 / 60); o.went = S.waveActive; settings.autoWave = false; o.warned = !!G.warned['1:invisible']; o.saved = !!serialize().G.warned['1:invisible'];
    S.nextQueue = [{ role: 'grunt', traits: ['raider'], j: .5 }]; const w = S.wave; o.busy = !look().on; $('bWave').click(); o.first = S.wave === w && look().on; $('bWave').click(); o.second = S.wave === w + 1;
    const n = S.fx.length; spawn({ role: 'grunt', n: 2, traits: ['raider'] }); o.quiet = !S.fx.slice(n).some(f => f.newTrait); return o; });
  check(!b.sel && b.back, 'it steps aside for the buttons of a selected hero');
  check(b.held && b.gone && b.due && b.went && b.warned && b.saved, 'Auto-start waits for it, a tap puts it away, and the run remembers once the wave starts ' + JSON.stringify(b));
  check(b.busy && b.first && b.second, 'during a wave the first tap on Call early shows it, the second calls');
  check(b.quiet, 'nothing is written over the map for a foe the card has shown');

  const c = await page.evaluate(() => { S.enemies = []; S.queue = []; S.waveActive = false; const o = {}; S.wave = 2; G.warned = {}; for (const k of Object.keys(FOE_NEWS)) { S.newsGone = {}; bring(k); G.warned = Object.fromEntries(Object.keys(FOE_NEWS).filter(x => x !== k).map(x => ['1:' + x, 1])); o[k] = look(); draw(); }
    const d = JSON.parse(JSON.stringify(serialize())); delete d.G.warned; P.seen = { flying: true, keg: true }; hydrate(d); o.old = Object.keys(G.warned).join(); d.G.warned = { '1:flying': 1, '<b>': 1, '1:nope': 1 }; hydrate(d); o.clean = Object.keys(G.warned).join(); G.phase = 2; o.book2 = newsDue('flying'); return o; });
  check(['shield', 'flying', 'raider', 'healer', 'split', 'invisible', 'outrider', 'keg'].every(k => c[k].on && c[k].yes.length), 'each kind of foe has a card and somebody who answers it ' + JSON.stringify(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.yes]))));
  check(c.old === '1:flying' && c.clean === '1:flying' && c.book2, 'an older save counts what it has met as known, bad entries are dropped, and a new book warns afresh');

});

run('warning in an older campaign', async ({ page }) => {
  await newRun(page);
  const e = await page.evaluate(() => { const bring = k => S.nextQueue = [{ role: 'scout', traits: [k], j: .5 }], look = () => { newsStep(); return { on: !$('foeNews').classList.contains('hidden') }; }; S.newsGone = {}; bring('invisible'); const on = look().on; G.side = { mode: 'daily' }; const side = foeNews(); G.side = null; return { on, side }; });
  check(e.on && !e.side, 'older campaigns get the card too, side modes do not');
});

// On phones: every card, with the largest text and a full party, fits its box.
(async () => {
  for (const [width, height] of [[390, 745], [320, 560]]) { const { browser, page } = await open({ width, height }); await page.evaluate(SETUP);
    const bad = await page.evaluate(async () => { const bad = []; await new Promise(r => setTimeout(r, 200)); $('foeNews').style.animation = 'none'; for (const big of [false, true]) { settings.bigText = big; applySettings(); for (const crowd of [0, 1]) { if (crowd) S.towers.push(...S.towers.map(t => ({ ...t, uid: newUid() }))); for (const k of Object.keys(FOE_NEWS)) for (const none of [0, 1]) { if (none && !FOE_NEWS[k].none) continue; const was = FOE_NEWS[k].answer; if (none) FOE_NEWS[k].answer = () => false; G.warned = {}; S.newsGone = {}; bring(k); const c = $('foeNews').getBoundingClientRect();
      for (const el of $('foeNews').querySelectorAll('.nfH b,.nfH small,.nfT p,.nfW i,.nfP')) { const r = el.getBoundingClientRect(); if (r.right > c.right + 1 || r.bottom > c.bottom + 1 || r.top < c.top - 1 || el.matches('p') && el.scrollWidth > el.clientWidth + 1) bad.push([k, none, big, crowd, el.className || el.tagName, Math.round(r.bottom - c.bottom), el.scrollWidth - el.clientWidth].join('/')); } FOE_NEWS[k].answer = was; } if (crowd) S.towers.length /= 2; } } return bad; });
    await browser.close(); check(!bad.length, `every card fits ${width}x${height} ${bad.slice(0, 12).join(' ')}`); }
})().catch(e => { console.error(e); process.exit(1); });
