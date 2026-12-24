// Heroes in the scenes: what is new about them, the muster after the arrival scene, the first-class scene, and the save.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('heroes');
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  const run = f => page.evaluate(f);
  try {
    await newRun(page);
    check(await run(() => { scene.T = 99; scene.line = scene.lines.length - 1; sceneTap(); return !scene && !muster && !S.paused; }), 'with no heroes the scene goes straight to the map');
    await run(() => { S.gold = 9999; for (const [sp, x] of [['elf', 60], ['dwarf', 420]]) for (let y = 60, n = S.towers.length; y < 700 && S.towers.length === n; y += 30) { G.build = sp; tryPlace(x, y); } [window.a, window.b] = S.towers; });
    check(await run(() => grown(a).isNew && heroNews(a).length === 1), 'a hero who has just joined is news');

    // a first class plays its scene and does not lose the next pick
    await run(() => { a.level = 3; chooseClass(a); }); await page.click('#card .opt[data-k="wizard"]');
    check(await run(() => merge && S.paused && /Wizard/.test($('mgText').textContent) && $('mgText').textContent.includes(CALLINGS.wizard.elf)), 'a first class plays a scene with their own line');
    await run(() => { merge.T = 0.5; mergeTap(); merge.T += 5; mergeTap(); });
    check(await run(() => !merge && a.cls[0] === 'wizard'), 'two taps skip it');
    check(await run(() => { settings.scenes = false; emit('classPick', { t: b }); const off = !merge; settings.scenes = true; return off; }), 'and the Story scenes setting turns it off');

    // the muster
    await run(() => { closeModal(); S.paused = false; a.look.name = 'A<b>x'; a.rank = 1; a.level = 8; a.abil = ['fireball']; a.pot = { might: 2 }; deed(a, 'boss', 'The Baroness'); S.state = 'cleared'; G.told = talkKey(); marchOn(); scene.T = 99; scene.line = scene.lines.length - 1; sceneTap(); });
    check(await run(() => !scene && muster?.star.look.name === 'A<b>x' && S.paused), 'after the villain, the hero who has earned the most steps forward');
    const card = await run(() => $('muLow').textContent);
    check(/A<b>x/.test(card) && /Adept Elf Wizard · Lv 8/.test(card) && /Rose to Adept/.test(card) && /Became a Wizard/.test(card) && /Felled The Baroness/.test(card), 'the card shows rank, class and what is new, escaped');
    await run(() => { muster.T = 0.1; musterTap(); }); check(await run(() => muster.T < MUSTER.end), 'a double tap does not skip it');
    await run(() => { muster.T = 9; }); await page.click('#muRow button:nth-child(2)');
    check(await run(() => muster?.star === S.towers[1] && /Dwarf/.test($('muName').textContent)), 'tapping a face brings that hero forward');
    await page.mouse.click(200, 200);
    check(await run(() => !muster && !S.waveActive && S.towers.every(t => !newsScore({ ...t, deeds: [] }))), 'the next tap goes on, and they have been seen');
    check(await run(() => S.start.towers.every(t => t.was.lv === t.level)), 'a retry does not show it again');
    check(await run(() => { for (const t of S.towers) t.deeds = []; return !openMuster(); }), 'nobody has changed: no muster');

    // the campfire notices, and every upgrade can be drawn
    check(await run(() => { a = S.towers[0]; const id = t => FIRESIDE.find(f => f.when({ ...firesideFacts(t), lives: 15, isNew: false })).id; a.was.rank = 0; const r = id(a); a.was.rank = 1; a.was.cls = 0; const c = id(a); a.was.cls = 1; a.was.abil = []; return [r, c, id(a)].join() === 'rank,calling,learned'; }), 'a hero talks about a new rank, class or ability at the fire');
    check(await run(() => { const L = Object.keys(CLASSES), g = document.createElement('canvas').getContext('2d'); if (L.some(k => !AURAS[CLASS_AURA[k]] || !RALLY.cls[k] || Object.keys(SPECIES).some(s => !CALLINGS[k][s]))) return false;
      for (const R of Object.values(POTENTIAL)) if (R.aura && !AURAS[R.aura]) return false;
      const t = { ...a, cls: L, rank: 4, pot: Object.fromEntries(Object.entries(POTENTIAL).map(([r, R]) => [r, R.nodes.length])) }; for (let T = 0; T < 5; T += 0.3) drawChampion(g, t, 100, 200, 200, T); for (const f of Object.values(AURAS)) f(g, { x: 0, y: 0, h: 100, T: 1, n: 20 }); return true; }), 'every class has an aura and lines, and they all draw');

    // saves
    check(await run(() => { a.was = { lv: 2, rank: 0, cls: 0, abil: [], pot: { might: 1 } }; const d = serialize(); G.started = false; hydrate(JSON.parse(JSON.stringify(d))); const t = S.towers[0], g = grown(t); return t.was.lv === 2 && g.rank && g.cls && g.pot.length === 1; }), 'what a hero was is saved');
    check(await run(() => { const d = JSON.parse(JSON.stringify(serialize())); for (const t of d.S.towers) delete t.was; hydrate(d); return S.towers.every(t => { const g = grown(t); return !g.rank && !g.cls && !g.lv; }); }), 'an older save starts from the hero as it is');
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
