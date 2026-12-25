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
    window.party = (n = 4, names) => { const sp = ['human', 'elf', 'dwarf', 'halfling'], nm = names || ['Mira', 'Talis', 'Durna', 'Pip'];
      S.gold = 99999; for (let i = 0; i < n; i++) { G.build = sp[i]; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y); S.towers.at(-1).look.name = nm[i]; }
      cancelMode(true); return S.towers; };
    window.read = choose => { const out = []; let n = 0;
      while (talk && n++ < 200) { out.push([$('tkName').textContent, $('tkText').textContent, $('tkFace').innerHTML.length]); talk.T += 1; const B = [...$('tkPick').querySelectorAll('button[data-i]')];
        if (B.length) { out.push(['*', B.map(b => b.textContent).join(' | '), 1]); B[Math.min(B.length - 1, choose(B, $('tkText').textContent))].click(); } else talkTap(); }
      if (talk) out.push(['!', 'never ends', 0]); return out; };
    window.deal = (id, phase = 1) => { P.tales = {}; const L = storiesOf(STORIES[id].foe); for (const k of L.slice(0, L.indexOf(id))) P.tales[k] = { n: 1, p: {} };
      G.mc = null; G.phase = phase; G.faction = STORIES[id].foe; G.story = null; G.told = ''; G.mutator = null; G.needFaction = G.needMutator = false; };
    window.stage = i => { const c = S.towers.length ? carryOver() : undefined; loadRegion(i, c); beginStory(); };
  });
  try {
    // the first region of a new campaign
    await newRun(page, { hero: 'elf' }); await helpers();
    check(await page.evaluate(() => talk?.intro && !scene && /Elf of the Watch/.test($('tkTitle').textContent) && S.paused), 'a new campaign opens on your own hero');
    check(await page.evaluate(() => { const o = []; let n = 0; while (talk && n++ < 40) { talk.T += 1; o.push($('tkText').textContent); if ($('tkOwn')) { $('tkOwn').value = 'Talis<b>'; $('tkPick').querySelector('form').requestSubmit(); } else talkTap(); }
      return G.mc.look.name === 'Talisb' && o.some(t => /bow twice as tall/.test(t)) && o.some(t => /outlived nine kings/.test(t)) && !!scene; }), 'it asks their name, tells their own story, and leads into the villain scene');
    await page.evaluate(() => { G.mc.look.name = 'Talis'; });
    check(await page.evaluate(() => mcWaiting() && S.gold === START_GOLD - SPECIES.elf.cost && S.start.gold === S.gold && !pickCard('dwarf')), 'they are posted first, and their cost has come out of the starting gold');
    check(await page.evaluate(() => G.story?.id === 'nib' && storyNow().foe === 'goblins'), 'a new goblin campaign is dealt the lightest goblin story');
    check(await page.evaluate(() => scene.lines.length > 0 && scene.lines.every(l => l.who !== 'hero')), 'the arrival scene speaks its lines');
    await page.evaluate(() => { closeScene(); P.tutorial = 999; S.gold = 0; G.build = 'dwarf'; for (let x = 40; x < 450 && !S.towers.length; x += 30) tryPlace(x, 180); window.lead = S.towers[0]; });
    check(await page.evaluate(() => S.towers.length === 1 && lead.sp === 'elf' && lead.look.name === 'Talis' && lead.uid === G.mc.uid && S.gold === 0 && !mcWaiting()), 'whatever card is held, the first hero on the map is yours, and free');
    check(await page.evaluate(() => { castParty(); return castHero('captain') === lead && !castHero('shield') && speaker('s').name.startsWith('Odo') && speaker('r').name.startsWith('Fenn') && speaker('w').name.startsWith('Marl') && storyTok('[shield]') === 'Odo'; }), 'until companions join, the camp crew speaks the other parts');
    await page.evaluate(() => { party(1, ['Durna']); castParty(); });
    check(await page.evaluate(() => castHero('shield').look.name === 'Durna' && !castHero('recruit')), 'the first companion takes the first free part');
    await page.evaluate(() => { party(2, ['Pip', 'Mira']); castParty(); });
    check(await page.evaluate(() => castHero('captain') === lead && castHero('shield').look.name === 'Durna' && castHero('recruit').look.name === 'Pip' && castHero('sworn').look.name === 'Mira'), 'and the next two take the others');

    // the campfire opens by itself after the region, and pays Insight once
    await page.evaluate(() => { S.state = 'cleared'; S.result = { t: 0, reg: 0 }; talkStep(0.1); });
    check(!(await talking()), 'the stars are shown before the campfire');
    await page.evaluate(() => { S.result.t = 5; S.selected = null; talkStep(0.1); });
    check(await page.evaluate(() => !!panels && S.paused && !$('panels').classList.contains('hidden')), 'then the story panels open over the paused map');
    await page.evaluate(() => { const L = talkItems; $('pnSkip').click(); talk = null; openTalk(null, L()); talk.at = -9; });   // the whole campfire in the box, as the reader below expects
    check(await talking() && await page.evaluate(() => S.paused), 'and the campfire after them');
    const feet = await page.evaluate(() => { const draw = drawHero, el = $('talk'), out = [];
      for (const [w, h] of [[393, 795], [375, 560], [320, 480]]) { el.style.cssText = `inset:auto;left:0;top:0;width:${w}px;height:${h}px`; const Y = []; drawHero = (...a) => { Y.push(ctx.getTransform().f / Math.min(2, devicePixelRatio || 1)); draw(...a); }; talkDraw(); out.push(Y.length > 1 && Math.min(...Y) > h * (campRise(h) + 0.028) + 8 && campY(h) + 14 < h - 182); }
      drawHero = draw; el.style.cssText = ''; talkDraw(); return out; });
    check(feet.every(Boolean), 'everyone round the fire stands on the ground, and the box leaves the fire in view');
    const ins = await page.evaluate(() => { while (!talk.pick) { talk.T += 1; talkTap(); } return { sum: S.towers.reduce((a, t) => a + (t.ins || 0), 0), n: $('tkPick').children.length, who: $('tkName').textContent, me: talk.hero.ins || 0 }; });
    check(ins.n === 2 && ['Mira', 'Durna', 'Pip'].includes(ins.who), 'a companion asks you something and you have two answers');
    await page.evaluate(() => { talk.T = talk.at; $('tkPick').children[0].click(); }); check(await page.evaluate(() => !!talk.pick), 'a double tap does not answer for you');
    await page.evaluate(() => { talk.T += 1; }); await page.click('#tkPick button');
    const gain = await page.evaluate(b => S.towers.reduce((a, t) => a + (t.ins || 0), 0) - b, ins.sum);
    check(gain === 8 || gain === 12, 'the answer gives Insight to that hero or to everyone (' + gain + ')');
    check(await page.evaluate(() => { const saved = JSON.parse(localStorage.getItem('wardens-watch:save:v1')); return saved.G.told === '0' && saved.G.story.id === 'nib'; }), 'and is saved at once, so it cannot be asked twice');
    await page.evaluate(() => read(() => 0));
    check(!(await talking()) && await page.evaluate(() => { talkStep(9); S.result.t = 99; talkStep(9); return !talk; }), 'it does not come back');

    // March on goes through a campfire that was not read yet
    await page.evaluate(() => { G.told = ''; marchOn(); if (panels) $('pnSkip').click(); }); check(await talking(), 'March on stops at the campfire first');
    await page.evaluate(() => read(() => 1)); check(await page.evaluate(() => S.regionIdx === 1 && !!scene), 'and then marches');
    await page.evaluate(() => closeScene());

    // every story, first and last option at every choice, from arrival to ending
    const all = await page.evaluate(() => { const bad = [], seen = {}; let lines = 0;
      for (const id of Object.keys(STORIES)) for (const way of [0, 1, 2, 3]) {
        S.towers = []; deal(id); const sp = Object.keys(SPECIES)[way]; G.mc = { uid: newUid(), sp, look: newLook(sp) }; stage(0); if (G.story.id !== id) { bad.push(id + ' was not dealt'); continue; }
        party(way === 3 ? 1 : 4); openIntro(() => {}); for (const [who, t, face] of read(() => 0)) { lines++; if (/\[|undefined|null/.test(who + t) || !t.trim() || who === '!' || (who && !face)) bad.push(`${id} intro ${sp}: ${who}: ${t}`); }
        const other = Object.keys(FACTIONS).find(f => f !== STORIES[id].foe);
        for (let i = 0; i < 10; i++) {
          if (i) stage(i); if (i === 4) { G.faction = other; if (bossName() === STORIES[id].bosses[4]) bad.push(id + ' villain boss in another army'); } if (i === 7) G.faction = way ? STORIES[id].foe : other;
          const L = storyIn(); if (!L?.length) bad.push(`${id} ${i} has no arrival line`);
          for (const l of L || []) { lines++; if (/\[|undefined|null/.test(l.text) || !l.text.trim() || (l.who !== 'narrator' && !l.name)) bad.push(`${id} ${i} in: ${l.name}: ${l.text}`); }
          const cast = ['captain', 'shield', 'recruit', 'sworn'].map(k => G.story.c[k]); if (new Set(cast.filter(Boolean)).size < (way === 3 ? 1 : 4)) bad.push(`${id} ${i} one hero has two parts`);
          if (i === 9 && (bossFoe() !== STORIES[id].foe || bossName() !== STORIES[id].bosses[9])) bad.push(id + ' final boss is not its own');
          S.state = i === 9 ? 'world' : 'cleared'; if (!talkDue()) bad.push(`${id} ${i} no campfire`);
          openTalk(); const R = read((B, q) => way); for (const [who, t, face] of R) { lines++; if (/\[|undefined|null|NaN/.test(who + t) || !t.trim() || who === '!' || (who && !face)) bad.push(`${id} ${i} out: ${who}: ${t}`); }
          if (talkDue()) bad.push(`${id} ${i} still due`);
        }
        const K = Object.keys(STORIES[id].picks); if (K.some(k => G.story.p[k] === undefined)) bad.push(`${id} picks not made: ${K.filter(k => G.story.p[k] === undefined)}`);
        if (P.tales[id]?.n !== 1 || !G.story.done) bad.push(id + ' was not finished'); if (!taleRumors().length) bad.push(id + ' leaves no rumor');
        seen[id] = JSON.stringify(P.tales[id]); }
      return { bad, lines }; });
    check(all.bad.length === 0, `all nine stories read cleanly from start to end, as each species, and alone with the camp crew (${all.lines} lines) ${all.bad.slice(0, 12).join('\n')}`);

    // the dialogue stays short: limits on what one player reads, whatever they picked
    const long = await page.evaluate(() => { const bad = [], n = L => L.filter(l => l.text).length;
      const words = (at, L, max = 18) => { for (const l of L) if (l.text && l.text.split(/\s+/).length > max) bad.push(`${at}: ${l.text}`); };
      const ways = K => Object.entries(K).filter(([, k]) => Object.keys(k.o).length).reduce((a, [k, q]) => a.flatMap(p => Object.keys(q.o).map(o => ({ ...p, [k]: o }))), [{}]);
      for (const [id, s] of Object.entries(STORIES)) { for (const p of ways(s.picks)) { G.story = { id, c: {}, p, fx: [] }; s.road.forEach((r, i) => { const I = storyLines(r.in), O = storyLines(r.out);
            if (n(I) > 3) bad.push(`${id} ${i} arrival has ${n(I)} lines`); if (n(O) > (i === 9 ? 9 : 5)) bad.push(`${id} ${i} campfire has ${n(O)} lines`); words(`${id} ${i}`, [...I, ...O]); }); }
        for (const [k, q] of Object.entries(s.picks)) for (const o of [q, ...Object.values(q.o)]) if (o.say) { const L = storyLines(o.say); if (n(L) > 3) bad.push(`${id} ${k} answer has ${n(L)} lines`); words(`${id} ${k}`, L); }
        words(id, storyLines(LEADS[id].open)); for (const sp in SPECIES) for (const t of LEADS[id][sp]) { const L = storyLines(t); if (n(L) > 2) bad.push(`${id} ${sp} has ${n(L)} lines`); words(`${id} ${sp}`, L); } }
      return [...new Set(bad)]; });
    check(long.length === 0, 'no scene or line runs long ' + long.join('\n'));

    // the next phase
    check(await page.evaluate(() => { deal('foundling'); stage(0); G.phase = 2; beginStory(); return G.story.id === 'foundling' && G.story.phase === 2 && !G.story.done; }), 'a new phase deals the next unread story of that foe');

    // names and history through a merge, and a save in the middle of a story
    const kept = await page.evaluate(() => { S.towers = []; deal('rollcall'); stage(0); party(4); const [a, b] = S.towers; castParty(); G.mc = null; adoptMC(); G.mc.uid = S.towers[2].uid; G.story.c = { shield: b.uid, recruit: S.towers[3].uid }; a.downs = 1; b.downs = 2;
      a.level = b.level = 6; a.cls = ['fighter']; b.cls = ['wizard']; const n = b.look.name; tryFuse(a, b); if (merge) { while (merge) { merge.T = 99; mergeTap(); } } const t = S.towers.find(t => t.cls.length > 1);
      return { shield: castHero('shield') === t, with: t.with.includes(n), downs: t.downs, deed: t.deeds.some(d => d.k === 'fuse' && d.x === n) }; });
    check(kept.shield && kept.with && kept.downs === 3 && kept.deed, 'a merged hero keeps the part, the name and the knockdowns ' + JSON.stringify(kept));
    const same = await page.evaluate(() => { G.story.p = { x: 'no', ...G.story.p }; applyFx({ hp: 0.9, lives: 2, n: 2 }); saveGame(); G.started = false; loadSave(); const a = JSON.stringify([{ ...G.story, p: {} }, S.towers.map(t => [t.deeds, t.with, t.downs])]); G.started = false; loadSave(); const b = JSON.stringify([{ ...G.story, p: {} }, S.towers.map(t => [t.deeds, t.with, t.downs])]); return a === b && !('x' in G.story.p) || a + ' / ' + b; });
    check(same === true, 'story, history and names come back from a save, and unknown picks are dropped ' + same);
    check(await page.evaluate(() => cleanStory({ id: 'nope' }) === null && cleanStory('x') === null && cleanStory({ id: 'nib', c: 5, p: [], fx: 'x' }).fx.length === 0 && cleanDeeds([{ k: 'constructor' }, null, { k: 'join', r: 99 }]).length === 1), 'a broken save cannot break the story');

    // the main character stays: no dismissing, and they keep their name in any merge
    check(await page.evaluate(() => { const t = mcHero(); S.selected = t; $('bSell').onclick(); $('bSell').onclick(); return S.towers.includes(t) && /can't be dismissed/.test($('msg').textContent); }), 'the main character cannot be dismissed');
    check(await page.evaluate(() => { const t = mcHero(), o = S.towers.find(x => x !== t && x.cls.length < 2); t.level = o.level = 6; t.cls = ['cleric']; o.cls = ['druid']; S.gold = 9999; const n = t.look.name; tryFuse(o, t); while (merge) { merge.T = 99; mergeTap(); } return mcHero() === t && t.look.name === n && t.cls.length === 2 && !S.towers.includes(o); }), 'and leads any merge they are part of, whoever was dragged');
    check(await page.evaluate(() => { const u = mcHero().uid; G.mc = null; G.story.c.captain = u; saveGame(); G.started = false; loadSave(); return G.mc.uid === u && isMC(mcHero()); }), 'a save from before main characters makes the Captain of its story the lead');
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
    await page.evaluate(() => { closeModal(); P.tales = { nib: { n: 1, p: {}, keep: 'No taxes on Tuesdays' } }; showHome(); newCampaign(); }); await page.click('#card .face[data-sp="dwarf"]');
    check(/The Goblin Treaty|Treaty/.test(await page.evaluate(() => questLine('goblins'))), 'the Quest Board names the story each foe would start');
    await page.click('#card .opt[data-k="goblins"]');
    check(await page.evaluate(() => G.story.id === 'treaty' && G.story.from === 0 && royalDecree() === 'No taxes on Tuesdays'), 'New campaign deals the next story, and the tavern remembers the last');
    await page.evaluate(() => { talk = null; $('talk').classList.add('hidden'); showHome(); });
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
