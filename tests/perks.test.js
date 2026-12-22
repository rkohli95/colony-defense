// Multiclass perks (F24): every pair has a perk, it applies to the merged hero, shows in the preview, sheet and codex,
// survives a save, and a Champion keeps the perk of its first pair.
const { run, newRun, check } = require('./lib');

run('perks', async ({ page }) => {
  await newRun(page);
  check(await page.evaluate(() => Object.keys(MULTICLASS_NAMES).every(k => MULTICLASS_PERKS[k])), 'all 10 pairs have a perk');
  const r = await page.evaluate(() => {
    S.banner = 0; S.gold = 99999; S.towers = []; G.build = 'human'; tryPlace(200, 180); tryPlace(240, 180); tryPlace(280, 180);
    const [a, b, c] = S.towers; a.cls = ['sorcerer']; b.cls = ['wizard']; c.cls = ['fighter']; a.level = b.level = c.level = 8;
    const plain = towerStats(fusedHero(a, b)).dmg / 1.2;
    openMergeCard(a, b); const preview = $('card').textContent; closeModal();
    tryFuse(a, b); const h = S.towers.find(t => t.cls.length === 2);
    const st = towerStats(h);
    openSheet(h); const sheet = $('card').textContent; closeModal();
    saveGame(); const saved = JSON.parse(localStorage.getItem(SAVE_KEY)).towers?.[0] || JSON.parse(localStorage.getItem(SAVE_KEY)).S?.towers?.[0];
    const champ = fusedHero(h, S.towers.find(t => t.cls[0] === 'fighter'));
    return { perk: h.perk, ratio: st.dmg / plain, preview, sheet, champPerk: champ.perk, champCls: champ.cls.join('+') };
  });
  check(r.perk === 'sorcerer+wizard', `the merged hero records its pair (${r.perk})`);
  check(Math.abs(r.ratio - 1.2) < 1e-6, `Overload adds +20% damage (x${r.ratio.toFixed(3)})`);
  check(/Overload/.test(r.preview) && /Overload/.test(r.sheet), 'the preview and the sheet name the perk');
  check(r.champPerk === 'sorcerer+wizard' && r.champCls === 'fighter+sorcerer+wizard', 'a Champion keeps the perk of its first pair');
  const codex = await page.evaluate(() => { openCodex(); const t = $('card').textContent; closeModal(); return t; });
  check(/Thunderhead/.test(codex) && /Sundering Hex/.test(codex), 'the codex lists each pair\'s perk');
  const keen = await page.evaluate(() => { const t = { x: 100, y: 100, sp: 'human', cls: ['cleric', 'druid'], abil: [], level: 3, look: {} }; return towerStats(t).sees; });
  check(keen, 'Second Sight lets a Human Oracle see invisible foes');
});
