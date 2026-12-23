// Campaign stories: which one is dealt, how heroes are cast, the campfire talk after a region, choices and their effects,
// saving in the middle of one, endings, and the setting. Every line of all nine stories is played through, with every option.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('story');
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  const at = id => page.evaluate(id => $(id).textContent, id);
  const talking = () => page.evaluate(() => !!talk && !$('talk').classList.contains('hidden'));
  // Helpers inside the page: a party, and a reader that plays one campfire to its end.
  const helpers = () => page.evaluate(() => {
    window.party = (n = 4) => { const sp = ['human', 'elf', 'dwarf', 'halfling'], nm = ['Mira', 'Talis', 'Durna', 'Pip'];
      S.gold = 99999; for (let i = 0; i < n; i++) { G.build = sp[i]; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y); S.towers.at(-1).look.name = nm[i]; }
      cancelMode(true); return S.towers; };
    window.read = choose => { const out = []; let n = 0;
      while (talk && n++ < 200) { out.push([$('tkName').textContent, $('tkText').textContent, $('tkFace').innerHTML.length]); talk.T += 1; const B = [...$('tkPick').querySelectorAll('button[data-i]')];
        if (B.length) { out.push(['*', B.map(b => b.textContent).join(' | '), 1]); B[Math.min(B.length - 1, choose(B, $('tkText').textContent))].click(); } else talkTap(); }
      if (talk) out.push(['!', 'never ends', 0]); return out; };
    window.deal = (id, phase = 1) => { P.tales = {}; const L = storiesOf(STORIES[id].foe); for (const k of L.slice(0, L.indexOf(id))) P.tales[k] = { n: 1, p: {} };
      G.phase = phase; G.faction = STORIES[id].foe; G.story = null; G.told = ''; G.mutator = null; G.needFaction = G.needMutator = false; };
    window.stage = i => { const c = S.towers.length ? carryOver() : undefined; loadRegion(i, c); beginStory(); };
  });
  try {
    // the first region of a new campaign
    await newRun(page); await helpers();
    check(await page.evaluate(() => G.story?.id === 'nib' && storyNow().foe === 'goblins'), 'a new goblin campaign is dealt the lightest goblin story');
    check(await page.evaluate(() => scene.lines.length > 0 && scene.lines.every(l => l.who !== 'hero')), 'the arrival scene speaks its lines, with no hero to speak yet');
    await page.evaluate(() => { closeScene(); P.tutorial = 999; party(4); S.towers[1].renown = 50; S.towers[2].downs = 3; castParty(); });
    check(await page.evaluate(() => castHero('captain').look.name === 'Talis' && castHero('shield').look.name === 'Durna' && castHero('recruit').look.name === 'Pip' && castHero('sworn').look.name === 'Mira'), 'parts go to the most renowned, the most knocked down and the newest');

    // the campfire opens by itself after the region, and pays Insight once
    await page.evaluate(() => { S.state = 'cleared'; S.result = { t: 0, reg: 0 }; talkStep(0.1); });
    check(!(await talking()), 'the stars are shown before the campfire');
    await page.evaluate(() => { S.result.t = 5; S.selected = null; talkStep(0.1); });
    check(await talking() && await page.evaluate(() => S.paused), 'then the campfire opens over the paused map');
    const ins = await page.evaluate(() => { while (!talk.pick) { talk.T += 1; talkTap(); } return { sum: S.towers.reduce((a, t) => a + (t.ins || 0), 0), n: $('tkPick').children.length, who: $('tkName').textContent, me: talk.hero.ins || 0 }; });
    check(ins.n === 2 && ['Mira', 'Talis', 'Durna', 'Pip'].includes(ins.who), 'a hero asks you something and you have two answers');
    await page.evaluate(() => { talk.T = talk.at; $('tkPick').children[0].click(); }); check(await page.evaluate(() => !!talk.pick), 'a double tap does not answer for you');
    await page.evaluate(() => { talk.T += 1; }); await page.click('#tkPick button');
    const gain = await page.evaluate(b => S.towers.reduce((a, t) => a + (t.ins || 0), 0) - b, ins.sum);
    check(gain === 8 || gain === 12, 'the answer gives Insight to that hero or to everyone (' + gain + ')');
    check(await page.evaluate(() => { const saved = JSON.parse(localStorage.getItem('wardens-watch:save:v1')); return saved.G.told === '0' && saved.G.story.id === 'nib'; }), 'and is saved at once, so it cannot be asked twice');
    await page.evaluate(() => read(() => 0));
    check(!(await talking()) && await page.evaluate(() => { talkStep(9); S.result.t = 99; talkStep(9); return !talk; }), 'it does not come back');

    // March on goes through a campfire that was not read yet
    await page.evaluate(() => { G.told = ''; marchOn(); }); check(await talking(), 'March on stops at the campfire first');
    await page.evaluate(() => read(() => 1)); check(await page.evaluate(() => S.regionIdx === 1 && !!scene), 'and then marches');
    await page.evaluate(() => closeScene());

    // every story, first and last option at every choice, from arrival to ending
    const all = await page.evaluate(() => { const bad = [], seen = {}; let lines = 0;
      for (const id of Object.keys(STORIES)) for (const way of [0, 1, 2]) {
        S.towers = []; deal(id); stage(0); if (G.story.id !== id) { bad.push(id + ' was not dealt'); continue; }
        party(4); const other = Object.keys(FACTIONS).find(f => f !== STORIES[id].foe);
        for (let i = 0; i < 10; i++) {
          if (i) stage(i); if (i === 4) { G.faction = other; if (bossName() === STORIES[id].bosses[4]) bad.push(id + ' villain boss in another army'); } if (i === 7) G.faction = way ? STORIES[id].foe : other;
          const L = storyIn(); if (!L?.length) bad.push(`${id} ${i} has no arrival line`);
          for (const l of L || []) { lines++; if (/\[|undefined|null/.test(l.text) || !l.text.trim() || (l.who !== 'narrator' && !l.name)) bad.push(`${id} ${i} in: ${l.name}: ${l.text}`); }
          const cast = ['captain', 'shield', 'recruit', 'sworn'].map(k => G.story.c[k]); if (new Set(cast).size < 4) bad.push(`${id} ${i} one hero has two parts`);
          if (i === 9 && (bossFoe() !== STORIES[id].foe || bossName() !== STORIES[id].bosses[9])) bad.push(id + ' final boss is not its own');
          S.state = i === 9 ? 'world' : 'cleared'; if (!talkDue()) bad.push(`${id} ${i} no campfire`);
          openTalk(); const R = read((B, q) => way); for (const [who, t, face] of R) { lines++; if (/\[|undefined|null|NaN/.test(who + t) || !t.trim() || who === '!' || (who && !face)) bad.push(`${id} ${i} out: ${who}: ${t}`); }
          if (talkDue()) bad.push(`${id} ${i} still due`);
        }
        const K = Object.keys(STORIES[id].picks); if (K.some(k => G.story.p[k] === undefined)) bad.push(`${id} picks not made: ${K.filter(k => G.story.p[k] === undefined)}`);
        if (P.tales[id]?.n !== 1 || !G.story.done) bad.push(id + ' was not finished'); if (!taleRumors().length) bad.push(id + ' leaves no rumor');
        seen[id] = JSON.stringify(P.tales[id]); }
      return { bad, lines }; });
    check(all.bad.length === 0, `all nine stories read cleanly from start to end, three ways (${all.lines} lines) ${all.bad.slice(0, 12).join('\n')}`);

    // the next phase
    check(await page.evaluate(() => { deal('foundling'); stage(0); G.phase = 2; beginStory(); return G.story.id === 'foundling' && G.story.phase === 2 && !G.story.done; }), 'a new phase deals the next unread story of that foe');

    // names and history through a merge, and a save in the middle of a story
    const kept = await page.evaluate(() => { S.towers = []; deal('rollcall'); stage(0); party(4); const [a, b] = S.towers; castParty(); G.story.c = { captain: S.towers[2].uid, shield: b.uid, recruit: S.towers[3].uid }; a.downs = 1; b.downs = 2;
      a.level = b.level = 6; a.cls = ['fighter']; b.cls = ['wizard']; const n = b.look.name; tryFuse(a, b); if (merge) { while (merge) { merge.T = 99; mergeTap(); } } const t = S.towers.find(t => t.cls.length > 1);
      return { shield: castHero('shield') === t, with: t.with.includes(n), downs: t.downs, deed: t.deeds.some(d => d.k === 'fuse' && d.x === n) }; });
    check(kept.shield && kept.with && kept.downs === 3 && kept.deed, 'a merged hero keeps the part, the name and the knockdowns ' + JSON.stringify(kept));
    const same = await page.evaluate(() => { G.story.p = { x: 'no', ...G.story.p }; applyFx({ hp: 0.9, lives: 2, n: 2 }); saveGame(); G.started = false; loadSave(); const a = JSON.stringify([{ ...G.story, p: {} }, S.towers.map(t => [t.deeds, t.with, t.downs])]); G.started = false; loadSave(); const b = JSON.stringify([{ ...G.story, p: {} }, S.towers.map(t => [t.deeds, t.with, t.downs])]); return a === b && !('x' in G.story.p) || a + ' / ' + b; });
    check(same === true, 'story, history and names come back from a save, and unknown picks are dropped ' + same);
    check(await page.evaluate(() => cleanStory({ id: 'nope' }) === null && cleanStory('x') === null && cleanStory({ id: 'nib', c: 5, p: [], fx: 'x' }).fx.length === 0 && cleanDeeds([{ k: 'constructor' }, null, { k: 'join', r: 99 }]).length === 1), 'a broken save cannot break the story');

    // what a choice changes, and for how long
    const fx = await page.evaluate(() => { const o = []; for (const i of [1, 2, 3]) { stage(i); o.push([S.lives, +S.tale.hp.toFixed(2)]); } return JSON.stringify(o); });
    check(fx === '[[22,0.9],[22,0.9],[20,1]]', 'an effect lasts the regions it says and ends ' + fx);
    const br = await page.evaluate(() => { G.story.fx = [{ at: taleAt(), n: 1, breath: 1 }]; stage(3); const n = S.lives; spawn({ role: 'grunt', n: S.wave }); spawn({ role: 'grunt', n: S.wave }); for (const e of S.enemies) e.d = e.len - 0.01; S.waveActive = true; update(1 / 60); update(1 / 60); const one = S.lives === n && !S.enemies.length && S.breath === 0; spawn({ role: 'grunt', n: S.wave }); S.enemies[0].d = S.enemies[0].len - 0.01; update(1 / 60); update(1 / 60); return [one, S.lives < n]; });
    check(br[0] && br[1], 'the hatchling burns what gets past, once ' + br);

    // scenes off: no story at all; side modes: none either
    check(await page.evaluate(() => { settings.scenes = false; stage(2); S.state = 'cleared'; G.told = ''; const ok = !storyNow() && !talkDue() && bossName() === faction().units.boss.name; settings.scenes = true; return ok; }), 'with story scenes off there is no campfire and no story');
    const side = await page.evaluate(() => { S.state = 'play'; S.waveActive = false; G.story = cleanStory(G.story); saveGame(); const was = JSON.stringify(G.story); startDaily(); const none = !storyNow() && S.tale.hp === 1 && !talkDue(); party(1); const deeds = (S.towers[0].deeds || []).length; closeScene(); leaveSide(); return [none, deeds === 0, JSON.stringify(G.story) === was]; });
    check(side.every(Boolean), 'the daily quest has no story and leaves the campaign\'s alone ' + side);

    // journal, hero sheet, tavern
    await page.evaluate(() => { leaveHome(); closeModal(); openWorldMap(); }); await page.click('#wmTale');
    check(/Roll Call/.test(await at('card')), 'the realm map opens the story so far');
    await page.evaluate(() => { closeModal(); openSheet(S.towers[0]); });
    check(/Their story/.test(await at('card')) && /Joined at/.test(await at('card')), 'the hero sheet shows what a hero has been through');
    await page.evaluate(() => { closeModal(); P.tales = { nib: { n: 1, p: {}, keep: 'No taxes on Tuesdays' } }; showHome(); newCampaign(); });
    check(/The Goblin Treaty|Treaty/.test(await page.evaluate(() => questLine('goblins'))), 'the Quest Board names the story each foe would start');
    await page.click('#card .opt[data-k="goblins"]');
    check(await page.evaluate(() => G.story.id === 'treaty' && G.story.from === 0 && royalDecree() === 'No taxes on Tuesdays'), 'New campaign deals the next story, and the tavern remembers the last');
    await page.evaluate(() => { closeScene(); showHome(); });
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
