// Party cap (F23): posting stops at partyCap(), the HUD shows it, and the cap grows with regions cleared.
const { run, newRun, check } = require('./lib');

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
});
