// After-action report (F29): a loss opens a report naming what got through and a counter; a leaky wave says so in the message bar.
const { run, newRun, check } = require('./lib');

run('report', async ({ page }) => {
  await newRun(page);
  const wave = await page.evaluate(() => {   // one flyer leaks in an otherwise cleared wave
    S.banner = 0; startWave(); S.queue = []; S.enemies = [];
    const e = spawn({ role: 'scout', n: 1, traits: ['flying'] }); e.d = e.len - 1;
    for (let i = 0; i < 120 && S.waveActive; i++) update(1 / 30);
    return $('msg').textContent;
  });
  check(/1 life lost, mostly 1 Wolf Rider \(flying\)/.test(wave), 'a wave that cost a life names what got through');
  check(/Elves hit flyers/.test(wave), '...and a counter');
  const r = await page.evaluate(() => {   // the Moor: foes slip through the fog until the line falls
    loadRegion(2); S.banner = 0; S.lives = 3; startWave(); S.queue = []; S.enemies = [];
    for (let i = 0; i < 3; i++) { const e = spawn({ role: 'grunt', n: 1 }); e.d = 30 + i * 12; }
    for (let i = 0; i < 30 * 120 && S.state === 'play'; i++) update(1 / 30);
    return { state: S.state, open: !$('modal').classList.contains('hidden'), text: $('card').textContent };
  });
  check(r.state === 'lost' && r.open && /After-action report/.test(r.text), 'a loss opens the after-action report');
  check(/slipped through the fog/.test(r.text) && /Elf/.test(r.text), 'a fog loss names the fog and the fix');
  await page.click('#aarRetry');
  check(await page.evaluate(() => S.state === 'play' && S.lives === 20 && $('modal').classList.contains('hidden')), 'Retry region from the report restarts the region');
});
