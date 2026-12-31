// The first map of the new campaign shows the player's own two powers, one per wave, and no hint calls them skills.
const { open, tapWorld, check } = require('./lib');

(async () => {
  console.log('powers');
  const { browser, page, errors } = await open({ width: 390, height: 664 });
  const shot = async n => { if (process.env.SHOTS) { await page.evaluate(() => { updateUI(); draw(); }); await page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); } };
  try {
    await page.evaluate(() => { P.lessons = { merge: 1, ascend: 1, drill: 2 }; yearNew = { names: {} }; startYear(); if (panels) closePanels(); closeModal(); requestAnimationFrame = () => 0; S.paused = false; S.banner = 0; S.gold = 999;
      G.build = 'dwarf'; tryPlace(200, 175); G.build = 'elf'; tryPlace(300, 175); S.gold = 999; });
    check(await page.evaluate(() => tutStep() === null), 'nothing is said before the first wave');
    await page.evaluate(() => { S.selected = null; startWave(); for (let i = 0; i < 900 && !tutStep(); i++) update(1 / 60); });
    const a = await page.evaluate(() => ({ st: tutStep(), slot: powerSlot(0) }));
    check(a.st?.point.power === 0, 'with foes on the road, the first power is pointed at'); await shot('powers-1');
    await tapWorld(page, ...a.slot);
    const b = await page.evaluate(() => ({ aim: S.aim, st: tutStep() })); check(b.aim === 'entangle' && b.st.point.map, 'once tapped, the arrow moves to the foes'); await shot('powers-2');
    await tapWorld(page, ...b.st.point.map);
    check(await page.evaluate(() => P.tips.powers === 1 && S.enemies.some(e => e.rootT > 0) && !tutStep()), 'the cast lands, and the second waits for the next wave');
    await page.evaluate(() => { for (let i = 0; i < 9000 && S.waveActive; i++) update(1 / 60); S.tip = null; S.selected = null; S.lives = 20; startWave(); for (let i = 0; i < 900 && !tutStep(); i++) update(1 / 60); });
    const c = await page.evaluate(() => ({ st: tutStep(), slot: powerSlot(1) })); check(c.st?.point.power === 1, 'wave 2 shows the second power'); await shot('powers-3');
    await tapWorld(page, ...c.slot); await tapWorld(page, ...(await page.evaluate(() => tutStep().point.map)));
    check(await page.evaluate(() => P.tips.powers === 2 && !tutStep() && S.tip?.k === 'powers' && JSON.parse(localStorage.getItem(PROFILE_KEY)).tips.powers === 2), 'then the strip says who uses what, and it never comes back'); await shot('powers-4');
    check(await page.evaluate(() => { P.tips.powers = 0; S.tip = null; S.cd = Object.fromEntries(Object.keys(S.cd).map(k => [k, 0])); let on = false; for (let i = 0; i < 600 && !(on = !!tutStep()); i++) update(1 / 60); tutSkip(); return on && !tutStep(); }), 'the cross skips it');
    const words = await page.evaluate(() => { const o = {}; S.waveActive = false; S.enemies = []; S.queue = []; S.wave = 7; S.nextQueue = [{ role: 'boss', traits: [] }]; $('next')._q = null; renderNext(); const t = $('next').querySelector('.threat'); o.strip = t.textContent; o.icons = t.querySelectorAll('.ic').length;
      openScout(); o.scout = $('card').querySelector('.wthreat').textContent; closeModal(); o.skill = [...Object.values(THREAT_COUNTER), ...Object.values(AAR_TIPS)].filter(s => /skill/i.test(s)); return o; });
    check(words.icons === 3 && !words.skill.length && !/[{}]/.test(words.strip + words.scout) && /your powers/.test(words.scout), 'a boss warning shows the two buttons it means ' + JSON.stringify(words)); await shot('powers-5');
    const two = await page.evaluate(() => { G.phase = 2; G.year.old = ['brokk', 'gerda', 'jack'].map(id => ({ id, name: id })); return answer(THREAT_COUNTER.boss); });
    check(two === 'save your {swords}{snow}{fire} for it', 'in Book Two it names the powers of that book ' + two);
    check(!errors.length, 'no errors ' + errors.join());
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
