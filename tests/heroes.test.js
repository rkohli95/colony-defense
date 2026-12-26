// Heroes in the scenes: what is new about them, who answers on arrival, the first-class scene, and the save.
const { open, newRun, check, films } = require('./lib');

(async () => {
  console.log('heroes');
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  const run = f => page.evaluate(f);
  try {
    await newRun(page); await films(page);
    check(await run(() => { const one = panels.list.length === 1; readFilm(); return one && !panels && !S.paused; }), 'with no heroes the scene goes straight to the map');
    await run(() => { S.gold = 9999; for (const [sp, x] of [['elf', 60], ['dwarf', 420]]) for (let y = 60, n = S.towers.length; y < 700 && S.towers.length === n; y += 30) { G.build = sp; tryPlace(x, y); } [window.a, window.b] = S.towers; });

    // a first class plays its scene and does not lose the next pick
    await run(() => { a.level = 3; chooseClass(a); }); await page.click('#card .opt[data-k="wizard"]');
    check(await run(() => merge && S.paused && /Wizard/.test($('mgText').textContent) && $('mgText').textContent.includes(CALLINGS.wizard.elf)), 'a first class plays a scene with their own line');
    await run(() => { merge.T = 0.5; mergeTap(); merge.T += 5; mergeTap(); });
    check(await run(() => !merge && a.cls[0] === 'wizard'), 'two taps skip it');
    check(await run(() => { settings.scenes = false; emit('classPick', { t: b }); const off = !merge; settings.scenes = true; return off; }), 'and the Story scenes setting turns it off');

    // two heroes who became one get one shot of the hero they are now, once
    const shot = await run(() => { const o = {}; closeModal(); S.paused = false; a.look.name = 'A<b>x'; a.level = b.level = 8; b.cls = ['fighter']; o.kept = !a.two; const was = b.look.name; tryFuse(a, b); while (merge) { merge.T = 99; mergeTap(); } window.t = S.towers.find(t => t.cls.length > 1); o.two = t.two.map(x => x.cls.join()).join('|') + was.slice(0, 0);
      const d = JSON.parse(JSON.stringify(serialize())); G.started = false; hydrate(d); t = S.towers.find(t => t.cls.length > 1); o.saved = t.two?.length === 2 && t.two[1].look.name === was; o.bad = cleanTwo([{ sp: 'constructor' }, 1]) === null && cleanTwo('x') === null;
      S.state = 'cleared'; G.told = ''; const L = buildPanels(); o.fire = L[0].kind === 'one' && L[1].kind === 'healed'; G.told = talkKey(); marchOn(); const p = panels.list[0]; o.first = [p.kind, p.word, p.sub, p.lines.length, panels.list[1].kind].join(); panelStep(0); o.info = $('pnInfo').textContent; readFilm(); o.once = !joinShot() && S.start.towers.every(t => !t.two); openScene(); o.after = panels.list.length; dropFilm(); return o; });
    check(shot.kept && shot.two === 'wizard|fighter' && shot.saved && shot.bad, 'a merge remembers who the two were, also in a save ' + JSON.stringify(shot));
    check(shot.first === 'one,A<b>x,Battle Mage,0,arrive' || shot.first.startsWith('one,A<b>x,') && shot.first.endsWith(',0,arrive'), 'the next film opens on the new hero: a name, a class, and nobody talking: ' + shot.first);
    check(shot.fire && !shot.info && shot.once && shot.after === 1, 'and it is not shown again');

    // every upgrade can be drawn
    await run(() => { a = S.towers[0]; });
    check(await run(() => { const L = Object.keys(CLASSES), g = document.createElement('canvas').getContext('2d'); if (L.some(k => !AURAS[CLASS_AURA[k]] || Object.keys(SPECIES).some(s => !CALLINGS[k][s]))) return false;
      for (const R of Object.values(POTENTIAL)) if (R.aura && !AURAS[R.aura]) return false;
      const t = { ...a, cls: L, rank: 4, pot: Object.fromEntries(Object.entries(POTENTIAL).map(([r, R]) => [r, R.nodes.length])) }; for (let T = 0; T < 5; T += 0.3) heroAura(g, t, 100, 200, 200, T, 1); for (const f of Object.values(AURAS)) f(g, { x: 0, y: 0, h: 100, T: 1, n: 20 }); return true; }), 'every class has an aura and lines, and they all draw');

    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
