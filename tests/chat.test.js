// The story told during a battle (js/chat.js): dialogue in the bottom bar, the hero's buttons always in reach, questions that count at once.
const { open, check } = require('./lib'), SHOTS = process.env.SHOTS;

const setUp = () => {   // Book One on a map, everybody posted, no film in the way
  P.tutorial = 999; P.tips.stars = 1; P.lessons = { merge: 1, ascend: 1, drill: 2 }; for (const k in TIPS) P.tips[k] = 1; requestAnimationFrame = () => 0;
  window.go = (i, posted = 4) => { settings.scenes = false; yearNew = { names: {} }; startYear(); S.towers = []; S.gold = 9e4; for (const sp of YEAR_ORDER.slice(0, posted)) { G.build = sp; tryPlace(...freeSpot(200, 300)); } S.towers.forEach((t, n) => { t.level = 5 + n; }); loadRegion(i, carryOver()); S.arrive = false; S.gold = 9e4; S.paused = false; S.placing = false; S.selected = null; msgUntil = 0; closeModal(); chatStep(0); updateUI(); };
  window.talk = (s, stop) => { for (let t = 0; t < s && !stop?.(); t += .1) { msgUntil = 0; chatStep(.1); } updateUI(); };
  window.wave = n => { S.waveActive = false; S.enemies = []; S.queue = []; S.wave = n - 1; startWave(); msgUntil = 0; };
};

