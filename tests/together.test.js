// Heroes merged into another stay in the story: they keep their voice, part, friendship and memories, through a save and a Retry, and every
// story reads cleanly when the whole party is one hero.
const { open, newRun, check, films } = require('./lib');

(async () => {
  console.log('together');
  const { browser, page, errors } = await open({ width: 393, height: 795, scenes: true });
  try {
    await newRun(page, { hero: 'elf' }); await films(page);
    await page.evaluate(() => {
      requestAnimationFrame = () => 0; dropFilm(); P.tutorial = 999; P.lessons = { merge: 1, ascend: 1 };
      const CL = ['fighter', 'wizard', 'druid', 'sorcerer', 'cleric'];
      window.skipMerge = () => { while (merge) { merge.T = 99; mergeTap(); } };
      window.begin = (id, sps, i = 0) => { P.tales = {}; const L = storiesOf(STORIES[id].foe); for (const k of L.slice(0, L.indexOf(id))) P.tales[k] = { n: 1, p: {} };
        G.phase = 1; G.faction = STORIES[id].foe; G.story = G.heart = G.mc = null; G.told = ''; G.said = {}; G.needFaction = G.needMutator = false; S.towers = []; loadRegion(i); beginStory(); S.gold = 1e9;
        sps.forEach((sp, n) => { G.build = sp; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y);
          const t = S.towers.at(-1); t.look.name = ['Talis', 'Durna', 'Mira', 'Pip', 'Osk'][n]; t.cls = [CL[n]]; t.level = 18; t.rank = 3; t.met = true; t.was = heroMark(t); });
        cancelMode(true); const t = S.towers[0]; G.mc = { uid: t.uid, sp: t.sp, look: { ...t.look } }; castParty(); };
      window.mergeAll = (into = 0) => { const a = S.towers[into]; for (const b of S.towers.filter(t => t !== a)) { S.gold = 1e9; tryFuse(a, b); skipMerge(); } return S.towers; };
      window.go = (i, state = 'cleared') => { loadRegion(i, carryOver()); S.state = i === 9 ? 'world' : state; G.told = ''; };
    });

    // one merge: the part, the face and the friendship stay with the companion
    const one = await page.evaluate(() => { begin('treaty', ['elf', 'dwarf', 'human', 'halfling']); const o = {}, b = castHero('shield'), n = b.look.name, face = JSON.stringify(b.look); b.downs = 2;
      G.heart = { uid: b.uid, sp: b.sp, n: 2, p: ['a', 'b'], told: [], at: '' }; openMergeCard(mcHero(), b); o.card = /keeps talking to you, and your friendship goes on/.test($('card').textContent); closeModal();
      const start = structuredClone(S.towers); S.gold = 1e9; tryFuse(mcHero(), b); o.fare = merge.say.map(l => l.name + ': ' + l.text); skipMerge(); castParty(); const s = castHero('shield');
      o.part = isSoul(s) && s.uid === b.uid && s.look.name === n && JSON.stringify(s.look) === face && s.downs === 2 && hostOf(s) === mcHero(); o.parts = new Set(['captain', 'shield', 'recruit', 'sworn'].map(k => castHero(k)?.uid)).size;
      go(5); const h = heartNow(); o.heart = h.t.uid === b.uid && h.n === 2; const p = heartPanel(h, landOf(S.region, 5)); o.light = p.d.party[1].soul === true && p.lines.some(l => l.uid === b.uid) && /listening out/.test(p.lines[0].text);
      const l = lineOf({ who: 's', text: 'Hello.' }, [mcHero()]); o.bubble = l.uid === mcHero().uid && l.name === n && !!l.voice && l.soul;
      openSheet(mcHero()); o.sheet = /Together with/.test($('card').textContent) && $('card').querySelectorAll('.souls svg').length > 0; closeModal();
      saveGame(); const flat = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v), was = flat([G.heart, soulsOf(mcHero()), G.story.c]); G.started = false; loadSave(); const is = flat([G.heart, soulsOf(mcHero()), G.story.c]); o.saved = is === was || was + is;
      S.towers = start; castParty(); o.back = castHero('shield') === S.towers.find(t => t.uid === b.uid) && heroBy(b.uid) === castHero('shield'); return o; });
    check(one.card && one.fare.length === 2 && /do speeches/.test(one.fare[0]), 'the card says what stays, and the two say goodbye: ' + one.fare.join(' / '));
    check(one.part && one.parts === 4 && one.bubble, 'the companion keeps the part, name and face, and speaks from the hero who carries them');
    check(one.heart && one.light, 'the friendship goes on at the next part, with the friend as a figure of light, in words that fit');
    check(one.sheet && one.saved === true && one.back, 'the sheet shows who is inside, a save keeps them, and a Retry gives them their body back ' + JSON.stringify(one));

    // a friend you fell out with
    const sore = await page.evaluate(() => ['human', 'elf', 'dwarf', 'halfling'].map(sp => { begin('nib', ['human', sp]); const [a, b] = S.towers, line = () => farewell(a, b).map(l => l.text).join(); G.heart = { uid: b.uid, sp, n: 2, p: ['a', 'a'], told: [] }; const well = line(); G.heart.n = 3; const bad = line(); G.heart.n = 4; G.heart.p = ['a', 'a', 'b', 'a']; const mended = line(); G.heart.p[3] = 'b'; return well !== bad && mended === well && line() === bad; }).join());
    check(sore === 'true,true,true,true', 'a friend you fell out with says something else, until it is mended ' + sore);
    const text = await page.evaluate(() => { const bad = [], K = Object.keys(SPECIES), len = (at, t) => { for (const x of t.split(' | ')) if (x.replace(/^[abcmo]: /, '').split(/\s+/).length > 18) bad.push(at + ': ' + x); };
      for (const b of K) { len('sore', FAREWELL_SORE[b]); for (const a of K) { const t = FAREWELLS[b][a]; if (!/^b: .+ \| a: .+/.test(t)) bad.push(`${b} into ${a}`); len('farewell', t); } if (!PANEL_WITHIN[b].any || !PANEL_WITHIN[b].grim) bad.push(b + ' says nothing on the hill'); }
      for (const sp of K) HEARTS[sp].forEach((r, i) => { for (const [f, to] of r.inside || []) if (![r.say, ...(r.ask || []).flat()].some(x => x.includes(f))) bad.push(`${sp} ${i}: nothing to swap for "${f}"`);
        const R = insideRow(r); for (let n = 0; n < 16; n++) { const p = Object.fromEntries([0, 1, 2, 3].map(k => [k, 'ab'[n >> k & 1]])), L = storyLines(R.say, p); if (!L.length || L.length > 5) bad.push(`${sp} ${i} has ${L.length} lines`); for (const l of L) len(`${sp} ${i}`, l.text); } });
      return bad; });
    check(!text.length, 'every pair of species has a farewell, and nothing runs long ' + [...new Set(text)].join('\n'));

    // everybody in one hero, and everybody in a companion: all nine stories, start to end
    for (const into of [0, 1]) {
      const all = await page.evaluate(into => { const bad = [], heard = new Set(), kinds = new Set(); let lines = 0;
        for (const id of Object.keys(STORIES)) { begin(id, into ? ['dwarf', 'human', 'elf', 'halfling'] : ['elf', 'dwarf', 'human', 'halfling']);
          if (into) { const a = S.towers[1]; for (const b of S.towers.slice(2)) { S.gold = 1e9; tryFuse(a, b); skipMerge(); } } else mergeAll();
          if (allSouls().length !== (into ? 2 : 3)) bad.push(id + ' lost somebody');
          for (let i = 0; i < 10; i++) { go(i); S.lives = [20, 14, 3][i % 3]; castParty(); for (const k of ['shield', 'recruit', 'sworn']) if (!castHero(k)) bad.push(`${id} ${i}: nobody has the part ${k}`); for (const l of storyIn()) if (/\[|undefined|null/.test(l.text + (l.name || ''))) bad.push(`${id} ${i} in: ${l.text}`);
            openPanels(); for (const p of panels.list) kinds.add(p.kind); for (const [who, t, face, kind] of readFilm(() => i % 2)) { lines++; if (/\[|undefined|null|NaN/.test(who + t) || !t.trim() || who === '!' || (who && !face)) bad.push(`${id} ${i} ${kind}: ${who}: ${t}`); if (/Everyone being me|fire with one/.test(t)) bad.push(`${id} ${i} thinks it is alone: ${t}`); heard.add(who.split(',')[0]); } }
          if (!G.heart || G.heart.n !== 5) bad.push(`${id}: the friendship got to ${G.heart?.n}`); }
        for (const n of ['Durna', 'Mira', 'Pip']) if (!heard.has(n)) bad.push(n + ' was never heard');
        return { bad: [...new Set(bad)], lines, kinds: [...kinds].join() }; }, into);
      check(!all.bad.length, `all nine stories with everyone in ${into ? 'one companion' : 'your own hero'} (${all.lines} lines) ${all.bad.slice(0, 12).join('\n')}`);
    }

    // bubbles stay on the screen, with a face on them
    for (const [w, h] of [[393, 795], [320, 480], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60);
      const bad = await page.evaluate(() => { const bad = new Set(), R = e => e.getBoundingClientRect(); document.head.insertAdjacentHTML('beforeend', '<style>.bub,#pnPick button{animation:none!important}</style>');
        begin('hatchling', ['elf', 'dwarf', 'human', 'halfling']); for (const t of S.towers) t.look.name = 'Wilhelmina Thorn'; const [a, b] = S.towers; S.gold = 1e9; tryFuse(a, b);
        for (const l of merge.say) { merge.T = l.at + 0.1; mergeDraw(); const e = $('mgSay').firstChild, r = R(e), s = R($('merge')); if (r.left < s.left || r.right > s.right || r.bottom > s.bottom || r.top < R($('mgA')).bottom) bad.add('farewell off screen: ' + l.text); } skipMerge(); mergeAll();
        for (let i = 0; i < 10; i++) { go(i); S.lives = [20, 14, 3][i % 3]; openPanels(); let n = 0; while (panels && n++ < 300) { const m = panels; if (!m.ready) panelStep(0); m.T += 1; if (m.ask) { const B = $('pnPick').querySelectorAll('button[data-i]'), k = R($('pnPick')), s = R($('panels')); if (k.top < s.top || k.bottom > s.bottom) bad.add(`${i} cards off screen`); B[0].click(); } else panelTap(); if (!panels) break;
            const l = panels.list[panels.i].lines[panels.line], e = document.querySelector('.bub'); if (!l || !e) continue; const r = R(e), s = R($('panels')); if (r.left < s.left || r.right > s.right || r.bottom > s.bottom - 10 || r.top < s.top + panels.V.top) bad.add(`${i} "${l.text}" off screen`); } }
        return [...bad]; });
      check(!bad.length, `farewells and bubbles fit ${w}x${h} ${bad.join('\n')}`); }

    // the line broke with everybody in one hero: the voice from inside answers, and speaks again at the fire once it was held
    const fell = await page.evaluate(() => { const bad = []; for (const id of ['nib', 'chosen']) for (const sp of ['human', 'elf', 'dwarf', 'halfling']) for (let i = 0; i < 10; i++) { begin(id, ['human', sp], i); go(i); mergeAll(); G.losses = null;
        const grim = storyNow().road[i].grim | 0, inside = L => L.some(l => l.soul && l.uid === S.towers[0].uid && l.name === 'Durna');
        for (const n of [1, 2]) { emit('lost'); const L = buildPanels(true, true)[0].lines; if (grim < 2 && !inside(L)) bad.push(`${id} ${sp} ${i} loss ${n}`); if (L.some(l => /\[|undefined/.test(l.text) || l.text.split(' ').length > 18)) bad.push(`${id} ${sp} ${i}: ` + L.map(l => l.text)); }
        S.state = 'cleared'; const h = buildPanels(true).find(p => p.kind === 'healed'); if (h && grim < 2 && !inside(h.lines)) bad.push(`${id} ${sp} ${i} held after all`); } G.losses = null; return bad; });
    check(!fell.length, 'after a loss the voice from inside answers, and remembers it at the next fire ' + fell.slice(0, 5).join('\n'));

    // old saves, broken saves, and modes without a story
    const old = await page.evaluate(() => { const o = []; begin('nib', ['human', 'elf']); mergeAll(); const t = S.towers[0]; delete t.souls; saveGame(); G.started = false; loadSave(); o.push(!soulsOf(S.towers[0]).length, /Together with/.test((openSheet(S.towers[0]), $('card').textContent))); closeModal();
      o.push(cleanSouls('x').length === 0, cleanSouls([{ uid: 'a', sp: 'constructor' }, null, { uid: 'b', sp: 'elf', cls: ['x', 'wizard'], look: 5 }]).length === 1);
      settings.scenes = false; begin('nib', ['human', 'elf']); S.gold = 1e9; tryFuse(...S.towers); o.push(merge.say.length === 0 && merge.fare === 0, soulsOf(S.towers[0]).length === 1); skipMerge(); settings.scenes = true; return o; });
    check(old.every(Boolean), 'a hero merged before this keeps the names, a broken save cannot break it, and without story scenes there is no farewell ' + old);
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
