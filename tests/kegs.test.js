// Keg throwers (TRAITS.keg) and the pace of a book: standing bunched is dangerous from map 5 on, and ability picks are spread over the road.
const { run, newRun, check } = require('./lib');

run('kegs', async ({ page }) => {
  await newRun(page);
  const old = await page.evaluate(() => { loadRegion(4); return { kegs: makeWave(2).filter(q => q.traits.includes('keg')).length, picks: Object.keys(unlocks()).join(), third: mergeRule(3).level }; });
  check(old.kegs === 0 && old.picks === '3,5,6,12' && old.third === 8, 'a campaign from before the story keeps its foes, picks and prices');

  const r = await page.evaluate(() => { oldCampaign = false; settings.scenes = false; yearNew = { names: {} }; startYear(); closeModal(); const o = {}, n = i => { loadRegion(i); return makeWave(2).filter(q => q.traits.includes('keg')).length; };
    o.early = n(3); o.few = n(4); o.late = n(5); emit('lost'); o.less = n(5); emit('lost'); emit('lost'); emit('lost'); o.least = n(5); G.losses = null; n(4); o.n = TRAITS.keg.n; P.seen = {}; o.first = threatOf(makeWave(2)).k; P.seen.keg = true; G.warned = { [newsKey('keg')]: 1 }; o.then = threatOf(makeWave(2)).k;
    const hero = (x, y, who) => ({ x, y, sp: 'dwarf', who, target: 'first', cls: ['fighter'], abil: [], level: 14, rank: 2, baseCost: 70, spent: 70, cd: 1e9, look: newLook('dwarf'), uid: newUid(), pot: {}, ins: 0 });
    const fight = (gap) => { S.enemies = []; S.queue = []; S.kegs = []; S.waveActive = true; S.towers = [hero(200, 340, 'brokk'), hero(200 + gap, 340, 'puck')]; let thrown = 0, hit = 0; const e = spawn({ role: 'tank', n: 2, traits: ['keg'] }); e.speed = 0; e.x = 200; e.y = 300; e.d = pathD(200, 300);
      const t0 = S.towers; for (let i = 0; i < 60 * 5; i++) { const was = S.kegs.length; updateKegs(1 / 60); if (S.kegs.length > was) thrown++; } hit = t0.filter(t => t.hurt > 0 || t.downT > 0).length; S.enemies = []; S.waveActive = false; return { thrown, hit, still: t0.filter(t => t.stunT > 0).length }; };
    o.near = fight(50); o.apart = fight(TRAITS.keg.r + 10);
    S.towers = [hero(200, 340, 'brokk')]; const t = S.towers[0]; const at = (level, abil) => { t.level = level; t.abil = Object.keys(ABILITIES).slice(0, abil); return pickAt(t, level) || '-'; };
    o.picks = [at(5, 0), at(6, 1), at(8, 1), at(8, 2), at(14, 3)].join(); t.level = 14; t.abil = t.abil.slice(0, 3); o.owed = t.abil.length < abilityUnlocks(14); o.third = mergeRule(3).level; return o; });
  check(r.early === 0 && r.few === 2 && r.late === r.n, `two keg throwers in a wave on map 5, ${r.n} from map 6 on (${r.early}, ${r.few}, ${r.late})`);
  check(r.less === r.n - 1 && r.least === 1, `one thrower less for each loss on the map, never none (${r.less}, ${r.least})`);
  check(r.first === 'keg' && r.then !== 'keg', 'the wave strip names them until they have been met');
  check(r.near.thrown === 1 && r.near.hit === 2, `a keg hits both heroes who stand close (${JSON.stringify(r.near)})`);
  check(r.apart.thrown === 0 && r.apart.hit === 0, 'heroes apart are never a target');
  check(r.picks === 'ability,-,ability,-,ability', `picks at Lv5, 8, 11, 14; a hero who is a pick ahead waits (${r.picks})`);
  check(r.owed && r.third === 9, 'a saved hero past Lv14 with three abilities is owed a fourth, and a third class needs Lv9');
});
