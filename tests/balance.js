// Balance harness (F19). Scripted bots play the campaign headless and the result is checked against target bands.
//   node tests/balance.js                 all profiles x SEEDS, 12 regions (Phase 1 and into Phase 2), report + check enforced bands (exit 1 on a miss)
//   node tests/balance.js typical 2       one profile, 2 regions
//   node tests/balance.js --json          machine-readable output
// Math.random is seeded (SEEDS), so a run is repeatable. It is not a *.test.js file, so tests/run.js doesn't pick it
// up; CI runs it as its own step (about 30 s). Change PROFILES / BANDS here, never the game, to tune the bots.
const path = require('path');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(process.env.GAME || path.join(__dirname, '..', 'index.html'));   // GAME=path/index.html tries a tuned copy (copy the js/ folder with it)
const SEEDS = [1234, 77, 9001];   // every band must hold on every seed

// What each bot does. want(n) = heroes it tries to keep on the field after n regions; species are posted in that order.
const PROFILES = {
  // A player who posts two heroes and only ever trains them: should not get far.
  lazy:    { species: ['human', 'elf'], want: () => 2, skills: false, powers: false, fuse: false },
  // A player who grows the party, trains, ascends, buys Potential and taps skill bubbles. No powers, no multiclassing.
  typical: { species: ['human', 'elf', 'dwarf', 'halfling'], want: n => Math.min(10, 3 + n), skills: true, powers: false, fuse: false, forts: true },
  // Typical plus Warden powers on the densest pack and multiclassing whenever two single-class heroes can merge.
  skilled: { species: ['elf', 'human', 'dwarf', 'halfling'], want: n => Math.min(10, 3 + n), skills: true, powers: true, fuse: true, forts: true },
};

// Target bands from the 2026-12-21 review. enforce:false = reported only (turned on by the feature that meets it).
const BANDS = [
  { id: 'lazy-falls',     profile: 'lazy',    enforce: true,  why: 'lazy bot gets stuck (4 losses on one region) by region 8',
    test: r => r.stuck && r.stuck.n <= 8 },
  { id: 'typical-lives',  profile: 'typical', enforce: false, why: 'typical bot averages 10-16 lives left per region',
    test: r => r.avgLives >= 10 && r.avgLives <= 16 },
  { id: 'typical-clears', profile: 'typical', enforce: true,  why: 'typical bot (never multiclasses) clears regions 1-8 with at most 2 retries per region',
    test: r => r.rows.filter(w => w.n <= 8).length === 8 && r.rows.filter(w => w.n <= 8).every(w => w.retries <= 2) },
  { id: 'needs-multiclass', profile: 'typical', enforce: true,  why: 'from region 9 the party cap means a player who never multiclasses gets stuck',
    test: r => r.stuck && r.stuck.n >= 9 },
  { id: 'typical-gold',   profile: 'typical', enforce: true,  why: 'typical bot takes each stronghold with under 1,500 gold unspent (fortifications soak the rest)',
    test: r => r.strongholdGold.length > 0 && r.strongholdGold.every(g => g < 1500) },
  { id: 'no-idle',        profile: 'typical', enforce: true,  why: 'no stretch inside a wave longer than 20 s without a hero shot (F27)',
    test: r => r.rows.every(w => w.idle <= 20) },
  { id: 'skilled-stars',  profile: 'skilled', enforce: true,  why: 'skilled bot clears 12 regions (all of Phase 1 and into Phase 2), averaging 15+ lives left per region',
    test: r => r.avgLives >= 15 && !r.stuck },
];

