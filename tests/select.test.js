// Tapping anywhere on a hero's drawn figure selects it; tapping it again opens the Sheet.
const { run, newRun, tapWorld, check } = require('./lib');

run('select', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 999; G.build = 'elf'; tryPlace(200, 180); tryPlace(300, 180); S.selected = null; });
  for (const [dx, dy, label] of [[0, 0, 'base'], [0, -30, 'body'], [0, -48, 'head'], [-18, -20, 'side'], [0, 14, 'feet']]) {
    await page.evaluate(() => { S.selected = null; });
    await tapWorld(page, 200 + dx, 180 + dy);
    check(await page.evaluate(() => S.selected === S.towers[0]), `tap on the ${label} selects the hero`);
  }
  await tapWorld(page, 200, 150);
  check(await page.evaluate(() => /Sheet|DPS/.test($('card').textContent) && !$('modal').classList.contains('hidden')), 'tapping the selected hero opens the Sheet');
  await page.evaluate(() => closeModal());
  await tapWorld(page, 250, 170);   // between the two, a little closer to neither: no crash, picks one or none
  await tapWorld(page, 296, 160);
  check(await page.evaluate(() => S.selected === S.towers[1]), 'the nearer hero wins');
  await tapWorld(page, 250, 300);
  check(await page.evaluate(() => !S.selected), 'tapping open ground deselects');
});
