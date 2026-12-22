// Sheet in three tabs (F32): Stats, Growth (Ascension + Potential) and Look; Growth flags what can be bought now.
const { run, newRun, check } = require('./lib');

run('sheettabs', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; G.build = 'human'; tryPlace(240, 180); sheetTab = 'stats'; openSheet(S.towers[0]); });
  const tabs = await page.evaluate(() => [...document.querySelectorAll('#card .tabs button')].map(b => b.dataset.tab));
  check(tabs.join(',') === 'stats,growth,look', `three tabs (${tabs})`);
  check(await page.evaluate(() => !$('paneStats').classList.contains('hidden') && $('paneGrowth').classList.contains('hidden')), 'Stats shows first');
  await page.click('#card .tabs button[data-tab="growth"]');
  check(await page.evaluate(() => !$('paneGrowth').classList.contains('hidden') && !!$('paneGrowth').querySelector('.pot') && /Ascension/.test($('paneGrowth').textContent)), 'Growth holds Ascension and the Potential board');
  check(await page.evaluate(() => !$('paneStats').querySelector('.pot')), 'the board is no longer on Stats');
  const dot = await page.evaluate(() => { closeModal(); S.towers[0].ins = 999; openSheet(S.towers[0]); return !!document.querySelector('#card .tabs button[data-tab="growth"] .dotNew'); });
  check(dot, 'Growth shows a dot when a node can be bought');
  const asc = await page.evaluate(() => { const b = $('shAscend'), li = b && b.parentElement.querySelector('.li'); if (!b || !li) return null;
    const r1 = b.getBoundingClientRect(), r2 = li.getBoundingClientRect(); return r1.top >= r2.bottom - 1; });
  check(asc !== false, 'the Ascend button sits below its explanation');
});
