// The outrider: one named foe in waves 3 and 6 from region 5 on, worth 3 lives; Halflings hit big foes harder. And the campaign's
// difficulty curve: foe HP never jumps between waves, and foes' blows stop growing.
const { run, newRun, check } = require('./lib');

run('outrider', async ({ page }) => {
  await newRun(page);
  const w = await page.evaluate(() => { const at = (i, side) => { loadRegion(i); G.side = side || null; const out = []; for (let n = 1; n <= 8; n++) { const q = makeWave(n); out.push(q.filter(x => x.traits.includes('outrider')).length); } G.side = null; return out.join(''); };
    return { early: at(3), late: at(4), last: at(9), side: at(4, { mode: 'daily' }) }; });
  check(w.early === '00000000' && w.late === '00100100' && w.last === '00100100', 'one outrider in waves 3 and 6, from region 5');
  check(w.side === '00000000', 'side modes have none');

  const r = await page.evaluate(() => { loadRegion(4); S.banner = 0; const o = {}; startWave(); S.queue = []; S.enemies = [];
    const e = spawn({ role: 'scout', n: 3, traits: ['outrider'] }), s = spawn({ role: 'scout', n: 3 }); o.name = e.name; o.hp = e.maxHp / s.maxHp;
    S.nextQueue = [{ role: 'scout', traits: ['outrider'] }, ...Array.from({ length: 9 }, () => ({ role: 'grunt', traits: ['shield'] }))]; $('next')._q = null; renderNext(); o.strip = $('next').textContent;
    S.enemies = [e]; e.d = e.len - 1; const l = S.lives; for (let i = 0; i < 60 && !e.dead; i++) update(1 / 30); o.cost = l - S.lives; o.line = aarLine(); return o; });
  check(r.name === 'Snaggle the Quick' && r.hp > 10, `it has a name and is tough (${r.name}, x${r.hp})`);
  check(r.cost === 3 && /3 lives lost, mostly 1 Wolf Rider \(outrider\)/.test(r.line), 'it costs 3 lives, and the report says so');
  check(/1 outrider/.test(r.strip), 'the wave strip warns of it');

  const h = await page.evaluate(() => { const st = towerStats({ x: 0, y: 0, sp: 'halfling', cls: [], abil: [], level: 1, look: {} }, true), dmg = (role, traits) => { const e = spawn({ role, n: 1, traits }); e.armor = 0; e.hp = e.maxHp = 1e9; hit(e, 100, st, 'physical'); return 1e9 - e.hp; };
    return [dmg('grunt'), dmg('tank'), dmg('boss'), dmg('scout', ['outrider'])].map(Math.round).join(); });
  check(h === '100,150,150,150', `a Halfling hits tanks, bosses and outriders 50% harder (${h})`);

  const c = await page.evaluate(() => { const hp = [], blow = []; G.faction = 'goblins'; for (const p of [1, 2, 3]) { G.phase = p; for (let i = 0; i < 10; i++) { loadRegion(i); hp.push(hpScale(1) / S.region.hpMult, hpScale(8) / S.region.hpMult); blow.push(foeDmg({ role: 'boss', n: 8 })); } } G.phase = 1;
    const at = i => hp[i]; return { p1: at(19) / at(0), rest: at(23) / at(19), p2: at(39) / at(20), p3: at(59) / at(40), drop: Math.min(...hp.slice(1).map((v, i) => v / hp[i])), flat: blow[6] === blow[29] && blow[5] < blow[6] }; });
  check(c.p1 > 50 && c.p2 > 1.5 && c.p2 < 2.5 && c.p3 > 1.5 && c.p3 < 2.5, `HP climbs in Phase 1, then about x1.8 a phase (${JSON.stringify(c)})`);
  check(c.rest > 0.8 && c.rest < 1.25 && c.drop > 0.8, 'it rests at the start of Phase 2 and never falls off a cliff');
  check(c.flat, 'foes\' blows stop growing after region 7');
});
