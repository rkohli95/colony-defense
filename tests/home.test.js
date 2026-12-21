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
    const tall = await page.evaluate(() => [...document.querySelectorAll('#homeUi button')].filter(b => b.offsetParent).every(b => b.getBoundingClientRect().height >= 44));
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
    check(await page.evaluate(() => $('hNewGame').offsetParent === null), 'no New game button before a run starts');
    await page.evaluate(() => closeModal());
    await newRun(page);
    await page.evaluate(() => { chooseFaction(() => {}); });
    check(await page.evaluate(() => $('mX').classList.contains('hidden')), 'a required choice has no close button');
    await page.mouse.click(5, 5);
    check(await page.evaluate(() => !$('modal').classList.contains('hidden')), 'and the backdrop does not dismiss it');
    await page.evaluate(() => { closeModal(); showHome(); });
    check(await page.evaluate(() => $('hPlay').textContent.includes('Continue')), 'a run in progress shows Continue');
    check(await page.evaluate(() => $('hNewGame').offsetParent !== null), 'New game sits in the tavern dock during a run');
    await page.click('#hNewGame');
    check(await page.evaluate(() => G.started && /New campaign\?/.test($('card').textContent)), 'New game asks to confirm first');
    await page.click('#hNewGo');
    check(await page.evaluate(() => G.started && /Quest Board/.test($('card').textContent) && !$('mX').classList.contains('hidden')), 'confirming opens the Quest Board, which can be backed out of');
    check(await page.evaluate(() => [...$('card').querySelectorAll('.opt.foe')].every(o => o.querySelector('.crest svg') && o.querySelector('.diff em'))), 'each foe shows a crest and a difficulty');
    const before = await page.evaluate(() => JSON.stringify({ w: S.wave, r: S.regionIdx, g: S.gold }));
    await page.click('#mX');
    check(await page.evaluate(b => G.home && G.started && $('modal').classList.contains('hidden') && JSON.stringify({ w: S.wave, r: S.regionIdx, g: S.gold }) === b, before), 'backing out keeps the run and stays in the tavern');
    await page.click('#hNewGame'); await page.click('#hNewGo');
    await page.click('#card .opt[data-k="goblins"]');
    check(await page.evaluate(() => G.started && !G.home && S.wave === 0 && S.towers.length === 0), 'picking a foe starts the new campaign');
    // no emoji anywhere: HUD, bars, map messages, the sheet, settings, the world map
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
    // playtest fixes: power timers wait for a wave, the message line keeps icons inline, hero buttons don't truncate
    check(await page.evaluate(() => { S.waveActive = false; S.cd.flameStrike = 10; for (let i = 0; i < 120; i++) update(1 / 60); return S.cd.flameStrike === 10; }), 'power cooldowns pause between waves');
    check(await page.evaluate(() => { msg('Tap the map to post an Elf ({close} or Esc cancels). Keen sight.'); return $('msg').children.length === 1; }), 'an icon in the message line stays inline');
    await page.setViewportSize({ width: 360, height: 700 });
    const cut = await page.evaluate(() => { settings.bigText = true; applySettings(); S.gold = 999; S.selected = S.towers[0] || (G.build = 'elf', tryPlace(240, 180), S.towers[0]); S.selected = S.towers[0];
      updateUI(); const ids = ['bUp', 'bFuse', 'bSheet', 'bWave', 'bSpeed']; $('heroMore').classList.remove('hidden'); updateUI(); ids.push('bMove', 'bAim', 'bSell');
      return ids.filter(id => { const b = $(id); return b.offsetParent && b.scrollWidth > b.clientWidth + 1; }); });
    check(cut.length === 0, 'hero bar labels fit at 360 px with large text: ' + cut.join(', '));
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
