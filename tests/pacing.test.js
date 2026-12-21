// Wave pacing (F27): an empty field hurries the rest of the wave in, and Auto-start begins the next wave after a short delay.
const { run, newRun, check } = require('./lib');

run('pacing', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.towers = []; startWave();
    const n = S.queue.length;
    for (let i = 0; i < 11; i++) { update(0.05); S.enemies = []; }   // keep the field empty: spawns come every emptyGap s
    const fast = n - S.queue.length;
    return { n, fast };
  });
  check(r.fast >= 3, `an empty field spawns faster (${r.fast} spawned in 0.55 s, 1 at the normal gap)`);

  const a = await page.evaluate(() => {
    loadRegion(0, S.start); S.banner = 0; settings.autoWave = false;
    startWave(); S.queue = []; S.enemies = []; update(1 / 30);
    const manual = { active: S.waveActive, autoT: S.autoT };
    for (let i = 0; i < 30 * 6; i++) update(1 / 30);
    const stillIdle = !S.waveActive && S.wave === 1;
    settings.autoWave = true;
    S.nextQueue = rollNext(); startWave(); S.queue = []; S.enemies = []; update(1 / 30);
    const armed = S.autoT; updateUI();
    const label = $('bWave').textContent;
    for (let i = 0; i < 30 * (PACING.autoDelay + 0.5); i++) update(1 / 30);
    const started = S.waveActive && S.wave === 3;
    settings.autoWave = false;
    return { manual, stillIdle, armed, label, started };
  });
  check(!a.manual.active && !a.manual.autoT && a.stillIdle, 'with Auto-start off the next wave waits for the player');
  check(a.armed > 0 && /Wave 3 in \d/.test(a.label), `with Auto-start on the wave button counts down (${a.label})`);
  check(a.started, 'with Auto-start on the next wave starts by itself');
});
