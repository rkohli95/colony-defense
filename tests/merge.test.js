// Merge scene: multiclassing pauses the map, plays the ritual, reveals the new hero, and hands the map back.
// It can be skipped, is shorter for a multiclass you already know, and holds still with reduced motion.
const { run, newRun, check } = require('./lib');

const setup = page => page.evaluate(() => {
  S.banner = 0; S.gold = 99999; S.towers = []; S.selected = null; G.build = 'human'; tryPlace(200, 180); tryPlace(240, 180);
  const [a, b] = S.towers; a.cls = ['cleric']; b.cls = ['fighter']; a.level = b.level = 14; a.look.name = 'A<b>x'; S.selected = a;
});
const mergeState = page => page.evaluate(() => ({ open: !$('merge').classList.contains('hidden'), paused: S.paused, T: merge?.T, hit: merge?.hit }));

run('merge', async ({ page }) => {
  await newRun(page);
  await setup(page);
  check(await page.evaluate(() => { updateUI(); return $('bFuse').classList.contains('hot') && /1 ready/.test($('bFuse').textContent); }), 'the Multiclass button lights up and counts the partners');
  await page.click('#bFuse');
  check(await page.evaluate(() => /Paladin/.test($('card').querySelector('.mcRow').textContent) && /Ready/.test($('card').textContent)), 'it lists each partner and what the pair becomes');
  await page.click('.mcRow'); await page.click('#mcGo');
  let s = await mergeState(page);
  check(s.open && s.paused && s.hit > 1.5, 'confirming opens the scene and pauses the map');
  check(await page.evaluate(() => S.towers.length === 1 && S.towers[0].cls.length === 2), 'the merge is already done, so a skip loses nothing');
  await page.evaluate(() => { merge.T = 0.1; mergeTap(); });
  s = await mergeState(page);
  check(s.open && s.T < s.hit, 'a double tap on Confirm does not skip it');
  await page.evaluate(() => { merge.T = 0.5; }); await page.click('#merge');
  s = await mergeState(page);
  check(s.open && s.T >= s.hit, 'a tap skips to the reveal');
  const r = await page.evaluate(() => { mergeStep(2.5); return { text: $('mgText').textContent, dps: +$('mgNum').textContent, real: Math.round(dps(towerStats(S.towers[0]))), html: !!$('mgText').querySelector('.mgWho b') }; });
  check(/Paladin/.test(r.text) && /Sacred Oath/.test(r.text) && /New codex page/.test(r.text), 'the reveal names the class, its perk and the codex find');
  check(r.dps === r.real, `the DPS counter lands on the real number (${r.dps})`);
  check(!r.html && /A<b>x/.test(r.text), 'hero names are escaped');
  await page.keyboard.press('Enter');
  s = await mergeState(page);
  check(!s.open && !s.paused, 'a key closes it and the map runs again');
  check(await page.evaluate(() => !S.waveActive), 'that key press does not start a wave');

  await setup(page);
  const known = await page.evaluate(() => { tryFuse(S.towers[0], S.towers[1]); return { hit: merge.hit, text: $('mgText').textContent }; });
  check(known.hit < 1.3 && !/New codex page/.test(known.text), 'a multiclass you already know plays a shorter scene');
  await page.evaluate(() => closeMerge());

  await setup(page);
  const calm = await page.evaluate(() => { settings.motion = 'reduce'; tryFuse(S.towers[0], S.towers[1]); mergeStep(0);
    return { q: merge.hit, flash: +$('mgFlash').style.opacity, hero: !$('mgHero').classList.contains('hidden') }; });
  check(calm.q === 0 && calm.flash === 0 && calm.hero, 'reduced motion goes straight to a still reveal with no flash');
  await page.evaluate(() => { closeMerge(); settings.motion = 'auto'; });

  for (const [w, h] of [[320, 568], [390, 660], [1280, 800]]) {   // Legend with a codex find is the tallest text
    await page.setViewportSize({ width: w, height: h }); await setup(page);
    const fit = await page.evaluate(() => { P.codex = {}; const [a, b] = S.towers; a.cls = ['cleric', 'druid', 'fighter']; b.cls = ['sorcerer', 'wizard']; tryFuse(a, b); mergeStep(9);
      const t = $('mgText').getBoundingClientRect(), tap = $('mgTap').getBoundingClientRect(), n = $('mgText').querySelector('.mgName');
      const o = { gap: tap.top - t.bottom, wide: n.scrollWidth <= n.clientWidth }; closeMerge(); return o; });
    check(fit.gap >= 0 && fit.wide, `the reveal fits ${w}x${h} (${Math.round(fit.gap)} px spare)`);
  }
});
