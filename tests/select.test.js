// Tapping anywhere on a hero's drawn figure selects it; tapping it again opens the Sheet.
const { run, newRun, tapWorld, check } = require('./lib');

run('select', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 999; G.build = 'elf'; tryPlace(200, 180); tryPlace(300, 180); S.selected = null; });
  for (const [dx, dy, label] of [[0, 0, 'base'], [0, -30, 'body'], [0, -48, 'head'], [-18, -20, 'side'], [0, 14, 'feet']]) {
    await page.evaluate(() => { S.selected = null; });
    await tapWorld(page, 200 + dx, 180 + dy);
    check(await page.evaluate(() => S.selected === S.towers[0]), `tap on the ${label} selects the hero`);
  }
  const plate = () => page.evaluate(() => new Promise(r => setTimeout(() => r({ on: !!$('plate').offsetParent, lv: $('plLv').textContent, dps: +$('plDps').firstElementChild.textContent, real: Math.round(dps(towerStats(S.towers[0]))), who: $('plWho').textContent, aim: $('bAim').textContent, target: S.towers[0].target, h: $('panel').offsetHeight }), 60)));
  let p = await plate();
  check(p.on && p.lv === 'Lv1' && p.dps === p.real, 'the bar shows the selected hero\'s level and DPS');
  const h0 = p.h; await page.click('#bAim'); p = await plate();
  check(p.target === 'last' && /Last/.test(p.aim) && /furthest back/.test(p.who), 'one tap changes who the hero attacks first, and says what it means');
  await page.evaluate(() => msg('Wave 1: the Goblin Horde advances')); p = await plate();
  check(!p.on && await page.evaluate(() => !!$('msg').offsetParent && !!$('bAim').offsetParent), 'a message takes the plate\'s place; the target button stays');
  await page.evaluate(() => { msgUntil = 0; train(S.towers[0]); }); p = await plate();
  check(p.on && p.lv === 'Lv2' && p.h === h0, 'then the plate is back, with the new level, and the bar keeps its height');
  await tapWorld(page, 200, 150);
  check(await page.evaluate(() => /Sheet|DPS/.test($('card').textContent) && !$('modal').classList.contains('hidden')), 'tapping the selected hero opens the Sheet');
  await page.evaluate(() => closeModal());
  await tapWorld(page, 250, 170);   // between the two, a little closer to neither: no crash, picks one or none
  await tapWorld(page, 296, 160);
  check(await page.evaluate(() => S.selected === S.towers[1]), 'the nearer hero wins');
  await tapWorld(page, 250, 300);
  check(await page.evaluate(() => !S.selected), 'tapping open ground deselects');
});
