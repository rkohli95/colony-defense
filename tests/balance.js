// Balance harness (F19). Scripted bots play the campaign headless and the result is checked against target bands.
//   node tests/balance.js                 all profiles x SEEDS, 20 regions (two phases), report + check enforced bands (exit 1 on a miss)
//   node tests/balance.js typical 2       one profile, 2 regions
//   node tests/balance.js --json          machine-readable output
//   TRY='FOE_ATTACK.until=60' node ...    runs that line in the game first, to try a number without editing the tables
// Math.random is seeded (SEEDS), so a run is repeatable. It is not a *.test.js file, so tests/run.js doesn't pick it
// up; CI runs it as its own step (about 2 min). Change PROFILES / BANDS here, never the game, to tune the bots.
const path = require('path');
const { chromium } = require('playwright');
const TARGETS = require('./targets');
const URL = 'file://' + path.resolve(process.env.GAME || path.join(__dirname, '..', 'index.html'));   // GAME=path/index.html tries a tuned copy (copy the js/ folder with it)
const SEEDS = process.env.SEEDS ? process.env.SEEDS.split(',').map(Number) : [1234, 77, 9001, 1, 2];
// A band must hold on 4 of 5 seeds: about 1 run in 24 the typical bot loses Phase 1 region 3 to plain bad luck (seed 77).
const MIN_HELD = 0.8, needed = n => Math.ceil(n * MIN_HELD - 1e-9);

// What each bot does. Heroes use their class skills by themselves (the default in the game), for every bot. want(n) = heroes it tries to keep on the field after n regions; species are posted in that order.
const PROFILES = {
  // A player who posts two heroes and only ever trains them: should not get far.
  lazy:    { species: ['human', 'elf'], want: () => 2, powers: false, fuse: false },
  // A player who grows the party, trains, ascends and buys Potential. No powers, no multiclassing.
  typical: { species: ['human', 'elf', 'dwarf', 'halfling'], want: n => Math.min(10, 3 + n), powers: false, fuse: false, move: true, forts: true },
  // Typical plus Warden powers on the densest pack and multiclassing whenever two single-class heroes can merge.
  skilled: { species: ['elf', 'human', 'dwarf', 'halfling'], want: n => Math.min(10, 3 + n), powers: true, fuse: true, move: true, forts: true },
  // How Ravi plays (2026-12-22): a few heroes, everything poured into them. Recruits are trained only as far as a merge
  // needs, then folded into the lead until it holds every class; sigils, training and Insight go to the lead first.
  focused: { species: ['elf', 'human', 'human', 'dwarf'], want: n => Math.min(6, 3 + Math.floor(n / 2)), powers: true, fuse: true, move: true, lead: true, forts: true },
};

