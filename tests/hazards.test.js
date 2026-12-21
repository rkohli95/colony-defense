// F16: terrain hazards — placement blocks, fog targeting, rockslides, and nudging saved heroes out of blocks.
const { run, newRun, tapWorld, sim, check } = require('./lib');

run('hazards', async ({ page }) => {
  await newRun(page);
  await page.evaluate(() => { S.banner = 0; S.gold = 999; });

  await page.click('#build button:nth-child(1)');
  await tapWorld(page, 250, 342);   // the Wildwood pond
  check(await page.evaluate(() => S.towers.length === 0 && /pond/.test($('msg').textContent)), 'cannot post in the pond');
  await tapWorld(page, 240, 180);
  check(await page.evaluate(() => S.towers.length === 1), 'can post on open ground');
  check(await page.evaluate(() => !canStand(250, 342)), 'Move refuses the pond too');

  // fog (Shadowcursed Moor): only heroes that see can target an enemy inside it
  const fog = await page.evaluate(() => {
    loadRegion(2); const f = S.region.hazards.fog[0];
    const e = { x: f.x, y: f.y, traits: [] }, out = { x: f.x, y: f.y + f.r + 20, traits: [] };
    return { plain: canSee(e, {}), elf: canSee(e, { sees: true }), clear: canSee(out, {}) };
  });
  check(!fog.plain && fog.elf && fog.clear, 'fog hides enemies except from heroes that see');

  // rockslides (Frostpeak): telegraphed, then stun heroes on the spot; only during waves
  const slide = await page.evaluate(() => {
    loadRegion(1); const sl = S.region.hazards.slides, [x, y] = sl.spots[0];
    S.towers.push({ x, y, sp: 'human', target: 'first', cls: [], abil: [], level: 1, baseCost: 50, spent: 50, cd: 0, shot: 0, look: newLook('human'), uid: newUid(), renown: 0 });
    for (let i = 0; i < 60 * 30; i++) update(1 / 60);
    const idle = !S.slide && !(S.towers[0].stunT > 0);
    sl.spots = [[x, y]]; S.waveActive = true; S.queue = [{ role: 'tank', traits: [], n: 1 }]; S.slideT = 0.01;
    update(1 / 60); const warned = !!S.slide;
    for (let i = 0; i < 60 * sl.warn + 2; i++) update(1 / 60);
    return { idle, warned, stunned: S.towers[0].stunT > 0 };
  });
  check(slide.idle, 'no rockslides between waves');
  check(slide.warned, 'a rockslide is telegraphed');
  check(slide.stunned, 'the slide stuns the hero on the spot');

  // an old save with a hero in a lava pool gets nudged out
  const nudged = await page.evaluate(() => {
    loadRegion(3); const b = S.region.hazards.blocks[0];
    S.towers = [{ x: b.x, y: b.y, sp: 'dwarf', target: 'first', cls: [], abil: [], level: 1, baseCost: 70, spent: 70, cd: 0, shot: 0, look: newLook('dwarf'), uid: newUid(), renown: 0 }];
    G.started = true; S.paused = false; saveGame(); loadSave(); const t = S.towers[0];
    return !blockAt(t.x, t.y, 10) && canStand(t.x, t.y, t);
  });
  check(nudged, 'saved heroes standing in a hazard are nudged to open ground');
});