async function play(name, regions, seed) {
  const prof = PROFILES[name];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(150);
  await page.evaluate(() => { P.tutorial = 999; saveProfile(); });
  await page.click('#hPlay');
  await page.click('#card .opt[data-k="goblins"]');
  const res = await page.evaluate(({ regions, prof, wantSrc, seed }) => {
    // Seed Math.random here, after the tavern's frames have drawn from it, so every run starts from the same state.
    // The whole run is one synchronous call, so no animation frame runs (or draws randomness) in the middle of it.
    let s = seed | 0; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    S.rand = Math.random; S.nextQueue = rollNext();   // the first wave was rolled before the seed
    const want = eval(wantSrc);
    const CL = ['fighter', 'wizard', 'druid', 'sorcerer', 'cleric']; let ci = 0;
    const rows = [], retries = {}; let firstLoss = null, fusions = 0, forts = 0, stuck = false;
    const modalOpen = () => !$('modal').classList.contains('hidden');
    function handleModal() {
      for (let g = 0; g < 6 && modalOpen(); g++) {
        const want = $('card').querySelector(`.opt[data-k="${CL[ci % CL.length]}"]`);
        if (want) { ci++; want.click(); continue; }
        // Ability picks offer every option in table order (F25); the bots take the first, which is the class's own ability.
        const o = $('card').querySelector('.opt'); if (o) o.click(); else closeModal();
      }
    }
    function bestSpot() {   // the legal spot that covers the most road (and, once flyers come, their straight line) within 100
      const pts = [];
      for (let d = 0; d < S.path.total; d += 10) pts.push(posAt(d));
      if (globalWave(S.wave + 1) >= TRAITS.flying.from - 1) {   // like a player who has seen the New foe banner
        const [ax, ay] = posAt(0), [bx, by] = posAt(S.path.total), n = Math.ceil(dist(ax, ay, bx, by) / 10);
        for (let i = 0; i <= n; i++) pts.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]);
      }
      let best = null;
      for (let x = 24; x <= W - 24; x += 16) for (let y = 24; y <= H - 24; y += 16) {
        if (!canStand(x, y)) continue;
        let cov = 0; for (const [px, py] of pts) if (dist(px, py, x, y) < 100) cov++;
        if (!best || cov > best.cov) best = { x, y, cov };
      }
      return best;
    }
    function spend() {
      for (let guard = 0; guard < 300; guard++) {
        handleModal();
        for (const t of S.towers) {
          const nx = nextRank(t);
          if (canAscend(t) && (G.sigils | 0) >= nx.sigils && S.gold >= nx.gold) ascend(t);
          for (const r of Object.keys(POTENTIAL)) { const n = t.pot?.[r] || 0; if (n < potOpen(t) && n < 5 && (t.ins | 0) >= POTENTIAL_COST[n]) buyNode(t, r); }
        }
        if (prof.fuse) {
          // keep heroes that see invisible foes (Elves) as the one that stays, so fog regions keep their sight
          const cl = S.towers.filter(t => t.cls.length === 1).sort((a, b) => (b.sp === 'elf') - (a.sp === 'elf')); let done = false;
          for (const a of cl) { for (const b of cl) if (b.sp !== 'elf' && canFuse(a, b) && S.gold >= fuseCost() + 50) { tryFuse(a, b); fusions++; done = true; break; } if (done) break; }
          if (done) continue;
        }
        const cap = typeof partyCap === 'function' ? partyCap() : Infinity;   // F23, once it exists
        if (S.towers.length < Math.min(want((G.phase - 1) * REGIONS.length + S.regionIdx), cap)) {
          G.build = prof.species[S.towers.length % prof.species.length];
          if (S.gold >= placeCost(G.build)) { const sp = bestSpot(); if (sp && tryPlace(sp.x, sp.y)) continue; }
        }
        const trainable = S.towers.filter(t => t.level < levelCap(t)).sort((a, b) => upCost(a) - upCost(b));
        if (trainable.length && S.gold >= upCost(trainable[0])) { train(trainable[0]); handleModal(); continue; }
        // F21: with heroes trained as far as they go, spare gold buys fortifications along the middle of the road
        if (prof.forts && typeof FORTS !== 'undefined' && S.forts.length < FORT_MAX) {
          const plan = [['barricade', 0.55], ['caltrops', 0.5], ['spikes', 0.4], ['spikes', 0.65], ['barricade', 0.75], ['caltrops', 0.7]];
          const nx = plan.find(([k, f]) => !S.forts.some(o => o.k === k && Math.abs(o.d - f * S.path.total) < 30));
          if (nx && S.gold >= fortCost(nx[0])) { S.fortPlacing = nx[0]; const [x, y] = posAt(nx[1] * S.path.total); const ok = tryFort(x, y); S.fortPlacing = null; if (ok) { forts++; continue; } }
        }
        break;
      }
    }
    function castPowers() {
      for (const k of Object.keys(POWERS)) {
        if (S.cd[k] > 0 || S.noPowers) continue;
        let best = null;
        for (const e of S.enemies) { const n = S.enemies.filter(o => dist(o.x, o.y, e.x, e.y) < POWERS[k].r).length; if (!best || n > best.n) best = { e, n }; }
        if (best && best.n >= 4) castPower(k, best.e.x, best.e.y);
      }
    }
    const regionKey = () => `${G.phase}:${S.regionIdx}`;
    let leaks = {}; const lossLeaks = [];   // what got through, by role and traits
    on('leak', ({ e }) => { const k = [e.role, ...(e.traits || [])].join('+'); leaks[k] = (leaks[k] || 0) + 1; });
    const leakText = () => Object.entries(leaks).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join(', ');
    let waveTime = 0, idle = 0, lastShot = 0;   // idle: longest stretch inside a wave with no hero shot (F27)
    on('shot', () => { lastShot = S.time; });
    while ((G.phase - 1) * REGIONS.length + S.regionIdx < regions) {
      handleModal();
      if (S.state === 'lost') {
        const k = regionKey(); retries[k] = (retries[k] || 0) + 1;
        if (!firstLoss) firstLoss = { phase: G.phase, region: S.regionIdx, wave: S.wave };
        lossLeaks.push(`P${G.phase} R${S.regionIdx + 1} W${S.wave}: ${leakText()}`); leaks = {};
        if (retries[k] > 3) { stuck = { n: (G.phase - 1) * REGIONS.length + S.regionIdx + 1, phase: G.phase, region: S.regionIdx }; break; }
        $('bWave').click(); handleModal(); continue;
      }
      if (S.state === 'cleared' || S.state === 'world') {
        rows.push({ n: (G.phase - 1) * REGIONS.length + S.regionIdx + 1, stronghold: !!S.region.stronghold, phase: G.phase, region: S.regionIdx, name: S.region.name, lives: S.lives, gold: Math.floor(S.gold), heroes: S.towers.length,
          levels: S.towers.map(t => t.level).join(','), sigils: G.sigils | 0, retries: retries[regionKey()] || 0,
          waveSecs: Math.round(waveTime / WAVES_PER_REGION), idle: Math.round(idle), leaks: leakText() });
        waveTime = 0; idle = 0; leaks = {};
        marchOn(); handleModal(); continue;
      }
      spend();
      const t0 = S.time; startWave(); lastShot = S.time;
      for (let n = 0; S.waveActive && S.state === 'play' && n < 30 * 400; n++) {
        update(1 / 30); idle = Math.max(idle, S.time - lastShot);
        if (prof.skills) for (const t of S.towers) for (const b of skillBubbles(t)) if (b.ready) useSkill(t, b.k);
        if (prof.powers) castPowers();
      }
      waveTime += S.time - t0;
    }
    const lives = rows.map(r => r.lives);
    return { rows, firstLoss, lossLeaks, fusions, forts, stuck,
      avgLives: lives.length ? +(lives.reduce((a, b) => a + b, 0) / lives.length).toFixed(1) : 0,
      maxRetries: Math.max(0, ...Object.values(retries)),
      strongholdGold: rows.filter(r => r.stronghold).map(r => r.gold) };
  }, { regions, prof: { ...prof, want: undefined }, wantSrc: prof.want.toString(), seed });
  await browser.close();
  if (errors.length) throw new Error(`${name}: page errors: ${errors.join(' | ')}`);
  return res;
}

