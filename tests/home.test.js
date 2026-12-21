// Home menu and modal frame: nothing truncated on a small phone, dismissable modals close by ✕ / backdrop / Esc,
// required choices have no ✕, and New campaign lives in Settings behind two taps.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('home');
  const { browser, page, errors } = await open({ width: 360, height: 640 });
  try {
    const fit = await page.evaluate(() => [...document.querySelectorAll('#homeUi button, #homeUi b, #homeUi small')]
      .filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.textContent));
    check(fit.length === 0, 'home labels fit at 360 px: ' + fit.join(', '));
    const tall = await page.evaluate(() => [...document.querySelectorAll('#homeUi button')].every(b => b.getBoundingClientRect().height >= 44));
    check(tall, 'home touch targets are at least 44 px tall');
    check(await page.evaluate(() => !!$('hPlay').querySelector('svg') && !/[\u{1F300}-\u{1FAFF}]/u.test($('homeUi').textContent)), 'home uses the icon set, no emoji');

    await page.click('#hCodex');
    check(await page.evaluate(() => !$('mX').classList.contains('hidden')), 'codex shows a close button');
    await page.click('#mX');
    check(await page.evaluate(() => $('modal').classList.contains('hidden')), '✕ closes it');
    await page.click('#hExp');
    await page.mouse.click(5, 5);
    check(await page.evaluate(() => $('modal').classList.contains('hidden')), 'a tap on the backdrop closes it');
    await page.click('#hDaily');
    await page.keyboard.press('Escape');
    check(await page.evaluate(() => $('modal').classList.contains('hidden')), 'Esc closes it');

    await page.click('#hSet');
    check(await page.evaluate(() => !$('hNew')), 'no New campaign before a run starts');
    await page.evaluate(() => closeModal());
    await newRun(page);
    await page.evaluate(() => { chooseFaction(() => {}); });
    check(await page.evaluate(() => $('mX').classList.contains('hidden')), 'a required choice has no close button');
    await page.mouse.click(5, 5);
    check(await page.evaluate(() => !$('modal').classList.contains('hidden')), 'and the backdrop does not dismiss it');
    await page.evaluate(() => { closeModal(); showHome(); });
    check(await page.evaluate(() => $('hPlay').textContent.includes('Continue')), 'a run in progress shows Continue');
    await page.click('#hSet');
    await page.click('#hNew');
    check(await page.evaluate(() => G.started && /Tap again/.test($('hNew').textContent)), 'first New campaign tap only arms');
    await page.click('#hNew');
    check(await page.evaluate(() => !G.started && /Quest Board/.test($('card').textContent)), 'second tap starts a new campaign');
    // no emoji anywhere: HUD, bars, map messages, the sheet, settings, the world map
    await page.click('#card .opt[data-k="goblins"]');
    const emoji = async where => page.evaluate(w => { const m = document.body.innerText.match(/\p{Extended_Pictographic}/gu); return m ? w + ': ' + [...new Set(m)].join(' ') : ''; }, where);
    await page.evaluate(() => { S.banner = 0; S.gold = 999; G.build = 'dwarf'; tryPlace(240, 180); const t = S.towers[0]; t.level = 4; t.cls = ['fighter', 'sorcerer']; S.selected = t; });
    await page.waitForTimeout(60);
    const found = [await emoji('map')];
    await page.evaluate(() => openSheet(S.towers[0])); found.push(await emoji('sheet'));
    await page.evaluate(() => { closeModal(); openSettings(); }); found.push(await emoji('settings'));
    await page.evaluate(() => { closeModal(); openWorldMap(); }); found.push(await emoji('world map'));
    await page.evaluate(() => { closeModal(); openCamp(); }); found.push(await emoji('camp'));
    await page.evaluate(() => { closeModal(); showHome(); $('hHow').click(); }); found.push(await emoji('advice'));
    check(found.every(f => !f), 'no emoji on screen ' + found.filter(Boolean).join(' | '));
    check(await page.evaluate(() => { closeModal(); leaveHome(); S.selected = null; S.waveActive = false; S.state = 'play'; S.paused = false; updateUI(); const r = $('bWave').getBoundingClientRect();
      return $('bWave').classList.contains('go') && [...$('bWave').parentElement.children].every(b => b === $('bWave') || b.offsetParent === null || b.getBoundingClientRect().width < r.width); }),
      'Start wave is the widest button in its row and glows while waiting');
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
