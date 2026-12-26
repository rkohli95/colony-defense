// Auto skills (the default), the manual switch, and the way to the stars you can spend.
const { run, newRun, check } = require('./lib');

run('skills', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    requestAnimationFrame = () => 0; const o = {};
    // One hero with a full charge and foes standing in range; how many seconds until the skill goes off (-1 = not within 6 s).
    const go = (k, foes, set = () => {}) => { S.towers = []; S.enemies = []; S.queue = [{ role: 'grunt', t: 999, traits: [] }]; S.state = 'play'; S.waveActive = true; S.lives = 20; S.paused = false; settings.autoSkills = true;
      const t = { ...lessonHero(240, 180, { sp: 'human', cls: [k], level: 5 }) }; S.towers = [t]; t.charge = { [k]: SKILLS[k].need }; t.cd = 1e9; const E = foes.map((role, i) => { return spawn({ role, n: 1 }); }); set(t);
      for (let i = 0; i < 60 * 6; i++) { E.forEach((e, j) => { e.x = 250 + j * 4; e.y = 200; e.hp = e.maxHp = 1e9; e.dead = false; e.stunT = 9; }); t.cd = 1e9; autoSkills(t, 1 / 60); if (t.charge[k] < SKILLS[k].need) return i / 60; } return -1; };
    o.crowd = go('wizard', ['grunt', 'grunt', 'grunt']); o.boss = go('wizard', ['boss']); o.one = go('wizard', ['grunt']); o.none = go('wizard', []);
    o.surge = [go('fighter', []), go('fighter', ['tank'])]; o.cure = [go('cleric', ['grunt']), go('cleric', [], () => { S.lives = 15; }), go('cleric', [], t => { t.hurt = heroHp(t) * 0.6; })];
    o.hand = go('wizard', ['boss'], t => { t.auto = false; }); o.off = go('wizard', ['boss'], () => { settings.autoSkills = false; }); o.own = go('wizard', ['boss'], t => { settings.autoSkills = false; t.auto = true; });
    settings.autoSkills = true; S.waveActive = false; S.towers[0].auto = false; const s = structuredClone(serialize()); hydrate(s); requestAnimationFrame = () => 0; o.saved = S.towers[0].auto === false; return o; });
  check(r.crowd === 0 && r.boss === 0, 'a Fireball goes off at once at a crowd or a boss');
  check(r.one > 2.5 && r.one < 3.5 && r.none === -1, `a lone grunt is worth it only after a wait (${r.one.toFixed(1)} s), an empty road never`);
  check(r.surge[0] === -1 && r.surge[1] === 0, 'Action Surge waits for somebody to hit');
  check(r.cure[0] === -1 && r.cure[1] === 0 && r.cure[2] === 0, 'Mass Cure waits until lives are lost or somebody is badly hurt');
  check(r.hand === -1 && r.off === -1 && r.own === 0 && r.saved, 'a hero\'s own switch beats the setting, and is saved');

  await page.evaluate(() => { openSheet(S.towers[0]); });
  await page.click('#shAuto button[data-v="1"]');
  check(await page.evaluate(() => S.towers[0].auto === true && document.querySelector('#shAuto .sel').textContent === 'Auto'), 'the sheet switches one hero');
  await page.evaluate(() => { closeModal(); openSettings(); });
  await page.click('[data-set="autoSkills"] button[data-v="false"]');
  check(await page.evaluate(() => !settings.autoSkills && S.towers[0].auto === undefined && !isAuto(S.towers[0])), 'the setting speaks for everybody again');

  // stars
  const st = await page.evaluate(() => { closeModal(); const o = {}; S.state = 'cleared'; S.result = { t: 9, stars: 3, shown: 3, best: 3 }; P.tips = {}; P.research = {}; P.stars = {}; updateUI(); o.zero = [$('bStars').classList.contains('hidden'), $('starDot').classList.contains('hidden')];
    P.stars = { '1:0': 3 }; updateUI(); o.guide = $('card').textContent; o.btn = $('bStars').textContent; o.dot = $('starDot').textContent; closeModal(); updateUI(); o.once = $('modal').classList.contains('hidden'); return o; });
  check(st.zero.join() === 'true,true', 'nothing to spend shows nothing');
  check(/stars buy upgrades/.test(st.guide) && /Spend 3 stars/.test(st.btn) && st.dot === '3' && st.once, 'the first stars explain themselves once, with a button and a badge');
  await page.click('#bStars'); await page.click('#card [data-r="drill"]');
  check(await page.evaluate(() => P.research.drill === 1 && $('bStars').classList.contains('hidden') === false && (updateUI(), $('bStars').classList.contains('hidden'))), 'an upgrade is bought, and one star left buys nothing yet');
  await page.click('#campBack');
  check(await page.evaluate(() => $('modal').classList.contains('hidden')), 'Back returns to the road');
});
