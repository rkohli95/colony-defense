// Foes that fight back: raiders and bosses wound heroes, a hero at 0 HP is knocked down and stands up again, Clerics heal,
// Fighters draw fire, roots and thickets stop the shot, and everyone is fit once the field is clear.
// Also the price of growing: merge levels and gold, sigils an old save paid, and abilities shared between classes.
const { run, newRun, check } = require('./lib');

run('strikes', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.gold = 9999; S.region = { ...S.region, terrain: [] };
    const [x, y] = posAt(200), add = (dx, cls) => { const p = freeSpot(x + dx, y + 20); G.build = 'human'; tryPlace(p[0], p[1]); const t = S.towers[S.towers.length - 1]; t.cls = cls; t.cd = 1e9; return t; };
    const a = add(0, []), f = add(10, ['fighter']), c = add(20, ['cleric']), o = {};
    startWave(); S.queue = []; S.enemies = [];
    const foe = (role, traits) => { const e = spawn({ role, n: 1, traits }); e.hp = e.maxHp = 1e9; e.speed = 0; e.d = 200; [e.x, e.y] = posAt(200); if (e.atkT !== undefined) e.atkT = 0; return e; };
    const go = s => { for (let i = 0; i < s * 60; i++) update(1 / 60); }, clear = () => { S.enemies = []; for (const t of S.towers) { t.hurt = 0; t.downT = 0; t.tally = null; } };
    foe('grunt', []); go(1); o.calm = S.towers.every(t => !t.hurt); clear();
    const e = foe('grunt', ['raider']); go(0.1); o.guard = f.hurt > 0 && !a.hurt && !c.hurt; o.taken = f.tally.r.taken === f.hurt; o.dmg = Math.abs(f.hurt - FOE_ATTACK.dmg.grunt) < 1e-6;
    const h = f.hurt; S.enemies = []; foe('swarm', []); go(1.1); o.healed = f.hurt < h && c.tally.r.heal > 0; clear();
    const rooted = foe('grunt', ['raider']); rooted.rootT = 5; go(2); o.root = S.towers.every(t => !t.hurt); clear();
    S.region.terrain = [{ kind: 'thicket', x: (x + f.x) / 2, y: (y + f.y) / 2, r: 14 }]; const hid = foe('grunt', ['raider']); o.cover = !canStrike(hid, f); S.region.terrain = []; clear();
    const boss = foe('boss', []); go(0.1); o.boss = S.towers.filter(t => t.hurt > 0).length === 2; clear();
    let downs = 0; on('heroDown', () => downs++); S.enemies = []; f.charge = { fighter: 99 }; hurtHero(f, 1e6);
    o.down = downs === 1 && f.downT > 0 && !canStrike(boss, f); useSkill(f, 'fighter'); o.noSkill = !(f.surgeT > 0); o.noBubble = !bubbleAt(...(b => [b.x, b.y])(skillBubbles(f)[0]));
    foe('swarm', []); go(HERO_HP.down + 0.1); o.up = !(f.downT > 0) && f.hurt > 0 && f.hurt < heroHp(f);
    hurtHero(a, 1e6); S.lives = 20; c.charge = { cleric: SKILLS.cleric.need }; useSkill(c, 'cleric'); o.cure = !(a.downT > 0) && c.charge.cleric === 0;
    hurtHero(a, 5); S.enemies = []; update(1 / 60); o.fit = S.towers.every(t => !t.hurt && !t.downT);
    return o;
  });
  check(r.calm, 'ordinary foes leave heroes alone');
  check(r.guard && r.dmg, 'a raider shoots, and a Fighter draws the fire');
  check(r.taken, 'damage taken is counted');
  check(r.healed, 'a Cleric heals wounded heroes in its aura, and gets the credit');
  check(r.root && r.cover, 'a rooted raider holds fire and a thicket blocks the shot');
  check(r.boss, 'a boss strikes two heroes at once');
  check(r.down && r.noSkill && r.noBubble, 'a hero at 0 HP is down: no target, no skills');
  check(r.up, 'it stands up again, wounded');
  check(r.cure, 'Mass Cure raises the fallen even at full lives');
  check(r.fit, 'everyone is fit once the field is clear');

  const m = await page.evaluate(() => {
    S.towers = []; S.gold = 99999; G.sigils = 0; const o = {}; G.build = 'human'; tryPlace(200, 180); tryPlace(240, 180); const [a, b] = S.towers;
    a.cls = ['wizard']; b.cls = ['fighter']; a.level = 6; b.level = 4; previewFuse(a, b); o.low = !canFuse(a, b) && /Lv5/.test($('msg').textContent) && /Lv4/.test($('msg').textContent);
    b.level = 5; o.ok = canFuse(a, b) && fuseCost(a, b) === 120; b.cls = ['fighter', 'druid']; a.level = b.level = 7; o.champ = !canFuse(a, b); a.level = b.level = 8; o.champOk = canFuse(a, b) && fuseCost(a, b) === 350;
    G.side = { mode: 'daily' }; a.level = b.level = 3; o.side = canFuse(a, b) && fuseCost(a, b) === 60; G.side = null;
    a.cls = ['fighter']; o.solo = abilityFor(a, ABILITIES.greatWeapon).mul.dmg; a.cls = ['cleric', 'fighter']; o.pair = abilityFor(a, ABILITIES.greatWeapon).mul.dmg;
    const d = JSON.parse(JSON.stringify(serialize())); d.S.towers[0].rank = 3; d.S.towers[0].level = 16; delete d.S.towers[0].sig; hydrate(d); o.oldSig = sigilsSpent(S.towers[0]);
    const t = S.towers[0]; t.level = 18; G.sigils = 10; S.gold = 99999; ascend(t); closeMerge(); o.newSig = sigilsSpent(t); return o;
  });
  check(m.low && m.ok, 'a pair needs both heroes at Lv5 and says who is short');
  check(m.champ && m.champOk, 'a third class needs Lv8 and costs more');
  check(m.side, 'side modes keep the cheap merge');
  check(m.solo === 1.4 && Math.abs(m.pair - 1.2) < 1e-9, 'a class ability boosts only its share of a multiclass hero');
  check(m.oldSig === 6 && m.newSig === 16, `a hero from an older save refunds the sigils it paid (${m.oldSig}, then ${m.newSig})`);
});
