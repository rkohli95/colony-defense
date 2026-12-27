// Dragging heroes: pick one up, see where it may stand, let go to move it or drop it on another hero to multiclass.
// Also: cards dragged from the bar, what changes during a wave, and the marks on heroes that are ready to grow.
const { open, newRun, tapWorld, check } = require('./lib');

const at = (page, x, y) => page.evaluate(([x, y]) => { const r = cv.getBoundingClientRect(); return [r.left + view.ox + x * view.s, r.top + view.oy + y * view.s]; }, [x, y]);
async function drag(page, from, to, { drop = true } = {}) {
  await page.mouse.move(...await at(page, ...from)); await page.mouse.down();
  await page.mouse.move(...await at(page, ...to), { steps: 6 }); if (drop) await page.mouse.up();
}
const setup = page => page.evaluate(() => {
  closeModal(); S.banner = 0; S.gold = 9999; S.towers = []; S.selected = null; S.waveActive = false; S.fx = [];
  G.build = 'human'; tryPlace(200, 180); G.build = 'elf'; tryPlace(310, 180);
  const [a, b] = S.towers; a.cls = ['cleric']; b.cls = ['fighter']; a.level = b.level = 5; a.look.name = 'Ada'; b.look.name = 'Bo';
});
const heroes = page => page.evaluate(() => S.towers.map(t => ({ x: Math.round(t.x), y: Math.round(t.y), sp: t.sp, cls: t.cls.join('+'), name: t.look.name })));
const card = page => page.evaluate(() => $('modal').classList.contains('hidden') ? '' : $('card').textContent);

