// Smoke: the page loads, a hero is posted, wave 1 clears with no page errors.
const { run, newRun, tapWorld, sim, check } = require('./lib');

run('smoke', async ({ page }) => {
  await newRun(page);
  check(await page.evaluate(() => !G.home && G.started), 'campaign started');
  await page.evaluate(() => { S.banner = 0; });
  await page.click('#build button:nth-child(1)');
  await tapWorld(page, 240, 180);
  check(await page.evaluate(() => S.towers.length === 1), 'hero posted');
  await page.evaluate(() => { const t = S.towers[0]; for (const [x, y] of [[240, 340], [240, 500]]) S.towers.push({ ...structuredClone(t), x, y, uid: newUid() }); });
  await page.click('#bWave');
  await sim(page, 60);
  check(await page.evaluate(() => S.wave === 1 && !S.waveActive && S.lives > 0), 'wave 1 cleared');
});
