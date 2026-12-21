// Fortifications (F21): road-only placement, costs, spike pits, barricades holding foes, saved with the run.
const { run, newRun, sim, check } = require('./lib');

run('forts', async ({ page }) => {
  await newRun(page);
  await page.click('#bForts');
  await page.waitForTimeout(100);
  check(await page.evaluate(() => !$('forts').classList.contains('hidden') && $('build').classList.contains('hidden')), 'Forts swaps hero cards for trap cards');
  const r = await page.evaluate(() => {
    S.banner = 0; S.gold = 1000;
    S.fortPlacing = 'spikes'; const off = tryFort(240, 200);   // meadow, not road
    const offMsg = $('msg').textContent;
    const g0 = S.gold; S.fortPlacing = 'spikes'; const onRoad = tryFort(200, 100);
    const paid = g0 - S.gold;
    S.fortPlacing = 'barricade'; tryFort(380, 200);
    S.fortPlacing = null;
    return { off, offMsg, onRoad, paid, n: S.forts.length };
  });
  check(!r.off && /on the road/.test(r.offMsg), 'off the road is refused');
  check(r.onRoad === true && r.paid === 40, 'a spike pit on the road costs its price');
  check(r.n === 2, 'two forts built');
  await page.evaluate(() => startWave());
  await sim(page, 12);
  const after = await page.evaluate(() => ({ spikes: S.forts.find(f => f.k === 'spikes')?.uses, bar: S.forts.find(f => f.k === 'barricade'),
    held: S.enemies.filter(e => e.d < (S.forts.find(f => f.k === 'barricade')?.d || 0) + 1).length }));
  check(after.spikes === undefined || after.spikes < 8, 'the spike pit spends a use per foe and is gone when spent');
  check(after.bar && after.bar.hp < after.bar.maxHp, 'foes chew on the barricade');
  const saved = await page.evaluate(() => { S.waveActive = false; saveGame(); return JSON.parse(localStorage.getItem(SAVE_KEY)).S.forts.length; });
  check(saved >= 1, 'forts are saved with the run');
  const reset = await page.evaluate(() => { loadRegion(1); return S.forts.length; });
  check(reset === 0, 'a new region starts with an empty road');
});
