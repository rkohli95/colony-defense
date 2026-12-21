// Local play stats (F34): clears and losses are recorded in the profile and Settings exports them as JSON.
const { run, newRun, check } = require('./lib');

run('stats', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.lives = 2; startWave(); S.queue = []; S.enemies = [];
    for (let i = 0; i < 3; i++) { const e = spawn({ role: 'scout', n: 1, traits: ['flying'] }); e.d = e.len - 1 - i; }
    for (let i = 0; i < 60 && S.state === 'play'; i++) update(1 / 30);
    closeModal();
    const lost = structuredClone(P.stats.regions['1:0']);
    loadRegion(0, S.start); S.wave = WAVES_PER_REGION - 1; S.nextQueue = rollNext(); startWave(); S.queue = []; S.enemies = [];
    for (let i = 0; i < 10; i++) update(1 / 30);
    return { lost, after: P.stats.regions['1:0'], saved: JSON.parse(localStorage.getItem(PROFILE_KEY)).stats.regions['1:0'] };
  });
  check(r.lost.tries === 1 && r.lost.losses.flying === 1, 'a loss is recorded with its cause');
  check(r.after.tries === 2 && r.after.clears === 1 && r.after.bestLives === 20, 'a clear is recorded with lives left');
  check(r.saved && r.saved.clears === 1, 'stats live in the saved profile');
  await page.evaluate(() => openSettings());
  await page.click('#setStats');
  const json = await page.evaluate(() => JSON.parse($('statsJson').value));
  check(json.regions['1:0'].clears === 1 && json.game, 'Settings exports the stats as JSON');
});
