// Rune stones (js/runes.js, RUNE): beside the road, awake for the nearest hero, a class of that hero, turned by a tap, moved by a drag, saved.
const { run, newRun, sim, tapWorld, check } = require('./lib');

run('runes', async ({ page }) => {
  await newRun(page);
  await page.click('#bForts');
  const card = page.locator('#forts button', { hasText: 'Rune Stone' });
  await page.evaluate(() => { S.banner = 0; S.gold = 5000; window.hero = (x, y, cls) => ({ x, y, sp: 'human', target: 'first', cls, abil: [], level: 6, rank: 0, baseCost: 70, spent: 70, cd: 1e9, look: newLook('human'), uid: newUid(), pot: {}, ins: 0, kin: [] }); });
  const at = await page.evaluate(() => { let b = null; for (let x = 60; x < W - 60 && !b; x += 6) for (let y = 120; y < H - 120 && !b; y += 6) if (!runeBad(x, y) && canStand(x + 40, y) && canStand(x + 75, y)) b = [x, y]; S.towers = [hero(b[0] + 40, b[1], ['wizard', 'druid'])]; return b; });
  const paid = await page.evaluate(() => fortCost('rune'));
  await card.click(); await tapWorld(page, ...at);
  const a = await page.evaluate(() => ({ n: S.runes.length, gold: S.gold, k: runeKind(S.runes[0], S.towers[0]), msg: $('msg').textContent, mode: S.fortPlacing, forts: S.forts.length }));
  check(a.n === 1 && a.gold === 5000 - paid && !a.mode && !a.forts, `a tap beside the road builds a stone for ${paid} gold`);
  check(a.k === 'wizard' && /burns/.test(a.msg), `it copies the hero beside it and says so (${a.msg})`);
  await tapWorld(page, at[0], at[1] - 14);
  check(await page.evaluate(() => S.runes[0].pick === 'druid' && !S.selected), 'a tap turns it to the next class that hero knows');

  const r = await page.evaluate(([x, y]) => { const o = {}, f = S.runes[0], [a, b] = S.towers = [hero(x + 40, y, ['wizard']), hero(x + 75, y, ['druid'])], t = c => runeLinks().get(f)?.cls[0] === c;
    o.near = t('wizard'); a.x = -999; o.next = t('druid'); b.x = -999; o.asleep = !runeLinks().size; a.x = x + 40; b.x = x + 75;
    const g = newRune(f.x + 5, f.y); o.one = new Set(runeLinks([f, g]).values()).size === 2 && runeLinks([f, g]).size === 2; S.towers = [a]; o.share = runeLinks([f, g]).size === 1;
    o.road = !!runeBad(f.rx, f.ry); o.close = /close/.test(runeBad(f.x + 4, f.y)); o.stand = canStand(f.x + 6, f.y);
    const foe = () => { S.enemies = []; const e = spawn({ role: 'tank', n: 1, traits: [] }); e.speed = 0; e.armor = 0; e.hp = e.maxHp = 1e9; e.d = pathD(f.x, f.y); [e.x, e.y] = posAt(e.d); return e; };
    const hits = cls => { S.towers = [hero(x + 40, y, [cls])]; f.pick = null; f.cd = 0; const e = foe(); S.queue = []; S.waveActive = true; updateRunes(1 / 60); return e; };
    let e = hits('wizard'); o.burn = e.hp < 1e9; e = hits('druid'); o.slow = e.slowF === RUNE.slow; e = hits('fighter'); o.stop = e.stunT > 0; e = hits('cleric'); o.mark = e.mark === RUNE.mark; o.src = S.towers[0].tally?.w.dmg > 0;
    e = foe(); S.towers[0].downT = 5; f.cd = 0; updateRunes(1 / 60); o.down = e.hp === 1e9; S.enemies = []; S.waveActive = false; S.towers = [a]; f.pick = null;
    o.dps = dps(towerStats(a)); const keep = S.runes; S.runes = []; o.same = dps(towerStats(a)) === o.dps; S.runes = keep; return o; }, at);
  check(r.near && r.next && r.asleep, 'the nearest hero wakes it, the next one when they leave, and nobody leaves it asleep');
  check(r.one && r.share, 'one hero per stone: a second stone needs a second hero');
  check(r.road && r.close && !r.stand, 'not on the road, not beside another stone, and no hero on top of one');
  check(r.burn && r.slow && r.stop && r.mark && r.src, 'fire hurts, frost slows, steel stops, light marks; the hero gets the credit');
  check(r.down && r.same, 'it sleeps while its hero is down, and never makes a hero stronger');

  const to = await page.evaluate(([x, y]) => { for (let i = 0; i < 4000; i++) { const p = [40 + (i * 37) % (W - 80), 80 + (i * 53) % (H - 160)]; if (!runeBad(...p, S.runes[0]) && dist(...p, x, y) > 60 && dist(p[0], p[1], S.towers[0].x, S.towers[0].y) > 50 && y !== p[1]) return p; } }, at);
  const px = p => page.evaluate(([x, y]) => { const r = cv.getBoundingClientRect(); return [r.left + view.ox + x * view.s, r.top + view.oy + y * view.s]; }, p);
  await page.mouse.move(...await px([at[0], at[1] - 14])); await page.mouse.down(); await page.mouse.move(...await px([at[0] + 20, at[1]]), { steps: 3 }); await page.mouse.move(...await px(to), { steps: 4 }); await page.waitForTimeout(60); await page.mouse.up();
  const m = await page.evaluate(() => [S.runes.length, S.runes[0].x, S.runes[0].y, S.gold]);
  check(m[0] === 1 && Math.hypot(m[1] - to[0], m[2] - to[1]) < 6 && m[3] === a.gold, 'dragging moves it, for free');

  const s = await page.evaluate(() => { S.runes[0].pick = 'wizard'; saveGame(); const d = JSON.parse(localStorage.getItem(SAVE_KEY)); const n = d.S.runes; delete d.S.runes; return { n, old: d }; });
  await page.reload(); await page.waitForTimeout(150);
  const back = await page.evaluate(() => S.runes.map(f => [f.pick, f.rx > 0, Math.round(f.x)]));
  check(s.n.length === 1 && back.length === 1 && back[0][0] === 'wizard' && back[0][1] && back[0][2] === Math.round(to[0]), 'it is saved with the run');
  const old = await page.evaluate(d => { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); hydrate(d); return [S.runes.length, S.towers.length]; }, s.old);
  check(old[0] === 0 && old[1] === 1, 'a save from before the stones loads');
  check(await page.evaluate(() => { loadRegion(1); return S.runes.length; }) === 0, 'a new region starts without stones');
});
