// Ascension and Potential: level caps rise with rank (paid in sigils + gold), Insight buys Potential nodes,
// fusion and Dismiss never lose sigils, Retry restores them, and v1 saves migrate with earned sigils.
const { run, newRun, check } = require('./lib');

run('ascension', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 99999; G.build = 'human'; tryPlace(240, 180); S.selected = S.towers[0];
    const t = S.towers[0]; for (let i = 0; i < 5; i++) train(t); closeModal(); t.cls = ['fighter']; t.abil = ['extraAttack', 'greatWeapon']; });
  check(await page.evaluate(() => S.towers[0].level === 6 && levelCap(S.towers[0]) === 6), 'a Novice caps at Lv6');
  check(await page.evaluate(() => { updateUI(); return /Ascend/.test($('bUp').textContent) && $('bUp').disabled === false; }), 'at the cap the Train button becomes Ascend');
  check(await page.evaluate(() => { G.sigils = 0; return ascend(S.towers[0]) === false && S.towers[0].rank === 0; }), 'no sigils, no ascension');
  const before = await page.evaluate(() => towerStats(S.towers[0]).dmg);
  check(await page.evaluate(() => { G.sigils = 3; const g = S.gold; return ascend(S.towers[0]) && S.towers[0].rank === 1 && G.sigils === 3 - ASCENSION[1].sigils && S.gold === g - ASCENSION[1].gold; }), 'ascending spends sigils and gold');
  check(await page.evaluate(b => Math.abs(towerStats(S.towers[0]).dmg / b - ASCENSION[1].mul) < 1e-9, before), 'rank adds its damage multiplier');
  check(await page.evaluate(() => { const t = S.towers[0]; train(t); return t.level === 7 && levelCap(t) === 10; }), 'training continues past Lv6 up to the new cap');
  check(await page.evaluate(() => upCost({ ...S.towers[0], level: 10 }) > upCost({ ...S.towers[0], level: 6 }) * 10 / 6), 'late levels cost more than the linear curve');

  // The ascension scene plays from the event, on top of whatever is open
  check(await page.evaluate(() => !!merge && merge.asc === ASCENSION[1] && merge.hit > 1 && !$('merge').classList.contains('hidden')), 'ascending opens the scene');
  const sc = await page.evaluate(() => { merge.T = merge.hit; mergeStep(3); const o = { text: $('mgText').textContent, dps: +$('mgNum').textContent, real: Math.round(merge.after), up: merge.after > merge.before }; closeMerge(); return o; });
  check(/Adept/.test(sc.text) && /Level cap 10/.test(sc.text) && sc.dps === sc.real && sc.up, 'it names the rank, the new cap and the new DPS');

  // Potential board
  check(await page.evaluate(() => { const t = S.towers[0]; t.ins = 1000;
    return buyNode(t, 'might') === true && buyNode(t, 'might') === true && typeof buyNode(t, 'might') === 'string' && t.pot.might === 2 && t.ins === 1000 - 70; }), 'rank opens nodes: Adept buys two per route');
  check(await page.evaluate(() => { const t = S.towers[0], a = towerStats(t).dmg; t.pot.might = 0; const b = towerStats(t).dmg; t.pot.might = 2; return Math.abs(a / b - 1.05 * 1.08) < 1e-9; }), 'Might nodes raise damage');
  check(await page.evaluate(() => { const t = S.towers[0]; t.rank = 4; t.pot.reach = 5; const ok = towerStats(t).sees; delete t.pot.reach; t.rank = 1; return ok; }), 'Reach capstone grants true sight');

  // Insight and sigils from play
  check(await page.evaluate(() => { const t = S.towers[0], i = t.ins; emit('kill', { e: { role: 'grunt' }, t }); emit('clear'); return t.ins === i + INSIGHT.kill + INSIGHT.wave; }), 'kills and waves give Insight');
  check(await page.evaluate(() => { const s = G.sigils; regionCleared(); return G.sigils === s + SIGIL_GAIN.region; }), 'clearing a region gives sigils');

  // Sheet: rank chip, ascension block, one-tap node purchase
  await page.evaluate(() => { S.state = 'play'; S.result = null; openSheet(S.towers[0], 'pot'); });
  check(await page.evaluate(() => /Adept/.test($('card').textContent) && /Lv7\/10/.test($('card').textContent) && document.querySelectorAll('.pot .route').length === 4), 'sheet shows rank, cap and the board');
  check(await page.evaluate(() => /Attacks 3% faster/.test($('card').querySelector('.pot').textContent)), 'each path says what its next node does');
  await page.dblclick('.pot .buy[data-r="swift"]');
  check(await page.evaluate(() => S.towers[0].pot.swift === 1 && document.querySelectorAll('.pot .route')[boardOf(S.towers[0]).indexOf('swift')].querySelectorAll('.node.on').length === 1), 'one tap unlocks a node, and a double tap does not buy two');
  await page.waitForTimeout(750);
  check(await page.evaluate(() => +$('shDps').textContent === Math.round(dps(towerStats(S.towers[0])))), 'the DPS plate rolls to the new value');

  // Ascend card: names what is missing, then lights up and returns to the sheet after the scene
  const need = await page.evaluate(() => { const t = S.towers[0], out = []; const see = () => { openSheet(t, 'asc'); out.push([$('shAscend').disabled, $('shAscend').textContent, !!document.querySelector('.tabs .dotNew')]); };
    t.ins = 0; G.sigils = 0; S.gold = 0; see(); t.level = 10; see(); G.sigils = ASCENSION[2].sigils; see(); S.gold = 99999; see(); return out; });
  check(need[0][0] && /3 more levels/.test(need[0][1]) && /4 more/.test(need[1][1]) && /600 more/.test(need[2][1]), 'the button says what is missing: levels, then sigils, then gold');
  check(!need[2][2] && need[3][2] && !need[3][0] && /Ascend to Exalted/.test(need[3][1]), 'with all three it lights up, and so does the tab dot');
  await page.click('#shAscend');
  check(await page.evaluate(() => { const on = !!merge; closeMerge(); return on && S.paused && !$('modal').classList.contains('hidden') && /Exalted/.test($('card').textContent); }), 'after the scene the sheet is back, still paused');
  await page.evaluate(() => { const t = S.towers[0]; t.rank = 1; t.level = 7; $('modal').querySelectorAll('.sparks').forEach(e => e.remove()); closeModal(); });

  const calm = await page.evaluate(() => { settings.motion = 'reduce'; const t = S.towers[0], g = [t.rank, t.level, G.sigils, S.gold]; t.level = 10; G.sigils = 99; ascend(t); mergeStep(0);
    const o = merge.hit === 0 && +$('mgFlash').style.opacity === 0 && !$('mgHero').classList.contains('hidden'); closeMerge(); settings.motion = 'auto'; [t.rank, t.level, G.sigils, S.gold] = g; return o; });
  check(calm, 'reduced motion goes straight to a still reveal');

  // Save round trip
  const saved = await page.evaluate(() => { G.started = true; saveGame(); const t = S.towers[0]; return { rank: t.rank, pot: t.pot, ins: t.ins, sigils: G.sigils, level: t.level }; });
  const loaded = await page.evaluate(() => { loadSave(); const t = S.towers[0]; return { rank: t.rank, pot: t.pot, ins: t.ins, sigils: G.sigils, level: t.level }; });
  check(JSON.stringify(saved) === JSON.stringify(loaded), 'rank, Potential, Insight and sigils survive save and load');

  // Retry restores the snapshot's sigils
  check(await page.evaluate(() => { const s = S.start.sigils; G.sigils = 0; loadRegion(S.regionIdx, S.start); return G.sigils === s; }), 'Retry restores sigils with the heroes');

  // Fusion: higher rank, best routes, refunds
  check(await page.evaluate(() => {
    G.mc = null;   // the reload above made the hero a main character, who can't be dismissed
    S.gold = 9999; S.towers = []; G.build = 'elf'; tryPlace(200, 180); tryPlace(260, 180);
    const [a, b] = S.towers; a.cls = ['wizard']; b.cls = ['cleric']; a.level = b.level = 10; a.rank = 1; b.rank = 1;
    a.pot = { might: 2 }; b.pot = { might: 1, reach: 1 }; a.ins = 5; b.ins = 7; G.sigils = 0;
    tryFuse(a, b); const h = S.towers[0];
    return S.towers.length === 1 && h.rank === 1 && h.pot.might === 2 && h.pot.reach === 1 && h.ins === 5 + 7 + 20 && G.sigils === ASCENSION[1].sigils; }), 'fusion keeps the best of both and refunds the rest');
  check(await page.evaluate(() => { const t = S.towers[0]; S.selected = t; G.sigils = 0; updateUI(); $('bSell').click(); $('bSell').click(); return S.towers.length === 0 && G.sigils === ASCENSION[1].sigils; }), 'Dismiss refunds sigils');

  // v1 save migrates with the sigils already earned
  const mig = await page.evaluate(() => {
    const d = { v: 1, G: { phase: 2, faction: 'goblins', speed: 1, build: 'human' },
      S: { regionIdx: 1, wave: 3, lives: 20, gold: 500, state: 'play', towers: [{ x: 240, y: 180, sp: 'dwarf', cls: ['fighter'], abil: [], level: 6, look: {} }] } };
    hydrate(d); return { sigils: G.sigils, rank: S.towers[0].rank, level: S.towers[0].level, cap: levelCap(S.towers[0]) };
  });
  check(mig.sigils === (4 + 1) * 2 + 3 && mig.rank === 0 && mig.level === 6 && mig.cap === 6, 'v1 saves migrate with earned sigils (got ' + mig.sigils + ')');
});
