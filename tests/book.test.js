// Book One of the saga (js/books.js, js/book.js): the words hold together, all ten chapters play with either answer to every choice, and it sits right in the campaign.
const { open, films, check } = require('./lib');

const start = async (o = {}) => { const c = await open({ scenes: true, ...o }); await c.page.evaluate(() => { P.tutorial = 999; P.lessons = { merge: 1, ascend: 1 }; P.tips.stars = 1; saveProfile(); oldCampaign = true; }); await c.page.click('#hPlay'); return c; };
const post = page => page.evaluate(() => { S.gold += 9999; for (const b of [G.mc.sp, ...Object.keys(SPECIES).filter(s => s !== G.mc.sp)]) { G.build = b; const n = S.towers.length; for (let y = 60; y < 660 && S.towers.length === n; y += 20) for (let x = 40; x < 440 && S.towers.length === n; x += 20) tryPlace(x, y); } });

(async () => {
  console.log('book: the words');
  { const { browser, page, errors } = await open();
    const bad = await page.evaluate(() => { const out = [], who = new Set([...Object.values(LEADS_OF_WALK).map(o => o.id), ...Object.keys(BOOK_FOLK), 'n']), words = t => t.replace(/[*/]/g, ' ').split(/\s+/).filter(Boolean).length;
      for (const [id, B] of Object.entries(BOOKS)) { if (B.ch.length !== REGIONS.length) out.push(id + ' has ' + B.ch.length + ' chapters'); const seen = new Set(), later = {};
        const row = (w, r) => { const m = r.trim().match(/^(?:\(([^)]*)\)\s*)?(\w+):\s*(.+)$/); if (r.trim()[0] === '@') { const k = r.trim().slice(1); if (!B.picks[k]) out.push(w + ' no pick ' + k); seen.add(k); return; } if (!m) return out.push(w + ' cannot read ' + r); if (!who.has(m[2])) out.push(w + ' who is ' + m[2]); if (words(m[3]) > (m[2] === 'n' ? 26 : 18)) out.push(w + ' too long: ' + m[3]);
          for (const c of (m[1] || '').split('&').filter(Boolean)) heard(w, c.split('=')[0]); }, heard = (w, k) => { if (!B.picks[k]) out.push(w + ' no pick ' + k); (later[k] ||= new Set()).add(w); };
        const shots = (w, L) => { for (const [sc, , text, x] of L) { if (!Saga.S[sc]) out.push(w + ' no scene ' + sc); if (x?.if) heard(w, x.if.split('=')[0]); for (const r of (text || '').split('\n')) if (r.trim()) row(w, r); } };
        shots('open', B.open); B.ch.forEach((c, i) => { if (!c.turn || !c.by || !c.boss) out.push('chapter ' + (i + 1) + ' is not whole'); if (typeof c.card !== 'string') for (const k in c.card) heard('' + i, k.split('=')[0]); shots('' + i, c.arrive); shots('' + i, c.fire); for (const [w, h, t] of c.battle) { row('' + i, h + ': ' + t); if (!(w >= 1 && w <= 10)) out.push('wave ' + w); } });
        for (const [k, K] of Object.entries(B.picks)) { for (const o of Object.values(K.o)) for (const r of (o.say || '').split('\n')) if (r.trim()) row(k, r); if (!seen.has(k)) out.push('never asked: ' + k); if (!later[k]) out.push('never heard again: ' + k); } }
      return out; });
    check(!bad.length, 'every line can be read, every speaker and scene exists, bubbles are short, every choice is heard again ' + bad.join('; ')); check(!errors.length, 'no errors ' + errors); await browser.close(); }

  for (const pick of [0, 1]) {
    console.log('book: all ten chapters, answer ' + 'ab'[pick]);
    const { browser, page, errors } = await start(); await films(page); await page.click('#card .face[data-sp="halfling"]'); await page.waitForTimeout(60);
    check(await page.evaluate(() => G.story?.id === 'house' && G.faction === 'goblins' && !!panels), 'the first campaign opens Book One without the Quest Board');
    const r = await page.evaluate(pick => { const out = []; out.push(['a0', readFilm(() => pick)]); window.POST = true; return out; }, pick);
    await post(page);
    const rest = await page.evaluate(pick => { const out = [], after = marchOn;
      for (let i = 0; i < 10; i++) { S.wave = 10; S.enemies = []; S.state = i < 9 ? 'cleared' : 'world'; openPanels(null); out.push(['f' + i, readFilm(() => pick)]);
        if (i < 9) { marchOn(); if (G.needFaction || S.regionIdx !== i + 1) out.push(['!' + i, [['', 'asked for a foe or lost its way']]]); out.push(['a' + (i + 1), readFilm(() => pick)]); } }
      return out; }, pick);
    const all = [...r, ...rest], lines = all.flatMap(([, L]) => L), text = lines.map(l => l[1]);
    check(all.every(([k, L]) => k[0] !== '!' && L.length >= 1), 'every chapter opens and closes, and no foe is asked for on the way');
    check(!lines.some(l => l[0] === '!') && !text.some(t => /undefined|null|\[\w+\]|\*|\s\/\s|NaN/.test(t)), 'no broken words, and every film ends');
    check(lines.filter(l => l[0] === '*').length === 4, 'four choices');
    check(text.some(t => t.includes(pick ? 'house now' : 'Come and talk')) && text.some(t => t.includes(pick ? 'still standing' : 'heard a roof go')) && text.some(t => t.includes(pick ? 'I know. I was there' : 'one kettle')), 'the choices come back');
    check(text.at(-1).includes('The end of Book One') && await page.evaluate(() => P.tales.house.n === 1 && firstBook() === null), 'the book ends, and is on the shelf');
    check(await page.evaluate(() => Object.values(LEADS_OF_WALK).every(o => S.towers.some(t => t.look.name === o.name)) && S.towers.every(t => t.ins > 0)), 'the first of each species is a lead, and every answer gave Insight');
    check(!errors.length, 'no errors ' + errors); await browser.close();
  }

  console.log('book: in the campaign');
  { const { browser, page, errors } = await start(); await films(page); await page.click('#card .face[data-sp="dwarf"]'); await page.waitForTimeout(60);
    await page.evaluate(() => { G.mc.look.name = 'Brynja'; });
    const names = (await page.evaluate(() => readFilm())).flat().join(' '); check(names.includes('it\'s the four of us'), 'the opening plays'); await post(page);
    const fire = await page.evaluate(() => { S.state = 'cleared'; S.wave = 10; openPanels(null); return readFilm(); });
    check(fire.some(l => l[0] === 'Brynja') && !fire.some(l => /Hesta/.test(l[0] + l[1])), 'your own hero\'s name is in the story');
    const back = await page.evaluate(() => { G.story.p.answer = 'b'; S.state = 'play'; S.wave = 0; saveGame(); return localStorage.getItem('wardens-watch:save:v1').includes('house'); });
    const say = await page.evaluate(() => { S.state = 'play'; S.wave = 2; S.says = null; S.paused = false; startWave(); for (let i = 0; i < 80; i++) bookStep(.05); return [$('talk').className, $('talk').textContent, getComputedStyle($('talk')).pointerEvents]; });
    check(say[1].includes('Who goes round a barn') && say[2] === 'none', 'a line is heard in the third wave, and it takes no taps ' + say);
    check(await page.evaluate(() => { for (let i = 0; i < 400; i++) bookStep(.05); return $('talk').className === 'hidden'; }), 'and it goes away by itself');
    check(back, 'the book is in the save'); await page.reload(); await page.waitForTimeout(150); await page.click('#hPlay').catch(() => {}); await page.waitForTimeout(100);
    check(await page.evaluate(() => G.story?.id === 'house' && G.story.p.answer === 'b' && Object.keys(G.story.c).length >= 3), 'and it comes back with its choices and its people');
    await page.evaluate(() => { settings.scenes = false; }); check(await page.evaluate(() => bookNow() === null && firstBook() === null), 'with story scenes off there is no book'); await page.evaluate(() => { settings.scenes = true; });
    await page.evaluate(() => { panels = null; $('panels').classList.add('hidden'); loadRegion(2, carryOver()); S.arrive = false; openJournal(); }); await films(page);
    check(await page.evaluate(() => document.querySelectorAll('.chap').length === 3), 'the journal lists the chapters so far');
    const again = await page.evaluate(() => { document.querySelector('.chap[data-k="1"]').click(); return readFilm(); });
    check(again.some(l => l[1].includes('I was cheering')) && await page.evaluate(() => document.querySelectorAll('.chap').length === 3 && S.regionIdx === 2), 'a chapter can be read again, and the journal is there after it');
    check(!errors.length, 'no errors ' + errors); await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
