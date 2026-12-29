// The history book in the tavern (js/history.js): it starts with what everybody believes, never knows more than the heroes, and is torn by the player.
const { open, newRun, films, check } = require('./lib');

(async () => {
  console.log('history');
  const { browser, page, errors } = await open({ width: 320, height: 568 });
  try {
    check(await page.evaluate(() => historyOpen() && historyFresh().length === 0 && historyPages().length === 11 && $('hBook').getBoundingClientRect().height >= 44), 'before the first game the schoolbook lies there, and nothing is loose');
    check(await page.evaluate(() => { const r = $('hBook').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom < $('homeUi').getBoundingClientRect().top + 20; }), 'the whole book is on a small screen, above the menu');
    await page.click('#hBook');
    check(await page.evaluate(() => !!document.querySelector('.hsOld') && !document.querySelector('.hsTear, .hsNow')), 'a page nobody knows better about cannot be torn, and holds no truth');
    await page.click('#mX'); check(await page.evaluate(() => $('modal').classList.contains('hidden')), '✕ closes the book');

    // what is known, chapter by chapter
    await films(page);
    const know = await page.evaluate(() => { yearNew = { names: { brokk: 'Bo', puck: 'Wren' } }; startYear(); while (panels) readFilm(); const L = [];
      for (let i = 0; i < 10; i++) { loadRegion(i); S.arrive = false; const a = historyAt(); G.told = talkKey(); L.push([a, historyAt(), historyFresh().length]); } return L; });
    check(know.every(([a, b], i) => a === i && b === i + 1) && know[0][2] === 1 && know.every((k, i) => !i || k[2] >= know[i - 1][2]), 'a chapter counts once its last scene was read ' + know.map(k => k[2]));
    const early = await page.evaluate(() => { const bad = []; for (const p of HISTORY) { let last = 0; for (const [n, who, text, c] of p.truth) { if (n < last) bad.push(p.id + ' order'); last = n; if (!YEAR_ALL[who] && !YEAR_PART[who]) bad.push(who); if (n < 7 && /dragon|Fafnir|Ladon|spell|betray/i.test(text) && p.id !== 'outer') bad.push(p.id + ' knows too early'); if (n < 10 && /^old/.test(who)) bad.push(p.id + ' ' + who); if (c && !/^side=[ab]$/.test(c)) bad.push(c); }
      if (p.id !== 'dragons' && /dragon/i.test(p.old)) bad.push(p.id + ' names dragons'); const all = [p.old || '', ...p.truth.map(t => t[2])].join(' '); if (/(three|four|two) (peoples?|persons)|[\u2014\u{1F300}-\u{1FAFF}]/iu.test(all)) bad.push(p.id + ' is vague'); for (const [, who, text] of p.truth) if (YEAR_ALL[who]?.sp === 'elf' && elvish(text) !== text) bad.push(p.id + ' elf'); } return bad; });
    check(!early.length, 'the lines are in order, say who is meant, and give nothing away early ' + early.join(', '));

    // tearing: with the button, by hand, and a small pull does nothing
    await page.evaluate(() => { loadRegion(6); S.arrive = false; G.story.p.side = 'b'; G.told = talkKey(); showHome(); }); check(await page.evaluate(() => home.fresh > 5 && /changed/.test($('hBook').getAttribute('aria-label'))), 'the book in the tavern shows that pages have changed');
    await page.click('#hBook'); check(await page.evaluate(() => hist.id === 'war' && !!document.querySelector('.hsTear') && document.querySelector('.hsNow').inert), 'it opens on the first page that is loose');
    await page.waitForFunction(() => [...document.querySelectorAll('#card canvas')].every(c => c.dataset.ok), null, { timeout: 20000 }); check(true, 'its pictures are painted');
    const pull = async (dx, dy) => { const b = await page.evaluate(() => { const r = document.querySelector('.hsPage').getBoundingClientRect(); return [r.left + 60, r.top + 260]; }); await page.mouse.move(...b); await page.mouse.down(); await page.mouse.move(b[0] + dx / 2, b[1] + dy / 2); await page.mouse.move(b[0] + dx, b[1] + dy); await page.mouse.up(); };
    await pull(12, 20); check(await page.evaluate(() => !!document.querySelector('.hsPage.loose') && !G.year.torn?.war), 'a small pull lets the page fall back');
    await pull(40, 90); await page.waitForFunction(() => document.querySelector('.hsPage.torn')); const torn = await page.evaluate(() => ({ n: G.year.torn.war, t: document.querySelector('.hsNow').textContent }));
    check(torn.n === 4 && torn.t.includes('Kane') && !torn.t.includes('Ladon') && torn.t.includes('Bo'), 'pulled off: the truth so far, under the names the player gave ' + JSON.stringify(torn));
    await page.click('.hsBack'); check(await page.evaluate(() => document.querySelector('.hsPage').classList.contains('back')), 'the old page can be laid back'); await page.click('.hsBack');
    await page.click('.hsR'); check(await page.evaluate(() => hist.id === 'feast'), 'and the page turns'); await page.evaluate(() => document.querySelector('.hsTear').click()); await page.waitForFunction(() => document.querySelector('.hsPage.torn')); check(await page.evaluate(() => G.year.torn.feast === 4), 'the button tears it as well'); await page.evaluate(() => { hist.id = 'dragons'; historyPage(); document.querySelector('.hsTear').click(); }); await page.waitForFunction(() => G.year.torn.dragons === 2);
    const over = await page.evaluate(() => { const bad = []; settings.motion = 'reduce'; for (const p of historyPages()) { hist.id = p.id; historyPage(); const b = document.querySelector('.hsTear'), t = document.querySelector('.hsFly .hsOld p'); if (b && t) { const r = document.createRange(); r.selectNodeContents(t); if (r.getBoundingClientRect().bottom > b.getBoundingClientRect().top + 6) bad.push(p.id); } } return bad; }); check(!over.length, 'the button covers no words on the smallest phone ' + over);
    await page.evaluate(() => { closeModal(); saveGame(); }); await page.reload(); await page.waitForTimeout(200);
    check(await page.evaluate(() => G.year.torn.dragons === 2 && G.year.torn.war === 4 && !historyFresh().some(p => p.id === 'war')), 'what was read stays read');
    const more = await page.evaluate(() => { loadRegion(8); S.arrive = false; G.told = talkKey(); openHistory('dragons'); const o = { fresh: document.querySelectorAll('.hsSay.fresh').length, torn: !!document.querySelector('.hsPage.torn'), bad: Object.keys(cleanTorn({ war: 'x', feast: -1, nope: 3, dragons: 99 })).join() }; closeModal(); return o; });
    check(more.fresh === 1 && more.torn && more.bad === 'dragons', 'a later chapter adds a line, marked new ' + JSON.stringify(more));

    // the last page, and Book Two
    const end = await page.evaluate(() => { const r = id => ({ id, sp: YEAR_ALL[id].sp, name: yearName(id), look: YEAR_ALL[id].look, cls: [], level: 9, rank: 1 }); G.year.fallen = r('brokk'); G.year.old = ['puck', 'gerda', 'jack'].map(r); G.phase = 2; const L = historyPages(); return { n: L.length, at: historyAt(), last: yearTok(L.at(-1).title) }; });
    check(end.n === 12 && end.at === 10 && end.last === 'Bo', 'whoever held the bridge gets a page, and the book goes along into Book Two ' + JSON.stringify(end));

    const old = await open(); await newRun(old.page); await old.page.evaluate(() => showHome());
    check(await old.page.evaluate(() => !historyOpen() && $('hBook').classList.contains('hidden')), 'a run from before this story has no such book'); await old.browser.close();
    check(!errors.length, 'no page errors ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
