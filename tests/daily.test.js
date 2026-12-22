// F14: daily seeded quest — same quest and waves from the date, campaign untouched, stars, forgiving streak.
const { run, newRun, sim, check } = require('./lib');

run('daily', async ({ page }) => {
  await newRun(page);
  // a campaign in progress that the daily must not disturb
  await page.evaluate(() => { S.banner = 0; S.gold = 777; G.build = 'human'; tryPlace(240, 180); S.wave = 2; saveGame(); });

  const same = await page.evaluate(() => {
    const a = dailySpec('2026-12-21'), b = dailySpec('2026-12-21'), c = dailySpec('2026-12-22');
    const roll = d => { const save = S.rand; S.rand = rng(d.seed); const w = [makeWave(1), makeWave(2)]; S.rand = save; return JSON.stringify(w); };
    return { spec: JSON.stringify(a) === JSON.stringify(b), waves: roll(a) === roll(b), differs: JSON.stringify(a) !== JSON.stringify(c) || roll(a) !== roll(c) };
  });
  check(same.spec && same.waves, 'the same date gives the same quest and waves');
  check(same.differs, 'another date gives a different quest');

  await page.evaluate(() => showHome());
  await page.click('#hDaily');
  check(await page.evaluate(() => /Daily quest/.test($('card').textContent)), 'tavern opens the daily card');
  await page.click('#dGo');
  const before = await page.evaluate(() => localStorage.getItem(SAVE_KEY));
  const st = await page.evaluate(() => ({ side: G.side?.mode, towers: S.towers.length, gold: S.gold, preview: JSON.stringify(S.nextQueue), spec: dailySpec() }));
  check(st.side === 'daily' && st.towers === 0, 'daily starts with a fresh party');
  const expect = await page.evaluate(sp => { const tw = DAILY.twists[sp.twist]; return Math.round(DAILY.gold * (tw.goldMul || 1)); }, st.spec);
  check(st.gold === expect, 'daily gold follows the twist');

  // play: strong party so the quest clears; the campaign save must not change meanwhile
  await page.evaluate(() => {
    S.banner = 0; const sp = S.onlySp || 'elf';
    for (const [x, y] of [[200, 180], [330, 450], [180, 600], [440, 260], [40, 470], [440, 30]]) {
      if (!canStand(x, y)) continue;
      S.towers.push({ x, y, sp, target: 'first', cls: ['sorcerer', 'wizard'], abil: [], level: 6, baseCost: 60, spent: 60, cd: 0, shot: 0, look: newLook(sp), uid: newUid(), renown: 0 });
    }
    for (const t of S.towers) towerStats(t).dmg; // warm
  });
  for (let w = 0; w < 8; w++) { await page.evaluate(() => { for (const t of S.towers) t.level = 6; startWave(); }); await page.evaluate(() => { for (let i = 0; i < 60 * 240 && S.waveActive; i++) update(1 / 60); }); }
  const done = await page.evaluate(() => ({ state: S.state, lives: S.lives, best: P.daily.best[today()], streak: P.daily.streak }));
  check(done.state === 'done' || done.state === 'lost', `quest finished (${done.state}, ${done.lives} lives)`);
  if (done.state === 'done') check(done.best >= 1 && done.streak === 1, 'clear records stars and starts the streak');
  check(await page.evaluate(b => localStorage.getItem(SAVE_KEY) === b, before), 'campaign save untouched during the daily');

  await page.click('#bHome');
  const back = await page.evaluate(() => ({ side: G.side, gold: S.gold, wave: S.wave, n: S.towers.length, home: G.home }));
  check(!back.side && back.gold === 727 && back.wave === 2 && back.n === 1 && back.home, 'leaving restores the campaign');

  // forgiving streak: one missed day keeps it, two breaks it
  const streak = await page.evaluate(() => {
    const d = P.daily, day = n => { const t = new Date(); t.setDate(t.getDate() - n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
    d.streak = 4; d.last = day(2); const keep = dailyStreak();
    d.last = day(3); const lost = dailyStreak();
    return { keep, lost };
  });
  check(streak.keep === 4 && streak.lost === 0, 'streak survives one missed day, not two');

  const cloak = await page.evaluate(() => { P.daily.bestStreak = 3; return cloakOpen({ renown: 0 }, DAILY.cloaks[0].c) && !cloakOpen({ renown: 0 }, DAILY.cloaks[1].c); });
  check(cloak, 'streak cloaks unlock at their day counts');
});
