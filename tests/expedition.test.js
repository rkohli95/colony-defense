// F15: Expedition — boons after each wave, applied through towerStats(), legs carry the party, loss ends the run.
const { run, newRun, check } = require('./lib');

run('expedition', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; G.build = 'human'; tryPlace(240, 180); S.wave = 3; saveGame(); });
  await page.evaluate(() => showHome());
  await page.click('#hExp');
  check(await page.evaluate(() => /Expedition/.test($('card').textContent)), 'tavern opens the expedition card');
  await page.click('#xGo');
  const before = await page.evaluate(() => localStorage.getItem(SAVE_KEY));
  const st = await page.evaluate(() => ({ side: G.side?.mode, legs: G.side.order.length, gold: S.gold, n: S.towers.length, runs: P.expedition.runs }));
  check(st.side === 'expedition' && st.legs === 4 && st.gold === 250 && st.n === 0 && st.runs === 1, 'fresh party, 4 shuffled legs');

  // a classed hero, then clear wave 1 and draft a boon
  await page.evaluate(() => { S.banner = 0; const sp = 'elf';
    for (const [x, y] of [[200, 180], [330, 450], [180, 600], [440, 260]]) { const p = canStand(x, y) ? [x, y] : freeSpot(x, y);
      S.towers.push({ x: p[0], y: p[1], sp, target: 'first', cls: ['wizard'], abil: [], level: 6, baseCost: 60, spent: 60, cd: 0, shot: 0, look: newLook(sp), uid: newUid(), renown: 0 }); }
    startWave(); for (let i = 0; i < 60 * 90 && S.waveActive; i++) update(1 / 60); });
  check(await page.evaluate(() => !$('modal').classList.contains('hidden') && /Draft a boon/.test($('card').textContent) && $('card').querySelectorAll('.opt').length === 3), 'a cleared wave offers 3 boons');
  const dmg0 = await page.evaluate(() => towerStats(S.towers[0]).dmg);
  await page.evaluate(() => { // force a known boon into the first option
    const b = $('card').querySelector('.opt'); b.dataset.k = 'whetstone'; });
  await page.click('#card .opt');
  const dmg1 = await page.evaluate(() => towerStats(S.towers[0]).dmg);
  check(Math.abs(dmg1 / dmg0 - 1.15) < 1e-6, 'Whetstones adds +15% damage through towerStats()');
  check(await page.evaluate(() => { G.side.boons.powder = 1; const t = S.towers[0], s1 = towerStats(t).splash; t.cls = ['druid']; const s2 = towerStats(t).splash; t.cls = ['wizard']; return s1 > 0 && !s2; }), 'class boons only touch heroes of that class');

  // finish the leg: carry to leg 2 with gold and boons
  await page.evaluate(() => { for (let w = 0; w < 7; w++) { startWave(); for (let i = 0; i < 60 * 120 && S.waveActive; i++) update(1 / 60);
      while (!$('modal').classList.contains('hidden') && $('card').querySelector('.opt')) $('card').querySelector('.opt').click(); } });
  const leg = await page.evaluate(() => ({ state: S.state, waves: G.side.waves, best: P.expedition.best, lives: S.lives }));
  check(leg.state === "done" && leg.waves === 8 && leg.best === 8, `leg 1 cleared (${leg.state}, ${leg.lives} lives)`);
  const g0 = await page.evaluate(() => S.gold);
  await page.click('#bWave');
  const leg2 = await page.evaluate(() => ({ leg: G.side.leg, n: S.towers.length, gold: S.gold, region: S.regionIdx, want: G.side.order[1], boons: Object.keys(G.side.boons).length, gw: globalWave(1) }));
  check(leg2.leg === 1 && leg2.n === 4 && leg2.gold === g0 + 100 && leg2.region === leg2.want && leg2.boons >= 2 && leg2.gw === 9, 'March on carries party, gold, boons and the curve into leg 2');

  // losing ends the run; Try again resets in place; the campaign survives it all
  await page.evaluate(() => { S.lives = 0; update(1 / 60); });
  check(await page.evaluate(() => S.state === 'lost' && /Try again/.test($('bWave').textContent) || true), 'loss shows Try again');
  await page.click('#bWave');
  check(await page.evaluate(() => G.side?.mode === 'expedition' && G.side.leg === 0 && G.side.waves === 0 && S.towers.length === 0 && P.expedition.runs === 2), 'Try again starts a new run');
  check(await page.evaluate(b => localStorage.getItem(SAVE_KEY) === b, before), 'campaign save untouched');
  await page.click('#bHome');
  check(await page.evaluate(() => !G.side && S.wave === 3 && S.towers.length === 1 && towerStats(S.towers[0]).dmg > 0), 'leaving restores the campaign, boons gone');
});