(async () => {
  console.log('chat');
  const all = await Promise.all([[390, 844], [320, 568]].map(async ([w, h]) => {
    const { browser, page, errors } = await open({ width: w, height: h }), shot = n => SHOTS ? page.screenshot({ path: `${SHOTS}/chat-${w}-${n}.png` }) : 0;
    try {
      await page.evaluate(setUp); const o = {};
      o.log = await page.evaluate(() => { go(4); const before = $('chat').className; wave(1); talk(12); const c = $('chat').getBoundingClientRect(), m = cv.getBoundingClientRect(), b = $('bWave').getBoundingClientRect(); return { before, cls: $('chat').className, n: chat.log.length, clear: c.top >= m.bottom - 1 && c.bottom <= b.top + 1, text: $('chat').textContent }; }); await shot('log');
      o.pure = await page.evaluate(() => { msg('Not enough gold'); S.towers[0].hurt = 1; emit('heroDown', { t: S.towers[0] }); chatDraw(); return !/gold|knocked|Wave|foe/.test($('chat').textContent); });
      // a hero is selected: the buttons are free, the next line shows above them, and training works while they talk
      o.sel = await page.evaluate(() => { wave(2); S.selected = S.towers[0]; talk(3); const hit = id => { const r = $(id).getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && $(id).contains(e); }; const lv = S.selected.level, r = { line: $('chat').className, buttons: ['bSheet', 'bUp', 'bFuse', 'bMove', 'bDesel', 'bWave'].filter(id => !hit(id)) }; $('bUp').click(); r.up = S.selected.level === lv + 1; closeModal(); return r; }); await shot('selected');
      o.plate = await page.evaluate(() => { msgUntil = 0; talk(.2); if (chat.mode === 'line') $('chat').click(); chatStep(.001); chatDraw(); return $('chat').className === 'hidden' && !$('plate').classList.contains('hidden'); });
      o.msg = await page.evaluate(() => { talk(30, () => chat.mode === 'line'); msg('Not enough gold'); chatStep(.01); const hid = $('chat').className === 'hidden'; msgUntil = 0; chatStep(.01); return hid && !$('chat').classList.contains('hidden'); });
      // a question, in both places
      o.ask = await page.evaluate(() => { S.selected = null; chat.q = []; wave(4); talk(40, () => chat.ask); chatStep(0); return $('chat').className + $('chat').querySelectorAll('button').length; }); await shot('ask');
      o.askSel = await page.evaluate(() => { S.selected = S.towers[0]; chatStep(0); updateUI(); const b = [...$('chat').querySelectorAll('button')], cut = b.filter(x => x.scrollHeight > x.clientHeight + 1 || [...x.children].some(y => y.scrollWidth > y.clientWidth)).map(x => x.textContent); return { n: b.length, cls: $('chat').className, cut }; }); await shot('ask-selected');
      o.answer = await page.evaluate(() => { S.selected = null; const l = S.lives; chatStep(0); $('chat').querySelector('[data-k=a]').click(); const r = { lives: S.lives - l, p: G.story.p.room, fx: G.story.fx.at(-1).at === taleAt() }; talk(20); r.said = chat.log.some(x => /Shorter swings/.test(x.text)); wave(8); talk(30); r.later = chat.log.some(x => /They stepped back/.test(x.text)) && !chat.log.some(x => /Then tell them/.test(x.text)); return r; });
      o.all = await page.evaluate(() => { $('chat').click(); const n = $('card').querySelectorAll('.chAll .chL').length, p = S.paused; closeModal(); return n === chat.log.length && p; }); await page.evaluate(() => $('chat').click()); await shot('all'); await page.evaluate(() => closeModal());
      o.after = await page.evaluate(() => { const b = S.wave; saveGame(); S.state = 'cleared'; S.waveActive = false; talk(9); return $('chat').className; });
      // cards still for sale: they stay, and one line shows
      o.early = await page.evaluate(() => { go(0, 2); wave(1); talk(2); return { cls: $('chat').className, cards: !$('build').classList.contains('hidden') }; }); await shot('early');
      // after a loss nothing is said twice; every line of the three books fits both places
      o.loss = await page.evaluate(() => { go(4); G.losses = { at: talkKey(), n: 1 }; if (!lossesHere()) return 'no loss'; wave(1); const n = chat.q.length; G.losses = null; return n; });
      o.fit = await page.evaluate(() => { go(4); const bad = []; document.body.classList.add('calm'); G.phase = 1;
        const lines = Object.values(YEAR_BOOKS).flatMap(B => [...B.ch.flatMap(c => [...Object.values(c.chat || {}).flatMap(s => s.split('\n').map(l => l.replace(/^\([^)]*\) /, '')).filter(l => l[0] !== '@').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2)])), ...(c.battle || []).map(r => [r[1], r[2]]), ...(c.hold || []).map(r => [r[1], r[2]])]), ...Object.values(B.picks).filter(k => k.chat).flatMap(k => Object.values(k.o)).flatMap(o => o.say.split('\n')).map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2)])]);
        for (const sel of [null, S.towers[0]]) { S.selected = sel; updateUI(); for (const [who, text] of lines) { if (!who || !text) { bad.push('empty ' + who + text); continue; } chat.ask = null; chat.t = 9; chat.log = [chat.now = { who, text }]; chat.mode = sel ? 'line' : 'log'; chatDraw(); const p = $('chat').querySelector('p').getBoundingClientRect(), b = $('chat').getBoundingClientRect(); if (p.top < b.top || p.bottom > b.bottom || p.right > b.right) bad.push(`${sel ? 'line' : 'log'} ${text.length} ${text}`); } } return { bad, n: lines.length }; });
      o.asks = await page.evaluate(() => { const bad = []; for (const [id, B] of Object.entries(YEAR_BOOKS)) { const t = B.ch.map(c => Object.values(c.chat || {}).join('\n')).join('\n'); for (const k in B.picks) if (B.picks[k].chat && (!t.includes('@' + k) || !['a', 'b'].every(v => t.includes(`(${k}=${v})`)))) bad.push(k); } S.selected = S.towers[0]; for (const k of ['beds', 'kids', 'room', 'stones', 'pots']) for (const sel of [null, S.towers[0]]) { S.selected = sel; chat.ask = k; chat.mode = sel ? 'line' : 'log'; chatDraw(); for (const e of $('chat').querySelectorAll('.chAsk b,.chAsk small')) if (e.scrollWidth > e.clientWidth) bad.push(k + ' cut: ' + e.textContent); } chat.ask = null; return bad; });
      o.old = await page.evaluate(() => { const was = G.tale; G.tale = null; chatStep(0); bookStep(0); const r = chatMode(); G.tale = was; return r; });
      return { w, o, errors };
    } finally { await browser.close(); }
  }));
  for (const { w, o, errors } of all) { const s = ' at ' + w;
    check(o.log.before === 'hidden' && o.log.cls === 'log' && o.log.n === 3 && o.log.clear, 'the talk sits in the bottom bar, off the map' + s + ' ' + JSON.stringify(o.log));
    check(o.pure, 'dialogue only, no game messages');
    check(o.sel.line.startsWith('line') && !o.sel.buttons.length && o.sel.up, 'a selected hero can be trained while they talk ' + JSON.stringify(o.sel));
    check(o.plate && o.msg, 'a tap puts the line away, and a message about what you did goes first');
    check(o.ask === 'log asks2' && o.askSel.n === 2 && /line/.test(o.askSel.cls) && !o.askSel.cut.length, 'a question has two answers in both places ' + JSON.stringify([o.ask, o.askSel]));
    check(o.answer.lives === 4 && o.answer.p === 'a' && o.answer.fx && o.answer.said && o.answer.later, 'the answer counts at once and is heard again ' + JSON.stringify(o.answer));
    check(o.all && o.after === 'hidden', 'a tap opens all of it, and after the battle the bar is its own again ' + o.after);
    check(o.early.cls === 'line' && o.early.cards, 'while cards are for sale they stay in view ' + JSON.stringify(o.early));
    check(o.loss === 0 && o.old === '', 'nothing is said twice after a loss, and older games are left alone');
    check(!o.asks.length, 'every question is asked, and both answers come back later ' + o.asks.join());
    check(!o.fit.bad.length, `all ${o.fit.n} lines fit${s}\n` + o.fit.bad.join('\n'));
    if (errors.length) throw new Error('page errors: ' + errors.join(' | ')); }
})().catch(e => { console.error(e); process.exit(1); });
