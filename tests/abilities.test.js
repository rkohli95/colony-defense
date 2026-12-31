// Ability picks: at most four picture cards, always the same ones for the same hero (F25: no random three), and only abilities
// of its own species and classes. An owned one can be swapped for free between waves.
const { run, newRun, check } = require('./lib');

run('abilities', async ({ page }) => {
  await newRun(page);
  const tb = await page.evaluate(() => { const A = Object.entries(ABILITIES), n = {}; for (const [k] of A) n[abilitySrc(k)] = (n[abilitySrc(k)] || 0) + 1;
    return { n, both: A.filter(([, a]) => !!a.sp === !!a.cls).map(([k]) => k), noArt: A.filter(([k]) => !ABILITY_ART[k]?.art).map(([k]) => k), stale: Object.keys(ABILITY_ART).filter(k => !ABILITIES[k]), long: A.filter(([, a]) => a.blurb.length > 38).map(([k]) => k), ids: [...Object.keys(SPECIES), ...Object.keys(CLASSES)] }; });
  check(tb.ids.every(k => tb.n[k] === 3) && !tb.both.length, 'every species and class has three abilities, and none is shared');
  check(!tb.noArt.length && !tb.stale.length && !tb.long.length, 'every ability has a picture and a short line ' + JSON.stringify([tb.noArt, tb.stale, tb.long]));

  const r = await page.evaluate(() => {
    S.gold = 99999; G.build = 'elf'; tryPlace(240, 180); const t = S.towers[0]; t.cls = ['wizard']; t.level = 5;
    chooseAbility(t);
    return { offered: [...document.querySelectorAll('#card .opt')].map(b => b.dataset.k), pics: document.querySelectorAll('#card .opt .abArt').length };
  });
  check(r.offered.join() === 'longShot,starArrow,fireball,keenEye' && r.pics === 4, 'four cards: two of the Elf, two of the Wizard, each with a picture');
  const eye = await page.evaluate(() => Object.keys(SPECIES).flatMap(sp => [['wizard'], ['druid', 'wizard'], ['cleric', 'druid', 'fighter', 'sorcerer', 'wizard']].flatMap(cls => [[], ['fireball'], ['evocation'], ['fireball', 'deepFreeze']].filter(abil => !abilityOffer({ sp, kin: [], cls, abil }).includes('keenEye')).map(abil => [sp, cls, abil].join('/')))));
  check(!eye.length, 'every Wizard is offered True Sight on every pick until it is learned ' + eye);
  await page.click('#card .opt[data-k="fireball"]');
  const s = await page.evaluate(() => { const t = S.towers[0], next = abilityOffer(t); openSheet(t); return { next, abil: [...t.abil], swaps: document.querySelectorAll('#card button.swap').length }; });
  check(s.next.join() === 'longShot,starArrow,evocation,keenEye', 'the next pick deals a new card for the one taken');
  check(s.abil[0] === 'fireball' && s.swaps === 1, 'the sheet offers a Swap button between waves');
  await page.click('#card button.swap');
  const sw = await page.evaluate(() => [...document.querySelectorAll('#card .opt')].map(b => b.dataset.k));
  check(sw.length === 4 && sw[0] === 'fireball', 'a swap shows the ability it replaces beside three others');
  await page.click('#card .opt[data-k="fireball"]');
  check(await page.evaluate(() => S.towers[0].abil.join() === 'fireball' && !!document.querySelector('#card #shClose')), 'tapping the current one keeps it');
  await page.click('#card button.swap');
  await page.click('#card .opt[data-k="keenEye"]');
  const after = await page.evaluate(() => ({ abil: [...S.towers[0].abil], sheet: !!document.querySelector('#card #shClose') }));
  check(after.abil.length === 1 && after.abil[0] === 'keenEye' && after.sheet, 'swapping replaces the ability and returns to the sheet');

  // Every hero there can be, with any abilities learned so far: never more than four cards, all its own, and no pick runs dry.
  const all = await page.evaluate(() => { const bad = []; let n = 0; const sub = a => a.reduce((s, x) => [...s, ...s.map(y => [...y, x])], [[]]);
    for (const sp in SPECIES) for (const kin of sub(Object.keys(SPECIES).filter(k => k !== sp))) for (const cls of sub(Object.keys(CLASSES)).filter(c => c.length).map(c => c.sort())) {   // a hero's classes are always in this order
      const t = { sp, kin, cls, abil: [] }, want = Math.min(4, 6);
      for (let i = 0; i < 3; i++) { const o = abilityOffer(t); n++; if (o.length !== want || new Set(o).size !== 4 || o.some(k => t.abil.includes(k) || ![sp, ...kin, ...cls].includes(abilitySrc(k)))) bad.push([sp, kin, cls, o].join('/'));
        if (!i && kin.length && cls.length > 1 && new Set(o.map(abilitySrc)).size !== 4) bad.push('same source twice ' + o); t.abil.push(o[(n * 7) % 4]); }
      for (const k of t.abil) { const o = abilityOffer(t, k); n++; if (o.length !== 3 || o.some(x => t.abil.includes(x))) bad.push('swap ' + o); } }
    return { n, bad: bad.slice(0, 5) }; });
  check(!all.bad.length, `${all.n} picks and swaps over every mix of species and classes stay within four cards ${all.bad.join(' | ')}`);

  // A save from when Sharpshooter, Toughness and Keen Eye were open to everyone
  const old = await page.evaluate(() => { const t = S.towers[0]; t.abil = ['sharpshooter', 'toughness', 'keenEye']; const st = towerStats(t), d = JSON.parse(JSON.stringify(serialize())); hydrate(d); const u = S.towers[0], s2 = towerStats(u);
    return { abil: u.abil.join(), same: s2.range === st.range && s2.hp === st.hp && s2.crit === st.crit, swap: abilityOffer(u, 'sharpshooter') }; });
  check(old.abil === 'sharpshooter,toughness,keenEye' && old.same && old.swap.length === 3 && !old.swap.includes('sharpshooter'), 'a hero from an older save keeps abilities that are now another\'s, and can swap them for its own');

  const busy = await page.evaluate(() => { closeModal(); S.banner = 0; startWave(); openSheet(S.towers[0]); return document.querySelectorAll('#card button.swap').length; });
  check(busy === 0, 'no swapping while a wave is on the field');

  // The new abilities do what their cards say
  const fx = await page.evaluate(() => { closeModal(); S.waveActive = false; const mk = (sp, cls, abil) => ({ ...S.towers[0], sp, cls: [cls], kin: [], abil, level: 1, pot: {}, rank: 0, blows: 0 }), st = (...a) => towerStats(mk(...a), true), foe = () => Object.assign(spawn({ role: 'grunt', n: 1 }), { x: 250, y: 200, hp: 1e6, maxHp: 1e6, armor: 0, weak: [], resist: [] });
    const hit = (t, s, e) => { const h = e.hp; fire(t, s, e); return h - e.hp; }, out = {};
    { S.enemies = []; const t = mk('human', 'druid', ['entangle']), e = foe(); for (let i = 0; i < 4; i++) fire(t, towerStats(t, true), e); out.root = e.stunT; }
    { S.enemies = []; const t = mk('elf', 'fighter', ['ambush']), s = { ...towerStats(t, true), crit: 0, far: 0 }, e = foe(); out.ambush = hit(t, s, e) / hit(t, s, e); }
    { S.enemies = []; const t = mk('dwarf', 'fighter', ['hammerfall']), s = { ...towerStats(t, true), stun: 0 }, r = S.crand, e = foe(); S.crand = () => 0.14; const c = hit(t, s, e); S.crand = () => 0.16; out.hammer = c / hit(t, s, e); S.crand = r; }
    { S.enemies = []; const t = mk('halfling', 'fighter', ['finisher']), s = { ...towerStats(t, true), crit: 0 }, e = foe(), b = foe(); b.role = 'boss'; e.maxHp = b.maxHp = 1000; e.hp = b.hp = 70 + s.dmg; fire(t, s, e); fire(t, s, b); out.finish = e.dead && !b.dead; }
    out.quick = st('human', 'sorcerer', []).rate / st('human', 'sorcerer', ['quickened']).rate; out.ward = st('human', 'cleric', ['shieldFaith']).ward; S.enemies = []; return out; });
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  check(near(fx.root, 0.35) && near(fx.ambush, 1.5) && near(fx.hammer, 2.5) && fx.finish && near(fx.quick, 1.25) && near(fx.ward, 0.35), 'the six new abilities work ' + JSON.stringify(fx));
});
