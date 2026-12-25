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
        G.mc = null; G.phase = 1; G.faction = STORIES[id].foe; G.story = null; G.told = ''; if (!i) G.said = {}; G.needFaction = G.needMutator = false; loadRegion(i); beginStory(); S.gold = 99999;
        for (const [sp, cls, rank = 0] of party) { G.build = sp; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y);
          const t = S.towers.at(-1); t.look.name = 'ABCDEFGH'[S.towers.length - 1] + 'da'; Object.assign(t, { cls: [...cls], rank, level: 3 + rank * 4, met: true }); t.uid ||= newUid(); t.was = heroMark(t); }
        cancelMode(true); const t = S.towers[0]; G.mc = { uid: t.uid, sp: t.sp, look: { ...t.look } }; castParty();
        S.lives = lives; S.joined = []; if (downs) S.downed = { [S.towers.at(-1).uid]: downs }; if (boss >= 0) S.bossBy = S.towers[boss].uid; S.state = i === 9 ? 'world' : 'cleared'; S.result = { t: 9, stars: 2, shown: 0 }; };
      window.fresh = (...a) => { G.said = {}; stage(...a); };
      window.said = () => buildPanels(true).reduce((o, p) => { o[p.kind] = [p.word, ...p.lines.map(l => l.text)].join(' / '); return o; }, {});
    });
    // what is said depends on how it went and who is there
    const r = await page.evaluate(() => { const o = {}; fresh('nib', 1); o.clean = said(); fresh('nib', 1, { lives: 2, downs: 3 }); o.close = said(); o.downs = S.towers.at(-1).look.name;
      fresh('nib', 1, { lives: 16, boss: 1 }); o.boss = said(); fresh('nib', 1, { party: [['dwarf', []], ['dwarf', ['fighter']], ['dwarf', []]], lives: 15 }); o.same = said(); fresh('rollcall', 1, { party: [['elf', []], ['human', ['cleric']]] }); o.light = said(); fresh('rollcall', 1); o.dark = said();
      fresh('nib', 1); o.again = said(); return o; });
    check(/Nobody passed\./.test(r.clean.held) && /You barely held\./.test(r.close.held) && /3 times/.test(r.close.held) && /You healed/.test(r.close.healed), 'the first panels tell a clean defence from a narrow one, and who fell');
    check(r.clean.they !== r.close.they && /start trying/.test(r.clean.they) && /One more push/.test(r.close.they), 'the villain answers how you did');
    check(/Baroness|Duke/.test(r.boss.held) && /dwarves/.test(r.same.they) && /holy light|frighten the dead/.test(r.dark.they) && r.light.they !== r.dark.they, 'heroes speak of the boss they felled, the party and what the next foe fears');
    check(await page.evaluate(() => { fresh('nib', 1); return buildPanels().filter(p => !p.feed?.length).every(p => p.lines.length > 1 && new Set(p.lines.map(l => l.uid || l.name)).size > 1); }), 'every panel is a conversation, not one hero talking');
    check(JSON.stringify(r.clean) === JSON.stringify(r.again), 'the same result always says the same');
    // ten regions in a row with the same result do not repeat themselves
    const rep = await page.evaluate(() => { const all = {}; for (const id of Object.keys(STORIES)) { const L = []; for (let i = 0; i < 10; i++) { stage(id, i, { lives: 15, boss: 1 }); openPanels(); if (panels) L.push(...panels.list.flatMap(p => p.lines.map(l => p.kind + ': ' + l.text)).filter(x => /^(held|they)/.test(x))); reset(); } all[id] = L.length - new Set(L).size; } return all; });
    check(Object.values(rep).every(n => n <= 4), 'a whole campaign with the same result hardly repeats a line: ' + JSON.stringify(rep));
    // a few films really painted, playing by themselves: every kind of scene, for each foe
    const run = await page.evaluate(async () => { const out = [], t0 = performance.now(); for (const [id, i] of [['nib', 0], ['rollcall', 1], ['hatchling', 9], ['chosen', 6]]) { stage(id, i, { party: [['elf', ['cleric', 'fighter'], 2], ['human', ['wizard', 'druid', 'sorcerer'], 4], ['dwarf', ['fighter'], 1], ['halfling', ['druid'], 3]] }); openPanels(); let n = 0, t = 0; const seen = new Set();
        while (panels && n++ < 6000) { if (!panels.ready) await new Promise(r => setTimeout(r)); seen.add(panels.list[panels.i].kind); const last = panels.i === panels.list.length - 1 && !panels.list.at(-1).feed.length && panels.line === panels.list.at(-1).lines.length - 1; if (last && panels.ready) { panelTap(); break; }
          t += panels.ready ? 0.25 : 0; panelStep(0.25); if (panels?.ask) { panels.T += 1; $('pnPick').querySelector('button').click(); } }
        out.push({ id, i, seen: [...seen].join(), t: Math.round(t), open: !!panels, told: G.told === talkKey() }); }
      stage('welcome', 3); for (const go of [() => openScene(), () => openIntro(() => {})]) { reset(); go(); for (const p of panels.list) { panels.i = panels.list.indexOf(p) - 1; panelNext(); for (let n = 0; !panels.ready && n < 600; n++) { panelStep(0); await new Promise(r => setTimeout(r)); } panels.T = 9; panelDraw(); if (!panels.ready) out.push({ open: true, id: p.kind }); } } reset(); return out; });
    check(run.every(o => !o.open && o.told) && run.map(o => o.seen).join(' ') === 'held,healed,rose,vigil held,healed,hearts,they,stranger held,ending,hearts,they held,healed,rose,vigil', 'films play by themselves for every foe and stop only for an answer: ' + run.map(o => o.t + ' s').join(', '));

    // every region of every story, at three sizes: no broken text, nothing off the screen (the pictures themselves are not painted here)
    await films(page);
    for (const [w, h] of [[393, 795], [320, 480], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60);
      const bad = await page.evaluate(() => { const bad = new Set(), R = e => e.getBoundingClientRect(); document.head.insertAdjacentHTML('beforeend', '<style>.bub,#pnPick button{animation:none!important}</style>');
        const look = at => { const m = panels, p = m.list[m.i], l = p.lines[m.line], e = document.querySelector('.bub'), s = R($('panels')), pick = $('pnPick').children.length ? R($('pnPick')) : null, info = $('pnInfo').classList.contains('hidden') ? null : R($('pnInfo')); at += ` ${p.kind} "${l?.text || ''}"`;
          if (pick && (pick.top < s.top + m.V.top || pick.bottom > s.bottom || pick.left < s.left || pick.right > s.right)) bad.add(at + ' cards off screen'); if (pick && $('pnPick').scrollHeight > $('pnPick').clientHeight + 1 && m.V.h > 500) bad.add(at + ' cards scroll');
          if (info && (info.left < s.left || info.right > s.right || info.top < s.top + m.V.h * 0.5)) bad.add(at + ' plate is too big');
          if (!e || !l) return; const b = R(e); if (/\[\w+\]|undefined|null|NaN/.test((l.name || '') + l.text + p.word)) bad.add(at + ' broken text');
          if (b.left < s.left || b.right > s.right || b.bottom > s.bottom - 10 || e.scrollWidth > e.clientWidth + 1) bad.add(at + ' bubble off screen'); if (b.top < s.top + m.V.top) bad.add(at + ' bubble on the caption');
          for (const o of [pick, info]) if (o && b.bottom > o.top + 1 && m.V.h > 500) bad.add(at + ' bubble under the cards');
          if (l.uid && !p.art.heads[l.below ? 'below' : l.uid]) bad.add(at + ' is not in the picture');
          if (m.V.w === 393 && l.uid) for (const [u, q] of Object.entries(p.art.heads)) if (Array.isArray(q) && !['foe', 'below', 'fire', 'torch'].includes(u) && u !== String(l.uid)) { const x = s.left + m.V.x + q[0] * m.V.k, y = s.top + m.V.y + (q[1] + 40) * m.V.k; if (x > b.left && x < b.right && y > b.top && y < b.bottom) bad.add(at + ' bubble covers a head'); } };
        const play = (at, way) => { let n = 0; while (panels && n++ < 200) { const m = panels; if (!m.ready) panelStep(0); m.T += 1; if (m.ask) { look(at); const B = $('pnPick').querySelectorAll('button[data-i]'); B[way % B.length].click(); } else panelTap(); if (panels) look(at); } if (panels) bad.add(at + ' never ends'); };
        const five = [['elf', ['cleric'], 2], ['human', ['wizard'], 4], ['dwarf', ['fighter'], 1], ['halfling', ['druid'], 3], ['elf', ['sorcerer'], 2]];
        for (const id of Object.keys(STORIES)) { let H = null; for (let i = 0; i < 10; i++) { const keep = H; stage(id, i, { lives: [20, 14, 3][i % 3], downs: i % 3, party: i > 3 ? five : undefined }); if (keep) { const t = S.towers.find(t => t.sp === keep.sp && !isMC(t)); G.heart = { ...keep, uid: t.uid }; }
          S.towers.forEach(t => { t.look.name = 'Wilhelmina Thorn'; }); openPanels(); play(`${id} ${i}`, i); H = G.heart; loadRegion(i, { gold: 0, towers: S.towers }); beginStory(); reset(); S.towers.forEach((t, n) => { if (n < 2) t.was = { lv: 1, rank: 0, cls: 0, abil: [], pot: {} }; }); openScene(); play(`${id} ${i} arrival`, 0); }
          stage(id, 0); G.mc.look.name = 'Wilhelmina Thorn'; openIntro(() => {}); play(id + ' opening', 0); }
        reset(); return [...bad]; });
      check(!bad.length, `all 90 regions, arrivals and openings fit ${w}x${h}: ${bad.length ? bad.length + ': ' + bad.slice(0, 14).join('\n') : 'ok'}`); }
    await page.setViewportSize({ width: 393, height: 795 }); await page.waitForTimeout(60);
    check(await page.evaluate(() => { reset(); settings.motion = 'reduce'; stage('nib', 2); openPanels(); for (let n = 0; panels && !panels.ready && n < 400; n++) panelStep(0); panelStep(0); const ok = panels.line === 0; for (let n = 0; n < 60; n++) panelStep(1); const still = panels.i === 0; settings.motion = 'auto'; return ok && still; }), 'reduced motion: still pictures that wait for a tap');
    check(await page.evaluate(() => { reset(); settings.scenes = false; stage('nib', 2); const off = !talkDue(); settings.scenes = true; return off; }), 'Story scenes off: no panels');
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
