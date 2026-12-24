// Practice lessons: offered once when they matter, played with the real controls, and the campaign comes back untouched.
const { run, newRun, check } = require('./lib');

run('lessons', async ({ page }) => {
  await newRun(page, { hero: 'elf' });
  const clear = () => page.evaluate(() => { emit('clear'); return !!$('lsGo') && !$('modal').classList.contains('hidden'); });
  const finishWave = () => page.evaluate(() => { const at = G.side.step; for (let i = 0; i < 60 * 60 && G.side.step === at; i++) update(1 / 60); return G.side.step === at + 1 && S.lives === 20; });
  const skipScene = async () => { await page.evaluate(() => { merge.T = merge.hit + 4; mergeStep(0); }); await page.click('#merge'); };
  await page.evaluate(() => { S.banner = 0; S.gold = 500; tryPlace(200, 180); G.build = 'dwarf'; tryPlace(300, 180); P.lessons = {}; });
  check(!await clear(), 'no offer while there is nobody to merge');
  await page.evaluate(() => { const [a, b] = S.towers; a.cls = ['cleric']; b.cls = ['fighter']; a.level = b.level = 3; G.sigils = 1; });
  check(await clear(), 'two heroes with different classes bring the multiclass lesson');
  await page.click('#lsLater');
  check(!await clear(), 'it is offered once');
  const snap = () => page.evaluate(() => JSON.stringify([S.towers.map(saveTower), G.sigils, G.phase, Math.floor(S.gold), S.regionIdx, G.build, P.codex, P.roster]));
  const before = await snap();

  await page.evaluate(() => { S.selected = S.towers[0]; }); await page.waitForTimeout(50);
  await page.click('#bFuse'); await page.click('#mcHow');
  check(await page.evaluate(() => /Train .* to Lv5, then drag/.test($('card').textContent)), 'the guide names your own next step');
  check(await page.evaluate(() => { const [a, b] = S.towers, was = [a.level, b.level, b.ins, b.pot]; a.level = b.level = 5; b.ins = 20; const open = LESSONS.merge.next(); b.pot = { hammer: 1 }; const merge = LESSONS.merge.next(); [a.level, b.level, b.ins, b.pot] = was;
    return /Open Hammer or Stonewall/.test(open) && !/Open/.test(merge); }), 'and says to open a species path on the helper before the merge');
  await page.click('#gPlay'); await page.waitForTimeout(50);
  check(await page.evaluate(() => lessonOn() && G.side.a.look.name === G.mc.look.name && G.side.a.sp === 'elf' && $('bWave').disabled), 'the practice hero wears your hero\'s face, and the wave waits its turn');
  check(await page.evaluate(() => !!document.querySelector('#bUp.coachAt')), 'the coach lights up Train');
  await page.click('#bUp'); await page.click('#card .opt'); await page.waitForTimeout(50);
  await page.click('#bFuse'); await page.click('.mcRow'); await page.click('#mcGo'); await skipScene(); await page.waitForTimeout(50);
  check(await page.evaluate(() => G.side.step === 2 && S.towers[0].cls.length === 2 && !Object.keys(P.codex).length), 'merging moves the lesson on and leaves the codex alone');
  await page.click('#bWave');
  check(await finishWave(), 'the merged hero holds the practice wave');
  await page.waitForSelector('#gOther');
  await page.click('#gOther'); await page.waitForTimeout(50);

  check(await page.evaluate(() => G.side.k === 'ascend' && G.sigils === 0), 'the ascension lesson follows');
  await page.click('#bUp'); await page.waitForTimeout(50); await page.click('#shClose'); await page.waitForTimeout(50); await page.click('#bWave');
  check(await finishWave(), 'one Lv6 hero holds the practice wave');
  check(await page.evaluate(() => G.sigils === SIGIL_GAIN.region), 'which pays the sigils of a region');
  await page.waitForTimeout(50); await page.click('#bUp'); await page.click('#shAscend'); await skipScene(); await page.waitForTimeout(50);
  await page.evaluate(() => { S.gold = 0; }); await page.waitForTimeout(50);
  await page.click('#shTrain'); await page.waitForTimeout(50); await page.click('#shTrain'); await page.waitForTimeout(50);
  check(await page.evaluate(() => G.side.step === 4 && S.towers[0].level === 8), 'gold is topped up, so running out never ends a lesson');
  await page.click('.pot .buy.can'); await page.waitForSelector('#gDone');
  check(await page.evaluate(() => P.lessons.merge === 2 && P.lessons.ascend === 2), 'both lessons are marked as done');
  await page.click('#gDone'); await page.waitForTimeout(50);
  check(await page.evaluate(() => !G.side && !G.home && !S.paused && !document.body.classList.contains('lesson')), 'and you are back on your own road');
  check(await snap() === before, 'heroes, gold, sigils, codex and Hall are as they were');

  await page.click('#bHome'); await page.click('#hHow'); await page.click('.lesson[data-k="merge"]'); await page.click('#gPlay'); await page.waitForTimeout(50);
  await page.click('#coachX');
  check(await page.evaluate(() => G.home && !G.side && G.started), 'from the tavern, leaving early goes back to the tavern');
  check(await snap() === before, 'and the campaign is still untouched');
  await page.evaluate(() => { leaveHome(); P.lessons = { merge: 1 }; S.towers[0].level = 6; G.sigils = 2; });
  check(await clear() && await page.evaluate(() => /Ascension/.test($('card').textContent)), 'a capped hero and two sigils bring the ascension lesson');
});
