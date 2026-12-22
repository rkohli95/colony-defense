// The realm: ten regions that are legal to play, the realm map, strongholds, and saves from the old 4-region realm.
const { open, newRun, check } = require('./lib');

const hero = { x: 240, y: 180, sp: 'dwarf', cls: ['fighter'], abil: [], level: 6, rank: 1, look: {} };
const v2 = (phase, S) => JSON.stringify({ v: 2, G: { phase, faction: 'undead', speed: 1, build: 'human', sigils: 7 },
  S: { wave: 3, lives: 18, gold: 500, state: 'play', towers: [hero], forts: [{ k: 'spikes', x: 100, y: 100, d: 400, cost: 90, uses: 5 }], ...S } });

(async () => {
  console.log('realm');
  const { browser, page, errors } = await open({ width: 393, height: 700 });
  await newRun(page);

  // every region: road clear of hazards and thickets, terrain bonuses reachable, art and map data present
  const bad = await page.evaluate(() => REGIONS.flatMap((r, i) => {
    loadRegion(i); const out = [], no = w => out.push(`${r.name}: ${w}`);
    if (!REGION_ART[r.name]) no('no REGION_ART'); if (!ICONS[r.icon]) no('no icon'); if (!r.pos) no('no pos');
    for (const b of r.hazards?.blocks || []) { if (!HAZARD_KINDS[b.kind]) no('kind ' + b.kind);
      for (let a = 0; a < 32; a++) if (onPath(b.x + Math.cos(a / 16 * Math.PI) * b.rx, b.y + Math.sin(a / 16 * Math.PI) * b.ry, 20)) { no(`${b.kind} on the road`); break; } }
    for (const t of r.terrain) if (t.kind === 'thicket' ? onPath(t.x, t.y, 22 + t.r) : !canStand(t.x, t.y)) no(`${t.kind} at ${t.x},${t.y}`);
    if (S.path.total < 1700 || S.path.total > 2000) no('road length ' + S.path.total);
    return out; }));
  check(bad.length === 0, 'every region is well formed ' + bad.join('; '));
  check(await page.evaluate(() => REGIONS.length === 10 && REGIONS[9].stronghold === true), 'ten regions, the last a stronghold');
  check(await page.evaluate(() => { loadRegion(7); const t = { x: 320, y: 340, sp: 'human', cls: [], abil: [], level: 1, look: {} }, c = towerStats(t).crit; loadRegion(0); return Math.abs(c - towerStats(t).crit - 0.08) < 1e-9; }), 'region mods reach towerStats()');

  // strongholds: more sigils, tougher foes after, and a new faction pick
  const st = await page.evaluate(() => { G.phase = 1; loadRegion(3); const a = hpScale(1) / S.region.hpMult; S.state = 'cleared'; G.sigils = 0; regionCleared(); const sig = G.sigils;
    marchOn(); const picking = G.needFaction && /Quest Board/.test($('card').textContent), i = S.regionIdx, b = hpScale(1) / S.region.hpMult;
    const base = (1 + HP_PER_WAVE * 32) * HP_GROWTH ** 32; return { sh: STRONGHOLD_HP, sig, picking, i, a: a / ((1 + HP_PER_WAVE * 24) * HP_GROWTH ** 24), b: b / base }; });
  check(st.sig === 5, 'a stronghold pays 2 + 3 sigils');
  check(st.i === 4 && st.picking, 'past a stronghold the player picks the next faction');
  check(Math.abs(st.a - 1) < 1e-9 && Math.abs(st.b - st.sh) < 1e-9, `foes past a stronghold get x${st.sh} HP`);
  await page.click('#card .opt[data-k="undead"]');
  check(await page.evaluate(() => !G.needFaction && G.faction === 'undead' && S.regionIdx === 4), 'the pick is kept');
  check(await page.evaluate(() => { S.state = 'cleared'; marchOn(); return S.regionIdx === 5 && !G.needFaction && $('modal').classList.contains('hidden'); }), 'an ordinary region marches straight on');

  // the map: every stop shows, nothing is cut off, names stay clear of each other
  await page.evaluate(() => { loadRegion(2); S.state = 'cleared'; P.stars['1:0'] = 3; openWorldMap(); });
  const map = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const T = [...document.querySelectorAll('.wm text')].map(R), box = R(document.querySelector('.wmBox')), svg = R(document.querySelector('.wm')), btn = ['wmGo', 'wmCamp'].map($);
    return { stops: document.querySelectorAll('.wm .stop').length, over: T.some((a, i) => T.some((b, j) => j > i + 1 && hit(a, b))), out: T.some(t => t.left < svg.left || t.right > svg.right),
      cut: btn.some(b => b.scrollWidth > b.clientWidth + 1 || R(b).bottom > innerHeight), go: $('wmGo').textContent, box: box.height }; });
  check(map.stops === 10 && !map.over && !map.out, 'ten stops, no name overlaps another or leaves the map');
  check(!map.cut && map.go === 'March to Emberforge Undercity', 'March and Camp buttons show in full');
  await page.click('.wm .stop[data-i="8"]');
  check(await page.evaluate(() => /Stormspire Heights/.test($('wmInfo').textContent)), 'tapping a stop tells what waits there');
  await page.setViewportSize({ width: 375, height: 560 });
  await page.evaluate(() => { closeModal(); openWorldMap(); });
  check(await page.evaluate(() => { const g = $('wmGo').getBoundingClientRect(), b = document.querySelector('.wmBox'), n = document.querySelector('.stop[data-i="3"] circle:last-of-type').getBoundingClientRect(), v = b.getBoundingClientRect();
    return g.bottom <= innerHeight && b.scrollHeight > b.clientHeight && n.top >= v.top && n.bottom <= v.bottom; }), 'a short screen scrolls the map to the next stop and keeps the buttons');

  // old saves (v2, 4 regions)
  const load = raw => page.evaluate(raw => { closeModal(); hydrate(JSON.parse(raw)); const t = S.towers[0];
    return { phase: G.phase, i: S.regionIdx, wave: S.wave, gold: S.gold, state: S.state, forts: S.forts.length, sigils: G.sigils, gw: globalWave(1), ok: canStand(t.x, t.y, t), rank: t.rank }; }, raw);
  const a = await load(v2(1, { regionIdx: 1 }));
  check(a.phase === 1 && a.i === 1 && a.wave === 3 && a.forts === 1 && a.gold === 500 && a.sigils === 7 && a.rank === 1, 'a Phase 1 save is unchanged');
  const b = await load(v2(2, { regionIdx: 2 }));
  check(b.phase === 1 && b.i === 6 && b.gw === 49 && b.ok && b.forts === 0 && b.gold === 590, 'old Phase 2 region 3 becomes region 7, forts refunded, heroes on legal ground');
  const c = await load(v2(1, { regionIdx: 3, state: 'world', wave: 8 }));
  check(c.i === 3 && c.state === 'cleared', 'a finished old world can march on to region 5');
  const d = await load(v2(3, { regionIdx: 1, state: 'cleared', wave: 8 }));
  check(d.phase === 1 && d.i === 9 && d.state === 'world', 'old region 10 lands on the last stop');
  check(errors.length === 0, 'no page errors ' + errors.join(' | '));
  await browser.close();

  // old profile
  const prof = { v: 1, tutorial: 999, stars: { '1:0': 3, '2:1': 2 }, laurels: { '3:3': true }, seals: { 1: true }, stats: { since: null, regions: { 'H2:0': { tries: 1, clears: 1 } } } };
  const o = await open({ storage: { 'wardens-watch:profile': JSON.stringify(prof) } });
  const p = await o.page.evaluate(() => { const pts = researchPoints(); saveProfile(); return { stars: P.stars, laurels: P.laurels, stats: Object.keys(P.stats.regions), sealed: !!P.seals[1], pts, realm: JSON.parse(localStorage.getItem(PROFILE_KEY)).realm }; });
  check(p.stars['1:0'] === 3 && p.stars['1:5'] === 2 && p.laurels['2:1'] && p.stats[0] === 'H1:4', 'stars, laurels and stats move to the new realm');
  check(p.pts === 5 + 1 + 2 && !p.sealed && p.realm === 10, 'an old seal keeps its 2 points and the longer phase can be sealed anew');
  await o.page.reload(); await o.page.waitForTimeout(150);
  check(await o.page.evaluate(() => P.stars['1:5'] === 2 && researchPoints() === 8), 'the move happens once');
  await o.browser.close();
})().catch(e => { console.error(e.message || e); process.exit(1); });
