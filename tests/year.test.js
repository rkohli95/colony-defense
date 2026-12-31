// "The Thousandth Year" (js/year.js): a new game begins at the feast, one hero learns and both stay, the books follow each other,
// and a run saved before the story goes on under its own rules.
const { open, newRun, tapWorld, films, sim, check } = require('./lib'), { play } = require('./year-balance');

(async () => {
  console.log('year');
  const { browser, page, errors } = await open({ width: 390, height: 844, scenes: true });
  try {
    await films(page);
    await page.click('#hPlay');
    const start = await page.evaluate(() => readFilm()); check(start.some(l => /thousand years ago/i.test(l[1])) && !start.some(l => l[0] === '!'), 'a new game opens on the feast');
    check(await page.evaluate(() => nameRowOpen() && $('yrRow').querySelectorAll('input').length === 4), 'then the four heroes, each with a name');
    await page.fill('#yrRow input[data-id="brokk"]', '<b>Bo"&'); await page.fill('#yrRow input[data-id="puck"]', 'Wren'); await page.fill('#yrRow input[data-id="gerda"]', '  ');
    await page.click('#yrRow .go');
    check(await page.evaluate(() => drillOn() && S.region.name === 'The Ring' && yearName('brokk') === 'bBo' && yearName('puck') === 'Wren' && yearName('gerda') === 'Gerda'), 'names are cleaned, an empty one goes back to the first');
    check(!await page.evaluate(() => localStorage.getItem(SAVE_KEY)), 'nothing is saved over an older run until the story starts');
    await page.waitForTimeout(80); await page.click('#build [data-sp="dwarf"]'); await tapWorld(page, 170, 340); await page.waitForTimeout(60); await page.click('#build [data-sp="elf"]'); await tapWorld(page, 310, 340); await page.waitForTimeout(60);
    check(await page.evaluate(() => S.towers.map(t => t.who).join() === 'brokk,puck'), 'the drill: two heroes in the ring');
    await page.click('#bWave'); await page.evaluate(() => { for (let i = 0; i < 9000 && S.waveActive; i++) update(1 / 60); }); await page.waitForTimeout(60); await page.click('#bWave'); await page.evaluate(() => { for (let i = 0; i < 3000 && !S.big?.stopped; i++) update(1 / 60); }); await page.waitForTimeout(60);
    check(await page.evaluate(() => S.big.stopped && S.big.hp > S.big.maxHp * .9), 'the straw dragon cannot be hurt');
    await page.click('#bFuse'); check(await page.evaluate(() => !!merge && S.towers.length === 2 && heroWho('puck').cls.length === 2 && heroWho('brokk').cls.length === 1), 'the first chord: Puck learns, and both are still there');
    await page.evaluate(() => { closeMerge(); for (let i = 0; i < 200; i++) update(1 / 60); }); const chord = await page.evaluate(() => readFilm());
    check(chord.some(l => l[1].includes('in my hands') && l[0] === 'Wren'), 'the people speak under the names you gave them');
    const wall = await page.evaluate(() => { while (panels) readFilm(); return { t: G.tale, r: S.region.name, n: S.towers.length, cap: partyCap(), one: S.towers.every(t => t.cls.length === 1), gold: S.gold, cost: placeCost('dwarf') }; });
    check(wall.t === 'year' && wall.r === 'East Wall' && wall.n === 4 && wall.cap === 4 && wall.gold === 60, 'the east wall: all four are there ' + JSON.stringify(wall));

    // a run saved while heroes were still bought one by one can go on buying, and saving
    await page.evaluate(() => { S.towers = []; S.gold = 200; updateUI(); });
    await page.click('#build [data-sp="elf"]'); await tapWorld(page, 220, 200); await page.waitForTimeout(60);
    check(await page.evaluate(() => S.towers[0].who === 'puck' && S.gold < 200 && buildBtns.elf.disabled && cardSays('elf') === 'Posted'), 'a hero is paid for, and can be posted once');
    await page.evaluate(() => { S.gold = 9999; for (const sp of ['dwarf', 'human', 'halfling']) { G.build = sp; tryPlace(...freeSpot(200, 300)); } for (const t of S.towers) t.level = 5; doChord(heroWho('gerda'), heroWho('puck')); closeMerge(); G.build = 'elf'; });
    // answers differ, words are one size, and gold can stand in for sigils
    const fair = await page.evaluate(() => { const bad = []; for (const id of YEAR_IDS) { const P = YEAR_BOOKS[id].picks; for (const k in P) { const o = Object.values(P[k].o || {}); if (!o.length) continue; const w = o.map(x => typeof x.note === 'function' ? 'who' + o.indexOf(x) : x.fx ? fxShort(x.fx, true) : x.note || ''); if (w.some(x => !x) || new Set(w).size < w.length) bad.push(id + ' ' + k + ': ' + w.join(' | ')); } if (/\*\w/.test(JSON.stringify(YEAR_BOOKS[id]))) bad.push(id + ' has a marked word'); if (/n: [^\n]*\b(two|three|four|five) (people|peoples|strangers)\b/i.test(JSON.stringify(YEAR_BOOKS[id]).replaceAll('\\n', '\n'))) bad.push(id + ' does not say which people'); }
      if (new Set(Lettering.set('A tree had grown up / around one of the hollows. / Jack counted its rings.', { x: 14, y: 100, w: 365, h: 230 }, 'goblins', 1).words.map(w => w.z)).size !== 1) bad.push('sizes'); return bad; });
    check(!fair.length, 'every answer has its own effect, and the narrator does not shout ' + fair.join('\n'));
    const buy = await page.evaluate(() => { const t = heroWho('gerda'), was = [G.sigils, S.gold, t.level], fx = G.story.fx; t.level = 6; G.sigils = 1; S.gold = 549; const o = { no: !ascReady(t), cost: ascGold(t) }; S.gold = 600; o.yes = ascReady(t) && ascend(t) && t.rank === 1 && G.sigils === 0 && S.gold === 50 && t.bought === 1 && sigilsSpent(t) === 1 && sigilPrice(1) === 400; closeMerge(); saveGame(); o.kept = JSON.parse(localStorage.getItem(SAVE_KEY)).S.towers.find(x => x.who === 'gerda').bought === 1;
      applyFx({ hp: .9, n: 2 }); const f = G.story.fx.at(-1); o.fx = f.at === taleAt() + 1 && f.n === 2; G.story.fx = []; t.rank = 0; t.sig = 0; delete t.bought; [G.sigils, S.gold, t.level] = was; return o; });
    check(buy.no && buy.cost === 550 && buy.yes && buy.kept && buy.fx, 'a missing sigil can be paid in gold, and the next one costs more ' + JSON.stringify(buy));
    // no hero covers the map alone: the strongest reach at Lv14 stays under half its width, and older runs keep their range
    const far = await page.evaluate(() => { const t = { ...heroWho('puck'), level: 14, rank: 2, cls: ['fighter', 'sorcerer'], skip: [...S.towers] }, now = towerStats(t).range, tale = G.tale; G.tale = null; const old = towerStats(t).range; G.tale = tale; return [now, old]; });
    check(far[0] < 240 && far[1] > far[0] * 1.2, 'one hero does not cover the map ' + far.map(Math.round));
    // the hero you picked is the one who learns, one ability at a time
    const pick = await page.evaluate(() => { const g = heroWho('gerda'), k = heroWho('puck'), b = heroWho('brokk'), keep = S.towers.map(t => [t, [...t.cls], t.perk]), o = {}; k.cls = ['fighter', 'sorcerer']; g.cls = ['druid'];
      for (const t of S.towers) t.level = 8; chordPartners(b); o.title = $('card').textContent.includes(`What should ${b.look.name} learn?`); o.cards = $('card').querySelectorAll('.chOpt').length;
      $('card').querySelector('.chOpt').click(); o.sw = $('card').querySelectorAll('.mcH, .mcRow').length; o.go = $('mcGo').textContent; const n = b.cls.length, others = S.towers.filter(t => t !== b).map(t => t.cls.join()).join('|');
      $('mcGo').click(); o.one = b.cls.length === n + 1 && S.towers.filter(t => t !== b).map(t => t.cls.join()).join('|') === others; closeMerge();
      openMergeCard(g, k); o.two = $('card').querySelectorAll('.chOpt').length; closeModal(); b.cls = ['fighter']; const was = k.cls.join(); openMergeCard(b, k); o.drag = $('card').querySelector('.mrgName').textContent.includes(b.look.name); $('mcGo').click(); o.drag = o.drag && b.cls.join() === 'fighter,sorcerer' && k.cls.join() === was; closeMerge();
      b.cls = ['fighter']; o.no = !canFuse(k, b) && canFuse(b, k); openMergeCard(k, b); o.no = o.no && $('modal').classList.contains('hidden'); for (const [t, c, p] of keep) { t.cls = c; t.perk = p; t.level = 5; } return o; });
    check(pick.title && pick.cards >= 3 && pick.one && !pick.sw, 'Chord asks what the selected hero should learn, and gives them that one ability ' + JSON.stringify(pick));
    check(pick.drag && pick.two === 2 && pick.no, 'the hero you drag learns from the one you drop them on, never the other way round');
    check(await page.evaluate(() => S.towers.length === 4 && heroWho('gerda').cls.length === 2 && heroWho('puck').cls.length === 1 && !heroWho('jack') === false && !canFuse(heroWho('puck'), heroWho('puck'))), 'a chord on the road works like the one in the ring');
    check(await page.evaluate(() => { const n = S.towers.length, g = S.gold; tryPlace(...freeSpot(100, 400)); return S.towers.length === n && S.gold === g; }), 'nobody is posted twice');
    await page.evaluate(() => { G.story.p.hoshi = 'a'; heroWho('jack').look.name = 'Jo'; saveGame(); }); await page.reload(); await page.waitForTimeout(150);
    check(await page.evaluate(() => G.tale === 'year' && G.started && heroWho('gerda').cls.length === 2 && yearName('jack') === 'Jo' && yearName('puck') === 'Wren' && G.story.p.hoshi === 'a' && S.region.name === 'East Wall'), 'names, chords and choices come back after a reload');

    // the bridge
    await films(page); await page.evaluate(() => { leaveHome(); while (panels) readFilm(); G.story.p.side = 'b'; for (const t of S.towers) t.level = 12; heroWho('gerda').rank = 2; heroWho('jack').rank = 1; loadRegion(9, carryOver()); S.arrive = false; S.wave = 6; S.paused = false; update(1 / 60); });
    const two = await page.evaluate(() => { const L = readFilm(B => { window.offered = B.map(b => b.textContent.trim()); return 1; }); return { L: L.length, two: G.year.two, offered, fell: G.year.fallen?.id, old: G.year.old.map(o => o.id), on: S.towers.map(t => t.who), hold: G.year.hold }; });
    check(two.two.join() === 'gerda,jack' && two.fell === 'jack' && two.on.join() === 'jack' && two.old.length === 3 && two.hold.mul > 1, 'the two who grew most offer, the one you pick holds the bridge alone ' + JSON.stringify(two));
    // the stand: it can't be won and can't be lost, and it ends in the film
    const stand = await page.evaluate(() => { const o = { down: 0, most: 0, low: 9 }, t = S.towers[0]; S.lives = 9; t.level = 14; t.rank = 2; t.cls = Object.keys(CLASSES).sort(); startWave(); o.cards = cardShut('elf');
      let left = yearPeople(); for (let i = 0; i < 9000 && S.stand; i++) { update(1 / 60); if (!S.stand) break; o.most = Math.max(o.most, S.enemies.length); if (yearPeople() > left) o.back = true; if (S.stand.up && !S.stand.end && Math.abs(1 - t.hurt / heroHp(t) - yearPeople() / BRIDGE.people) > .01) o.off = (o.off || 0) + 1; if (S.stand.end) o.out = t.downT > 0 && t.hurt >= heroHp(t); left = yearPeople(); if (S.stand.down) { o.down++; standUp(); } if (i === 1200) { saveGame(); o.kept = JSON.parse(localStorage.getItem(SAVE_KEY)).S.wave; } }
      o.left = left; o.lives = S.lives; o.state = S.state; o.on = S.towers.length; o.stars = S.result; o.film = !!panels; o.L = panels ? readFilm() : []; o.hero = G.year.fallen.id; return o; });
    check(stand.down === 1 && !stand.off && stand.out && stand.most > 20 && stand.left === 0 && !stand.back && stand.lives === 9 && stand.cards && stand.kept === 6, 'on the bridge even a Legend goes down, gets up with as much health as people are left to cross, and gives out with the last one ' + JSON.stringify({ ...stand, L: 0 }));
    check(stand.state === 'world' && stand.on === 0 && !stand.stars && stand.film && stand.L.some(l => l[0] === '*' && l[1].includes('Let go')) && stand.L.some(l => l[1].includes('let go')), 'no stars and no victory: the film comes by itself, and you let go');
    // Ibara, and a run where she had joined as an elf
    const ib = await page.evaluate(() => { const keep = S.towers, o = {}; S.towers = ['brokk', 'puck'].map((who, i) => ({ ...S.start.towers.find(t => t.who === who), level: 10 + i * 2 })); addGuest('ibara'); const t = heroWho('ibara'); o.now = [t.sp, t.cls.join(), t.level]; o.name = towerName(t); const c = upCost(t); t.level = 11; o.price = c < upCost(t) / 2; o.cheap = lateCost(t) === 1;
      const was = { ...t, sp: 'elf', level: 12, rank: 2, cls: ['druid', 'fighter', 'sorcerer', 'wizard'], pot: { deadeye: 2 }, look: { ...t.look, name: 'Ib', skin: '#7a9a4a' } }; S.towers = [S.towers[0], was]; saveGame(); const j = JSON.parse(localStorage.getItem(SAVE_KEY)); hydrate(j); const h = heroWho('ibara'); o.old = [h.sp, h.cls.length, h.level, h.pot.deadeye, h.look.name, h.look.skin !== '#7a9a4a', dps(towerStats(h)) > 0, portraitSVG(h).length > 0]; S.towers = keep; return o; }).catch(e => String(e));
    check(ib.now?.join() === 'goblin,cleric,9' && ib.name === 'Goblin Cleric' && ib.price && ib.cheap, 'Ibara joins as a goblin healer, two levels behind, and trains at half price until she has caught up ' + JSON.stringify(ib));
    check(ib.old?.join() === 'goblin,5,12,2,Ib,true,true,true', 'in an older save she becomes the goblin she is, and keeps her level, her abilities and her name');

    // the next book
    await page.evaluate(() => { P.research.drill = 1; S.waveActive = false; S.enemies = []; S.queue = []; S.state = 'world'; marchOn(); while (panels) readFilm(); }); if (await page.evaluate(() => !nameRowOpen())) await page.evaluate(() => nextBook());
    await page.click('#yrRow .go'); await page.evaluate(() => { while (panels) readFilm(); });
    const b2 = await page.evaluate(() => ({ ph: G.phase, id: G.story.id, n: S.towers.length, r: S.region.name, pw: Object.values(powersNow()).map(p => p.name), side: yearFacts().side, res: P.research.drill, foe: G.faction }));
    check(b2.ph === 2 && b2.id === 'river' && b2.n === 4 && b2.pw.length === 3 && b2.pw.some(n => n.startsWith('Wren')) && b2.side === 'b' && b2.res === 1 && b2.foe === 'undead', 'Book Two: a new four, the old ones as powers, choices and research kept ' + JSON.stringify(b2));
    await page.evaluate(() => { loadRegion(6); G.started = true; saveGame(); }); await page.reload(); await page.waitForTimeout(150);
    check(await page.evaluate(() => isFallenBoss() && bossName() === 'Jo' && yearBossUnit(FACTIONS.undead.units.boss).phases.length >= 1), 'the friend who stayed behind is the one who waits in the temple, also after a reload');

    // nothing about the runs from before
    const words = await page.evaluate(() => { const bad = [], ids = /\[(\w+)\]/g; if (/dragon/i.test(JSON.stringify([YEAR_FILM.start, YEAR_FILM.chord, YEAR_BOOKS.uninvited.ch.slice(0, 6).map(c => [c.title, c.arrive, c.chat, c.battle, c.fire]), YEAR_MAPS.uninvited.slice(0, 6)]))) bad.push('a dragon is named before map 7'); for (const [id, B] of Object.entries(YEAR_BOOKS)) { if (B.ch.length !== 10 || YEAR_MAPS[id].length !== 10) bad.push(id); if (!ICONS[B.icon]) bad.push('icon ' + B.icon); const t = JSON.stringify(B); if (/undefined|NaN|[\u{1F300}-\u{1FAFF}\u2014]/u.test(t)) bad.push(id + ' text'); } for (const id of YEAR_IDS) for (let i = 0; i < 10; i++) { const m = yearMap(i, YEAR_IDS.indexOf(id) + 1), [x, y] = m.path[0]; if (!(x < 0 || y < 0)) bad.push(id + i + ' enters from ' + [x, y]); if (!ICONS[m.icon]) bad.push(m.name + ' icon ' + m.icon); } return bad; });
    check(!words.length, 'thirty maps and chapters, every road comes in from the top or the left ' + words.join(' | '));
  } finally { await browser.close(); }
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));

  const old = await open();   // a run from before the story
  try {
    await newRun(old.page); await old.page.evaluate(() => { S.gold = 999; for (const [sp, c] of [['human', 'fighter'], ['elf', 'wizard']]) { G.build = sp; tryPlace(...freeSpot(200, 300)); const t = S.towers.at(-1); t.cls = [c]; t.level = 5; } saveGame(); const o = JSON.parse(localStorage.getItem(SAVE_KEY)); delete o.g?.tale; delete o.g?.year; delete o.tale; delete o.year; localStorage.setItem(SAVE_KEY, JSON.stringify(o)); });
    await old.page.reload(); await old.page.waitForTimeout(150);
    check(await old.page.evaluate(() => { leaveHome(); const r = G.tale === null && !yearOn() && S.region.name === REGIONS[0].name && partyCap() === PARTY.base && S.towers.length === 2; tryFuse(S.towers[0], S.towers[1]); return r && S.towers.length === 1 && S.towers[0].cls.length === 2; }), 'a run from before the story keeps its road, its party and its merging');
    if (old.errors.length) throw new Error('page errors: ' + old.errors.join(' | '));
  } finally { await old.browser.close(); }

  process.env.TRY = 'for (const L of Object.values(YEAR_HP)) for (const r of L) r[1] *= .5';   // this is about the story; how hard it is, tests/year-balance.js measures
  const run = await play('chords', 3, 2); check(!run.errors.length && run.rows.length === 30 && run.end === 4 && !run.stuck, `a bot plays all three books to the end (${run.rows.length} regions, ${run.bad.length} losses) ${run.stuck} ${run.errors.join(' ')}`);
})().catch(e => { console.error(e); process.exit(1); });