(async () => {
  const args = process.argv.slice(2), json = args.includes('--json');
  const names = args.filter(a => PROFILES[a]); const regions = +(args.find(a => /^\d+$/.test(a)) || 12);
  const list = names.length ? names : Object.keys(PROFILES);
  const runs = await Promise.all(list.flatMap(n => SEEDS.map(async seed => ({ n, seed, r: await play(n, regions, seed) }))));
  if (json) { console.log(JSON.stringify(runs, null, 1)); }
  else for (const { n, seed, r } of runs) {
    console.log(`\n${n} (seed ${seed}): avg lives ${r.avgLives}, first loss ${r.firstLoss ? `P${r.firstLoss.phase} R${r.firstLoss.region + 1} W${r.firstLoss.wave}` : 'none'}, ` +
      `max retries ${r.maxRetries}, fusions ${r.fusions}, forts ${r.forts}${r.stuck ? `, STUCK at P${r.stuck.phase} R${r.stuck.region + 1}` : ''}`);
    console.log('  region                         lives  gold   heroes  levels                        retries  s/wave  idle');
    for (const w of r.rows) console.log(`  P${w.phase} ${w.name.padEnd(28)} ${String(w.lives).padStart(5)} ${String(w.gold).padStart(6)} ${String(w.heroes).padStart(7)}  ${w.levels.padEnd(30)} ${String(w.retries).padStart(6)} ${String(w.waveSecs).padStart(7)} ${String(w.idle).padStart(5)}${w.leaks ? '  leaked: ' + w.leaks : ''}`);
    for (const l of r.lossLeaks) console.log(`  lost ${l}`);
  }
  let failed = 0;
  console.log('\nbands (must hold on every seed)');
  for (const b of BANDS) {
    const mine = runs.filter(x => x.n === b.profile); if (!mine.length) continue;
    const held = mine.filter(x => b.test(x.r)).length, ok = held === mine.length;
    if (!ok && b.enforce) failed++;
    console.log(`  ${ok ? 'ok  ' : b.enforce ? 'FAIL' : 'miss'} ${b.id}: ${b.why} (${held}/${mine.length} seeds)${b.enforce ? '' : ' (not enforced yet)'}`);
  }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
