// The four story panels after a region: they follow the result and the party, carry the campaign story's lines, leave the choices to the
// campfire, keep every bubble on the screen, and paint without errors for every foe.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('panels');
  const { browser, page, errors } = await open({ width: 393, height: 795, scenes: true });
  try {
    await newRun(page, { hero: 'elf' });
    await page.evaluate(() => {
      requestAnimationFrame = () => 0; P.tutorial = 999;
      window.reset = () => { talk = panels = null; if (scene) closeScene(); for (const k of ['talk', 'panels']) $(k).classList.add('hidden'); };
      window.stage = (id, i, { lives = 20, party = [['elf', []], ['human', ['wizard']], ['dwarf', []], ['halfling', []]], downs = 0, boss = -1 } = {}) => {
        reset(); P.tales = {}; const L = storiesOf(STORIES[id].foe); for (const k of L.slice(0, L.indexOf(id))) P.tales[k] = { n: 1, p: {} };
        G.mc = null; G.phase = 1; G.faction = STORIES[id].foe; G.story = null; G.told = ''; if (!i) G.said = {}; G.needFaction = G.needMutator = false; loadRegion(i); beginStory(); S.gold = 99999;
        for (const [sp, cls, rank = 0] of party) { G.build = sp; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y);
          const t = S.towers.at(-1); t.look.name = 'ABCDEFGH'[S.towers.length - 1] + 'da'; Object.assign(t, { cls: [...cls], rank, level: 3 + rank * 4, met: true }); t.uid ||= newUid(); t.was = heroMark(t); }
        cancelMode(true); const t = S.towers[0]; G.mc = { uid: t.uid, sp: t.sp, look: { ...t.look } }; castParty();
        S.lives = lives; S.joined = []; if (downs) S.downed = { [S.towers.at(-1).uid]: downs }; if (boss >= 0) S.bossBy = S.towers[boss].uid; S.state = i === 9 ? 'world' : 'cleared'; S.result = { t: 9, stars: 2, shown: 0 }; };
      window.fresh = (...a) => { G.said = {}; stage(...a); };
      window.said = () => buildPanels(talkItems().filter(x => x.who && !x.ask)).map(p => [p.word, ...p.lines.map(l => l.text)].join(' / '));
    });
    // what is said depends on how it went and who is there
    const r = await page.evaluate(() => { const o = {}; fresh('nib', 1); o.clean = said(); fresh('nib', 1, { lives: 2, downs: 3 }); o.close = said(); o.downs = S.towers.at(-1).look.name;
      fresh('nib', 1, { lives: 16, boss: 1 }); o.boss = said(); fresh('nib', 1, { party: [['dwarf', []], ['dwarf', ['fighter']], ['dwarf', []]], lives: 15 }); o.same = said(); fresh('rollcall', 1, { party: [['elf', []], ['human', ['cleric']]] }); o.light = said(); fresh('rollcall', 1); o.dark = said();
      fresh('nib', 1); o.again = said(); return o; });
    check(/Nobody passed\./.test(r.clean[0]) && /You barely held\./.test(r.close[0]) && /3 times/.test(r.close[0]) && /You healed/.test(r.close[1]), 'the first panels tell a clean defence from a narrow one, and who fell');
    check(r.clean[3] !== r.close[3] && /start trying/.test(r.clean[3]) && /One more push/.test(r.close[3]), 'the villain answers how you did');
    check(/Baroness|Duke/.test(r.boss[0]) && /dwarves/.test(r.same[3]) && /holy light|frighten the dead/.test(r.dark[3]) && r.light[3] !== r.dark[3], 'heroes speak of the boss they felled, the party and what the next foe fears');
    check(await page.evaluate(() => { fresh('nib', 1); return buildPanels([]).every(p => p.lines.length > 1 && new Set(p.lines.map(l => l.uid || l.name)).size > 1); }), 'every panel is a conversation, not one hero talking');
    check(JSON.stringify(r.clean) === JSON.stringify(r.again), 'the same result always says the same');
    // ten regions in a row with the same result do not repeat themselves
    const rep = await page.evaluate(() => { const all = {}; for (const id of Object.keys(STORIES)) { const L = []; for (let i = 0; i < 10; i++) { stage(id, i, { lives: 15, boss: 1 }); openPanels(); if (panels) L.push(...panels.list.flatMap(p => p.lines.map(l => p.kind + ': ' + l.text)).filter(x => /^(held|they)/.test(x))); reset(); } all[id] = L.length - new Set(L).size; } return all; });
    check(Object.values(rep).every(n => n <= 4), 'a whole campaign with the same result hardly repeats a line: ' + JSON.stringify(rep));
    // every region of every story, at three sizes: no broken text, nothing off the screen
    for (const [w, h] of [[393, 795], [320, 480], [844, 390]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60);
      const bad = await page.evaluate(() => { const bad = [], box = $('panels').parentElement; for (const id of Object.keys(STORIES)) for (let i = 0; i < 10; i++) {
        stage(id, i, { lives: [20, 14, 3][i % 3], downs: i % 3 }); openPanels(); if (!panels) { bad.push(`${id} ${i} no panels`); continue; }
        for (let n = 0; panels && n < 4; n++) { const m = panels, p = m.list[m.i]; p.art = PA.panel(p.kind, p.d); m.ready = false; if (!p.lines.length) bad.push(`${id} ${i} ${p.kind} silent`);
          p.lines.forEach((l, k) => { if (l.below && p.d.friend?.uid !== l.uid) bad.push(`${id} ${i} praise from nobody`); panelSay(k); if (/\[\w+\]|undefined|null|NaN/.test(l.name + l.text + p.word) && !l.nar) bad.push(`${id} ${i} ${l.text}`); const e = document.querySelector('.bub'); e.style.animation = 'none'; const b = e.getBoundingClientRect(), s = $('panels').getBoundingClientRect();
            if (b.left < s.left || b.right > s.right || b.top < s.top + 14 || b.bottom > s.bottom - 10 || e.scrollWidth > e.clientWidth + 1) bad.push(`${id} ${i} ${p.kind} bubble ${k} off screen`); if (b.top < s.top + m.V.top) bad.push(`${id} ${i} ${p.kind} bubble ${k} on the caption`);
            if (m.V.w === 393 && l.uid) for (const [u, q] of Object.entries(p.art.heads)) if (!['foe', 'below', 'fire', 'torch'].includes(u) && u !== String(l.uid)) { const x = s.left + m.V.x + q[0] * m.V.k, y = s.top + m.V.y + (q[1] + 40) * m.V.k; if (x > b.left && x < b.right && y > b.top && y < b.bottom) bad.push(`${id} ${i} ${p.kind} ${l.name}'s bubble covers a head`); }
            if (l.uid && !p.art.heads[l.below ? 'below' : l.uid]) bad.push(`${id} ${i} ${p.kind} ${l.name} is not in the picture`); });
          panelNext(); }
        const picks = STORIES[id].road[i].out.includes('@'); if (picks && !talk) bad.push(`${id} ${i} the choice was lost`); }
        reset(); return bad; });
      check(!bad.length, `all 90 regions fit ${w}x${h}: ${bad.slice(0, 5).join('; ') || 'ok'}`); }
    // it plays by itself, hands over to the campfire, and does not come back
    await page.setViewportSize({ width: 393, height: 795 }); await page.waitForTimeout(60);
    const run = await page.evaluate(async () => { const out = []; for (const id of ['nib', 'rollcall', 'hatchling']) for (const i of [4, 9]) { stage(id, i, { party: [['elf', ['cleric', 'fighter'], 2], ['human', ['wizard', 'druid', 'sorcerer'], 4], ['dwarf', ['fighter'], 1], ['halfling', ['druid'], 3]] }); openPanels(); let n = 0, t = 0; const seen = new Set();
        while (panels && n++ < 3000) { if (!panels.ready) await new Promise(r => setTimeout(r)); seen.add(panels.i); const last = panels.i === 3 && panels.line === panels.list[3].lines.length - 1; if (last && panels.ready) { panelTap(); break; } t += panels.ready ? 0.1 : 0; panelStep(0.1); }
        out.push({ id, i, seen: seen.size, t: Math.round(t), open: !!panels, told: !!talk || G.told === talkKey() }); } return out; });
    check(run.every(o => o.seen === 4 && !o.open && o.told), 'all four panels play for every foe, then the campfire: ' + run.map(o => o.t + ' s').join(', '));
    check(await page.evaluate(() => { reset(); settings.motion = 'reduce'; stage('nib', 2); openPanels(); for (let n = 0; panels && !panels.ready && n < 400; n++) panelStep(0); panelStep(0); const ok = panels.line === 0; for (let n = 0; n < 60; n++) panelStep(1); const still = panels.i === 0; settings.motion = 'auto'; return ok && still; }), 'reduced motion: still pictures that wait for a tap');
    check(await page.evaluate(() => { reset(); settings.scenes = false; stage('nib', 2); const off = !talkDue(); settings.scenes = true; return off; }), 'Story scenes off: no panels');
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
