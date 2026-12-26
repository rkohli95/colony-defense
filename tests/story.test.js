// Campaign stories: which one is dealt, how heroes are cast, the film after a region, the friendships and the villains at home, choices and their effects,
// saving in the middle of one, endings, and the setting. Every line of all nine stories is played through, with every option.
const { open, newRun, check, films } = require('./lib');

(async () => {
  console.log('story');
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  const at = id => page.evaluate(id => $(id).textContent, id);
  const kind = () => page.evaluate(() => panels?.list[panels.i].kind);
  // Helpers inside the page: a party, and a reader that plays one campfire to its end.
  const helpers = () => page.evaluate(() => {
    window.party = (n = 4, names) => { const sp = ['human', 'elf', 'dwarf', 'halfling'], nm = names || ['Mira', 'Talis', 'Durna', 'Pip'];
      S.gold = 99999; for (let i = 0; i < n; i++) { G.build = sp[i]; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y); S.towers.at(-1).look.name = nm[i]; }
      cancelMode(true); return S.towers; };
    window.deal = (id, phase = 1) => { P.tales = {}; const L = storiesOf(STORIES[id].foe); for (const k of L.slice(0, L.indexOf(id))) P.tales[k] = { n: 1, p: {} };
      G.mc = G.heart = null; G.phase = phase; G.faction = STORIES[id].foe; G.story = null; G.told = ''; G.mutator = null; G.needFaction = G.needMutator = false; };
    window.stage = i => { const c = S.towers.length ? carryOver() : undefined; loadRegion(i, c); beginStory(); };
  });
  try {
    // the first region of a new campaign
    await newRun(page, { hero: 'elf' }); await films(page); await helpers();
    check(await kind() === 'dawn' && await page.evaluate(() => S.paused && panels.list[0].d.party[0].sp === 'elf'), 'a new campaign opens on your own hero');
    check(await page.evaluate(() => { const o = []; let n = 0; while (panels && !panels.scene && n++ < 40) { if (!panels.ready) panelStep(0); panels.T += 1; o.push($('pnSay').textContent); if ($('tkOwn')) { $('tkOwn').value = 'Talis<b>'; $('pnPick').querySelector('form').requestSubmit(); } else panelTap(); }
      return G.mc.look.name === 'Talisb' && o.some(t => /bow twice as tall/.test(t)) && o.some(t => /outlived nine kings/.test(t)) && !!panels?.scene; }), 'it asks their name, tells their own story, and leads into the arrival');
    await page.evaluate(() => { G.mc.look.name = 'Talis'; });
    check(await page.evaluate(() => mcWaiting() && S.gold === START_GOLD - SPECIES.elf.cost && S.start.gold === S.gold && !pickCard('dwarf')), 'they are posted first, and their cost has come out of the starting gold');
    check(await page.evaluate(() => G.story?.id === 'nib' && storyNow().foe === 'goblins'), 'a new goblin campaign is dealt the lightest goblin story');
    check(await page.evaluate(() => panels.list[0].kind === 'arrive' && panels.list[0].lines.length > 0 && panels.list[0].lines.every(l => !l.uid)), 'the arrival speaks its lines');
    await page.evaluate(() => { closeScene(); P.tutorial = 999; S.gold = 0; G.build = 'dwarf'; for (let x = 40; x < 450 && !S.towers.length; x += 30) tryPlace(x, 180); window.lead = S.towers[0]; });
    check(await page.evaluate(() => S.towers.length === 1 && lead.sp === 'elf' && lead.look.name === 'Talis' && lead.uid === G.mc.uid && S.gold === 0 && !mcWaiting()), 'whatever card is held, the first hero on the map is yours, and free');
    check(await page.evaluate(() => { castParty(); return castHero('captain') === lead && !castHero('shield') && speaker('s').name.startsWith('Odo') && speaker('r').name.startsWith('Fenn') && speaker('w').name.startsWith('Marl') && storyTok('[shield]') === 'Odo'; }), 'until companions join, the camp crew speaks the other parts');
    await page.evaluate(() => { party(1, ['Durna']); castParty(); });
    check(await page.evaluate(() => castHero('shield').look.name === 'Durna' && !castHero('recruit')), 'the first companion takes the first free part');
    await page.evaluate(() => { party(2, ['Pip', 'Mira']); castParty(); });
    check(await page.evaluate(() => castHero('captain') === lead && castHero('shield').look.name === 'Durna' && castHero('recruit').look.name === 'Pip' && castHero('sworn').look.name === 'Mira'), 'and the next two take the others');

    // the film opens by itself after the region, and pays Insight once
    await page.evaluate(() => { S.state = 'cleared'; S.result = { t: 0, reg: 0 }; panelStep(0.1); });
    check(!(await kind()), 'the stars are shown before the film');
    await page.evaluate(() => { S.result.t = 5; S.selected = null; panelStep(0.1); });
    check(await page.evaluate(() => S.paused && !$('panels').classList.contains('hidden') && panels.list.map(p => p.kind).join() === 'held,healed,rose,vigil'), 'then it plays over the paused map: the road, the fire, the climb, and the villain at home');
    const ins = await page.evaluate(() => { let n = 0; while (!panels.ask && n++ < 60) { if (!panels.ready) panelStep(0); panels.T += 1; panelTap(); } return { sum: S.towers.reduce((a, t) => a + (t.ins || 0), 0), n: $('pnPick').querySelectorAll('button').length, who: $('pnSay').querySelector('b').textContent }; });
    check(ins.n === 2 && ['Mira', 'Durna', 'Pip'].includes(ins.who), 'a companion asks you something and you have two answers');
    await page.evaluate(() => { panels.T = panels.asked; $('pnPick').querySelector('button').click(); }); check(await page.evaluate(() => panels.ask), 'a double tap does not answer for you');
    await page.evaluate(() => { panelTap(); panelStep(0.1); panels.T += 60; panelStep(0.1); }); check(await page.evaluate(() => panels.ask), 'and nothing moves on until you do');
    await page.click('#pnPick button');
    const gain = await page.evaluate(b => S.towers.reduce((a, t) => a + (t.ins || 0), 0) - b, ins.sum);
    check(gain === 8 || gain === 12, 'the answer gives Insight to that hero or to everyone (' + gain + ')');
    check(await page.evaluate(() => { const saved = JSON.parse(localStorage.getItem('wardens-watch:save:v1')); return saved.G.told === '0' && saved.G.story.id === 'nib'; }), 'and is saved at once, so it cannot be asked twice');
    await page.evaluate(() => readFilm());
    check(await page.evaluate(() => { panelStep(9); S.result.t = 99; panelStep(9); return !panels && !S.paused; }), 'it does not come back');

    // March on goes through a film that was not seen yet, and Skip never skips a choice
    await page.evaluate(() => { G.told = ''; marchOn(); }); check(await kind() === 'held', 'March on plays the film first');
    await page.evaluate(() => readFilm()); check(await page.evaluate(() => S.regionIdx === 1), 'and then marches');
    check(await page.evaluate(() => { dropFilm(); S.towers = []; deal('nib'); stage(STORIES.nib.road.findIndex(r => /@/.test(r.out))); party(4); S.state = 'cleared'; G.told = ''; openPanels(); panelStep(0); $('pnSkip').click(); panelStep(0); const asks = panels?.ask && panels.list[panels.i].kind === 'healed'; if (!asks) return false; panels.T += 1; $('pnPick').querySelector('button').click(); let n = 0; while (panels && n++ < 5) $('pnSkip').click(); return !panels && G.told === talkKey(); }), 'Skip stops at a choice of the story, and then leaves');

    // every story, first and last option at every choice, from arrival to ending
    const all = await page.evaluate(() => { const bad = [], seen = {}; let lines = 0;
      for (const id of Object.keys(STORIES)) for (const way of [0, 1, 2, 3]) {
        S.towers = []; deal(id); const sp = Object.keys(SPECIES)[way]; G.mc = { uid: newUid(), sp, look: newLook(sp) }; stage(0); if (G.story.id !== id) { bad.push(id + ' was not dealt'); continue; }
        party(way === 3 ? 1 : 4); dropFilm(); openIntro(() => {}); for (const [who, t, face] of readFilm()) { lines++; if (/\[|undefined|null/.test(who + t) || !t.trim() || who === '!' || (who && !face)) bad.push(`${id} intro ${sp}: ${who}: ${t}`); }
        const other = Object.keys(FACTIONS).find(f => f !== STORIES[id].foe);
        for (let i = 0; i < 10; i++) {
          if (i) stage(i); if (i === 4) { G.faction = other; if (bossName() === STORIES[id].bosses[4]) bad.push(id + ' villain boss in another army'); } if (i === 7) G.faction = way ? STORIES[id].foe : other;
          const L = storyIn(); if (!L?.length) bad.push(`${id} ${i} has no arrival line`);
          for (const l of L || []) { lines++; if (/\[|undefined|null/.test(l.text) || !l.text.trim() || (l.who !== 'narrator' && !l.name)) bad.push(`${id} ${i} in: ${l.name}: ${l.text}`); }
          const cast = ['captain', 'shield', 'recruit', 'sworn'].map(k => G.story.c[k]); if (new Set(cast.filter(Boolean)).size < (way === 3 ? 1 : 4)) bad.push(`${id} ${i} one hero has two parts`);
          if (i === 9 && (bossFoe() !== STORIES[id].foe || bossName() !== STORIES[id].bosses[9])) bad.push(id + ' final boss is not its own');
          S.state = i === 9 ? 'world' : 'cleared'; if (!talkDue()) bad.push(`${id} ${i} no film`);
          openPanels(); const kinds = panels.list.map(p => p.kind).join(), R = readFilm(() => way), want = i === 9 ? 'held,ending,hearts,they' : i % 2 ? `held,healed,hearts,they${newSlot(i + 1) ? ',stranger' : ''}` : 'held,healed,rose,vigil'; if (way < 3 && kinds !== want) bad.push(`${id} ${i} plays ${kinds}`); for (const [who, t, face] of R) { lines++; if (/\[|undefined|null|NaN/.test(who + t) || !t.trim() || who === '!' || (who && !face)) bad.push(`${id} ${i} out: ${who}: ${t}`); }
          for (let k = 1; k < R.length; k++) if (R[k][1] === R[k - 1][1] && R[k][0] !== '*' && R[k][1] !== 'Present.') bad.push(`${id} ${i} says it twice: ${R[k][1]}`);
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
      for (const [sp, H] of Object.entries(HEARTS)) { if (H.length !== 5) bad.push(sp + ' has not five parts'); H.forEach((h, i) => { for (const p of Array.from({ length: 16 }, (_, n) => Object.fromEntries([0, 1, 2, 3].map(k => [k, 'ab'[n >> k & 1]])))) { const L = storyLines(h.say, p); if (n(L) > 5 || !n(L)) bad.push(`${sp} part ${i} has ${n(L)} lines`); words(`${sp} part ${i}`, L); } for (const a of h.ask || []) words(`${sp} part ${i}`, a.slice(0, 2).map(text => ({ text }))); if (h.cap.length > 24) bad.push(h.cap); }); }
      for (const [id, V] of Object.entries(VIGILS)) { if (V.length !== 5 || !STORIES[id]) bad.push(id + ' has not five vigils'); V.forEach((v, i) => { const L = storyLines(v.say); if (n(L) > 5 || n(L) < 2) bad.push(`${id} vigil ${i} has ${n(L)} lines`); words(`${id} vigil ${i}`, L); if (v.with && !L.some(l => l.who === v.with)) bad.push(`${id} vigil ${i}: ${v.with} sits there in silence`); }); }
      for (const id in STORIES) if (!VIGILS[id] || !ENDINGS[id] || PANEL_VILLAIN[id].road.length !== 4) bad.push(id + ' has no villain at home, ending or roads');
      return [...new Set(bad)]; });
    check(long.length === 0, 'no scene or line runs long ' + long.join('\n'));

    // people notice what you are, and the heaviest lines are said in the speaker's own way
    const seen = await page.evaluate(() => { const bad = [], K = Object.keys(SPECIES), long = t => t.split(/\s+/).length > 18, all = new Set();
      const add = (at, o) => { const L = K.map(k => o[k]); if (L.some(t => !t) || new Set(L).size !== K.length) bad.push(at + ' is not said four ways'); for (const t of L) { if (long(t)) bad.push(at + ' runs long: ' + t); if (all.has(t)) bad.push('twice: ' + t); all.add(t); } };
      for (const [id, s] of Object.entries(STORIES)) { const T = TONGUES[id], text = JSON.stringify(s); if (Object.keys(T).length !== 3) bad.push(id + ' has not three lines by species'); for (const k in T) { add(id + ' ' + k, T[k]); if (text.split(': #' + k).length !== 2) bad.push(id + ' never says ' + k); }
        for (const [, k] of text.matchAll(/: #(\w+)/g)) if (!T[k]) bad.push(`${id}: no line ${k}`); if (SEEN[id].length !== 2 || SEEN[id][0].who !== 'v') bad.push(id + ': the villain and one other should notice you');
        for (const x of SEEN[id]) { add(`${id} ${x.who}`, x); G.story = { id, c: {}, p: {}, fx: [] }; const n = storyLines(s.road[x.at].in).length; if (n > 2 || s.road[x.at].grim === 2) bad.push(`${id} ${x.at} is full`); } }
      S.towers = []; deal('foundling'); for (const sp of K) { G.mc = { uid: 'x', sp, look: newLook(sp) }; stage(2); if (!storyIn().some(l => l.text === SEEN.foundling[0][sp])) bad.push('Wick does not see ' + sp); }
      stage(0); S.towers = []; G.mc = null; party(4); adoptMC(); for (const t of S.towers.slice(1)) { G.story.c = { captain: S.towers[0].uid, recruit: t.uid }; if (storyLines('r: #monster')[0].text !== TONGUES.foundling.monster[t.sp]) bad.push(t.sp + ' speaks for somebody else'); } G.story.c = {}; if (storyLines('r: #monster')[0].text !== TONGUES.foundling.monster.human) bad.push('Fenn is human'); return bad; });
    check(!seen.length, 'the villain and one more see your species, and each story has three lines that every species says its own way ' + seen.join('\n'));

    // nothing you choose is forgotten: every choice changes a later line, and so does every answer to a friend
    const echo = await page.evaluate(() => { const bad = [], after = (id, i, p) => { G.story = { id, c: {}, p, fx: [] }; const t = L => storyLines(L).map(l => l.text || '').join('|'), s = STORIES[id]; let out = '';
        s.road.forEach((r, k) => { if (k > i) out += t(r.in) + t(r.out); }); VIGILS[id].forEach((v, k) => { if (k * 2 >= i) out += t(v.say); }); return out + t(GATE_LINK[id].entry) + storyLines(ECHO[id], p).map(l => l.text).join('|') + s.rumors.filter(([c]) => condOk(c, p)).map(r => r[1]).join('|'); };
      for (const [id, s] of Object.entries(STORIES)) for (const [k, q] of Object.entries(s.picks)) { const i = s.road.findIndex(r => r.out.includes('@' + k)), O = Object.values(q.o); if (O.length !== 2 || O.some(o => o.lost)) continue; if (after(id, i, { [k]: 'a' }) === after(id, i, { [k]: 'b' })) bad.push(`${id}: ${k} is never heard of again`); }
      for (const [sp, H] of Object.entries(HEARTS)) for (let k = 0; k < 4; k++) { const say = p => H.slice(k + 1).map(h => storyLines(h.say, p).map(l => l.text).join('|')).join('|'); if (![{}, { 2: 'a' }, { 3: 'a' }, { 2: 'a', 3: 'a' }].some(q => say({ ...q, [k]: 'a' }) !== say({ ...q, [k]: 'b' }))) bad.push(`${sp}: answer ${k} is forgotten`); }
      for (const [sp, H] of Object.entries(HEARTS)) { const end = p => storyLines(H[4].say, p).map(l => l.text).join('|'), sad = end({ 2: 'b', 3: 'b' }); if ([{ 2: 'a', 3: 'a' }, { 2: 'a', 3: 'b' }, { 2: 'b', 3: 'a' }].some(p => end(p) === sad)) bad.push(sp + ' ends the same, mended or not'); }
      for (const id in STORIES) { if (!GATE_LINK[id] || !storyLines(GATE_LINK[id].entry, {}).length || !storyLines(ECHO[id], {}).length) bad.push(id + ' has nothing to say about the gate or afterwards'); }
      if (VIGILS.foundling.slice(0, 3).some(v => /left you|gate|knock/i.test(v.say))) bad.push('the villain at home gives away the gate before the Captain does');
      return bad; });
    check(echo.length === 0, 'every choice and every answer comes back later, and a friendship can end mended or not ' + echo.join('\n'));

    // each species talks its own way, and nobody jokes in a dark place
    const voice = await page.evaluate(() => { const bad = [], K = Object.keys(SPECIES), rows = [...PANEL_HELD, ...PANEL_REST, ...PANEL_ANSWER, ...PANEL_GRIM.held, ...PANEL_GRIM.answer, ...FIRESIDE, ...Object.entries(PANEL_PRAISE).filter(([k]) => k !== 'cls').map(([, say]) => ({ say })), { say: PANEL_GRIM.praise }];
      for (const r of rows) if (!Array.isArray(r.say) && K.some(k => !r.say[k]?.length)) bad.push('a species has no line in: ' + JSON.stringify(r.say).slice(0, 80));
      for (const r of rows) for (const L of Array.isArray(r.say) ? [r.say] : Object.values(r.say)) for (const t of [...(Array.isArray(L) ? L : [L]), ...(r.ask || []).flatMap(a => typeof a[1] === 'string' ? [a[1]] : K.map(k => a[1][k]))]) for (const x of t.split(' | ')) if (x.replace(/^[cmo]: /, '').split(/\s+/).length > 18) bad.push('long: ' + x);
      if (elvish('Don\'t you see? It\'s gone, she\'d gone, I\'ve lost it and we can\'t. "I\'m here."') !== 'Do you not see? It has gone, she had gone, I have lost it and we cannot. "I\'m here."') bad.push(elvish('Don\'t you see? It\'s gone, I\'ve lost it and we can\'t. "I\'m here."'));
      for (const [t, want] of [["Look at what's drawn in the corner.", 'Look at what is drawn in the corner.'], ["If she'd only asked, I'd have stood beside her.", 'If she had only asked, I would have stood beside her.'], ["You'd better sit down. She'd never sleep.", 'You had better sit down. She would never sleep.'], ["I don't think she's noticed.", 'I do not think she has noticed.'], ["Doesn't that look good? He's drawn a hat.", 'Does that not look good? He has drawn a hat.']]) if (elvish(t) !== want) bad.push(elvish(t));
      for (const t of [...LEADS.rollcall.elf, CALLINGS.wizard.elf, ...PANEL_PRAISE.rank.elf, ...PANEL_PRAISE.pot.elf, FIRESIDE.find(f => f.id === 'rank').say.elf]) if (/my grandmother|two hundred years|ninety|you were born/i.test(t)) bad.push('an elf who came to the gate as a child cannot say: ' + t);
      G.story = { id: 'foundling', c: {}, p: {}, fx: [], gate: 1 }; const shut = storyLines(STORIES.foundling.road[7].out).at(-1).text; G.story.gate = 2; const open = storyLines(STORIES.foundling.road[7].out).at(-1).text; if (!/last gate left/.test(shut) || !/still shut at night/.test(open)) bad.push('the gate is open and shut: ' + open);
      S.towers = []; deal('hatchling'); stage(5); party(4); S.state = 'cleared'; G.told = ''; const P0 = buildPanels(), jokes = JSON.stringify([PANEL_HELD, PANEL_PRAISE, PANEL_ANSWER]); for (const p of P0) for (const l of p.lines) if (!l.foe && p.kind !== 'hearts' && jokes.includes(JSON.stringify(l.text).slice(1, -1)) && l.text.length > 20) bad.push('a joke beside a grave: ' + l.text);
      stage(8); G.told = ''; if (buildPanels()[0].lines.length) bad.push('somebody spoke where nobody should'); return bad; });
    check(voice.length === 0, 'each species has its own words, and nobody jokes in a dark place ' + voice.join('\n'));

    // the Captain's own question goes on from phase to phase, and the last story is not forgotten
    const gate = await page.evaluate(() => { S.towers = []; G.phase = 1; deal('treaty'); stage(0); party(3); const o = [G.story.gate, !!G.story.last]; const at = i => { stage(i); return talkItems().map(x => x.late ? storyLines(x.late).map(l => l.text).join() : x.text).join('|'); };
      o.push(at(2).includes('cut out the name'), at(8).includes('gate book')); G.story.p.sign = 'b'; o.push(at(9).includes('Oska Tallow. Turned away.')); G.story.done = true; G.phase = 2; stage(0); beginStory(); G.story = cleanStory(JSON.parse(JSON.stringify(G.story))); o.push(G.story.gate, G.story.last.id);
      openIntro(() => {}); const t = panels.list[0].feed.map(x => x.text).join('|'); dropFilm(); o.push(t.includes('numbered: one'), t.includes('One more cook')); o.push(at(2).includes('Odo. It was you')); G.phase = 1; return o.join(); });
    check(gate === '0,false,true,true,true,1,treaty,true,true,true', 'the question of the gate runs on through the phases, and the last ending is remembered ' + gate);

    // a line that depends on a choice made in the same film hears the choice
    const now = await page.evaluate(() => { S.towers = []; G.phase = 1; deal('treaty'); stage(0); party(3); const film = (i, way) => { stage(i); S.state = i === 9 ? 'world' : 'cleared'; G.told = ''; delete G.story.p[i === 9 ? 'sign' : 'grain']; G.story.done = false; openPanels(); return readFilm(() => way).map(l => l[1]).join('|'); };
      return [film(6, 0).includes('then they fed us'), film(6, 1).includes('home hungry'), film(9, 0).includes('Twenty years late'), film(9, 1).includes('Turned away.')].join(); });
    check(now === 'true,true,true,true', 'the villain at home and the gate book know what you have just chosen ' + now);

    // a friendship: one companion per phase, five parts, and what you answered comes back
    const fr = await page.evaluate(() => { const o = {}; S.towers = []; deal('nib'); stage(0); party(4); G.mc = null; adoptMC(); G.heart = null; const f = []; for (const i of [1, 3, 5, 7, 9]) { stage(i); S.state = 'cleared'; G.told = ''; const p = buildPanels().find(p => p.kind === 'hearts'); f.push([p.d.party[1].uid, p.d.n]); p.open(); p.lines.find(l => l.took)?.took(i === 1 ? 0 : 1); if (i === 3) { o.again = buildPanels().find(p => p.kind === 'hearts').d.n; G.heart = cleanHeart(G.heart); saveGame(); const w = JSON.stringify(G.heart); G.started = false; loadSave(); o.saved = JSON.stringify(G.heart) === w || w + JSON.stringify(G.heart); } }
      o.one = new Set(f.map(x => x[0])).size === 1 && f.map(x => x[1]).join() === '0,1,2,3,4'; o.told = G.heart.told.length === 1; const sp = G.heart.sp; G.phase = 2; stage(1); G.told = ''; const n = heartNow(); o.next = n.n === 0 && n.t.sp !== sp; G.phase = 1; o.bad = cleanHeart({ sp: 'constructor', n: 99, p: 'x', told: ['toString'] }).told.length === 0 && cleanHeart(7) === null;
      const say = p => HEARTS.elf.concat(HEARTS.human, HEARTS.dwarf, HEARTS.halfling).map(h => storyLines(h.say, p).map(l => l.text).join()).join(); o.memory = say({ 0: 'a', 1: 'a' }) !== say({ 0: 'b', 1: 'b' }); return o; });
    check(fr.one && fr.told && fr.next && fr.memory && fr.bad, 'one friend a phase, five evenings, answers remembered, then somebody else ' + JSON.stringify(fr));
    check(fr.again === 1 && fr.saved === true, 'closing the game in the middle of an evening does not lose it');

    // the next phase
    check(await page.evaluate(() => { deal('foundling'); stage(0); G.phase = 2; beginStory(); return G.story.id === 'foundling' && G.story.phase === 2 && !G.story.done; }), 'a new phase deals the next unread story of that foe');

    // names and history through a merge, and a save in the middle of a story
    const kept = await page.evaluate(() => { S.towers = []; deal('rollcall'); stage(0); party(4); const [a, b] = S.towers; castParty(); G.mc = null; adoptMC(); G.mc.uid = S.towers[2].uid; G.story.c = { shield: b.uid, recruit: S.towers[3].uid }; a.downs = 1; b.downs = 2;
      a.level = b.level = 6; a.cls = ['fighter']; b.cls = ['wizard']; const n = b.look.name; tryFuse(a, b); if (merge) { while (merge) { merge.T = 99; mergeTap(); } } const t = S.towers.find(t => t.cls.length > 1);
      return { shield: isSoul(castHero('shield')) && castHero('shield').uid === b.uid && hostOf(castHero('shield')) === t, with: t.with.includes(n), downs: t.downs, deed: t.deeds.some(d => d.k === 'fuse' && d.x === n) }; });
    check(kept.shield && kept.with && kept.downs === 3 && kept.deed, 'whoever is merged keeps their part, and the hero who carries them their name and the knockdowns ' + JSON.stringify(kept));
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
    const side = await page.evaluate(() => { S.state = 'play'; S.waveActive = false; G.story = cleanStory(G.story); saveGame(); const was = JSON.stringify(G.story); startDaily(); const none = !storyNow() && S.tale.hp === 1 && !talkDue(); party(1); const deeds = (S.towers[0].deeds || []).length; dropFilm(); leaveSide(); return [none, deeds === 0, JSON.stringify(G.story) === was]; });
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
    await page.evaluate(() => { dropFilm(); showHome(); });
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
