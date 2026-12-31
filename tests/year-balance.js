// Bots play the three books (js/year.js) from the east wall to the last house, answering every question on the way.
//   node tests/year-balance.js                      both profiles, all three books, SEEDS
//   node tests/year-balance.js chords 1             one profile, Book One only
//   TRY='YEAR_HP.river=[[1,2],[80,2]]' node ...     tries a number without editing the tables
//   QUESTS=0 ...                                    leaves the quests of the notice board (js/quests.js) out
// casual = posts and trains, never makes a chord or uses a power. chords = makes chords and uses the powers too.
// bunched = the same, but every hero stands where most of the road is in reach, side by side: with keg throwers on the road this must cost it far more.
// learner = a less skilled player: finds only a fair spot (the best of a few they happen to look at), takes any chord, keeps the powers for large packs, and spreads out only after kegs have cost them a map.
// stays = learner, who leaves everybody where the map puts them (js/muster.js): must do no worse than learner did when heroes were posted by hand (2.4 losses in Book One).
// Every seed answers the questions differently, so each run is also a test that the story can be played to its end.
const { chromium } = require('playwright'), { films, URL } = require('./lib');
const SEEDS = process.env.SEEDS ? process.env.SEEDS.split(',').map(Number) : [1, 2, 3, 4, 5, 6];
// stones, builder, pack = chords, learner and bunched, who also build Rune Stones from map 3 on: builder should lose clearly less than learner, stones about as rarely as chords, and pack far more often than either.
const PROFILES = { stays: { chord: true, powers: true, sloppy: true, stay: true }, casual: { chord: false, powers: false }, chords: { chord: true, powers: true, apart: true }, bunched: { chord: true, powers: true }, stones: { chord: true, powers: true, apart: true, stones: true }, pack: { chord: true, powers: true, stones: true }, builder: { chord: true, powers: true, sloppy: true, stones: true },
  learner: { chord: true, powers: true, sloppy: true } };

