// Threat preview (F30): the next-wave strip names the main threat and its counter in plain words, with no raw HP multiplier.
const { run, newRun, check } = require('./lib');

run('threat', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    const out = {};
    out.flyers = threatOf([{ role: 'scout', traits: ['flying'] }, { role: 'scout', traits: ['flying'] }, { role: 'grunt', traits: [] }]);
    out.boss = threatOf([{ role: 'boss', traits: [] }, { role: 'grunt', traits: ['shield'] }, { role: 'grunt', traits: ['shield'] }]);
    out.tank = threatOf([{ role: 'tank', traits: [] }, { role: 'tank', traits: [] }, { role: 'grunt', traits: [] }]);
    S.nextQueue = [{ role: 'grunt', traits: ['invisible'] }, { role: 'grunt', traits: ['invisible'] }, { role: 'grunt', traits: [] }];
    $('next')._q = null; renderNext(); out.strip = $('next').textContent;
    return out;
  });
  check(r.flyers.k === 'flying' && r.flyers.n === 2, 'two flyers make flyers the threat');
  check(r.boss.k === 'boss', 'a boss wave names the boss');
  check(r.tank.k === 'tank', 'a tank-heavy wave names the tanks');
  check(/2 invisible foes · Elves, Clerics or Keen Eye see them/.test(r.strip), `the strip names threat and counter (${r.strip})`);
  check(!/HP ×/.test(r.strip), 'no raw HP multiplier on the strip');
});
