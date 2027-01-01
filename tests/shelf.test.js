// Two campaigns side by side: an older one is never lost when the new story begins, one tap switches, and only a story run is ever replaced.
const { open, newRun, films, check } = require('./lib');

(async () => {
  console.log('shelf');
  const { browser, page, errors } = await open({ width: 390, height: 844 });
  const shown = id => page.evaluate(id => !$(id).classList.contains('hidden'), id);
  const story = async () => { await page.evaluate(() => { oldCampaign = false; }); await page.click('#hNewGo'); await page.evaluate(() => readFilm()); };
  const begin = async () => { await story(); await page.click('#yrRow .alt'); await page.evaluate(() => { while (panels) readFilm(); }); };   // past the drill
  try {
    check(!await shown('hOther'), 'no second sign before there is a campaign');
    await films(page); await newRun(page, { hero: 'dwarf' });
    await page.evaluate(() => { S.gold = 9999; G.build = 'dwarf'; tryPlace(...freeSpot(200, 300)); G.build = 'elf'; tryPlace(...freeSpot(240, 400)); S.towers[0].rank = 1; S.towers[0].cls = ['fighter'];
      G.phase = 2; G.mutator = Object.keys(MUTATORS)[0]; G.sigils = 7; G.said = { abc: 2 }; loadRegion(4, { gold: 777, towers: S.towers }, 1); S.arrive = false; S.wave = 3; P.lessons.drill = 2; showHome(); });
    const snap = () => page.evaluate(() => { const d = serialize(); delete d.savedAt; return JSON.stringify(d); });
    const old = await snap();
    check(await shown('hOther') && /Thousandth Year.*stays/.test(await page.textContent('#hOther')), 'an older campaign: the second sign offers the new story');
    await page.click('#hOther');
    check(await page.evaluate(() => /Stays: your earlier campaign/.test($('card').textContent) && !/Lost/.test($('card').textContent)), 'the card says that nothing is lost');
    await story(); await page.click('#yrRow .x');
    check(await snap() === old && !await page.evaluate(() => localStorage.getItem(SHELF_KEY)), 'backing out of the opening changes nothing');
    await page.click('#hOther'); await begin();
    check(await page.evaluate(() => G.tale === 'year' && G.phase === 1 && S.regionIdx === 0 && runInfo(readKey(SHELF_KEY)).kind === 'old'), 'the new story has begun, and the older campaign is on the shelf');

    await page.evaluate(() => { S.gold = 321; S.wave = 2; showHome(); G.started = false; loadSave(); });   // as a load leaves it, with every field filled in
    const year = await snap();
    check(await page.evaluate(() => $('hOtherName').textContent === 'Earlier campaign' && $('hOtherSub').textContent.includes('wave 3/') && $('hOtherSub').textContent.includes('Phase 2') && !!$('hOther').querySelector('.of > svg')), 'the sign shows where the older campaign stands');
    await page.click('#hOther'); check(await snap() === old && await page.evaluate(() => !G.home && !yearOn()), 'one tap goes on with the older campaign, exactly as it was');
    await page.evaluate(() => showHome()); await page.click('#hOther'); { const a = await snap(); if (a !== year) { let i = 0; while (a[i] === year[i]) i++; console.log(year.slice(i - 80, i + 120), '\n>>', a.slice(i - 80, i + 120)); } }
    check(await snap() === year && await page.evaluate(() => yearOn()), 'and one tap goes back to the story');
    await page.evaluate(() => { showHome(); $('hOther').click(); showHome(); }); await page.reload(); await page.waitForTimeout(150);
    check(await snap() === old && await page.evaluate(() => shelfRun().kind === 'year'), 'both are there after the game was closed');

    // mid-wave: the wave starts again, as with Continue
    await page.evaluate(() => { leaveHome(); startWave(); for (let i = 0; i < 200; i++) update(1 / 60); showHome(); $('hOther').click(); showHome(); $('hOther').click(); });
    check(await page.evaluate(() => S.wave === 3 && !S.waveActive && S.towers.length === 2), 'switching during a wave goes back to its start');

    // both travel in the save code
    const code = await page.evaluate(() => { showHome(); return saveCode(); });
    check(await page.evaluate(c => { const d = readSaveCode(c); return d.save.G.tale !== 'year' && d.shelf.G.tale === 'year'; }, code), 'the save code carries both');

    // a shelf that cannot be read changes nothing
    const was = await snap(); const bad = await page.evaluate(() => { const keep = readKey(SHELF_KEY); localStorage.setItem(SHELF_KEY, '{"v":4,"G":{"tale":"year","phase":1},"S":{"regionIdx":0,"towers":[],"start":{"towers":5}},"x":1}'.replace('"v":4', '"v":99')); const ok = swapRun(); localStorage.setItem(SHELF_KEY, keep); return ok; });
    check(!bad && await snap() === was && await page.evaluate(() => G.started), 'a campaign that cannot be read leaves the other one alone');

    // starting over, from either one, replaces the story run only
    await films(page); await page.evaluate(() => showHome()); await page.click('#hNewGame');
    check(await page.evaluate(() => /Lost: this story/.test($('card').textContent) && /Stays: your earlier/.test($('card').textContent)), 'with both, the card says which one ends');
    await begin(); check(await page.evaluate(() => G.tale === 'year' && S.wave === 0 && shelfRun().kind === 'old' && shelfRun().wave === 3), 'starting over from the older campaign keeps it');
    await page.evaluate(() => showHome()); await page.click('#hNewGame'); await begin();
    check(await page.evaluate(() => G.tale === 'year' && shelfRun().kind === 'old' && shelfRun().wave === 3), 'starting over from the story keeps it too');
    await page.evaluate(() => showHome()); await page.click('#hOther'); check(await snap() === was, 'and it is still exactly as it was');

    // through the drill instead of past it: the run comes back from its save first
    await page.evaluate(() => { showHome(); P.lessons.drill = 0; }); await page.click('#hNewGame'); await story(); await page.click('#yrRow .go');
    await page.evaluate(() => { drillDone(); while (panels) readFilm(); });
    check(await page.evaluate(() => G.tale === 'year' && !G.side && shelfRun().kind === 'old' && shelfRun().wave === 3), 'the drill does not lose it either');

    for (const [w, h] of [[390, 844], [360, 640], [320, 568]]) { await page.setViewportSize({ width: w, height: h });
      for (const big of [false, true]) { const f = await page.evaluate(big => { settings.bigText = big; applySettings(); showHome(); return [...$('homeUi').querySelectorAll('button,b,small,span')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.id || e.textContent); }, big);
        check(!f.length, `the tavern menu fits at ${w} px${big ? ' with large text' : ''}: ${f.join(', ')}`); }
      await page.evaluate(() => { settings.bigText = false; applySettings(); showHome(); });
      if (process.env.SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${process.env.SHOTS}/two-${w}.png` }); } }
    if (process.env.SHOTS) { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { $('hOther').click(); localStorage.removeItem(SHELF_KEY); showHome(); }); await page.waitForTimeout(400); await page.screenshot({ path: `${process.env.SHOTS}/old-only.png` });
      await page.click('#hOther'); await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.SHOTS}/card.png` }); }
    check(errors.length === 0, 'no page errors ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
