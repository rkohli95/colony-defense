// The film after a region: it follows the result and the party, carries the campaign story and its choices, keeps every bubble and card on
// the screen and off other people's heads, and paints without errors for every foe.
const { open, newRun, check, films } = require('./lib');

(async () => {
  console.log('panels');
  const { browser, page, errors } = await open({ width: 393, height: 795, scenes: true });
  try {
    await newRun(page, { hero: 'elf' });
    await page.evaluate(() => {
      requestAnimationFrame = () => 0; P.tutorial = 999;
      window.reset = () => { panels = null; $('panels').classList.add('hidden'); $('pnSay').innerHTML = $('pnPick').innerHTML = ''; G.heart = null; };
      window.stage = (id, i, { lives = 20, party = [['elf', []], ['human', ['wizard']], ['dwarf', []], ['halfling', []]], downs = 0, boss = -1 } = {}) => {
        reset(); P.tales = {}; const L = storiesOf(STORIES[id].foe); for (const k of L.slice(0, L.indexOf(id))) P.tales[k] = { n: 1, p: {} };
        G.losses = null; G.mc = null; G.phase = 1; G.faction = STORIES[id].foe; G.story = null; G.told = ''; if (!i) G.said = {}; G.needFaction = G.needMutator = false; loadRegion(i); beginStory(); S.gold = 99999;
        for (const [sp, cls, rank = 0] of party) { G.build = sp; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y);
          const t = S.towers.at(-1); t.look.name = 'ABCDEFGH'[S.towers.length - 1] + 'da'; Object.assign(t, { cls: [...cls], rank, level: 3 + rank * 4, met: true }); t.uid ||= newUid(); }
        cancelMode(true); const t = S.towers[0]; G.mc = { uid: t.uid, sp: t.sp, look: { ...t.look } }; castParty();
        S.lives = lives; S.joined = []; if (downs) S.downed = { [S.towers.at(-1).uid]: downs }; if (boss >= 0) S.bossBy = S.towers[boss].uid; S.state = i === 9 ? 'world' : 'cleared'; S.result = { t: 9, stars: 2, shown: 0 }; };
      window.fresh = (...a) => { G.said = {}; stage(...a); };
      window.said = () => buildPanels(true).reduce((o, p) => { o[p.kind] = [p.word, ...p.lines.map(l => l.text)].join(' / '); return o; }, {});
    });
    // what is said depends on how it went and who is there
    const r = await page.evaluate(() => { const o = {}, w = (...a) => { fresh(...a); return buildPanels()[0].word; }; o.clean = w('nib', 1); o.close = w('nib', 1, { lives: 2, downs: 3 }); o.some = w('nib', 1, { lives: 15 }); o.grim = w('hatchling', 5); fresh('nib', 1); o.a = said(); fresh('nib', 1); o.b = said(); return o; });
    check(r.clean === 'Nobody passed.' && r.close === 'You barely held.' && r.some === 'You held.' && r.grim === 'Nobody slept.', 'the caption over the fire tells how it went');
    check(JSON.stringify(r.a) === JSON.stringify(r.b), 'the same result always says the same');
    // Ravi's rule: what is said between two regions moves the story, asks something, or pays off a choice. So it stays short.
    const gap = await page.evaluate(() => { const out = { most: 0, sum: 0, n: 0, bad: [] }, story = id => { const s = STORIES[id]; return JSON.stringify([s, LEADS[id], GATE, GATE_LINK, VIGILS[id], ENDINGS[id], ARRIVALS, HOODS_OFF, NEWCOMERS, TONGUES[id], HEARTS]); };
      for (const id of Object.keys(STORIES)) { const all = story(id); for (let i = 0; i < 9; i++) { stage(id, i, { lives: 15 }); const L = buildPanels(); let n = 0; for (const p of L) for (const l of [...p.lines, ...(p.feed || []).flatMap(x => x.late ? storyLines(x.late) : [x])]) { if (!l.text) continue; n++; if (p.kind !== 'hearts' && !all.includes(JSON.stringify(l.text).slice(1, -1).slice(0, 24)) && !/\[/.test(l.text)) out.bad.push(l.text); }
        if (L.length > 3) out.bad.push(`${id} ${i}: ${L.length} scenes`); n += storyIn().length; out.most = Math.max(out.most, n); out.sum += n; out.n++; reset(); } } return out; });
    check(!gap.bad.length && gap.sum / gap.n < 11 && gap.most <= 18, `between two regions there are ${(gap.sum / gap.n).toFixed(1)} lines, ${gap.most} at most ${gap.bad.slice(0, 5).join('\n')}`);
    // a few films really painted, playing by themselves: every kind of scene, for each foe
    const run = await page.evaluate(async () => { const out = [], t0 = performance.now(); for (const [id, i] of [['nib', 0], ['rollcall', 1], ['hatchling', 9], ['chosen', 6]]) { stage(id, i, { party: [['elf', ['cleric', 'fighter'], 2], ['human', ['wizard', 'druid', 'sorcerer'], 4], ['dwarf', ['fighter'], 1], ['halfling', ['druid'], 3]] }); openPanels(); let n = 0, t = 0; const seen = new Set();
        while (panels && n++ < 6000) { if (!panels.ready) await new Promise(r => setTimeout(r)); seen.add(panels.list[panels.i].kind); const last = panels.i === panels.list.length - 1 && !panels.list.at(-1).feed?.length && panels.line === panels.list.at(-1).lines.length - 1; if (last && panels.ready) { panelTap(); break; }
          t += panels.ready ? 0.25 : 0; panelStep(0.25); if (panels?.ask) { panels.T += 1; $('pnPick').querySelector('button').click(); } }
        out.push({ id, i, seen: [...seen].join(), t: Math.round(t), open: !!panels, told: G.told === talkKey() }); }
      stage('welcome', 3); for (const go of [() => openScene(), () => openIntro(() => {}), () => { S.towers[0].two = [S.towers[0], S.towers[1]].map(twoOf); openFilm([joinShot()], () => {}); }]) { reset(); go(); for (const p of panels.list) { panels.i = panels.list.indexOf(p) - 1; panelNext(); for (let n = 0; !panels.ready && n < 600; n++) { panelStep(0); await new Promise(r => setTimeout(r)); } panels.T = 9; panelDraw(); if (!panels.ready) out.push({ open: true, id: p.kind }); } } reset(); return out; });
    check(run.every(o => !o.open && o.told) && run.map(o => o.seen).join(' ') === 'healed,vigil healed,hearts,stranger ending,hearts healed,vigil', 'films play by themselves for every foe and stop only for an answer: ' + run.map(o => o.t + ' s').join(', '));

    // the arrow moves talks on, each line moves on by itself after ten seconds, and the last one waits
    const arrow = await page.evaluate(async () => { fresh('nib', 1); openPanels(); const m = panels, o = {}, step = async s => { for (let t = 0; t < s && panels; t += 0.1) { while (!panels.ready) { panelStep(0); await new Promise(r => setTimeout(r)); } panelStep(0.1); } }; await step(PANEL_TIME.healed.say + 0.3); o.shown = !$('pnGo').classList.contains('hidden'); o.a = m.line; await step(9); o.b = m.line; await step(1.2); o.c = m.line; $('pnGo').click(); o.d = [m.i, m.line];
      while (panels && !(m.i === m.list.length - 1 && !m.list[m.i].feed?.length && m.line === m.list[m.i].lines.length - 1)) { while (!m.ready) { panelStep(0); await new Promise(r => setTimeout(r)); } m.T += 1; if (m.ask) $('pnPick').querySelector('button[data-i]').click(); else panelTap(); }
      await step(30); o.waits = panels === m; o.last = $('pnGo').classList.contains('last') && $('pnTap').textContent; $('pnGo').click(); o.end = !panels; reset(); return o; });
    check(arrow.shown && arrow.a === 0 && arrow.b === 0 && arrow.c === 1 && (arrow.d[0] > 0 || arrow.d[1] === 2), 'a line stays ten seconds, and the arrow moves on sooner ' + JSON.stringify(arrow));
    check(arrow.waits && arrow.last === 'Tap to break camp' && arrow.end, 'the last line waits for the player');

    // the line fell: a scene the first time, one line the second, nothing after; the next fire remembers it
    const fell = await page.evaluate(async () => { const o = {}, lose = () => { S.state = 'lost'; emit('lost'); }, retry = () => { $('bWave').click(); const p = panels?.list[0]; return p ? [p.kind, p.word, ...p.lines.map(l => l.text)] : null; };
      fresh('nib', 1); S.start.towers = structuredClone(S.towers); lose(); o.first = retry(); o.waits = S.state; o.t = 0; while (panels && o.t < 60) { if (!panels.ready) await new Promise(r => setTimeout(r)); else o.t += 0.25; const last = panels.ready && panels.line === panels.list[0].lines.length - 1 && panels.T - panels.at > 3; if (last) { panelTap(); break; } panelStep(panels.ready ? 0.25 : 0); } o.after = [S.state, S.regionIdx, !!panels];
      const s = structuredClone(serialize()); G.losses = null; hydrate(s); o.saved = lossesHere(); requestAnimationFrame = () => 0;
      lose(); o.second = retry(); closePanels(); lose(); o.third = retry(); o.play = S.state;
      S.state = 'cleared'; S.lives = 15; o.won = said().healed; loadRegion(2, { gold: 0, towers: S.towers }); S.state = 'cleared'; o.next = lossesHere();
      fresh('nib', 1, { downs: 3 }); lose(); o.down = retry(); reset(); fresh('nib', 1, { party: [['elf', []]] }); lose(); o.solo = retry(); reset();
      o.bad = []; for (const id of Object.keys(STORIES)) for (let i = 0; i < 10; i++) { fresh(id, i); lose(); const L = retry(), P = panels.list[0].lines; if (L.some(x => /\[\w+\]|undefined/.test(x)) || P.length !== (storyNow().road[i].grim === 2 ? 0 : 2) || P.some(l => l.text.split(' ').length > 18)) o.bad.push(id + i); reset(); }
      fresh('nib', 1); settings.scenes = false; lose(); o.off = [retry(), S.state]; settings.scenes = true; reset(); return o; });
    check(fell.first[0] === 'broke' && fell.first.length === 4 && fell.waits === 'lost' && fell.after.join() === 'play,1,false', `the first loss plays a scene, then the region starts again (${fell.t} s)`);
    check(fell.saved === 1 && fell.second.length === 3 && /again/.test(fell.second[1]) && fell.third === null && fell.play === 'play', 'the second loss gets one line, the third none, and a save keeps count');
    check(/fourth/i.test(fell.won) && fell.next === 0, 'the next fire remembers the losses: ' + fell.won);
    check(/went down|mud|I fell|getting up/.test(fell.down[3]) && fell.solo.length === 4 && !fell.bad.length && fell.off[0] === null && fell.off[1] === 'play', 'whoever fell most answers, a lone hero answers alone, and Story scenes off skips it ' + fell.bad);

    // every region of every story, at three sizes: no broken text, nothing off the screen (the pictures themselves are not painted here)
    await films(page);
    for (const [w, h] of [[393, 795], [320, 480], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60);
      const bad = await page.evaluate(() => { const bad = new Set(), R = e => e.getBoundingClientRect(); document.head.insertAdjacentHTML('beforeend', '<style>.bub,#pnPick button{animation:none!important}</style>');
        const look = at => { const m = panels, p = m.list[m.i], l = p.lines[m.line], e = document.querySelector('.bub'), s = R($('panels')), pick = $('pnPick').children.length ? R($('pnPick')) : null, info = $('pnInfo').classList.contains('hidden') ? null : R($('pnInfo')); at += ` ${p.kind} "${l?.text || ''}"`;
          if (pick && (pick.top < s.top + m.V.top || pick.bottom > s.bottom || pick.left < s.left || pick.right > s.right)) bad.add(at + ' cards off screen'); if (pick && $('pnPick').scrollHeight > $('pnPick').clientHeight + 1 && m.V.h > 500) bad.add(at + ' cards scroll');
          if (info && (info.left < s.left || info.right > s.right || info.bottom > s.top + m.V.h * 0.5)) bad.add(at + ' plate is too big');
          // Ravi's rule: words stay above the people in the picture
          const skin = q => Array.isArray(q) ? s.top + m.VP.y + q[1] * m.VP.k : 1e9, top = Math.min(1e9, ...Object.entries(p.art?.heads || {}).filter(([k]) => !['foe', 'fire', 'below', 'torch'].includes(k)).map(([, q]) => skin(q)));
          if (m.V.w === 393) for (const o of [pick, info]) if (o && o.bottom > top + 1) bad.add(at + ' cards or plate over a head');
          if (!e || !l) return; const b = R(e); if (/\[\w+\]|undefined|null|NaN/.test((l.name || '') + l.text + p.word)) bad.add(at + ' broken text');
          if (b.left < s.left || b.right > s.right || b.bottom > s.bottom - 10 || e.scrollWidth > e.clientWidth + 1) bad.add(at + ' bubble off screen'); if (b.top < s.top + (p.cine ? m.V.row : m.V.top)) bad.add(at + ' bubble on the caption');
          if (pick && b.bottom > pick.top + 1 && m.V.h > 500) bad.add(at + ' bubble under the cards'); if (info && b.top < info.bottom - 1 && m.V.h > 500) bad.add(at + ' bubble on the plate');
          if (l.uid && !p.art.heads[l.below ? 'below' : l.uid]) bad.add(at + ' is not in the picture');
          if (m.V.w === 393 && l.uid) for (const [u, q] of Object.entries(p.art.heads)) if (Array.isArray(q) && !['foe', 'below', 'fire', 'torch'].includes(u) && u !== String(l.uid)) { const x = s.left + m.VP.x + q[0] * m.VP.k, y = s.top + m.VP.y + (q[1] + 40) * m.VP.k; if (x > b.left && x < b.right && y > b.top && y < b.bottom) bad.add(at + ' bubble covers a head'); } };
        const play = (at, way) => { let n = 0; while (panels && n++ < 200) { const m = panels; if (!m.ready) panelStep(0); m.T += 1; if (m.ask) { look(at); const B = $('pnPick').querySelectorAll('button[data-i]'); B[way % B.length].click(); } else panelTap(); if (panels) look(at); } if (panels) bad.add(at + ' never ends'); };
        const five = [['elf', ['cleric'], 2], ['human', ['wizard'], 4], ['dwarf', ['fighter'], 1], ['halfling', ['druid'], 3], ['elf', ['sorcerer'], 2]];
        for (const id of Object.keys(STORIES)) { let H = null; for (let i = 0; i < 10; i++) { const keep = H; stage(id, i, { lives: [20, 14, 3][i % 3], downs: i % 3, party: i > 3 ? five : undefined }); if (keep) { const t = S.towers.find(t => t.sp === keep.sp && !isMC(t)); G.heart = { ...keep, uid: t.uid }; }
          S.towers.forEach(t => { t.look.name = 'Wilhelmina Thorn'; }); openPanels(); play(`${id} ${i}`, i); H = G.heart; loadRegion(i, { gold: 0, towers: S.towers }); beginStory(); reset(); S.towers[0].two = [S.towers[0], S.towers[1]].map(twoOf); openScene(); play(`${id} ${i} arrival`, 0);
          reset(); S.state = 'lost'; for (const n of [1, 2]) { G.losses = { at: talkKey(), n }; openBroke(() => {}); play(`${id} ${i} loss ${n}`, 0); reset(); } }
          stage(id, 0); G.mc.look.name = 'Wilhelmina Thorn'; openIntro(() => {}); play(id + ' opening', 0); }
        reset(); return [...bad]; });
      check(!bad.length, `all 90 regions, arrivals and openings fit ${w}x${h}: ${bad.length ? bad.length + ': ' + bad.slice(0, 14).join('\n') : 'ok'}`); }
    await page.setViewportSize({ width: 393, height: 795 }); await page.waitForTimeout(60);
    // the narrator's lettering: every word there, wide enough to read, inside its box
    const set = await page.evaluate(async () => { await document.fonts.load("700 40px 'Grenze Gotisch'"); const bad = [], box = { x: 14, y: 100, w: 365, h: 230 }; let n = 0, least = 99;
      const lines = [...Object.values(OPENINGS).flat(), ...Object.values(OPENING_YOU.first), OPENING_YOU.again, ...JSON.stringify([STORIES, ENDINGS, TONGUES]).match(/(?<=\\nn: )[^\\"@]+/g).map(t => t.replace(/\[\w+\]/g, 'Wilhelmina Thorn').trim())];
      for (const l of lines) { const s = Lettering.set(l, box, 'goblins', 1), b = s.box; n++; least = Math.min(least, s.small); if (Lettering.rowsOf(l).flat().map(r => r.t).join(' ') !== plainLine(l)) bad.push('words lost: ' + l); if (b.x < 13 || b.x + b.w > 380 || b.y < 99 || b.y + b.h > 336) bad.push('too big: ' + l); if (s.small < 15) bad.push(s.small.toFixed(1) + ' px: ' + l); }
      return { bad, n, least }; });
    check(set.n > 60 && !set.bad.length, `${set.n} narrated lines are lettered whole, ${set.least.toFixed(1)} px at the least ${set.bad.slice(0, 8).join('\n')}`);
    check(await page.evaluate(() => { reset(); settings.motion = 'reduce'; stage('nib', 2); openPanels(); for (let n = 0; panels && !panels.ready && n < 400; n++) panelStep(0); panelStep(0); const ok = panels.line === 0; for (let n = 0; n < 60; n++) panelStep(1); const still = panels.i === 0; settings.motion = 'auto'; return ok && still; }), 'reduced motion: still pictures that wait for a tap');
    check(await page.evaluate(() => { reset(); settings.scenes = false; stage('nib', 2); const off = !talkDue(); settings.scenes = true; return off; }), 'Story scenes off: no panels');
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
