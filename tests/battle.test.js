// Battle stats: each hero's damage, control, support and lives restored are counted, shown, saved, merged and reset.
const { run, newRun, check } = require('./lib');

run('battle', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    S.banner = 0; S.gold = 9999;
    const add = (x, y, cls) => { G.build = 'human'; tryPlace(x, y); const t = S.towers[S.towers.length - 1]; t.cls = cls; return t; };
    const [x, y] = posAt(200), spots = []; for (let i = 0; i < 3; i++) { const p = freeSpot(x + i * 10, y + 20); spots.push(add(p[0], p[1], [])); }
    const [f, d, c] = spots; f.cls = ['fighter']; d.cls = ['druid']; c.cls = ['cleric'];
    startWave(); S.queue = []; S.enemies = [];
    const e = spawn({ role: 'tank', n: 1 }); e.hp = e.maxHp = 1e6; e.armor = 0; e.d = 150; [e.x, e.y] = posAt(150);
    const hp0 = e.hp; for (let i = 0; i < 120; i++) update(1 / 60);
    const sum = () => S.towers.reduce((a, t) => a + (t.tally?.r.dmg || 0), 0);
    const lost = hp0 - e.hp, dealt = sum(), st = towerStats(f);
    const o = { lost, dealt, hold: d.tally.r.hold, fHold: f.tally.r.hold || 0, aid: c.tally.r.aid, blessed: st.blessed, others: f.tally.r.dmg + d.tally.r.dmg };
    hit(e, 50, { pierce: 99 }, 'fire'); o.field = S.field.tally.r.dmg;
    const small = spawn({ role: 'grunt', n: 1 }); small.shield = 0; small.armor = 0; const left = small.hp, was = f.tally.r.dmg;
    hit(small, left * 100, { src: f }, 'physical'); o.over = (f.tally.r.dmg - was) / left; o.kills = f.tally.r.kills;
    S.lives = 15; c.charge = { cleric: SKILLS.cleric.need }; useSkill(c, 'cleric'); o.lives = c.tally.r.lives;
    return o;
  });
  check(Math.abs(r.lost - r.dealt) < 1e-3 * r.lost && r.lost > 0, 'the heroes\' damage adds up to the HP the foe lost');
  check(r.hold > 0.1 && r.fHold === 0, 'time lost to a slow goes to the hero who slowed');
  check(r.blessed > 0 && Math.abs(r.aid - r.others * r.blessed / (1 + r.blessed)) < 1e-3 * r.aid, 'a Cleric gets support for the damage its aura added');
  check(r.field > 0, 'spells and traps are counted apart from heroes');
  check(Math.abs(r.over - 1) < 1e-6 && r.kills === 1, 'overkill does not count, the kill does');
  check(r.lives === 2, 'Mass Cure counts the lives it restored');

  await page.evaluate(() => { S.enemies = []; update(1 / 60); });
  await page.click('#partyW');
  const t = await page.evaluate(() => ({ rows: document.querySelectorAll('.bsR:not(.bsH)').length, text: $('card').textContent, paused: S.paused }));
  check(t.rows === 3 && t.paused && /Damage/.test(t.text) && /Control/.test(t.text) && /Support/.test(t.text) && /Lives/.test(t.text), 'tapping the party plate opens one row per hero and a column per stat');
  await page.click('#mX');

  const s = await page.evaluate(() => {
    const [f, d, c] = S.towers, before = JSON.stringify(cleanTally(f.tally.r)), total = f.tally.r.dmg + d.tally.r.dmg;
    hydrate(JSON.parse(JSON.stringify(serialize()))); const saved = JSON.stringify(cleanTally(S.towers[0].tally.r));
    const [a, b] = S.towers; b.x = a.x + 34; b.y = a.y; S.gold = 9999; a.level = b.level = 5; tryFuse(a, b); closeMerge();
    const merged = Math.abs(a.tally.r.dmg - total) < 1e-6 * total;
    startWave(); const wave = Object.keys(a.tally.w).length, region = a.tally.r.dmg > 0; S.queue = []; S.enemies = []; S.waveActive = false;
    S.towers = S.towers.slice(0, 1); a.tally = { w: {}, r: { dmg: 5 } }; const cols = battleSummary('r').cols.join();
    openSheet(a); const sheet = !!$('shBattle'); closeModal();
    loadRegion(1, carryOver()); return { same: before === saved, merged, wave, region, cols, sheet, fresh: !S.towers[0].tally };
  });
  check(s.same, 'the tally survives a save');
  check(s.merged, 'a multiclass hero keeps both heroes\' tallies');
  check(s.wave === 0 && s.region, 'a new wave resets the wave tally only');
  check(s.cols === 'dmg', 'a stat nobody has is not shown');
  check(s.sheet, 'the hero sheet shows its record and links to the party');
  check(s.fresh, 'a new region starts from zero');
  await page.evaluate(() => { S.state = 'lost'; updateUI(); });
  await page.click('#bStats');
  check(await page.evaluate(() => /Battle stats/.test($('card').textContent)), 'the Stats button opens it once the fight is over');
});
