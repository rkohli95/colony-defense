// Place-hero mode: entering, cancelling (card again, Esc, right-click, tapping a hero), and no accidental posts.
const { run, newRun, tapWorld, check } = require('./lib');

run('placing', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 999; });
  const st = async () => { await page.waitForTimeout(40); return page.evaluate(() => ({ placing: S.placing, n: S.towers.length, sel: !!S.selected, label: $('build').children[0].textContent })); };

  await tapWorld(page, 240, 180);
  check((await st()).n === 0, 'tapping the map with no card lit posts nothing');

  await page.click('#build button:nth-child(1)');
  let s = await st();
  check(s.placing && /Cancel/.test(s.label), 'card enters place mode and shows ✕ Cancel');
  await page.click('#build button:nth-child(1)');
  check(!(await st()).placing, 'tapping the lit card again cancels');

  await page.click('#build button:nth-child(1)');
  await page.keyboard.press('Escape');
  check(!(await st()).placing, 'Esc cancels');

  await page.click('#build button:nth-child(1)');
  await tapWorld(page, 240, 180, 'right');
  s = await st();
  check(!s.placing && s.n === 0, 'right-click cancels without posting');

  await page.click('#build button:nth-child(1)');
  await tapWorld(page, 240, 180);
  s = await st();
  check(s.n === 1 && !s.placing, 'a post leaves place mode');

  await page.click('#build button:nth-child(2)');
  await tapWorld(page, 240, 180);
  s = await st();
  check(s.sel && !s.placing && s.n === 1, 'tapping a hero while placing selects it and leaves place mode');
  check(await page.evaluate(() => !$('bUp').disabled && !$('bSheet').disabled), 'Train and Sheet are live for the selected hero');

  await page.keyboard.press('Escape');
  check(!(await st()).sel, 'Esc with no mode drops the selection');

  await page.click('#build button:nth-child(1)');
  await tapWorld(page, 240, 100);   // the road
  check((await st()).placing, 'a failed post (road) stays in place mode');

  await page.click('#build button:nth-child(1)');   // cancel
  await page.evaluate(() => { S.selected = S.towers[0]; });
  await page.waitForTimeout(40);
  check(await page.evaluate(() => $('build').classList.contains('hidden') && !$('heroRow').classList.contains('hidden')), 'a selected hero swaps the cards for its actions');
  await page.click('#bMore'); await page.waitForTimeout(40);
  await page.click('#bMove');
  await page.click('#bLess'); await page.waitForTimeout(40);
  await page.click('#bDesel');
  await page.waitForTimeout(40);
  check(await page.evaluate(() => !S.moveMode && !S.selected && !$('build').classList.contains('hidden')), '✕ cancels Move, drops the selection and brings the cards back');
});
