// F17: settings panel, reduced motion, damage icons, large text, keys, two-tap Dismiss.
const { run, newRun, tapWorld, check } = require('./lib');

run('settings', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 999; });
  await page.click('#bMute');
  check(await page.evaluate(() => !$('modal').classList.contains('hidden') && /Settings/.test($('card').textContent)), 'HUD ⚙ opens settings');
  await page.click('[data-set="motion"] button[data-v="reduce"]');
  await page.click('[data-set="bigText"] button[data-v="true"]');
  await page.click('[data-set="muted"] button[data-v="true"]');
  await page.click('[data-set="speed"] button[data-v="3"]');
  await page.fill('#setVol', '0.4'); await page.dispatchEvent('#setVol', 'input');
  check(await page.evaluate(() => reducedMotion() && document.body.classList.contains('calm')), 'reduced motion applies');
  check(await page.evaluate(() => document.body.classList.contains('bigText')), 'large text applies');
  check(await page.evaluate(() => G.speed === 3), 'speed chip sets 3x');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem(SETTINGS_KEY)));
  check(saved.motion === 'reduce' && saved.bigText === true && saved.volume === 0.4 && saved.muted === false, 'settings saved (volume up unmutes)');
  await page.click('#setClose');
  await page.evaluate(() => { shake('boss'); });
  check(await page.evaluate(() => !(S.shake > 0)), 'no screen shake under reduced motion');

  await page.keyboard.press('2');
  check(await page.evaluate(() => S.placing && G.build === 'elf'), 'key 2 picks the Elf card');
  await page.keyboard.press('Escape');
  await page.keyboard.press('1');
  await tapWorld(page, 240, 180);
  await page.keyboard.press('Space');
  check(await page.evaluate(() => S.waveActive), 'Space starts the wave');
  await page.keyboard.press('m');
  check(await page.evaluate(() => settings.muted), 'M mutes');

  await page.evaluate(() => { const t = S.towers[0]; t.level = 3; t.cls = ['wizard']; S.selected = t; });
  await page.waitForTimeout(50);
  const n0 = await page.evaluate(() => S.towers.length);
  const gold = await page.evaluate(() => [S.gold, sellVal(S.selected)]);
  await page.click('#bSell');
  check(await page.evaluate(n => S.towers.length === n && $('dsGo').textContent === 'Confirm', n0), 'Dismiss asks first');
  await page.click('#dsKeep');
  check(await page.evaluate(n => S.towers.length === n && $('modal').classList.contains('hidden') && !!S.selected, n0), 'Keep changes nothing');
  await page.click('#bSell'); await page.click('#dsGo');
  check(await page.evaluate(([n, g]) => S.towers.length === n - 1 && S.gold === g[0] + g[1], [n0, gold]), 'Confirm dismisses and pays the gold back');

  await page.reload(); await page.waitForTimeout(100);
  check(await page.evaluate(() => settings.motion === 'reduce' && document.body.classList.contains('bigText')), 'settings survive a reload');
  await page.click('#hSet');
  check(await page.evaluate(() => /Settings/.test($('card').textContent)), 'tavern ⚙ opens settings');
});
