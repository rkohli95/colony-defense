// Save export and import (F38): a save code round-trips profile, run and settings; bad codes are refused; an unreadable
// save falls back to the last good one.
const { run, newRun, check, open } = require('./lib');

run('savecode', async ({ page }) => {
  await newRun(page);
  const code = await page.evaluate(() => { S.banner = 0; S.gold = 4321; P.stars['1:0'] = 3; saveProfile(); settings.bigText = true; saveSettings(); saveGame(); return saveCode(); });
  check(/^WW1\./.test(code), 'a code is made');
  check(await page.evaluate(c => typeof readSaveCode(c) === 'object' && typeof readSaveCode('hello') === 'string' && typeof readSaveCode(c.slice(0, 40)) === 'string', code),
    'good codes decode, bad ones are refused');
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload(); await page.waitForTimeout(150);
  await page.evaluate(() => openSettings());
  await page.click('#setCode');
  await page.fill('#codeIn', code);
  await page.click('#codeRestore');
  check(await page.evaluate(() => /regions starred/.test($('codeTip').textContent)), 'the first tap describes the code');
  await Promise.all([page.waitForNavigation(), page.click('#codeRestore')]);
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => ({ stars: P.stars['1:0'], big: settings.bigText, gold: JSON.parse(localStorage.getItem(SAVE_KEY)).gold ?? null, raw: localStorage.getItem(SAVE_KEY) }));
  check(r.stars === 3 && r.big === true && /4321/.test(r.raw), 'the second tap restores profile, settings and run');

  const b = await page.evaluate(() => { leaveHome && G.home && $('hPlay').click(); S.gold = 111; saveGame(); S.gold = 222; saveGame();
    localStorage.setItem(SAVE_KEY, '{broken'); const ok = loadSave(); return { ok, gold: S.gold, note: G.saveNote }; });
  check(b.ok && b.gold === 111 && /before it/.test(b.note), `a broken save falls back to the last good one (${b.gold})`);
});
