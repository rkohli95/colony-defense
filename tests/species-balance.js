// Species harness: how much one hero of each species adds to a party, with the same class, level and rank. Not a *.test.js file and not in CI.
//   node tests/species-balance.js         TRY='SPECIES.elf.dmg=7' node tests/species-balance.js   tries a number first
// The hero under test joins a Dwarf Fighter, an Elf Druid and a Dwarf Cleric on the best ground for its range, and foes have more HP than
// the party can deal, so nobody runs out of targets. `total` = its own damage + what allies gained from it (rally, marks), in
// thousands; `hold` = seconds foes stood still or slowed because of it. early = Lv6, no Potential; grown = Lv12 Exalted with the
// species' three abilities and three nodes on both of its own paths; plain = the same, with its two shared paths instead.
const { open, newRun } = require('./lib');
const STAGES = ['early', 'grown', 'plain'], CL = ['fighter', 'wizard', 'sorcerer'], REG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

async function stage(name) {
  const { browser, page } = await open(); await newRun(page);
  if (process.env.TRY) await page.evaluate(process.env.TRY);
  const out = await page.evaluate(([name, CL, REG]) => {
    requestAnimationFrame = () => 0; const out = {};
    const spot = range => { let best = null; const pts = []; for (let d = 0; d < S.path.total; d += 10) pts.push(posAt(d));
      for (let x = 24; x <= W - 24; x += 16) for (let y = 24; y <= H - 24; y += 16) if (canStand(x, y)) { let c = 0; for (const [a, b] of pts) if (dist(a, b, x, y) < range) c++; if (!best || c > best[2]) best = [x, y, c]; } return best; };
    const paths = name.startsWith('paths:') && name.slice(6), RUNS = paths ? [null, ...SPECIES[paths].routes] : [0], SP = paths ? [paths] : Object.keys(SPECIES);
    for (const cls of CL) for (const sp of SP) for (const run of RUNS) { let dmg = 0, aid = 0, hold = 0;
      for (const region of REG) {
        loadRegion(region, { gold: 0, towers: [] }); S.rand = rng(region + 7); S.crand = rng(region + 8); Math.random = rng(region + 9); S.lives = 1e9; S.hpMul = name === 'early' ? 4 : 8;
        const add = (sp, cls, o = {}) => { const r = SPECIES[sp].range, [x, y] = spot(r); const t = { x, y, sp, target: 'first', cls: [cls], abil: [], level: 6, baseCost: 50, spent: 50, cd: 0, shot: 0, look: newLook(sp), uid: newUid(), renown: 0, rank: 0, pot: {}, ins: 0, ...o }; S.towers.push(t); return t; };
        add('dwarf', 'fighter'); add('elf', 'druid'); add('dwarf', 'cleric');
        const routes = SPECIES[sp].routes, t = add(sp, cls, name === 'early' ? {} : paths ? { level: 20, rank: 4, abil: Object.keys(ABILITIES).filter(k => ABILITIES[k].sp === sp).slice(0, 1), pot: run ? { [run]: 5 } : {} } : { level: 12, rank: 2, abil: Object.keys(ABILITIES).filter(k => ABILITIES[k].sp === sp), pot: Object.fromEntries((name === 'grown' ? routes.slice(0, 2) : routes.slice(2)).map(r => [r, 3])) });
        for (let w = 0; w < 2; w++) { S.nextQueue = rollNext(); startWave(); for (let k = 0; k < 30 * 120 && S.waveActive; k++) { update(1 / 30); if (k % 15 === 0) for (const h of S.towers) for (const c of h.cls) if ((h.charge?.[c] || 0) >= SKILLS[c].need) useSkill(h, c); } }
        const v = t.tally?.r || {}; dmg += v.dmg || 0; aid += v.aid || 0; hold += v.hold || 0;
      }
      out[cls + ' ' + (paths ? run : sp)] = [dmg / REG.length / 1e3, aid / REG.length / 1e3, hold / REG.length]; }
    return out; }, [name, CL, REG]);
  await browser.close(); return out;
}

(async () => {
  if (process.env.PATHS) {   // one whole path against none, at Lv20 Ascendant: +% total (and seconds held)
    const L = ['human', 'elf', 'dwarf', 'halfling'], R = await Promise.all(L.map(s => stage('paths:' + s)));
    L.forEach((s, i) => { const routes = [...new Set(Object.keys(R[i]).map(k => k.split(' ')[1]))].filter(r => r !== 'null');
      for (const r of routes) console.log(s.padEnd(9), r.padEnd(10), CL.map(c => { const a = R[i][`${c} null`], b = R[i][`${c} ${r}`]; return `${c} +${(((b[0] + b[1]) / (a[0] + a[1]) - 1) * 100).toFixed(0)}% ${(b[2] - a[2]).toFixed(0)}s`.padEnd(22); }).join('')); });
    return; }
  const R = await Promise.all(STAGES.map(stage));
  STAGES.forEach((name, i) => { console.log(`\n${name.padEnd(9)} ${['human', 'elf', 'dwarf', 'halfling'].map(s => s.padStart(26)).join('')}`);
    for (const c of CL) console.log(`${c.padEnd(9)} ${['human', 'elf', 'dwarf', 'halfling'].map(s => { const [d, a, h] = R[i][`${c} ${s}`]; return `${(d + a).toFixed(1)} (${d.toFixed(1)}+${a.toFixed(1)}) ${h.toFixed(0)}s`.padStart(26); }).join('')}`); });
})();
