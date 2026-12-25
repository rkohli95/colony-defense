// The whole map is on screen at every size, never cropped or scrolled; taps still land and the controls stay reachable.
const { open, newRun, tapWorld, check } = require('./lib');

const SIZES = [[320, 568], [375, 553], [393, 640], [393, 740], [430, 760], [360, 800], [844, 390], [1280, 800]];
const seen = () => { const r = cv.getBoundingClientRect(), L = S.terrain; return {
  inside: view.ox >= -0.5 && view.oy >= -0.5 && view.ox + W * view.s <= r.width + 0.5 && view.oy + H * view.s <= r.height + 0.5,
  touches: Math.min(view.ox, view.oy) < 1,
  centred: Math.abs(view.ox * 2 + W * view.s - r.width) < 1 && Math.abs(view.oy * 2 + H * view.s - r.height) < 1,
  covered: -L.mx <= view.left && W + L.mx >= view.right && -L.my <= view.top && H + L.my >= view.bot,
  power: Object.keys(POWERS).every((k, i) => { const [x, y] = powerSlot(i), q = powerR(); return x - q >= view.left && x + q <= view.right && y - q >= view.top && y + q <= view.bot; }),
  powerPx: powerR() * view.s, wide: r.width / W }; };

(async () => {
  console.log('layout');
  await Promise.all(SIZES.map(async ([width, height]) => {
    const { browser, page, errors } = await open({ width, height }), at = `${width}x${height}`;
    try {
      await newRun(page); await page.waitForTimeout(60);
      const v = await page.evaluate(seen);
      check(v.inside && v.touches && v.centred, `${at}: the whole map fits, as large as it can be, centred`);
      check(v.covered, `${at}: scenery fills everything around the map`);
      check(v.power, `${at}: power buttons are on screen`);
      if (height > width) check(v.powerPx >= 22 * Math.min(0.82, v.wide) - 0.01, `${at}: power buttons keep their size (${Math.round(v.powerPx * 2)} px)`);
      if (errors.length) throw new Error(errors.join(' | '));
    } finally { await browser.close(); }
  }));

  const { browser, page, errors } = await open({ width: 393, height: 640 });
  try {
    await newRun(page);
    const box = await page.evaluate(() => { const r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), pos = () => page.evaluate(() => [view.ox, view.oy].join());
    const was = await pos();
    await page.mouse.move(box[0], box[1]); await page.mouse.down(); await page.mouse.move(box[0], box[1] + 200, { steps: 8 }); await page.mouse.up(); await page.mouse.move(...box); await page.mouse.wheel(0, 300); await page.waitForTimeout(40);
    check(await pos() === was, 'dragging or the mouse wheel never moves the map');
    check(await page.evaluate(() => S.towers.length === 0), 'a drag is not a tap');
    await page.evaluate(() => { S.banner = 0; S.gold = 999; });
    await page.click('#build button:nth-child(1)');
    await tapWorld(page, 240, 180);
    check(await page.evaluate(() => S.towers.length === 1 && Math.abs(S.towers[0].x - 240) < 1 && Math.abs(S.towers[0].y - 180) < 1), 'taps land on the right spot');
    await page.evaluate(() => { S.selected = null; S.placing = true; }); await tapWorld(page, -12, 330);
    check(await page.evaluate(() => S.towers.every(t => t.x >= 16)), 'no hero can be posted on the land around the map');
    await page.evaluate(() => { cancelMode(true); $('panel').style.paddingBottom = '60px'; }); await page.waitForTimeout(80);
    check((await page.evaluate(seen)).inside, 'a taller bar shrinks the map instead of cutting it off');
    await page.evaluate(() => { $('panel').style.paddingBottom = ''; }); await page.waitForTimeout(80);
    const fits = id => page.evaluate(id => new Promise(r => setTimeout(() => r($(id).offsetWidth > 0 && $(id).scrollWidth <= $(id).clientWidth + 1), 60)), id);
    await page.evaluate(() => { S.towers[0].level = 2; S.selected = S.towers[0]; });
    check(await fits('bUp') && await fits('bFuse') && await fits('bMove'), 'Train (with its cost), Multiclass and Move fit one line');
    check(await fits('bAim'), 'who the hero attacks first is on the main bar');
    await page.click('#bMore');
    check(await fits('bSell'), 'More: Dismiss fits one line');
    await page.click('#bLess');
    check(await page.evaluate(() => new Promise(r => setTimeout(() => r(!$('heroRow').classList.contains('hidden')), 60))), 'Back returns to the main hero actions');
    const h = await page.evaluate(() => $('panel').getBoundingClientRect().height + $('hud').getBoundingClientRect().height + $('next').getBoundingClientRect().height);
    check(h < 235, `controls take ${Math.round(h)} px of 640`);
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
