// Species: each one has its own gift, two Potential routes and three abilities of its own; merging two species carries the
// other's gift along (weaker); heroes and nodes from before species boards keep everything they had.
const { run, newRun, check } = require('./lib');

run('species', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => {
    window.hero = (sp, x, y, o = {}) => { const t = { x, y, sp, target: 'first', cls: [], abil: [], level: 1, baseCost: 50, spent: 50, cd: 0, shot: 0, look: newLook(sp), uid: newUid(), renown: 0, rank: 0, pot: {}, ins: 0, ...o }; S.towers.push(t); return t; };
    window.foe = (x, y, hp = 1e6, role = 'grunt') => { const e = spawn({ role, n: 1 }); Object.assign(e, { x, y, hp, maxHp: hp, armor: 0, weak: [], resist: [] }); return e; };
    window.clean = () => { S.towers = []; S.enemies = []; S.fx = []; S.state = 'play'; };
    window.hurt = (t, st, e) => { const h = e.hp; fire(t, st, e); return h - e.hp; };
  });

  const tables = await page.evaluate(() => Object.entries(SPECIES).map(([k, s]) => ({ k, routes: s.routes.length === 4 && s.routes.every(r => POTENTIAL[r]?.nodes.length === 5) && s.routes.filter(r => POTENTIAL[r].sp === k).length === 2,
    abil: Object.values(ABILITIES).filter(a => a.sp === k).length === 3, kin: !!s.kin.blurb })));
  check(tables.length === 4 && tables.every(t => t.routes && t.abil && t.kin), 'every species has two routes and three abilities of its own');

  // Human
  check(await page.evaluate(() => { clean(); const e = hero('elf', 200, 300), a = towerStats(e).rate; const h = hero('human', 240, 300), b = towerStats(e).rate; h.x = 460; const c = towerStats(e).rate;
    return Math.abs(a / b - 1.08) < 1e-9 && a === c && !towerStats(h).rallied; }), 'a Human speeds up heroes nearby, not far ones or themselves');
  check(await page.evaluate(() => { clean(); const h = hero('human', 200, 300, { cls: ['fighter'], abil: ['quickStudy'], pot: { trades: 4 } }), st = towerStats(h); for (let i = 0; i < 20; i++) chargeSkills(h, 'fighter', st); return h.charge.fighter; }) === 30, 'a trained Human charges skills faster (30 from 20 attacks at +85% would be 37, capped at 30)');
  check(await page.evaluate(() => { clean(); const h = hero('human', 200, 300, { cls: ['fighter'], rank: 4, pot: { trades: 5 }, charge: { fighter: 30 } }), o = hero('dwarf', 230, 300, { cls: ['wizard'] }); useSkill(h, 'fighter'); return o.charge.wizard === 5; }), 'the Many Trades capstone charges allies');
  check(await page.evaluate(() => { clean(); const o = hero('elf', 200, 300), h = hero('human', 230, 300), d0 = towerStats(o).dmg; h.pot = { banner: 5 }; return Math.abs(towerStats(o).dmg / d0 - 1.12) < 1e-9 && towerStats(h).rallyR > GIFT.rallyR; }), 'the Banner capstone makes allies hit harder');

  // Elf
  check(await page.evaluate(() => { clean(); const t = hero('elf', 100, 300), st = { ...towerStats(t), crit: 0 }, near = hurt(t, st, foe(100 + st.range * 0.3, 300)), far = hurt(t, st, foe(100 + st.range, 300));
    return Math.abs(near - st.dmg) < 1e-6 && Math.abs(far / near - (1 + SPECIES.elf.gift.far)) < 1e-6; }), 'an Elf hits harder at the edge of range');
  check(await page.evaluate(() => { clean(); const t = hero('elf', 100, 300, { pot: { deadeye: 5 } }), st = { ...towerStats(t), crit: 0, far: 0 }, e = foe(150, 300); return Math.abs(hurt(t, st, e) / hurt(t, st, e) - 2) < 1e-6; }), 'Deadeye capstone doubles the first hit');
  check(await page.evaluate(() => { clean(); const t = hero('elf', 100, 300, { pot: { starlight: 5 } }), h = hero('dwarf', 400, 300), e = foe(150, 300); e.traits = ['invisible']; const hs = { ...towerStats(h), stun: 0 }; const blind = canSee(e, hs);
    fire(t, { ...towerStats(t), crit: 0 }, e); return !blind && canSee(e, hs) && Math.abs(hurt(h, hs, e) / hs.dmg - 1 - e.mark) < 1e-6 && h.tally.r.dmg > 0 && t.tally.r.aid > 0; }), 'Starlight marks foes for the party and shows invisible ones');

  // Dwarf
  const st = await page.evaluate(() => { clean(); const t = hero('dwarf', 100, 300), s = towerStats(t), a = foe(150, 300), n = []; for (let i = 0; i < 4; i++) { fire(t, s, a); n.push(+(a.stunT || 0).toFixed(2)); }
    a.stunT = 0; for (let i = 0; i < 4; i++) fire(t, s, a); const again = a.stunT; const d = a.d; a.stunT = 0.5; S.towers = []; update(1 / 60); const held = a.d === d; const b = foe(150, 300, 1e6, 'boss'); t.blows = 3; fire(t, s, b); return { n, again, held, boss: b.stunT }; });
  check(st.n.join() === '0,0,0,0.5' && st.again === 0 && st.held && Math.abs(st.boss - 0.2) < 1e-9, 'every 4th Dwarf blow stops a foe, bosses for less, and never back to back ' + JSON.stringify(st));
  check(await page.evaluate(() => { clean(); const t = hero('dwarf', 100, 300, { pot: { hammer: 5 }, blows: 3 }), a = foe(150, 300), b = foe(180, 300), c = foe(260, 300); fire(t, towerStats(t), a); return a.stunT > 0 && b.stunT > 0 && !c.stunT; }), 'Hammer capstone staggers the pack');
  check(await page.evaluate(() => { clean(); const t = hero('dwarf', 150, 300, { pot: { stonewall: 5 } }), o = hero('elf', 160, 330), e = foe(150, 320, 1e6, 'boss'); e.atkT = 0; const full = foeDmg(e); foeAttack(e, 0.1); return Math.abs(t.hurt / full - 0.7) < 1e-6 && e.hp < 1e6 && o.hurt > 0; }), 'Stonewall takes less and strikes back');

  // Halfling
  check(await page.evaluate(() => { clean(); const t = hero('halfling', 100, 300), s = { ...towerStats(t), crit: 1, again: 1 }, r = S.crand; S.crand = () => 0; t.cd = 9; fire(t, s, foe(150, 300)); S.crand = r; return t.cd < 0.1; }), 'a lucky crit strikes again at once');
  check(await page.evaluate(() => { clean(); const s = { crit: 0.8, again: 1, dmg: 1, rate: 1 }; return s.crit * againP(s) <= GIFT.againMax + 1e-9; }), 'extra strikes are capped');
  check(await page.evaluate(() => { clean(); const h = hero('halfling', 150, 300), o = hero('elf', 190, 320), e = foe(150, 310); e.traits = ['raider']; e.atkT = 0; foeAttack(e, 0.1); return !h.hurt && o.hurt > 0; }), 'foes strike others before a Halfling');
  check(await page.evaluate(() => { clean(); const t = hero('halfling', 100, 300, { pot: { cheap: 5 } }), s = { ...towerStats(t), crit: 0 }, e = foe(150, 300), a = hurt(t, s, e); e.slowT = 1; const b = hurt(t, s, e); const w = foe(150, 300, 100); w.hp = 11 + s.dmg; const boss = foe(150, 300, 100, 'boss'); boss.hp = 11 + s.dmg; fire(t, s, w); fire(t, s, boss);
    return Math.abs(b / a - 1.96) < 1e-6 && w.dead && !boss.dead; }), 'Dirty Tricks: more against slowed foes, and the capstone finishes them');

  // What each species adds to every class skill
  const tw = await page.evaluate(() => { const o = {}; clean(); S.state = 'play'; const go = (sp, k) => { clean(); S.waveActive = true; const h = hero(sp, 200, 300, { cls: [k], charge: { [k]: SKILLS[k].need } }), f = hero('human', 230, 300), far = hero('human', 420, 680); const e = foe(215, 330), z = foe(440, 60), q = foe(220, 320, 1e6, 'boss'); h.stunT = 0; S.lives = 15; useSkill(h, k); return { h, f, far, e, z, q }; };
    for (const k of Object.keys(SKILLS)) { const H = go('human', k), E = go('elf', k), D = go('dwarf', k), L = go('halfling', k);
      o[k] = [H.f.cheerT === 4 && !(H.far.cheerT > 0) && !(H.h.cheerT > 0) && H.h.charge[k] === 0, E.e.markT > 0 && Math.abs(E.e.mark - 0.15) < 1e-9 && !(E.z.markT > 0), D.e.stunT === 0.6 && Math.abs(D.q.stunT - 0.6 * GIFT.boss) < 1e-9 && !(D.z.stunT > 0), L.h.charge[k] === Math.floor(SKILLS[k].need / 4)].join(); }
    const M = go('elf', 'cleric'); M.e.markT = 1; markBy(M.e, { mark: 0.02, src: M.f }); o.weak = M.e.markT === 1 && Math.abs(M.e.mark - 0.15) < 1e-9; clean(); S.waveActive = false; return o; });
  check(Object.entries(tw).every(([k, v]) => k === 'weak' ? v : v === 'true,true,true,true'), 'every class skill carries its species: a cheer, a mark, a tremor, a quarter kept ' + JSON.stringify(tw));

  // Multiclassing two species
  const mg = await page.evaluate(() => { clean(); S.gold = 9999; G.mc = null; const a = hero('elf', 200, 300, { cls: ['wizard'], level: 6 }), b = hero('dwarf', 240, 300, { cls: ['cleric'], level: 6, pot: { hammer: 1 }, kin: ['human'] });
    tryFuse(a, b); const s = towerStats(a); return { kin: a.kin, stun: s.stun, far: s.far, rally: s.rally, board: boardOf(a), sheet: (openSheet(a), $('card').textContent), pool: abilityPool(a) }; });
  check(mg.kin.join() === 'dwarf,human' && Math.abs(mg.stun - 0.25) < 1e-9 && mg.far === 0.25 && mg.rally === 0.04, 'the lead keeps its gift and gets weaker forms of the others');
  check(mg.board.join() === 'deadeye,starlight,reach,fortune,hammer' && mg.pool.includes('earthshaker') && !mg.pool.includes('cheapShot'), 'a route the other had begun stays open, and its abilities can be learned');
  check(/Dwarf blood/.test(mg.sheet), 'the sheet lists what it carries');

  // Saves
  const sv = await page.evaluate(() => { closeModal(); S.enemies = []; S.waveActive = false; const d = JSON.parse(JSON.stringify(serialize())); hydrate(d); const kin = S.towers[0].kin.join();
    const t = d.S.towers[0]; t.kin = ['elf', 'dragon', 'constructor', 'dwarf', 'dwarf']; hydrate(d); const clean2 = S.towers[0].kin.join();
    delete t.kin; t.sp = 'dwarf'; t.rank = 4; t.level = 20; t.ins = 500; t.pot = { might: 3, swift: 2, reach: 1, fortune: 4 }; hydrate(d); const o = S.towers[0]; o.ins = 500;
    return { kin, clean2, pot: JSON.stringify(o.pot), old: o.kin.length, crit: towerStats(o).crit, board: boardOf(o).join(), buy: buyNode(o, 'fortune') === true && typeof buyNode(o, 'swift') === 'string', no: buyNode(o, 'lucky') !== true, ins: o.ins }; });
  check(sv.kin === 'dwarf,human' && sv.clean2 === 'dwarf', 'kin survives a save, and bad kin is dropped');
  check(sv.pot === '{"might":3,"swift":2,"reach":1,"fortune":4}' && sv.old === 0 && Math.abs(sv.crit - 0.23) < 1e-9, 'a hero from an older save keeps every node and its effect');
  check(sv.board === 'hammer,stonewall,might,reach,swift,fortune' && sv.buy && sv.no && sv.ins === 160, 'and can go on with the two it went furthest in, but not with another species\' route');
});
