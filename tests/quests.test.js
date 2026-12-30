// The notice board (js/quests.js): quests with the campaign's own heroes, which can be lost without cost and never touch the run except by their reward.
const { open, newRun, films, check } = require('./lib');

(async () => {
  console.log('quests');
  const { browser, page, errors } = await open({ width: 320, height: 568 });
  try {
    check(await page.evaluate(() => $('hBoard').classList.contains('hidden') && !questsOpen()), 'without a campaign the board is only painted');
    await films(page);
    const bad = await page.evaluate(() => { const bad = [], say = (id, w) => bad.push(id + ' ' + w); yearNew = { names: {} }; startYear(); while (panels) readFilm();
      for (const [id, q] of Object.entries(QUESTS)) { const T = [q.title, q.by, q.note, q.line, ...Object.values(q.chat), ...Object.values(q.kings), ...q.film.map(s => s[2])], all = T.join('\n');
        if (!YEAR_ALL[id] || !HAND_FONT[q.hand] || !HISTORY.some(p => p.id === q.page) || !KEEPSAKES[q.item.k]) say(id, 'names something unknown');
        if (q.note.length > 110) say(id, 'note ' + q.note.length); if (/dragon/i.test(all)) say(id, 'dragons'); if (/(three|four|two) (peoples?|persons)|[\u2014\u{1F300}-\u{1FAFF}*]/iu.test(all)) say(id, 'style');
        const m = regionMap(...q.road); if (!(m.path[0][0] <= 0 || m.path[0][1] <= 0)) say(id, 'foes from the wrong side ' + m.path[0]);
        for (const c of [q.chat, q.kings]) if (Object.keys(c).join() !== '1,2,3') say(id, 'a wave without a word');
        for (const f of ['goblins', 'kings']) { G.side = { mode: 'quest', id, tries: 0, at: 10, hpMult: 1, foe: f }; G.faction = f; for (let n = 1; n <= 3; n++) if (!chatRows(n).length) say(id, f + ' chat ' + n); G.side = null; } }
      G.faction = 'goblins'; return bad; });
    check(!bad.length, 'every quest has its hero, page, keepsake and words, and gives nothing away ' + bad.join(', '));

    // what hangs there
    const seen = await page.evaluate(() => { for (const sp of ['dwarf', 'elf', 'human', 'halfling']) { S.gold = 9999; G.build = sp; tryPlace(...freeSpot(200, 300)); } for (const t of S.towers) { t.level = 6; t.cls = [YEAR_ALL[t.who].cls]; }
      const L = []; for (let i = 0; i < 7; i++) { loadRegion(i, { gold: 321, towers: S.towers }); S.arrive = false; L.push(questFresh().length); } return L; });
    check(seen.join() === '0,0,0,1,2,3,4', 'a notice goes up with the story, one by one ' + seen);
    await page.evaluate(() => { closeModal(); showHome(); }); const box = await page.evaluate(() => { const r = $('hBoard').getBoundingClientRect(), b = $('hBook').getBoundingClientRect(); return [r.width, r.height, r.right <= innerWidth, r.bottom < b.top || r.left > b.right || r.bottom < $('homeUi').getBoundingClientRect().top]; });
    check(box[0] >= 44 && box[1] >= 44 && box[2] && box[3], 'the board can be tapped on a small screen ' + box);
    await page.click('#hBoard'); check(await page.evaluate(() => document.querySelectorAll('.qbNote[data-id]').length === 4 && $('card').scrollWidth <= $('card').clientWidth + 1), 'four notices, and nothing sticks out');
    const over = []; for (const [width, height] of [[320, 568], [360, 640], [390, 664], [430, 860]]) { await page.setViewportSize({ width, height }); await page.waitForTimeout(80); over.push(...await page.evaluate(big => { const bad = [], was = S.towers.map(t => t.look.name), done = G.year.quests; S.towers.forEach(t => t.look.name = 'Wilhelmina Thorn');
      const look = w => { const c = $('card'), r = c.getBoundingClientRect(); if (c.scrollWidth > c.clientWidth + 1) bad.push(innerWidth + ' ' + w + ' is too wide'); for (const e of c.querySelectorAll('b,small,p,h3')) { const q = e.getBoundingClientRect(); if (q.left < r.left || q.right > r.right || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push(innerWidth + ' ' + w + ': ' + e.textContent); } };
      for (const id in QUESTS) { G.year.quests = {}; openNotice(id); look(id); if (big && $('qbGo').getBoundingClientRect().bottom > $('card').getBoundingClientRect().bottom) bad.push(innerWidth + ' ' + id + ': Set out is below the edge'); G.year.quests = { [id]: 6 }; openNotice(id); look(id + ' done'); questCard(QUESTS[id], 48); look(id + ' home'); } G.year.quests = done; openBoard(); look('board'); S.towers.forEach((t, i) => t.look.name = was[i]); return bad; }, height >= 640)); }
    await page.setViewportSize({ width: 320, height: 568 }); check(!over.length, 'opened, done and home again fit on every phone, also with long names ' + over.join(' · '));

    // out and home again, lost, left: the run is as it was
    const before = await page.evaluate(() => { closeModal(); hydrate(JSON.parse(JSON.stringify(serialize()))); showHome();   // once through a save, so that what is left out of an old one is filled in
      openNotice('gerda'); const c = o => { const d = JSON.parse(o); delete d.savedAt; return JSON.stringify(d); }; window.runNow = () => c(JSON.stringify(serialize())); window.runSaved = () => c(localStorage[SAVE_KEY]); return runNow(); });
    await page.click('#qbGo');
    const there = await page.evaluate(() => { const f = S.selected = S.towers[0], g = S.gold; train(f); ascend(f); openSheet(f); updateUI(); return { q: questOn(), n: S.towers.length, same: f.level === 6 && S.gold === g, shut: $('modal').classList.contains('hidden'), off: $('bUp').disabled && $('bFuse').disabled && $('bSheet').disabled && !$('bMove').disabled, cards: Object.values(buildBtns).every(b => b.disabled), waves: wavesHere(), fuse: whyNoFuse(S.towers[0], S.towers[1]), track: $('track')?.children.length }; });
    check(there.q && there.n === 4 && there.same && there.shut && there.off && there.cards && there.waves === 3 && /home/.test(there.fuse), 'the campaign heroes go, and grow only at home ' + JSON.stringify(there));
    const roll = await page.evaluate(() => { startWave(); S.lives = 0; for (const e of S.enemies) e.hp = 1; const had = JSON.stringify(P.stats.regions); let n = 0; while (S.state === 'play' && n++ < 30000) { S.lives = Math.min(S.lives, 1); for (const t of S.towers) t.x = -900; update(1 / 30); } return { state: S.state, stats: had === JSON.stringify(P.stats.regions), losses: !G.losses, saved: runSaved() }; });
    check(roll.state === 'lost' && roll.stats && roll.losses && roll.saved === before, 'a loss counts nowhere');
    const again = await page.evaluate(() => { const a = hpScale(1); $('bWave').click(); return [S.state, S.wave, G.side.tries, hpScale(1) < a]; }); check(again.join() === 'play,0,1,true', 'it can be tried again, a little easier ' + again);
    const back = await page.evaluate(b => { leaveQuest(); const n = runNow(), i = [...n].findIndex((c, i) => c !== b[i]); return { ok: G.home && !G.side && !questDone('gerda'), same: n === b, at: n === b ? '' : n.slice(i - 60, i + 60) + ' WAS ' + b.slice(i - 60, i + 60) }; }, before); check(back.ok && back.same, 'and leaving brings the run back as it was ' + back.at);

    // won
    const win = `(() => { let n = 0; while (S.state === 'play' && n++ < 200000) { if (!S.waveActive) startWave(); update(1 / 30); S.lives = 20; for (const e of S.enemies) e.hp -= e.maxHp / 60; } return { state: S.state, wave: S.wave, boss: S.sizes?.length }; })()`;
    await page.evaluate(() => { settings.scenes = true; startQuest('jack'); }); const w = await page.evaluate(win); check(w.state === 'done' && w.wave === 3, 'three waves and it is won ' + JSON.stringify(w));
    const paid = await page.evaluate(() => { const d = JSON.parse(localStorage[SAVE_KEY]); return { q: d.G.year.quests, ins: ['towers'].map(k => d.S[k].find(t => t.who === 'jack').ins), start: d.S.start.towers.find(t => t.who === 'jack').ins, pay: G.side.pay, others: d.S.towers.filter(t => t.who !== 'jack').every(t => !t.ins), level: d.S.towers.every(t => t.level === 6) }; });
    check(paid.q.jack === 6 && paid.pay > 0 && paid.ins[0] === paid.pay && paid.start === paid.pay && paid.others && paid.level, 'the reward is saved at once, also for a retry of the region ' + JSON.stringify(paid));
    await page.waitForFunction(() => !!panels); const film = await page.evaluate(() => readFilm()); check(film.length === 4 && film.every(l => l[2] || !l[0]), 'then what they found is told, with a face for every bubble');
    check(await page.evaluate(() => /goblin coin/.test($('card').textContent) && !!$('qbHome')), 'and the keepsake is shown'); await page.click('#qbHome');
    const home1 = await page.evaluate(() => { const j = heroWho('jack'), p = portraitSVG(j), q = G.year.quests; G.year.quests = {}; const o = portraitSVG(j); G.year.quests = q; return { home: G.home, gold: S.gold, wears: p !== o, keep: keepOf(j), page: historyPages().find(p => p.id === 'peace').known.some(k => /goblin baker/.test(k[2])), fresh: historyFresh().some(p => p.id === 'peace'), left: questFresh().length }; });
    check(home1.home && home1.gold === 321 && home1.wears && home1.keep === 'coin' && home1.page && home1.fresh && home1.left === 3, 'Jack wears the coin, and the history book has a new line ' + JSON.stringify(home1));
    await page.reload(); await page.waitForTimeout(200); check(await page.evaluate(() => questDone('jack') && keepOf(heroWho('jack')) === 'coin' && cleanQuests({ jack: 'x', nobody: 3, puck: 99 }).puck === 10 && Object.keys(cleanQuests({ jack: 'x', nobody: 3 })).length === 0), 'it is all there after a reload, and a broken save is cleaned');

    // with the kings' soldiers, from inside a wave, and once the book is over
    const late = await page.evaluate(() => { settings.scenes = false; loadRegion(8, { gold: 50, towers: S.towers }); S.arrive = false; G.story.p.side = 'a'; loadRegion(8, { gold: 50, towers: S.towers }); S.arrive = false; const f = G.faction; startWave(); for (let i = 0; i < 90; i++) update(1 / 30); showHome(); startQuest('puck'); const q = G.faction, m = S.region.name; leaveQuest(); return { f, q, m, wave: S.wave, active: S.waveActive, region: S.regionIdx }; });
    check(late.f === 'kings' && late.q === 'kings' && late.wave === 0 && !late.active && late.region === 8, 'a quest can start from inside a wave, against whoever the foe is by then ' + JSON.stringify(late));
    check(await page.evaluate(() => { G.phase = 2; const L = questList().map(q => q.id).join(); G.phase = 1; return L === 'jack'; }), 'in Book Two only the finished ones still hang there');

    const old = await open(); await newRun(old.page); await old.page.evaluate(() => showHome());
    check(await old.page.evaluate(() => $('hBoard').classList.contains('hidden') && !home.quests), 'a run from before this story keeps the painted board'); await old.browser.close();
    check(!errors.length, 'no page errors ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
