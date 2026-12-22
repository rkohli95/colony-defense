// Fixed-step seeded sim (F36): the same seed gives the same result twice, and frame rate (how real time is chunked into
// frames) doesn't change it.
const { run, newRun, check } = require('./lib');

run('determinism', async ({ page }) => {
  await newRun(page);
  const res = await page.evaluate(() => {
    const kills = { n: 0 }; on('kill', () => kills.n++);
    function play(chunk, frames) {
      kills.n = 0;
      loadRegion(1); S.banner = 0; S.gold = 5000; S.rand = rng(42); S.crand = rng(7); S.nextQueue = rollNext(); simAcc = 0; G.speed = 1;
      G.build = 'elf'; tryPlace(200, 180); G.build = 'dwarf'; tryPlace(300, 260); G.build = 'human'; tryPlace(150, 400);
      S.towers.forEach((t, i) => { t.level = 4; t.cls = [['wizard', 'sorcerer', 'fighter'][i]]; t.look.name = 'T' + i; });
      startWave();
      for (let i = 0; i < frames; i++) simAdvance(chunk);
      return JSON.stringify({ t: S.time.toFixed(6), gold: Math.round(S.gold * 1000), lives: S.lives, wave: S.wave, q: S.queue.length,
        hp: S.enemies.map(e => Math.round(e.hp * 1000)), d: S.enemies.map(e => Math.round(e.d * 1000)), kills: kills.n });
    }
    const a = play(1 / 60, 1500), b = play(1 / 60, 1500), c = play(1 / 30, 750), d = play(0.025, 1000);
    return { a, b, c, d };
  });
  check(res.a === res.b, 'the same seed plays out the same twice');
  check(res.a === res.c, '30 fps gives the same result as 60 fps');
  check(res.a === res.d, '40 fps gives the same result as 60 fps');
  check(JSON.parse(res.a).kills > 5, `the run actually fought (${JSON.parse(res.a).kills} kills)`);
});
