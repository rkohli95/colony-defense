// Just-in-time tips (F33): a tip shows once, in the top strip, when its event first fires; tapping dismisses it.
const { run, newRun, check } = require('./lib');

run('tips', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.tip = null; P.tips = {}; G.build = 'human'; tryPlace(240, 180); const h = S.towers[0]; h.cls = ['fighter'];
    emit('skillReady', { t: h, k: 'fighter' });
    const first = S.tip && S.tip.k, seen = !!P.tips.skill;
    S.tip = null; emit('skillReady', { t: h, k: 'fighter' });
    const again = S.tip;
    openCamp(); closeModal();
    const camp = S.tip && S.tip.k;
    for (let i = 0; i < 30 * (TIP_SECS + 1); i++) update(1 / 30);
    const faded = S.tip;
    return { first, seen, again, camp, faded, saved: JSON.parse(localStorage.getItem(PROFILE_KEY)).tips };
  });
  check(r.first === 'skill' && r.seen, 'a ready skill shows its tip once');
  check(r.again === null, 'the same tip never shows twice');
  check(r.camp === 'camp', 'the first Camp visit shows the research tip');
  check(r.faded === null, `a tip fades on its own`);
  check(r.saved && r.saved.skill && r.saved.camp, 'seen tips live in the saved profile');
  const tapped = await page.evaluate(() => { P.tips.sigil = 0; S.tip = null; emit('sigils', { n: 2 }); return !!S.tip; });
  check(tapped, 'earning sigils shows the sigil tip');
  const { tapWorld } = require('./lib');
  await page.evaluate(() => { draw(); });
  const y = await page.evaluate(() => tutY() + 10);
  await tapWorld(page, 240, y);
  check(await page.evaluate(() => S.tip === null), 'tapping the strip dismisses the tip');
});
