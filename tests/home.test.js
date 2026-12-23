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
    check(await page.evaluate(() => G.started && /Who are you/.test($('card').textContent) && document.querySelectorAll('#card .face svg').length === Object.keys(SPECIES).length), 'confirming asks which of the four species you are');
    await page.click('#card .face[data-sp="halfling"]');
    check(await page.evaluate(() => G.started && /Quest Board/.test($('card').textContent) && !$('mX').classList.contains('hidden')), 'then opens the Quest Board, which can be backed out of');
    check(await page.evaluate(() => [...$('card').querySelectorAll('.opt.foe')].every(o => o.querySelector('.qBoss svg') && o.querySelectorAll('.skulls .on').length === FACTIONS[o.dataset.k].difficulty && o.getAttribute('aria-label').startsWith(FACTIONS[o.dataset.k].name))), 'each foe shows its boss and a difficulty in skulls');
    const before = await page.evaluate(() => JSON.stringify({ w: S.wave, r: S.regionIdx, g: S.gold }));
    await page.click('#mX'); check(await page.evaluate(() => /Who are you/.test($('card').textContent)), 'back goes to the hero pick'); await page.click('#mX');
    check(await page.evaluate(b => G.home && G.started && $('modal').classList.contains('hidden') && JSON.stringify({ w: S.wave, r: S.regionIdx, g: S.gold }) === b, before), 'backing out keeps the run and stays in the tavern');
    await page.click('#hNewGame'); await page.click('#hNewGo');
    await page.click('#card .face');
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
    // tavern table: DPS decides who sits, where and how big, whatever the species or level
    const table = await page.evaluate(() => {
      const base = S.towers[0], mk = (sp, cls, level) => ({ ...base, uid: sp + level, sp, cls, level, abil: [], look: { ...base.look, name: sp } }), keep = S.towers;
      S.towers = [mk('elf', ['wizard'], 6), mk('halfling', ['druid', 'fighter', 'sorcerer'], 5), mk('human', ['cleric'], 2)];
      const same = dps(towerStats(S.towers[1])), party = tavernParty(); S.towers = keep;
      return { same, party: party.map(h => ({ sp: h.sp, mine: !!h.mine, best: !!h.best, power: h.power, size: h.size, seat: h.seat })) }; });
    const best = table.party.find(h => h.best), rest = table.party.filter(h => h.mine && !h.best);
    check(best.sp === 'halfling' && best.seat === 2 && best.power === table.same, 'the strongest hero sits in front at the tavern, with the sheet\'s DPS');
    check(rest.length === 2 && rest.every(h => h.size < best.size && h.size >= 1), 'and is the biggest at the table');
    check(table.party.length === 3 && table.party.every(h => h.mine), 'only the player\'s heroes sit at the table, no stranger in the empty seat');
    check(await page.evaluate(() => { const keep = S.towers; S.towers = []; const p = tavernParty(); S.towers = keep; return p.length === 4 && p.every(h => !h.mine); }), 'default patrons sit there only while there are no heroes');
    // the pets stay in view: no figure, flag or nameplate covers them, at the largest size and highest renown, for any species and class
    const covered = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 480; c.height = 720; const g = c.getContext('2d', { willReadFrequently: true }), bad = [], keep = [S.towers, home.party];
      const shot = fn => { g.clearRect(0, 0, 480, 720); withCtx(g, fn); return g.getImageData(0, 0, 480, 720).data; };
      const pets = shot(() => { drawPets(0, false); drawPets(0, true); });
      for (const sp of Object.keys(SPECIES)) for (const cl of Object.keys(CLASSES)) {
        S.towers = [0, 1, 2, 3].map(i => ({ ...keep[0][0], uid: 'p' + i, sp, cls: [cl], level: 22, rank: 4, renown: 9999, abil: [], look: { ...keep[0][0].look, style: 'braids' } }));
        const party = tavernParty(), px = shot(() => party.forEach(h => { drawPatron(h, 0); drawNameplate(h); }));
        let n = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 200 && pets[i] > 200) n++;
        if (n) bad.push(`${sp} ${cl}: ${n}px`);
      }
      [S.towers, home.party] = keep; return bad; });
    check(covered.length === 0, 'heroes, flags and plates never cover the pets ' + covered.join(', '));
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
