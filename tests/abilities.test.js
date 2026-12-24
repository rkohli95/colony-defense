// Ability picks (F25): every eligible ability is offered (no random three), and an owned one can be swapped for free between waves.
const { run, newRun, check } = require('./lib');

run('abilities', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.gold = 99999; G.build = 'elf'; tryPlace(240, 180); const t = S.towers[0]; t.cls = ['wizard']; t.level = 5;
    chooseAbility(t);
    const offered = [...document.querySelectorAll('#card .opt')].map(b => b.dataset.k);
    return { offered, pool: abilityPool(t), own: Object.keys(ABILITIES).filter(k => ABILITIES[k].sp === 'elf') };
  });
  check(r.offered.length === r.pool.length && r.offered.length === 7 && r.offered.slice(0, 2).every(k => r.own.includes(k)), `all ${r.pool.length} eligible abilities are offered, the Elf's own two first (${r.offered.join(', ')})`);
  await page.click('#card .opt[data-k="fireball"]');
  const s = await page.evaluate(() => { const t = S.towers[0]; openSheet(t); return { abil: [...t.abil], swaps: document.querySelectorAll('#card button.swap').length }; });
  check(s.abil[0] === 'fireball' && s.swaps === 1, 'the sheet offers a Swap button between waves');
  await page.click('#card button.swap');
  await page.click('#card .opt[data-k="evocation"]');
  const after = await page.evaluate(() => ({ abil: [...S.towers[0].abil], sheet: !!document.querySelector('#card #shClose') }));
  check(after.abil.length === 1 && after.abil[0] === 'evocation' && after.sheet, 'swapping replaces the ability and returns to the sheet');
  const busy = await page.evaluate(() => { closeModal(); S.banner = 0; startWave(); openSheet(S.towers[0]); return document.querySelectorAll('#card button.swap').length; });
  check(busy === 0, 'no swapping while a wave is on the field');
});