(async () => {
  console.log('drag');
  let { browser, page, errors } = await open({ width: 1280, height: 800 });
  try {
    await newRun(page); await setup(page);
    await drag(page, [200, 160], [260, 200], { drop: false });
    let d = await page.evaluate(() => ({ kind: S.drag?.kind, spot: S.drag?.spot, at: [S.towers[0].x, S.towers[0].y] }));
    check(d.kind === 'move' && d.spot && d.at[0] === 200, 'a drag lifts the hero, which stays put until it is dropped');
    await page.mouse.up();
    let h = await heroes(page);
    check(Math.abs(h[0].x - 260) <= 1 && Math.abs(h[0].y - 220) <= 1, 'dropping it moves it, keeping the grip point');
    check(await page.evaluate(() => S.selected === S.towers[0] && !S.drag), 'the moved hero stays selected');

    await setup(page); await drag(page, [200, 180], [240, 106]);
    check(await page.evaluate(() => canStand(S.towers[0].x, S.towers[0].y, S.towers[0]) && S.towers[0].x !== 200), 'a drop on the edge of the road snaps to legal ground');
    await setup(page); await drag(page, [200, 180], [260, 200], { drop: false }); await page.keyboard.press('Escape'); await page.mouse.up();
    h = await heroes(page); check(h[0].x === 200 && !(await card(page)), 'Esc puts the hero back');
    const box = await page.evaluate(() => { const r = $('panel').getBoundingClientRect(); return [r.left + 5, r.bottom - 5]; });
    await page.mouse.move(...await at(page, 200, 180)); await page.mouse.down(); await page.mouse.move(...box, { steps: 5 }); await page.mouse.up();
    h = await heroes(page); check(h[0].x === 200, 'letting go off the map puts the hero back');

    await setup(page); await drag(page, [200, 180], [308, 182]);
    let c = await card(page);
    check(/Paladin/.test(c) && /120/.test(c) && (await heroes(page)).length === 2, 'dropping a hero on another opens the preview; nothing is merged yet');
    await page.click('.mcH:nth-of-type(2)');
    check(await page.evaluate(() => $('card').querySelectorAll('.mcH')[1].classList.contains('sel')), 'tapping the other hero makes it lead');
    check(await page.evaluate(() => { const t = $('card').textContent; return /damage/.test(t) && $('card').querySelectorAll('.gainT').length > 0 && t.length < 330; }), 'the card shows gains as figures, with little to read');
    await page.click('#mcGo'); await page.evaluate(() => closeMerge());
    h = await heroes(page);
    check(h.length === 1 && h[0].sp === 'elf' && h[0].name === 'Bo' && h[0].cls === 'cleric+fighter' && h[0].x === 310, 'the lead keeps its species and name, at the drop place');

    await setup(page); await page.evaluate(() => { S.towers[1].level = 3; });
    await drag(page, [200, 180], [310, 180]);
    check(await page.evaluate(() => $('mcGo').disabled && /Train Bo to Lv5/.test($('mcGo').textContent)), 'a pair that is not ready says what is missing');

    await setup(page); await page.evaluate(() => { S.waveActive = true; S.queue = [{ role: 'tank', traits: [], n: 1 }]; S.spawnT = 99; });
    await drag(page, [200, 180], [260, 200]);
    h = await heroes(page); check(h[0].x === 200 && await page.evaluate(() => /between waves/.test($('msg').textContent)), 'heroes do not move during a wave');
    await page.evaluate(() => { S.towers[1].x = 260; });
    await drag(page, [200, 180], [260, 180]);
    check(/Paladin/.test(await card(page)), 'during a wave a hero can still be dropped on one in reach');

    await setup(page); await page.waitForTimeout(60);
    const marks = await page.evaluate(() => heroBadges(S.towers[0]).map(b => [b.k, b.x, b.y]));
    check(marks.length === 1 && marks[0][0] === 'fuse', 'a hero with a partner carries the multiclass mark');
    await tapWorld(page, marks[0][1], marks[0][2]);
    check(/Paladin/.test(await card(page)), 'tapping the mark lists its partners');
    await setup(page);
    const asc = await page.evaluate(() => { const t = S.towers[0]; S.towers = [t]; t.level = levelCap(t); G.sigils = 9; S.selected = t; updateUI(); return { m: heroBadges(t).map(b => b.k), hot: $('bUp').classList.contains('hot'), txt: $('bUp').textContent }; });
    check(asc.m[0] === 'asc' && asc.hot && /Ascend/.test(asc.txt), 'a hero ready to ascend carries a mark and lights the Ascend button');
    check(await page.evaluate(() => { G.sigils = 0; updateUI(); return !$('bUp').classList.contains('hot') && !$('bUp').disabled && /2 short/.test($('bUp').textContent); }), 'when it is not ready the button says what is short');

    await page.evaluate(() => { S.towers = []; S.selected = null; S.gold = 999; });
    await page.waitForTimeout(60);
    const b = await page.evaluate(() => { const r = $('build').children[1].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(...b); await page.mouse.down(); await page.mouse.move(...await at(page, 240, 180), { steps: 8 }); await page.mouse.up();
    h = await heroes(page); check(h.length === 1 && h[0].sp === 'elf' && Math.abs(h[0].x - 240) <= 1 && !await page.evaluate(() => S.placing), 'a card dragged onto the map posts that hero');
    await page.evaluate(() => { S.selected = null; }); await page.waitForTimeout(60);
    await page.mouse.move(...b); await page.mouse.down(); await page.mouse.move(b[0] + 12, b[1], { steps: 3 }); await page.mouse.move(...b); await page.mouse.up(); await page.waitForTimeout(40);
    check((await heroes(page)).length === 1 && !await page.evaluate(() => S.placing), 'dragging a card back to the bar posts nothing');
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }

  // a phone with real touch events: the held hero floats above the finger, the map stays put, and the lowest ground is in reach
  const { chromium } = require('playwright'), { URL } = require('./lib');
  browser = await chromium.launch();
  try {
    page = await browser.newPage({ viewport: { width: 393, height: 640 }, hasTouch: true, isMobile: true }); const errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto(URL); await page.evaluate(() => { settings.scenes = false; }); await newRun(page); await setup(page);
    const cdp = await page.context().newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
    let p = await at(page, 200, 180), q = await at(page, 260, 230);
    await touch('touchStart', p); for (let i = 1; i <= 5; i++) await touch('touchMove', [p[0] + (q[0] - p[0]) * i / 5, p[1] + (q[1] - p[1]) * i / 5]);
    const lift = await page.evaluate(() => S.drag && 230 - S.drag.y);
    check(lift > 20, `touch: the hero floats ${Math.round(lift)} above the finger`);
    await touch('touchEnd');
    const moved = (await heroes(page))[0]; check(moved.x !== 200, 'touch: the drop moves the hero');
    p = await at(page, moved.x, moved.y); const low = await page.evaluate(() => cv.getBoundingClientRect().bottom - 12);
    await touch('touchStart', p); await touch('touchMove', [p[0], p[1] + 30]); await touch('touchMove', [p[0], low]);
    await page.waitForTimeout(500);
    const oy = await page.evaluate(() => view.oy); await touch('touchMove', [p[0], low + 32]); await page.waitForTimeout(80); const y = await page.evaluate(() => S.drag?.y); await touch('touchEnd');
    check(oy === await page.evaluate(() => view.oy) && y > 690, `touch: a held hero reaches the bottom of the map (${Math.round(y)} of 720) and the map stays put`);
    await page.evaluate(() => { S.towers = []; S.selected = null; S.gold = 999; }); await page.waitForTimeout(60);
    const b = await page.evaluate(() => { const r = $('build').children[0].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); q = await at(page, 240, 210);
    await touch('touchStart', b); for (let i = 1; i <= 6; i++) await touch('touchMove', [b[0] + (q[0] - b[0]) * i / 6, b[1] + (q[1] - b[1]) * i / 6]); await touch('touchEnd');
    check((await heroes(page)).length === 1, 'touch: a card dragged onto the map posts the hero');
    if (errs.length) throw new Error(errs.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