async function play(name, books, seed, from = 1) {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 420, height: 860 } }), errors = [];
  page.on('pageerror', e => errors.push(String(e.stack).slice(0, 400)));
  await page.goto(URL); await page.waitForTimeout(150); await films(page);
  if (process.env.TRY) await page.evaluate(process.env.TRY);
  const res = await page.evaluate(({ prof, books, seed, from, quests }) => {
    let s = seed | 0; const dice = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    Math.random = dice; settings.scenes = false; P.tutorial = 999; P.tips.stars = 1; P.lessons = { merge: 1, ascend: 1 }; requestAnimationFrame = () => 0;
    const said = []; let marched = 0;
    const film = () => { if (panels) for (const l of readFilm(B => Math.floor(dice() * B.length))) if (l[0] === '*' || l[0] === '!') said.push(l[1]); };
    const shut = () => { for (let g = 0; g < 9; g++) { film(); if (merge) closeMerge(); if (nameRowOpen()) { $('yrRow').querySelector('.go').click(); continue; } if ($('modal').classList.contains('hidden')) break; const o = [...$('card').querySelectorAll('.opt')].find(b => !ABILITIES[b.dataset.k]?.sp) || $('card').querySelector('.opt'); o ? o.click() : closeModal(); } };
    yearNew = { names: {} }; startYear(); shut();
    if (from > 1) { G.phase = from; G.year.fallen = null; for (const id of ['brokk', 'puck', 'gerda', 'jack']) (G.year.old ||= []).push({ id, sp: YEAR_ALL[id].sp, name: YEAR_ALL[id].name, look: yearLook(id), cls: ['fighter', 'wizard'], level: 14, rank: 2, perk: 'fighter+wizard' }); if (from) { G.year.fallen = G.year.old.shift(); G.year.p.side = 'a'; } G.story = null; loadRegion(0); arrive(); shut(); }
    const glance = () => prof.sloppy && dice() > .03; let learnt = false;
    const spot = () => { const pts = []; for (let d = 0; d < S.path.total; d += 10) pts.push(posAt(d)); if (globalWave(S.wave + 1) >= TRAITS.flying.from - 1) { const [ax, ay] = posAt(0), [bx, by] = posAt(S.path.total); for (let i = 0; i <= 50; i++) pts.push([ax + (bx - ax) * i / 50, ay + (by - ay) * i / 50]); }
      let best = null; for (let x = 24; x <= W - 24; x += 16) for (let y = 24; y <= H - 24; y += 16) { if (glance() || !canStand(x, y)) continue; let c = 0; for (const [px, py] of pts) if (dist(px, py, x, y) < 100) c++; if (!best || c > best.c) best = { x, y, c }; } return best; };
    // Where keg throwers walk, nobody stands within a keg of another: the strongest pick first, each the ground that sees most road (and flight line) not yet watched. After a loss they look to the flight line more, as a player would.
    const keggers = () => S.nextQueue?.some(q => q.traits.includes('keg'));
    const apart = () => { const T = S.towers, pts = [], seen = []; for (const t of T) t.x = t.y = -999; for (let d = 0; d < S.path.total; d += 14) pts.push(posAt(d)); const [ax, ay] = posAt(0), [bx, by] = posAt(S.path.total); const air = 60 * (1 + (tries[G.phase + ':' + S.regionIdx] || 0)); for (let i = 0; i <= air; i++) pts.push([ax + (bx - ax) * i / air, ay + (by - ay) * i / air]);
      for (const t of [...T].sort((a, b) => dps(towerStats(b, true)) - dps(towerStats(a, true)))) { const r = towerStats(t, true).range; let b = null; for (let x = 24; x <= W - 24; x += 16) for (let y = 24; y <= H - 24; y += 16) { if (glance() || !canStand(x, y, t) || T.some(o => o !== t && dist(o.x, o.y, x, y) <= TRAITS.keg.r + 5)) continue; let q = 0; pts.forEach((p, i) => { if (dist(p[0], p[1], x, y) < r) q += 1 / (1 + (seen[i] || 0)); }); if (!b || q > b.q) b = { x, y, q }; }
        if (b) { t.x = b.x; t.y = b.y; pts.forEach((p, i) => { if (dist(p[0], p[1], b.x, b.y) < r) seen[i] = (seen[i] || 0) + 1; }); } else { const p = spot(); if (p) [t.x, t.y] = [p.x, p.y]; } } };
    let at = '', chords = 0;
    const spend = () => {
      const key = G.phase + ':' + S.regionIdx + ':' + S.towers.length; if (key !== at) { at = key; if (prof.stay) ; else if ((prof.apart || learnt) && keggers()) apart(); else for (const t of S.towers) { const x = t.x, y = t.y; t.x = t.y = -999; const p = spot(); [t.x, t.y] = p ? [p.x, p.y] : [x, y]; } }
      for (let guard = 0; guard < 300; guard++) { shut();
        for (const t of S.towers) { if (ascReady(t)) { ascend(t); shut(); } for (const r of [SPECIES[t.sp].routes[0], SPECIES[t.sp].routes[2]]) while (canBuyNode(t, r)) buyNode(t, r); }
        const next = !G.year.hold && YEAR_ORDER.filter(sp => !yearPosted(sp)).sort((a, b) => placeCost(a) - placeCost(b))[0];
        if (next && S.gold >= placeCost(next)) { G.build = next; const p = spot(); if (p && tryPlace(p.x, p.y)) continue; }
        if (next && S.wave > 1 && S.towers.some(t => t.level > 3)) break;
        if (prof.chord && chordsOpen()) { let best = null; for (const a of S.towers) for (const b of S.towers) if (canFuse(a, b) && S.gold >= fuseCost(a, b)) for (const k of chordGives(a, b)) { const v = dps(towerStats(chordAfter(a, k))) / dps(towerStats(a)); if (!best || (prof.sloppy ? v > 1.05 && dice() < .3 : v > best.v)) best = { a, b, k, v }; } if (best && best.v > 1.05) { doChord(best.a, best.b, best.k); shut(); chords++; continue; } }
        const up = S.towers.filter(t => t.level < levelCap(t)).sort((a, b) => upCost(a) - upCost(b))[0]; if (up && S.gold >= upCost(up)) { train(up); shut(); continue; }
        break; } };
    // One stone per hero, the strongest first, where it reaches the most road that no stone has yet.
    const stones = () => { if (S.regionIdx < 2 || !runesOpen() || S.stand) return; while (S.runes.length < runeMax() && S.gold >= fortCost('rune')) { const n = runeLinks().size; let b = null;
      for (let x = 20; x < W; x += 14) for (let y = 40; y < H; y += 14) { if (runeBad(x, y)) continue; const f = newRune(x, y), L = runeLinks([...S.runes, f]); if (L.size <= n || !L.get(f)) continue; let q = 0; for (let d = 0; d < S.path.total; d += 12) { const [px, py] = posAt(d); if (dist(px, py, f.rx, f.ry) < RUNE.r && !S.runes.some(o => dist(px, py, o.rx, o.ry) < RUNE.r)) q++; } q *= dps(towerStats(L.get(f))); if (!b || q > b.q) b = { x, y, q }; }
      if (!b || !tryRune(b.x, b.y)) break; } };
    const cast = () => { const PW = powersNow(); for (const k of Object.keys(PW)) { if (S.cd[k] > 0 || S.noPowers) continue; let best = null; for (const e of S.enemies) { const n = S.enemies.filter(o => dist(o.x, o.y, e.x, e.y) < PW[k].r).length; if (!best || n > best.n) best = { e, n }; } if (best && (best.n >= (prof.sloppy ? 8 : 4) || best.e.role === 'boss')) castPower(k, best.e.x, best.e.y); } };
    const rows = [], jobs = [], tries = {}, bad = []; let leaks = {}; on('leak', ({ e }) => { const q = [e.role, ...(e.traits || [])].join('+'); leaks[q] = (leaks[q] || 0) + 1; }); let stuck = '', loops = 0, shown = 0;
    for (; loops < 2500 && G.phase <= books; loops++) { shut(); const k = G.phase + ':' + S.regionIdx;
      if (S.state === 'lost') { tries[k] = (tries[k] || 0) + 1; at = ''; if (prof.sloppy && keggers()) learnt = true; bad.push(`${k} w${S.wave}: ${Object.entries(leaks).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([q, n]) => n + ' ' + q).join(', ')}`); leaks = {}; if (tries[k] > 4) { stuck = k; break; } $('bWave').click(); shut(); continue; }
      if (S.state === 'cleared' || S.state === 'world') { rows.push({ k, name: S.region.name, lives: S.lives, gold: Math.floor(S.gold), sig: G.sigils | 0, who: S.towers.map(t => `${t.look.name} ${t.level}${t.cls.length > 1 ? 'x' + t.cls.length : ''}`).join(', '), tries: tries[k] || 0 });
        if (quests) for (const q of questFresh()) { if (!heroWho(q.id)) continue; const run = S; startQuest(q.id); let lost = 0; for (;;) { for (const t of S.towers) { t.x = t.y = -999; } for (const t of S.towers) { const p = spot(); if (p) [t.x, t.y] = [p.x, p.y]; }
            while (S.state === 'play') { startWave(); for (let n = 0; S.waveActive && S.state === 'play' && n < 12000; n++) { update(1 / 30); if (prof.powers) cast(); } update(1 / 30); } if (S.state === 'lost' && ++lost < 4) { SIDE.quest.retry(); continue; } break; }
          jobs.push(`${q.id} at ${k}: ${S.state} with ${S.lives} lives, ${lost} losses`); leaveQuest(); leaveHome(); shut(); }
        leaks = {}; const was = k; marchOn(); shut(); if (G.phase + ':' + S.regionIdx === was) { stuck = 'no way on from ' + was; break; } continue; }
      if (S.nextQueue.length) for (const q of S.nextQueue) if (!FACTIONS[G.faction].units[q.role]) { stuck = 'no unit ' + q.role; break; }
      spend(); if (prof.stones) stones(); S.paused = false; startWave(); let n = 0; for (; S.waveActive && S.state === 'play' && n < 30 * 400; n++) { update(1 / 30); if (panels) shut(); if (prof.powers) cast(); }
      update(1 / 30); if (n >= 12000) { stuck = 'wave never ends at ' + k; break; } }
    const y = G.year; return { rows, jobs, bad, stuck, chords, said, end: G.phase, story: { ...y.p, ...G.story?.p }, fallen: y.fallen?.name, guest: y.guest };
  }, { prof: PROFILES[name], books, seed, from, quests: process.env.QUESTS !== '0' });
  await browser.close(); return { ...res, errors };
}
module.exports = { play };
if (require.main === module) (async () => {
  const a = process.argv.slice(2), names = a.filter(x => PROFILES[x]), books = +(a.find(x => /^[1-3]$/.test(x)) || 3), from = +(process.env.FROM || 1), jobs = (names.length ? names : ['casual', 'chords']).flatMap(n => SEEDS.map(seed => ({ n, seed }))); let i = 0, failed = 0, short = 0;
  await Promise.all(Array.from({ length: Math.max(2, require('os').cpus().length) }, async () => { for (let j; (j = jobs[i++]);) j.r = await play(j.n, books, j.seed, from); }));
  for (const { n, seed, r } of jobs) { console.log(`\n${n} (seed ${seed}): ${r.rows.length} regions, chords ${r.chords}, ${r.bad.length} losses${r.bad.length ? ` (${r.bad.join(', ')})` : ''}${r.stuck ? `, STUCK ${r.stuck}` : ''}; gave up ${r.fallen}, guest ${r.guest}, ${JSON.stringify(r.story)}`);
    for (const w of r.rows) console.log(`  ${w.k.padEnd(4)} ${w.name.padEnd(20)} lives ${String(w.lives).padStart(2)} gold ${String(w.gold).padStart(6)} sigils ${w.sig} retries ${w.tries}  ${w.who}`);
    if (r.jobs.length) console.log('  quests: ' + r.jobs.join(' · '));
    if (r.errors.length) { failed++; console.log('  ERRORS', r.errors.slice(0, 3).join('\n')); } if (n === 'chords' && (r.stuck || r.rows.length < (books - from + 1) * 10)) short++; if (process.env.SAID) console.log(r.said.join('\n')); }
  console.log(`\n${short} chords runs did not reach the end (at most 1 in 5 may)`); process.exit(failed || short > SEEDS.length / 5 ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
