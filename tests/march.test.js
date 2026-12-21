// Moving to the next region: heroes arrive with their combat state cleared, so the map and figures draw normally.
const { run, newRun, check } = require('./lib');

// Post three classed heroes and beat the region's last wave, with a long fight on the clock.
const clearRegion = page => page.evaluate(() => {
  S.banner = 0; S.time = 300;
  for (const [x, y, c] of [[290, 150, 'sorcerer'], [330, 150, 'sorcerer'], [170, 330, 'fighter']]) { const p = freeSpot(x, y);
    S.towers.push({ x: p[0], y: p[1], sp: 'elf', target: 'first', cls: [c], abil: [], level: 6, baseCost: 60, spent: 60, cd: 0, shot: 0, look: newLook('elf'), uid: newUid(), renown: 0 }); }
  S.wave = S.clearedThrough = WAVES_PER_REGION - 1; S.nextQueue = rollNext(); startWave();
  for (let i = 0; i < 60 * 200 && S.waveActive; i++) { S.lives = 20; update(1 / 60); }
});
// Share of the map canvas painted in the sorcerer's purple.
const purple = page => page.evaluate(() => { draw(); const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 199) < 12 && Math.abs(d[i + 1] - 125) < 12 && d[i + 2] > 240) n++;
  return n / (d.length / 4); });

run('march', async ({ page }) => {
  await newRun(page);
  await clearRegion(page);
  check(await page.evaluate(() => S.state === 'cleared' && S.towers.some(t => t.fireAt > 300)), 'region 1 cleared after a long fight');

  // the big button under the cleared card
  const btn = () => page.evaluate(() => { updateUI(); const b = $('bNext').getBoundingClientRect(), c = cv.getBoundingClientRect(), w = $('bWave').getBoundingClientRect();
    return { shown: b.width > 0, text: $('bNext').textContent, w: b.width, h: b.height, waveH: w.height, top: b.top, bottom: b.bottom, cvBottom: c.bottom, card: c.top + view.oy + resultBottom(S.result) * view.s }; });
  await page.evaluate(() => { S.result.t = 0; });
  check(!(await btn()).shown, 'the button waits a moment after the clear');
  await page.evaluate(() => { S.result.t = NEXT_DELAY; });
  const b = await btn();
  check(b.shown && /March on.*to Frostpeak Pass/.test(b.text), 'then it names the next region');
  check(b.top >= b.card && b.bottom <= b.cvBottom && b.h >= 56 && b.h > b.waveH && b.w > 200, `it is large and sits below the card (${Math.round(b.w)}x${Math.round(b.h)})`);
  check(await page.evaluate(() => /Realm map/.test($('bWave').textContent)), 'the bottom bar still opens the realm map');
  await page.evaluate(() => { S.towers[0].stunT = 2; });
  await page.click('#bNext');
  await page.evaluate(() => { S.banner = 0; });
  check(!(await btn()).shown, 'one tap marches on and the button goes away');
  check(await page.evaluate(() => S.regionIdx === 1 && S.towers.length === 3 && S.towers.every(t => t.fireAt === undefined && !t.stunT)), 'heroes arrive with no attack time or stun from the old region');
  const p = await purple(page);
  check(p < 0.02, `the new map is not covered by a sorcerer orb (${(p * 100).toFixed(1)}% purple)`);
  await page.evaluate(() => S.towers.forEach(t => { t.fireAt = 300; }));
  check(await purple(page) < 0.02, 'an attack time ahead of the clock cannot blow up the attack pose');

  await page.evaluate(() => { S.regionIdx = REGIONS.length - 1; S.state = 'world'; S.result = null; });
  check(/^Begin Phase 2/.test((await btn()).text), 'after the last region it begins the next phase');
});