// Target bands from the 2026-12-21 review. enforce:false = reported only (turned on by the feature that meets it).
const BANDS = [
  { id: 'lazy-falls',     profile: 'lazy',    enforce: true,  why: 'lazy bot gets stuck (4 losses on one region) by region 8',
    test: r => r.stuck && r.stuck.n <= 8 },
  { id: 'typical-lives',  profile: 'typical', enforce: false, why: `typical bot averages ${TARGETS.lives.join('-')} lives left per region`,
    test: r => r.avgLives >= TARGETS.lives[0] && r.avgLives <= TARGETS.lives[1] },
  { id: 'typical-clears', profile: 'typical', enforce: true,  why: `typical bot (never multiclasses) clears regions 1-${TARGETS.retryRegions} with at most ${TARGETS.retries} retries per region`,
    test: r => { const first = r.rows.filter(w => w.n <= TARGETS.retryRegions); return first.length === TARGETS.retryRegions && first.every(w => w.retries <= TARGETS.retries); } },
  { id: 'needs-multiclass', profile: 'typical', enforce: true,  why: 'a player who never multiclasses gets stuck between region 4 and the end of Phase 1',
    test: r => r.stuck && r.stuck.n >= 4 && r.stuck.n <= 10 },
  { id: 'typical-gold',   profile: 'typical', enforce: true,  why: 'typical bot leaves every region with under 1,500 gold unspent',
    test: r => r.rows.every(w => w.gold < 1500) },
  { id: 'no-idle',        profile: 'typical', enforce: true,  why: 'no stretch inside a wave longer than 25 s without a hero shot (F27)',
    test: r => r.rows.every(w => w.idle <= 25) },
  { id: 'skilled-stars',  profile: 'skilled', enforce: true,  why: 'skilled bot clears Phase 1 (10 regions), averaging 15+ lives left per region',
    test: r => r.avgLives >= 15 && r.rows.length >= 10 },
  { id: 'focused-clears', profile: 'focused', enforce: true,  why: 'pouring everything into one hero still clears Phase 1',
    test: r => r.rows.length >= 10 },
  { id: 'focused-tested', profile: 'focused', enforce: true,  why: '...but is no walkover: it loses at least once in two phases, and heroes are knocked down 60+ times',
    test: r => !!r.firstLoss && r.rows.reduce((a, w) => a + w.downs, 0) >= 60 },
  { id: 'focused-phase2', profile: 'focused', enforce: true,  why: '...and gets past region 5 of Phase 2, where it hit a wall at region 3 until 2026-12-26',
    test: r => r.rows.length >= 15 },
  { id: 'skilled-phase2', profile: 'skilled', enforce: true,  why: 'skilled bot clears Phase 2 as well, with at most 2 retries on any region',
    test: r => r.rows.length >= 20 && r.maxRetries <= 2 },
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
  await page.evaluate(() => { P.tutorial = 999; P.lessons = { merge: 1, ascend: 1 }; saveProfile(); settings.scenes = false; if (typeof oldCampaign !== 'undefined') oldCampaign = true; });   // runs from before the three books; those have tests/year-balance.js
  await page.click('#hPlay');
  await page.click('#card .face');   // the bots post whom they like, so the main character is dropped and their cost returned
  await page.click('#card .opt[data-k="goblins"]');
  await page.evaluate(() => { S.gold = S.start.gold += placeCost(G.mc.sp); G.mc = null; });
  if (process.env.TRY) await page.evaluate(process.env.TRY);
  const res = await page.evaluate(({ regions, prof, wantSrc, seed }) => {
    // Seed Math.random here, after the tavern's frames have drawn from it, so every run starts from the same state.
    // The whole run is one synchronous call, so no animation frame runs (or draws randomness) in the middle of it.
    let s = seed | 0; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    // The first region was loaded before the seed: reseed its wave rolls and its combat luck, or runs of one seed drift apart.
    S.rand = Math.random; S.crand = rng(seed ^ 0x5bd1e995); S.nextQueue = rollNext();
    const want = eval(wantSrc);
    // Heroes don't change while a wave is on, except for who is down, so their stats are worked out once per wave (3x faster, same result).
    const freshStats = towerStats; let memo = new Map();
    towerStats = (t, own) => { if (!S.waveActive || !memo.has(t)) return freshStats(t, own);
      const m = memo.get(t), k = own ? 'own' : S.towers.reduce((a, o, i) => o.downT > 0 ? a | 1 << i : a, 0); return { ...(m[k] ||= freshStats(t, own)) }; };
    const CL = ['fighter', 'wizard', 'druid', 'sorcerer', 'cleric']; let ci = 0;
    const rows = [], retries = {}; let firstLoss = null, fusions = 0, forts = 0, stuck = false;
    const modalOpen = () => !$('modal').classList.contains('hidden');
    const leadOf = () => S.towers.find(t => t.cls.length < CL.length);   // focused bot: the hero recruits are merged into
    function handleModal() {
      for (let g = 0; g < 6 && modalOpen(); g++) {
        const lead = prof.lead && leadOf(), fresh = lead && CL.find(k => !lead.cls.includes(k) && !S.towers.some(t => t !== lead && t.cls.length === 1 && t.cls[0] === k));
        const want = $('card').querySelector(`.opt[data-k="${fresh || CL[ci % CL.length]}"]`);
        if (want) { ci++; want.click(); continue; }
        // Ability picks offer every option in table order (F25); the bots take the first that isn't a species ability: the class's own.
        const o = [...$('card').querySelectorAll('.opt')].find(b => !ABILITIES[b.dataset.k]?.sp) || $('card').querySelector('.opt'); if (o) o.click(); else closeModal();
      }
    }
    function bestSpot() {   // the legal spot that covers the most road (and, once flyers come, their straight line) within 100
      const pts = [];
      for (let d = 0; d < S.path.total; d += 10) pts.push(posAt(d));
      if (globalWave(S.wave + 1) >= TRAITS.flying.from - 1) {   // like a player who has seen the New foe banner
        const [ax, ay] = posAt(0), [bx, by] = posAt(S.path.total), n = Math.ceil(dist(ax, ay, bx, by) / 10);
        for (let k = prof.move ? 2 : 1; k--;) for (let i = 0; i <= n; i++) pts.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]);
      }
      // Many spots are equal and the first one wins, so a turned road (save v4) is searched in the order it had before it turned.
      // Otherwise the bots would stand elsewhere on the same ground, and the bands would measure that instead of the balance.
      const [fx, fy] = typeof turnedBy === 'function' ? turnedBy(S.map, S.regionIdx) : [];
      let best = null;
      for (let i = 24; i <= W - 24; i += 16) for (let j = 24; j <= H - 24; j += 16) {
        const x = fx ? W - i : i, y = fy ? H - j : j;
        if (!canStand(x, y)) continue;
        let cov = 0; for (const [px, py] of pts) if (dist(px, py, x, y) < 100) cov++;
        if (!best || cov > best.cov) best = { x, y, cov };
      }
      return best;
    }
    const costOf = (a, b) => fuseCost(a, b), needLv = (a, b) => typeof mergeLevel === 'function' ? mergeLevel(a, b) : 3;
    let movedAt = '';
    function regroup() {   // the Move button: these bots walk their heroes to the best ground of each map, and again when flyers come
      const key = `${G.phase}:${S.regionIdx}:${globalWave(S.wave + 1) >= TRAITS.flying.from - 1}`; if (key === movedAt) return; movedAt = key;
      for (const t of S.towers) { const x = t.x, y = t.y; t.x = t.y = -999; const sp = bestSpot(); [t.x, t.y] = sp ? [sp.x, sp.y] : [x, y]; }
    }
    function spendOnLead() {   // one purchase for the focused bot; false when there is nothing left it can afford
      const lead = leadOf(), rec = lead && S.towers.filter(t => t !== lead && t.cls.length < 2 && fusedCls(lead, t).length > lead.cls.length).sort((a, b) => b.level - a.level)[0];
      const goal = rec && lead.cls.length ? needLv(lead, rec) : 3, ready = rec && lead.cls.length && rec.cls.length && Math.min(lead.level, rec.level) >= goal;
      if (ready && !canFuse(lead, rec) && S.gold >= costOf(lead, rec)) [rec.x, rec.y] = freeSpot(lead.x + 34, lead.y, rec);   // the Move button: stand them together
      if (rec && canFuse(lead, rec) && S.gold >= costOf(lead, rec)) { tryFuse(lead, rec); fusions++; return true; }
      if (S.towers.length < Math.min(want((G.phase - 1) * REGIONS.length + S.regionIdx), partyCap())) {
        G.build = prof.species[S.towers.length % prof.species.length];
        if (S.gold < placeCost(G.build)) return false;
        const sp = bestSpot(); if (sp && tryPlace(sp.x, sp.y)) return true;
      }
      const can = t => t && t.level < levelCap(t);
      if (rec && lead.level >= goal && rec.level >= goal && S.wave < 5) return false;   // saving up for the merge
      const up = [lead, rec].filter(t => can(t) && t.level < goal).sort((a, b) => a.level - b.level)[0] || S.towers.filter(can).sort((a, b) => b.cls.length - a.cls.length || b.level - a.level)[0];
      if (up && S.gold >= upCost(up)) { train(up); handleModal(); return true; }
      return false;
    }
    function spend() {
      if (prof.move) regroup();
      for (let guard = 0; guard < 300; guard++) {
        handleModal();
        for (const t of S.towers) {
          const nx = nextRank(t);
          if (canAscend(t) && (G.sigils | 0) >= nx.sigils && S.gold >= nx.gold) ascend(t);
          if (typeof followed === 'function') {   // two paths: one of the species' own and one shared, then a taste of the others
            const own = SPECIES[t.sp].routes, five = r => dps(towerStats({ ...t, pot: { [r]: 5 } }));   // the focused bot's lead takes the two that move its DPS most, and changes when a merge brings a better one
            const mine = prof.lead && t === leadOf() && t.cls.length ? boardOf(t).sort((a, b) => five(b) - five(a)).slice(0, 2) : [own[0], own[2]];
            for (const r of followed(t)) if (!mine.includes(r) && begun(t).length >= 2) leavePath(t, r);
            for (const r of mine) while (canBuyNode(t, r)) buyNode(t, r);
            if (mine.every(r => t.pot?.[r] > 1)) for (const r of boardOf(t)) if (!t.pot?.[r] && canBuyNode(t, r)) buyNode(t, r); }
          else for (const r of boardOf(t)) { const n = t.pot?.[r] || 0; if (n < potOpen(t) && n < 5 && (t.ins | 0) >= POTENTIAL_COST[n]) buyNode(t, r); }
        }
        if (prof.lead) { if (spendOnLead()) continue; break; }
        if (prof.fuse) {
          // keep heroes that see invisible foes (Elves) as the one that stays, so fog regions keep their sight
          const cl = S.towers.filter(t => t.cls.length === 1).sort((a, b) => (b.sp === 'elf') - (a.sp === 'elf')); let done = false;
          for (const a of cl) { for (const b of cl) if (b.sp !== 'elf' && canFuse(a, b) && S.gold >= costOf(a, b) + 50) { tryFuse(a, b); fusions++; done = true; break; } if (done) break; }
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
    let downs = 0; on('heroDown', () => downs++);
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
          levels: S.towers.map(t => t.level + (t.cls.length > 1 ? 'x' + t.cls.length : '')).join(','), sigils: G.sigils | 0, retries: retries[regionKey()] || 0,
          waveSecs: Math.round(waveTime / WAVES_PER_REGION), idle: Math.round(idle), leaks: leakText(), downs }); downs = 0;
        waveTime = 0; idle = 0; leaks = {};
        marchOn(); handleModal(); continue;
      }
      spend();
      memo = new Map(S.towers.map(t => [t, {}])); const t0 = S.time; startWave(); lastShot = S.time;
      for (let n = 0; S.waveActive && S.state === 'play' && n < 30 * 400; n++) {
        update(1 / 30); idle = Math.max(idle, S.time - lastShot);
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
  const names = args.filter(a => PROFILES[a]); const regions = +(args.find(a => /^\d+$/.test(a)) || 20);
  const list = names.length ? names : Object.keys(PROFILES);
  const todo = list.flatMap(n => SEEDS.map(seed => ({ n, seed }))), runs = [], lane = async () => { for (let i; (i = todo.findIndex(x => !x.on)) >= 0;) { const x = todo[i]; x.on = true; runs[i] = { n: x.n, seed: x.seed, r: await play(x.n, regions, x.seed) }; } };
  await Promise.all(Array.from({ length: Math.max(2, require('os').cpus().length) }, lane));   // one browser per core
  if (json) { console.log(JSON.stringify(runs, null, 1)); return; }
  else for (const { n, seed, r } of runs) {
    console.log(`\n${n} (seed ${seed}): avg lives ${r.avgLives}, first loss ${r.firstLoss ? `P${r.firstLoss.phase} R${r.firstLoss.region + 1} W${r.firstLoss.wave}` : 'none'}, ` +
      `max retries ${r.maxRetries}, fusions ${r.fusions}, forts ${r.forts}${r.stuck ? `, STUCK at P${r.stuck.phase} R${r.stuck.region + 1}` : ''}`);
    console.log('  region                         lives  gold   heroes  levels                        retries  s/wave  idle  downs');
    for (const w of r.rows) console.log(`  P${w.phase} ${w.name.padEnd(28)} ${String(w.lives).padStart(5)} ${String(w.gold).padStart(6)} ${String(w.heroes).padStart(7)}  ${w.levels.padEnd(30)} ${String(w.retries).padStart(6)} ${String(w.waveSecs).padStart(7)} ${String(w.idle).padStart(5)} ${String(w.downs).padStart(6)}${w.leaks ? '  leaked: ' + w.leaks : ''}`);
    for (const l of r.lossLeaks) console.log(`  lost ${l}`);
  }
  let failed = 0;
  console.log('\nbands (must hold on 4 of 5 seeds)');
  for (const b of BANDS) {
    const mine = runs.filter(x => x.n === b.profile); if (!mine.length) continue;
    const held = mine.filter(x => b.test(x.r)).length, ok = held >= needed(mine.length);
    if (!ok && b.enforce) failed++;
    console.log(`  ${ok ? 'ok  ' : b.enforce ? 'FAIL' : 'miss'} ${b.id}: ${b.why} (${held}/${mine.length} seeds)${b.enforce ? '' : ' (not enforced yet)'}`);
  }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
