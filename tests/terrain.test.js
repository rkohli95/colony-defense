// Terrain (F22): high ground adds range, shrines add damage, thickets refuse placement and block line of sight.
const { run, newRun, check } = require('./lib');

run('terrain', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.gold = 2000;
    const ter = k => S.region.terrain.find(f => f.kind === k);
    const hill = ter('hill'), shrine = ter('shrine'), thick = ter('thicket');
    const flat = { x: 240, y: 180, sp: 'human', cls: [], abil: [], level: 1, look: {} };
    const onHill = { ...flat, x: hill.x, y: hill.y }, atShrine = { ...flat, x: shrine.x, y: shrine.y };
    const thicketPost = tryPlace(thick.x, thick.y), thicketMsg = $('msg').textContent;
    // a hero and a foe on opposite sides of the thicket
    const t = { x: thick.x - thick.r - 12, y: thick.y }, e = { x: thick.x + thick.r + 12, y: thick.y }, e2 = { x: t.x, y: t.y - 60 };
    return {
      rangeUp: towerStats(onHill).range / towerStats(flat).range, dmgUp: towerStats(atShrine).dmg / towerStats(flat).dmg,
      thicketPost, thicketMsg, blocked: sightBlocked(t, e), clear: sightBlocked(t, e2),
    };
  });
  check(Math.abs(r.rangeUp - 1.15) < 1e-6, 'high ground: +15% range');
  check(Math.abs(r.dmgUp - 1.1) < 1e-6, 'shrine: +10% damage');
  check(!r.thicketPost && /thicket/.test(r.thicketMsg), 'thickets refuse placement');
  check(r.blocked && !r.clear, 'a thicket blocks line of sight, open ground does not');
});
