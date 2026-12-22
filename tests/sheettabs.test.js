// Sheet in three tabs (F32): Stats, Growth (Ascension + Potential) and Look; Growth flags what can be bought now.
const { run, newRun, check } = require('./lib');

run('sheettabs', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; G.build = 'human'; tryPlace(240, 180); sheetTab = 'stats'; openSheet(S.towers[0]); });
  const tabs = await page.evaluate(() => [...document.querySelectorAll('#card .tabs button')].map(b => b.dataset.tab));
  check(tabs.join(',') === 'stats,growth,look', `three tabs (${tabs})`);
  check(await page.evaluate(() => !$('paneStats').classList.contains('hidden') && $('paneGrowth').classList.contains('hidden')), 'Stats shows first');
  await page.click('#card .tabs button[data-tab="growth"]');
  check(await page.evaluate(() => !$('paneGrowth').classList.contains('hidden') && !!$('paneGrowth').querySelector('.pot') && /Next rank/.test($('paneGrowth').textContent)), 'Growth holds Ascension and the Potential board');
  check(await page.evaluate(() => !$('paneStats').querySelector('.pot')), 'the board is no longer on Stats');
  const dot = await page.evaluate(() => { closeModal(); S.towers[0].ins = 999; openSheet(S.towers[0]); return !!document.querySelector('#card .tabs button[data-tab="growth"] .dotNew'); });
  check(dot, 'Growth shows a dot when a node can be bought');
  // Layout on phones: nothing cut off, Swap buttons in one column, header and footer stay put while the tab scrolls
  for (const [w, h, big] of [[320, 568, false], [390, 660, false], [390, 660, true], [1280, 800, false]]) {
    await page.setViewportSize({ width: w, height: h });
    const r = await page.evaluate(big => { settings.bigText = big; applySettings(); S.gold = 99999; const t = S.towers[0];
      Object.assign(t, { cls: ['cleric', 'druid', 'sorcerer'], perk: 'cleric+sorcerer', level: 17, rank: 3, abil: Object.keys(ABILITIES).slice(0, 6), charge: { cleric: 40 }, pot: { might: 4, reach: 2 }, ins: 100 });
      const cut = [], over = tab => { sheetTab = tab; openSheet(t); const c = $('card').getBoundingClientRect();
        for (const e of $('card').querySelectorAll('button,.tile b,.tile i,.rk b,.gain,.need em,.buy small,.plate,.shName')) { const b = e.getBoundingClientRect(); if (!b.width) continue;
          if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || b.right > c.right + 1 || b.left < c.left - 1) cut.push(tab + ':' + (e.id || e.className) + ':' + e.textContent); } };
      over('stats'); const xs = new Set([...document.querySelectorAll('.swap')].map(b => Math.round(b.getBoundingClientRect().left))).size;
      over('growth'); $('shBody').scrollTop = 99; const foot = $('shClose').getBoundingClientRect(), kept = $('shBody').scrollTop; $('shTrain').click(); 
      const o = { cut, xs, foot: foot.bottom <= innerHeight, scroll: kept === $('shBody').scrollTop, lv: t.level }; closeModal(); return o; }, big);
    check(!r.cut.length, `nothing is cut off at ${w}x${h}${big ? ' with large text' : ''} (${r.cut.slice(0, 4)})`);
    check(r.xs === 1, 'Swap buttons line up');
    check(r.foot && r.scroll && r.lv === 18, 'Train stays on screen and keeps the scroll position');
  }
  await page.evaluate(() => { settings.bigText = false; applySettings(); });
});
