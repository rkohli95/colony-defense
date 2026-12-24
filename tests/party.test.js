// Party cap (F23): posting stops at partyCap(), the HUD shows it, and the cap grows with regions cleared.
const { run, open, newRun, tapWorld, check } = require('./lib');

run('party', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.gold = 5000;
    const spots = [[240, 180], [160, 340], [330, 480], [300, 200], [60, 600], [420, 660]];
    for (const [x, y] of spots) tryPlace(x, y);
    updateUI(); const atStart = { n: S.towers.length, cap: partyCap(), hud: $('party').textContent, msg: $('msg').textContent };
    const capR3 = (S.regionIdx = 2, partyCap()); G.phase = 9; const capLate = partyCap(); G.phase = 1; S.regionIdx = 0;
    return { atStart, capR3, capLate };
  });
  check(r.atStart.cap === 4 && r.atStart.n === 4, 'campaign starts with a party of 4 and posting stops there');
  check(r.atStart.hud === '4/4', 'HUD shows heroes / cap');
  check(/party is full/.test(r.atStart.msg), 'a full party explains how to make room');
  check(r.capR3 === 5, 'cap grows by 1 every 2 regions');
  check(r.capLate === 8, 'cap stops at PARTY.max');

  // a new place is announced on the map, with story scenes off too (as here)
  const at = i => page.evaluate(i => { S.state = 'cleared'; loadRegion(i, carryOver()); S.gold = 9999; S.banner = 0; updateUI(); draw(); return { open: slotOpen(), text: stripTip()?.text || '', lit: $('partyW').classList.contains('room') }; }, i);
  const r2 = await at(1), r3 = await at(2);
  check(!r2.open && !r2.lit && !r2.text, 'nothing is announced on a map where the limit stays');
  check(r3.open && r3.lit && /new hero wants to join \(4\/5\)/.test(r3.text), 'region 3 says a new hero wants to join and lights the party count');
  await tapWorld(page, 240, await page.evaluate(() => tutY() + 10));
  check(await page.evaluate(() => !slotOpen() && S.towers.length === 4), 'tapping the strip puts it away');
  await at(2);
  check(await page.evaluate(() => { G.build = 'elf'; for (let y = 120; y < 640 && S.towers.length < 5; y += 30) for (let x = 40; x < 450 && S.towers.length < 5; x += 30) tryPlace(x, y); return S.towers.length === 5 && !slotOpen(); }), 'and so does posting the hero');
}).then(async () => {
  // the story: a stranger at the campfire before, the hood off at the campfire after
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  try {
    await newRun(page, { hero: 'elf' });
    const s = await page.evaluate(() => {
      talk = null; $('talk').classList.add('hidden'); if (scene) closeScene(); P.tutorial = 999;
      const fill = n => { S.gold = 99999; for (let y = 120; y < 640 && S.towers.length < n; y += 30) for (let x = 40; x < 450 && S.towers.length < n; x += 30) { G.build = ['elf', 'human', 'dwarf', 'halfling'][S.towers.length % 4]; tryPlace(x, y); } };
      const camp = () => { S.state = 'cleared'; G.told = ''; openTalk(); const out = []; for (let n = 0; talk && n < 60; n++) { out.push({ who: $('tkName').textContent, text: $('tkText').textContent, note: $('tkPick').querySelector('.tkNote')?.textContent || '' }); talk.T += 1; const b = $('tkPick').querySelector('button'); b ? b.click() : talkTap(); } return out; };
      const strangers = {}, news = {}; let off = null; fill(4);
      for (let i = 0; i < 10; i++) { if (i) { S.state = 'cleared'; loadRegion(i, carryOver()); beginStory(); fill(partyCap()); } const L = camp(), h = L.findIndex(l => /hood/.test(l.who)); if (h >= 0) { strangers[i] = { ...L[h], last: h === L.length - 1 }; news[i] = L[h - 1].who; } if (i === 2) off = L.some(l => l.text === HOODS_OFF[S.towers[4].sp]); }
      const words = [...NEWCOMERS.flatMap(o => [o.news, o.hello]), ...Object.values(HOODS_OFF)].filter(t => t.split(/\s+/).length > 18);
      return { strangers, news, off, words, rows: NEWCOMERS.length === PARTY.max - PARTY.base && Object.keys(SPECIES).every(k => HOODS_OFF[k]) };
    });
    check(Object.keys(s.strangers).join() === '1,3,5,7', 'a stranger comes to the campfire before regions 3, 5, 7 and 9, and no other');
    check([1, 3, 5, 7].every((i, n) => s.strangers[i].last && s.strangers[i].note.includes(`Room for ${n + 5} heroes`)), 'they speak last, and the new party size is written under it');
    check(/^Fenn/.test(s.news[1]) && /^Marl/.test(s.news[3]) && /^Odo/.test(s.news[5]), 'the camp crew brings the news even when companions hold their parts');
    check(s.off, 'the hero posted in the new place takes the hood off at the next campfire');
    check(s.rows && !s.words.length, 'every new place and species has its line, none over 18 words ' + s.words);
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
}).catch(e => { console.error(e.message || e); process.exit(1); });
