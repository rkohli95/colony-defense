// Phone layout: the map fills the width, drags pan it, taps still land; desktop keeps the whole map in view.
const { open, newRun, tapWorld, check } = require('./lib');

(async () => {
  console.log('layout');
  let { browser, page, errors } = await open({ width: 393, height: 640 });
  try {
    await newRun(page);
    const v = await page.evaluate(() => ({ s: view.s, w: cv.getBoundingClientRect().width, minOy: view.minOy, oy: view.oy, mapH: H * view.s, cvH: cv.getBoundingClientRect().height }));
    check(Math.abs(v.s * 480 - v.w) < 1, 'phone: map fills the screen width');
    check(v.mapH >= v.cvH - 1, 'phone: no letterbox above or below the map');
    check(v.minOy < 0 && v.oy < 0 && v.oy > v.minOy, 'phone: taller map starts centred with room to pan');
    const box = await page.evaluate(() => { const r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await page.mouse.move(box[0], box[1]); await page.mouse.down(); await page.mouse.move(box[0], box[1] + 300, { steps: 8 }); await page.mouse.up();
    const after = await page.evaluate(() => ({ oy: view.oy, top: view.top, placing: S.placing, n: S.towers.length }));
    check(after.oy === 0 && after.top === 0, 'dragging down pans to the top edge and clamps');
    check(after.n === 0, 'a drag is not a tap');
    check(await page.evaluate(() => powerSlot(0)[1] <= view.bot - 30), 'power buttons stay on screen');
    await page.evaluate(() => { S.banner = 0; S.gold = 999; });
    await page.click('#build button:nth-child(1)');
    await tapWorld(page, 240, 180);
    check(await page.evaluate(() => S.towers.length === 1 && Math.abs(S.towers[0].x - 240) < 1 && Math.abs(S.towers[0].y - 180) < 1), 'taps land on the right spot after panning');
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

  ({ browser, page, errors } = await open({ width: 360, height: 800 }));   // a tall phone: fill the height, pan sideways
  try {
    await page.evaluate(() => Object.defineProperty(window, 'innerWidth', { get: () => 360 }));
    await newRun(page);
    const v = await page.evaluate(() => ({ mapH: H * view.s, cvH: cv.getBoundingClientRect().height, minOx: view.minOx, crop: 1 - cv.getBoundingClientRect().width / (W * view.s), left: view.left }));
    check(v.mapH >= v.cvH - 1 && v.minOx < 0, 'tall phone: the map fills the height and pans sideways');
    check(v.crop <= 0.18 + 1e-6, `tall phone: crops ${Math.round(v.crop * 100)}% of the width at most`);
    check(await page.evaluate(() => powerSlot(0)[0] - POWER_BTN_R >= view.left), 'power buttons stay inside the visible left edge');
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }

  ({ browser, page, errors } = await open({ width: 1280, height: 800 }));
  try {
    await newRun(page);
    check(await page.evaluate(() => view.minOy === 0 && view.s * 720 <= cv.getBoundingClientRect().height + 1), 'desktop: the whole map fits');
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
