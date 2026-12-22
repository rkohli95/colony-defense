// Phase mutators (F26): Phase 2 opens with a decree after the faction pick; the rule applies, pays more gold, and saves.
const { run, newRun, check } = require('./lib');

run('mutators', async ({ page }) => {
  await newRun(page);
  check(await page.evaluate(() => !mut().name), 'Phase 1 has no mutator');
  await page.evaluate(() => { S.banner = 0; S.regionIdx = REGIONS.length - 1; S.state = 'world'; marchOn(); });
  await page.click('#card .opt[data-k="goblins"]');
  check(await page.evaluate(() => /decree/.test($('card').textContent) && document.querySelectorAll('#card .opt').length === Object.keys(MUTATORS).length), 'Phase 2 asks for a decree after the faction');
  await page.click('#card .opt[data-k="twin"]');
  const r = await page.evaluate(() => {
    const out = { phase: G.phase, m: G.mutator };
    out.bosses = makeWave(WAVES_PER_REGION).filter(q => q.role === 'boss').length;
    G.mutator = 'hardy'; const a = hpScale(1); G.mutator = 'twin'; const b = hpScale(1); out.hp = a / b;
    G.mutator = 'nightfall'; const t = { x: 100, y: 100, sp: 'elf', cls: [], abil: [], level: 1, look: {} }; const r1 = towerStats(t).range; G.mutator = 'twin'; out.range = r1 / towerStats(t).range;
    G.mutator = 'regen'; S.banner = 0; startWave(); S.queue = []; const e = spawn({ role: 'grunt', n: 1, traits: [] }); e.hp = e.maxHp / 2; update(1); out.healed = e.hp / e.maxHp;
    out.reward = e.reward / FACTIONS.goblins.units.grunt.reward;
    $('next')._q = null; renderNext(); out.strip = $('next').textContent;
    S.waveActive = false; G.mutator = 'twin'; saveGame(); out.saved = JSON.parse(localStorage.getItem(SAVE_KEY)).G.mutator;
    return out;
  });
  check(r.phase === 2 && r.m === 'twin', 'the pick is stored');
  check(r.bosses === 2, 'Twin warlords: two bosses in the boss wave');
  check(Math.abs(r.hp - 1.2) < 1e-9, 'Hardy foes: +20% HP');
  check(Math.abs(r.range - 0.9) < 1e-9, 'Nightfall: hero range -10%');
  check(r.healed > 0.51, `Regeneration heals foes (${r.healed.toFixed(3)} after 1 s)`);
  check(Math.abs(r.reward - 1.2 * 0.7) < 1e-9, 'Regeneration pays +20% kill gold');
  check(/Regeneration/.test(r.strip), 'the next-wave strip names the rule');
  check(r.saved === 'twin', 'the rule is saved with the run');
});
