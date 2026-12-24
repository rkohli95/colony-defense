// Hero gear and foe art: every class, multiclass, rank and foe has its own look, and a hero's face never changes with either.
const { run, newRun, check } = require('./lib');

run('art', async ({ page }) => {
  await newRun(page);
  const r = await page.evaluate(() => {
    const bad = [], look = newLook('elf'), art = (cls, rank) => portraitSVG({ sp: 'elf', cls, look, rank }).replace(/pt\d+/g, 'pt');
    const pairs = Object.keys(MULTICLASS_NAMES), looks = [...Object.keys(CLASSES).map(k => [k]), ...pairs.map(k => k.split('+'))];
    for (const c of looks) { const k = c.join('+');
      if (!figOf({ cls: c }) || !FIG_ARM[figOf({ cls: c }).arm]) bad.push('map figure ' + k);
      if (!(c.length > 1 ? PAIR_GEAR[k] : GEAR[k])) bad.push('portrait gear ' + k);
      if (new Set(ASCENSION.map((_, i) => art(c, i))).size !== ASCENSION.length) bad.push('ranks look alike ' + k);
      for (let i = 0; i < ASCENSION.length; i++) if (/undefined|NaN/.test(art(c, i))) bad.push(`broken art ${k} ${i}`); }
    const face = svg => { const f = svg.match(/<clipPath id="ptface"><path d="([^"]+)"/)[1]; return f + svg.includes(`d="${f}" fill="${look.skin}"`) + svg.includes(look.cloak); };
    const faces = new Set(looks.flatMap(c => ASCENSION.map((_, i) => face(art(c, i)))));
    const swap = pairs.filter(k => { const [a, b] = k.split('+'); return gearOf({ cls: [a, b] }) !== gearOf({ cls: [b, a] }); });
    const foes = {}; for (const f of Object.keys(FACTIONS)) { G.faction = f; for (const role of Object.keys(FACTIONS[f].units)) { if (!FOE_ART[f]?.[role]) bad.push(`foe ${f} ${role}`); foes[f + role] = unitImg(role); } }
    for (const [k, v] of Object.entries(BOSS_LOOKS)) { const [s, i] = k.split(':'); if (!STORIES[s]?.bosses[i] || !FOE_ART.bosses[v] || !BOSS_ART[v]) bad.push('boss look ' + k); }
    return { bad, faces: faces.size, swap, foes: new Set(Object.values(foes)).size, n: Object.keys(foes).length };
  });
  check(r.bad.length === 0, 'every class, multiclass, rank and foe has art ' + r.bad.join(', '));
  check(r.faces === 1, 'a hero keeps their face, skin and cloak through every class, multiclass and rank');
  check(r.swap.length === 0, 'a multiclass looks the same whichever class came first ' + r.swap.join());
  check(r.foes === r.n, 'no two foes share a picture');
  const c = await page.evaluate(() => { settings.scenes = true; G.phase = 1; G.faction = 'goblins'; G.story = { id: 'nib', phase: 1, from: 0, c: {}, p: {}, fx: [] };
    const at = i => { S.regionIdx = i; return [bossName(), bossLook()]; }; return [at(3), at(2)]; });
  check(c[0][0] === 'The Count of Cinders' && c[0][1] === 'cinders' && c[1][1] === 'goblins', 'the Count of Cinders has a look of his own');
});
