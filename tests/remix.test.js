// Remixed maps (F41): each phase plays its own set of roads, every map is fair ground, and a region under way never changes its road.
const { run, newRun, check } = require('./lib');

run('remix', async ({ page }) => {
  await newRun(page);

  const bad = await page.evaluate(() => MAPS.flatMap((_, m) => REGIONS.flatMap((_, i) => {
    loadRegion(i, null, m); const r = S.region, out = [], no = w => out.push(`map ${m} ${r.name}: ${w}`), h = r.hazards || {};
    const [[sx, sy]] = r.path; if (!(sx < 0 && sy > 0 && sy < H) && !(sy < 0 && sx > 0 && sx < W)) no(`foes come in at ${sx},${sy}, not from the top or the left`);
    if (S.path.total < 1700 || S.path.total > 2000) no('road length ' + S.path.total);
    for (const b of h.blocks || []) { if (!HAZARD_KINDS[b.kind]) no('kind ' + b.kind);
      for (let a = 0; a < 32; a++) if (onPath(b.x + Math.cos(a / 16 * Math.PI) * b.rx, b.y + Math.sin(a / 16 * Math.PI) * b.ry, 20)) { no(`${b.kind} on the road`); break; } }
    for (const t of r.terrain) if (t.kind === 'thicket' ? onPath(t.x, t.y, 22 + t.r) : !canStand(t.x, t.y)) no(`${t.kind} at ${t.x},${t.y}`);
    for (const f of h.fog || []) if (!onPath(f.x, f.y, 20)) no('fog off the road');
    if (h.slides && !SLIDE_KINDS[h.slides.kind || 'rock']) no('slide kind');
    if (m % 2) for (const [x, y] of h.slides?.spots || []) if (!canStand(x, y)) no(`slide where nobody stands ${x},${y}`);
    // flying foes cut straight across: most of that line must be on the map and in reach of a hero
    let reach = 0; const [ax, ay] = posAt(0), [bx, by] = posAt(S.path.total);
    for (let k = 0; k <= 40; k++) { const x = ax + (bx - ax) * k / 40, y = ay + (by - ay) * k / 40; if (x > 40 && x < W - 40 && y > 0 && y < H) reach++; }
    if (m % 2 && (reach < 30 || dist(ax, ay, bx, by) < 500)) no(`flyers skirt the map (${reach}/41)`);
    return out; })));
  check(bad.length === 0, 'every map of every phase is well formed ' + bad.join('; '));

  const kinds = await page.evaluate(() => ({ all: REGIONS.every(r => REMIXES[r.name]?.path && REMIXES[r.name].place && REMIX_ART[r.name]), stray: Object.keys(REMIXES).length === REGIONS.length,
    roads: new Set(MAPS.map((_, m) => JSON.stringify(regionMap(0, m).path))).size, same: regionMap(0, 0) === REGIONS[0],
    twice: REGIONS.every(r => JSON.stringify(flipRegion(flipRegion(r))) === JSON.stringify(r)) }));
  check(kinds.all && kinds.stray, 'every region has a remixed road, name and colours');
  check(kinds.roads === 4 && kinds.same && kinds.twice, 'four different roads per region; Phase 1 is untouched');

  const byPhase = await page.evaluate(() => { const out = [1, 2, 3, 4, 5].map(p => { G.phase = p; loadRegion(2); return S.map; }); G.phase = 1; return out; });
  check(byPhase.join() === '0,1,2,3,0', 'phases cycle through the maps');

  // into Phase 2: the new road, and heroes on legal ground
  const p2 = await page.evaluate(() => { G.phase = 1; loadRegion(9); S.gold = 999; tryPlace(200, 340); tryPlace(300, 600); const n = S.towers.length; S.state = 'world'; marchOn();
    return { n, phase: G.phase, map: S.map, place: S.region.place, heroes: S.towers.length, ok: S.towers.every(t => canStand(t.x, t.y, t)) }; });
  check(p2.phase === 2 && p2.map === 1 && p2.place === 'The Old Mill Road', 'Phase 2 opens on a remixed map');
  check(p2.n > 0 && p2.heroes === p2.n && p2.ok, 'heroes march along and stand on legal ground');
  await page.evaluate(() => { closeModal(); G.needFaction = G.needMutator = false; G.mutator = 'hardy'; openWorldMap(); });
  check(/The Old Mill Road/.test(await page.textContent('#wmInfo')), 'the realm map names the new road');
  await page.click('.wm .stop[data-i="8"]');
  check(/The Broken Stair/.test(await page.textContent('#wmInfo')), '...and the ones ahead');

  // saves
  const s = await page.evaluate(() => {
    closeModal(); const out = {}; saveGame(); const raw = JSON.parse(localStorage.getItem(SAVE_KEY)); out.saved = raw.S.map; hydrate(structuredClone(raw)); out.back = S.map;
    // a Phase 2 save from before the remixes: heroes, forts and road stay as they were until the region is done
    const old = structuredClone(raw); delete old.S.map; old.S.regionIdx = 2; old.S.wave = 4; Object.assign(old.S.towers[0], { x: 200, y: 170 }); old.S.towers.length = 1;
    old.S.forts = [{ k: 'spikes', x: 200, y: 90, d: 300, cost: 90, uses: 5 }];
    hydrate(old); const road = JSON.stringify(S.region.path) === JSON.stringify(REGIONS[2].path);
    out.old = S.map === 0 && road && S.wave === 4 && S.towers[0].x === 200 && S.towers[0].y === 170 && S.forts.length === 1;
    saveGame(); loadSave(); out.again = S.map;
    S.state = 'lost'; $('bWave').onclick(); out.retry = S.map;
    S.state = 'cleared'; S.afterClear = { gold: 1, sigils: 0, towers: S.towers.map(saveTower) }; startHeroic(); out.heroic = S.map; endHeroic(); out.fellBack = S.map;
    marchOn(); out.next = [S.regionIdx, S.map]; return out; });
  check(s.saved === 1 && s.back === 1, 'the map is saved with the run');
  check(s.old, 'an older Phase 2 save finishes its region on the road it started');
  check(s.again === 0 && s.retry === 0 && s.heroic === 0 && s.fellBack === 0, '...through reload, Retry and Heroic');
  check(s.next.join() === '3,1', '...and the next region is remixed');

  const side = await page.evaluate(() => { startDaily(); const m = S.map; leaveSide(); return { m, back: S.map, phase: G.phase }; });
  check(side.m === 0 && side.back === 1 && side.phase === 2, 'side modes keep the first roads and give the campaign back its own');

  // a v3 save from when some roads came in from the right or the bottom: heroes and forts keep their place beside the road
  const turned = await page.evaluate(() => { const base = serialize(), hero = base.S.towers[0];
    const at = (regionIdx, map, hx, hy, fx, fy) => { const d = structuredClone(base), t = { ...hero, x: hx, y: hy }; d.v = 3;
      Object.assign(d.S, { regionIdx, map, wave: 3, state: 'play', heroic: false, towers: [t], forts: [{ k: 'spikes', x: fx, y: fy, d: 300, cost: 90, uses: 5 }], start: { gold: 1, sigils: 0, towers: [t] }, afterClear: null });
      hydrate(d); const h = S.towers[0], f = S.forts[0], [px, py] = posAt(f.d); return [h.x, h.y, S.start.towers[0].x, S.start.towers[0].y, f.x === px && f.y === py].join(); };
    return [at(2, 0, 200, 130, 200, 90), at(7, 0, 100, 600, 180, 560), at(0, 2, 200, 140, 200, 100), at(2, 2, 280, 130, 280, 90), at(1, 0, 200, 80, 200, 120)]; });
  check(turned.slice(0, 4).join(' ') === '280,130,280,130,true 100,120,100,120,true 280,580,280,580,true 280,590,280,590,true' && turned[4].startsWith('200,80,'), 'an older save turns with its road ' + turned.join(' '));
});
