// What Insight and paths are, told in the story: a scene after the first map with the first step of a path, and what it meant on map 7.
const { open, films, check } = require('./lib');

(async () => {
  console.log('insight');
  const { browser, page, errors } = await open({ width: 393, height: 700, scenes: true });
  const SHOTS = process.env.SHOTS;
  const shot = async (n, i, at, line) => { if (!SHOTS) return; await page.evaluate(([i, at, line]) => { loadRegion(at, { gold: 9, towers: S.towers }); G.phase = 1; const f = yearBook().ch[at].fire[i]; panels = null; openFilm([bookShot(f)], () => {}); const m = panels; let g = 0; while (!m.ready && g++ < 6000) panelStep(0); m.T = 20; panelOn(); for (let k = 0; k < line; k++) panelOn(); m.T = 60; panelDraw(); panelLay(); }, [i, at, line]);
    await page.waitForTimeout(150); await page.screenshot({ path: `${SHOTS}/insight-${n}.png` }); };
  try {
    await page.evaluate(() => { P.tutorial = 999; P.lessons = { merge: 1, ascend: 1, drill: 2 }; yearNew = { names: { gerda: 'Wilma' } }; startYear(); requestAnimationFrame = () => 0; panels = null; closeModal(); S.gold = 9999;
      document.head.insertAdjacentHTML('beforeend', '<style>.bub,#pnPick *{animation:none!important}</style>'); for (const sp of ['dwarf', 'elf', 'human', 'halfling']) { G.build = sp; tryPlace(...freeSpot(200, 300)); } heroWho('gerda').level = 4; });
    if (SHOTS) await page.evaluate(() => document.fonts.load("700 40px 'Grenze Gotisch'"));
    await shot('1', 2, 0, 0); await shot('2', 3, 0, 1); await shot('3', 3, 0, 4); await shot('4', 2, 6, 0);
    await page.evaluate(() => { loadRegion(0, { gold: 9, towers: S.towers }); G.story.p = {}; delete G.year.heard; panels = null; }); await films(page);
    const a = await page.evaluate(() => { yearFire(false); const L = readFilm(b => 1); const t = heroWho('gerda'); return { L, pot: t.pot, ins: t.ins | 0, p: G.story.p.path, heard: G.year.heard, ready: boardOf(t).length }; });
    check(a.heard === 'gerda' && a.L.some(l => l[1].includes('Wilma sat very still')) && a.L.some(l => l[1].includes("That's insight")), 'the most grown hero listens, by the name the player gave');
    const q = a.L.find(l => l[0] === '*'); check(/Banner.*Many Trades/.test(q[1]), 'the choice is between the two paths of their species: ' + q[1]);
    check(a.pot.trades === 1 && !a.pot.banner && !a.ins && a.p === 'trades', 'the first step is a gift ' + JSON.stringify([a.pot, a.ins, a.p]));
    check(a.L.every(l => !['Wilma', 'Bodkin'].includes(l[0]) || l[2]), 'both speakers are in the picture');
    const again = await page.evaluate(() => { yearFire(false); const L = readFilm(() => 0); return { asked: L.some(l => l[0] === '*'), pot: heroWho('gerda').pot }; }); check(!again.asked && !again.pot.banner, 'it is asked once');
    check(await page.evaluate(() => { saveGame(); const h = G.year.heard; G.year.heard = null; loadSave(); return G.year.heard === h && G.story.p.path === 'trades'; }), 'who listened is in the save');
    const L7 = await page.evaluate(() => { while (panels) readFilm(); G.year.heard = null; loadRegion(6, { gold: 9, towers: S.towers }); yearFire(false); return readFilm(); });
    const at = L7.findIndex(l => /listening to him/.test(l[1])); check(L7[at][0] === 'Wilma' && L7[at][2] && /heartbeat/.test(L7.slice(0, at).map(l => l[1]).join()), 'map 7 pays it off, also in a run that was past map 1 already');
    const off = await page.evaluate(() => { while (panels) readFilm(); settings.scenes = false; G.story.p = {}; S.towers.forEach(t => { t.pot = {}; }); loadRegion(0, { gold: 9, towers: S.towers }); yearFire(false); return readFilm().filter(l => l[0] === '*').length; }); check(off === 1, 'with Story scenes off the choice still comes');
    const none = await page.evaluate(() => { S.towers.forEach(t => { t.pot = Object.fromEntries(boardOf(t).map(r => [r, 1])); }); G.story.p = {}; while (panels) readFilm(); settings.scenes = true; yearFire(false); return readFilm().some(l => l[0] === '*'); }); check(!none, 'a hero with a step on every path is not asked');
    await page.evaluate(() => { while (panels) readFilm(); loadRegion(6, { gold: 9, towers: S.towers }); heroWho('gerda').pot = { trades: 1 }; heroWho('gerda').ins = 34; });
    if (SHOTS) { await page.evaluate(() => { panels = null; $('panels').classList.add('hidden'); openSheet(heroWho('gerda'), 'pot'); document.querySelector('.potH').scrollIntoView(); }); await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/insight-5.png` }); }
    check(!errors.length, 'no errors ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
