// Moving between heroes on the open sheet: swipe, the row of faces, arrow keys. Tab and scroll position stay.
const { run, newRun, check } = require('./lib');

run('sheetswipe', async ({ page }) => {
  await newRun(page);
  await page.setViewportSize({ width: 390, height: 660 });
  await page.evaluate(() => { S.banner = 0; S.gold = 99999; G.build = 'human'; tryPlace(240, 180); openSheet(S.towers[0]); });
  check(await page.evaluate(() => !$('shWho')), 'one hero alone has no row of faces');
  await page.evaluate(() => { closeModal(); for (const [sp, x, y] of [['elf', 240, 330], ['dwarf', 330, 330]]) { G.build = sp; tryPlace(...freeSpot(x, y)); }
    S.selected = S.towers[0]; sheetTab = 'growth'; openSheet(S.towers[0]); $('shBody').scrollTop = 60; });
  const at = () => page.evaluate(() => ({ i: S.towers.indexOf(sheetOf), sel: S.towers.indexOf(S.selected), n: S.towers.length, name: $('nm').value === sheetOf.look.name, face: [...document.querySelectorAll('#shWho button')].findIndex(b => b.classList.contains('sel')),
    tab: sheetTab, top: $('shBody').scrollTop, open: !$('modal').classList.contains('hidden') }));
  const swipe = async (dx, dy = 0, from = null) => { const b = from || await page.evaluate(() => { const r = $('shBody').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(b[0], b[1]); await page.mouse.down(); await page.mouse.move(b[0] + dx, b[1] + dy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(120); };
  check((await at()).n === 3, 'three heroes posted');
  await swipe(-120); let a = await at();
  check(a.i === 1 && a.sel === 1 && a.face === 1 && a.name, `a swipe left shows the next hero (${JSON.stringify(a)})`);
  check(a.tab === 'growth' && a.top === 60, 'the tab and the scroll position stay');
  await swipe(120); await swipe(120); check((await at()).i === 2, 'swiping right goes back, and around from the first to the last');
  await swipe(10, 130); check((await at()).i === 2, 'a scroll up or down changes nobody');
  // starting on Train, and ending outside the frame: neither trains nor closes
  const btn = await page.evaluate(() => { const r = $('shTrain').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const lv = await page.evaluate(() => S.towers.map(t => t.level).join());
  await swipe(60, 0, btn); await swipe(-btn[0] + 3, 0, btn); a = await at();
  check(a.open && a.i === 2 && lv === await page.evaluate(() => S.towers.map(t => t.level).join()), 'a swipe over a button presses nothing and keeps the sheet open');
  await page.click('#shWho button[data-i="0"]'); check((await at()).i === 0, 'a tap on a face opens that hero');
  await page.click('#shAim'); check(await page.evaluate(() => S.towers[0].target !== 'first' && S.towers[1].target === 'first' && S.towers[2].target === 'first'), 'the buttons act on the hero shown');
  await page.keyboard.press('ArrowRight'); check((await at()).i === 1, 'arrow keys step through the party');
  await page.focus('#nm'); await page.keyboard.press('ArrowRight'); check((await at()).i === 1, 'arrow keys in the name box move the cursor only');
  await page.evaluate(() => { closeModal(); startLesson('ascend', 'map'); openSheet(G.side.a, 'asc'); });
  check(await page.evaluate(() => !$('shWho')), 'a lesson keeps to its own hero');
  await page.evaluate(() => leaveLesson());

  // Real touches: sideways turns the page, up and down still scrolls.
  const ctx = await page.context().browser().newContext({ viewport: { width: 390, height: 660 }, hasTouch: true, isMobile: true }), tp = await ctx.newPage();
  await tp.goto(page.url()); await tp.evaluate(() => localStorage.setItem('wardens-watch:settings', '{"scenes":false}')); await tp.reload(); await newRun(tp);
  await tp.evaluate(() => { S.banner = 0; S.gold = 99999; for (const [sp, x, y] of [['human', 240, 180], ['elf', 240, 330]]) { G.build = sp; tryPlace(...freeSpot(x, y)); } sheetTab = 'growth'; openSheet(S.towers[0]); });
  const cdp = await ctx.newCDPSession(tp);
  const touch = async (dx, dy) => { const send = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p });
    await send('touchStart', [{ x: 200, y: 400 }]); for (let i = 1; i <= 8; i++) { await send('touchMove', [{ x: 200 + dx * i / 8, y: 400 + dy * i / 8 }]); await tp.waitForTimeout(16); } await send('touchEnd', []); await tp.waitForTimeout(250); };
  const now = () => tp.evaluate(() => [S.towers.indexOf(sheetOf), $('shBody').scrollTop]);
  await touch(-120, 5); check((await now())[0] === 1, 'a finger swipe turns to the next hero');
  await touch(0, -150); const [i, top] = await now(); check(i === 1 && top > 40, `a finger still scrolls the tab (${top})`);
  await ctx.close();
});
