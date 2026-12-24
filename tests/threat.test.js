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
  check(/2 invisible foes · Elves, Clerics or True Sight see them/.test(r.strip), `the strip names threat and counter (${r.strip})`);
  const b = await page.evaluate(async () => {
    const out = {}; S.wave = 7; S.nextQueue = [{ role: 'grunt', traits: ['shield'] }, { role: 'boss', traits: [] }]; renderNext();
    out.boss = $('next').classList.contains('boss'); out.first = $('next').querySelector('.foe').title; out.imgs = $('next').querySelectorAll('.foe img').length; out.h = $('next').offsetHeight;
    $('next').click(); out.report = $('card').textContent; out.paused = S.paused; closeModal();
    S.wave = 6; S.nextQueue = [{ role: 'grunt', traits: [] }, { role: 'grunt', traits: [] }]; startWave();
    S.spawnT = 99; S.queue.pop(); renderTrack(); out.half = $('track').children[6].firstChild.style.width;
    S.state = 'lost'; renderNext(); out.idleH = $('next').offsetHeight; return out;
  });
  check(b.boss && b.first === 'Hobgoblin Warlord' && b.imgs === 2, 'a boss wave turns the strip red and leads with the boss portrait');
  check(/Boss wave/.test(b.report) && /1 × Hobgoblin Warlord/.test(b.report) && /1 shielded/.test(b.report) && b.paused, 'tapping the strip opens the scout report and pauses');
  check(b.half === '50%', `the wave track fills as foes fall (${b.half})`);
  check(b.h === b.idleH, 'the strip keeps its height in every state');
  check(!/HP ×/.test(r.strip), 'no raw HP multiplier on the strip');
});
