// Character sheet: Stats tab leads with numbers, Look tab holds cosmetics, Train and Target work from the sheet.
const { run, newRun, tapWorld, check } = require('./lib');

run('sheet', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 999; G.build = 'elf'; tryPlace(240, 180); S.selected = S.towers[0]; });
  await tapWorld(page, 240, 160);
  check(await page.evaluate(() => !!$('paneStats') && !$('paneStats').classList.contains('hidden') && $('paneLook').classList.contains('hidden')), 'tapping the selected hero opens the sheet on Stats');
  const tiles = await page.evaluate(() => [...document.querySelectorAll('.tile small')].map(e => e.textContent));
  check(['DPS', 'Per hit', 'Range', 'Health', 'Damage', 'Targets'].every(k => tiles.includes(k)), 'six stat tiles');
  check(await page.evaluate(() => +document.querySelector('.tile b').textContent === Math.round(dps(towerStats(S.towers[0])))), 'DPS tile matches towerStats');
  await page.click('.tabs button[data-tab="look"]');
  check(await page.evaluate(() => $('paneStats').classList.contains('hidden') && !$('paneLook').classList.contains('hidden') && document.querySelectorAll('#paneLook .sw span').length > 20), 'Look tab shows the cosmetics');
  await page.click('#paneLook .sw[data-key="hair"] span:nth-child(5)');
  check(await page.evaluate(() => S.towers[0].look.hair === LOOKS.hair[4]), 'a swatch changes the look');
  await page.click('.tabs button[data-tab="stats"]');
  await page.click('#shTrain');
  check(await page.evaluate(() => S.towers[0].level === 2 && !!$('shClose') && /Lv2\/6/.test($('card').textContent)), 'Train from the sheet levels up and refreshes it');
  await page.click('#shTrain');   // Lv3: class pick replaces the sheet
  check(await page.evaluate(() => S.towers[0].level === 3 && /Choose a class/.test($('card').textContent)), 'the Lv3 class pick takes over');
  await page.click('#card .opt[data-k="wizard"]');
  await page.evaluate(() => openSheet(S.towers[0]));
  await page.click('#shAim');
  check(await page.evaluate(() => S.towers[0].target === 'last' && /Last/.test($('shAim').textContent)), 'Target cycles from the sheet');
  check(await page.evaluate(() => /Wizard/.test($('paneStats').textContent) && !!$('paneStats').querySelector('path[fill="#f08a24"]')), 'class and damage type shown');
  await page.click('#shClose');
  check(await page.evaluate(() => $('modal').classList.contains('hidden')), 'Done closes');
});
