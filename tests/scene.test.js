// Arriving on a new map: the place, the army, the boss and your heroes, painted (js/panels.js openScene), over the paused map.
// Checks when it plays and when it doesn't, skipping, story lines, reduced motion and the setting.
const { open, newRun, check, films } = require('./lib');

(async () => {
  console.log('scene');
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  const on = () => page.evaluate(() => !!panels?.scene && !$('panels').classList.contains('hidden'));
  const word = () => page.evaluate(() => panels?.list[panels.i].word), info = () => page.evaluate(() => $('pnInfo').textContent);
  const say = () => page.evaluate(() => { if (!panels.ready) panelStep(0); panels.T += 1; panelTap(); return $('pnSay').textContent; });
  try {
    await newRun(page); await films(page);
    check(await on() && await page.evaluate(() => S.paused), 'a new campaign opens with the arrival, map paused');
    check(/Wildwood Grove/.test(await word()) && /Baroness of the Grove/.test(await info()) && /Region 1 of 10/.test(await info()) && await page.evaluate(() => panels.list[0].d.boss === 'goblins'), 'it names the place and the story\'s boss, whose army it paints');
    await page.evaluate(() => { panelStep(0); panels.T = 0.1; panels.line = -1; panelTap(); });
    check(await page.evaluate(() => panels?.line === -1), 'a double tap on the last button does not skip it');
    check(/King Nib/.test(await say()), 'a tap goes to the villain\'s words');
    check(await page.evaluate(() => { const R = k => $(k).getBoundingClientRect(), b = $('pnSay').firstChild.getBoundingClientRect(); return b.top >= panels.V.top && b.bottom < R('pnInfo').top && R('pnInfo').bottom <= R('pnTap').top + 1; }), 'the words, the boss\'s plate and the hint keep clear of each other');
    await page.evaluate(() => readFilm());
    check(!(await on()) && await page.evaluate(() => !S.paused), 'the next taps read the lines and start the map');

    // marching on, with heroes and a waiting class pick
    await page.evaluate(() => { S.gold = 9999; G.build = 'elf'; tryPlace(200, 180); const t = S.towers[0]; t.look.name = 'A<b>x'; t.level = 3; S.state = 'cleared'; G.told = talkKey(); marchOn(); });
    check(await on() && /Frostpeak Pass/.test(await word()), 'marching on plays it for the next region');
    check(/New here.*Flying/.test(await info()), 'it warns of the traits that first appear here');
    check(await page.evaluate(() => panels.list[0].d.party[0] === S.towers[0] && panels.list[1].kind === 'stand' && /A<b>x/.test(document.createRange().createContextualFragment(panels.list[1].info).textContent)), 'your heroes face them, and the one who has grown answers, escaped');
    for (let n = 0; n < 12 && await on(); n++) { await page.evaluate(() => { if (!panels.ready) panelStep(0); panels.T += 1; }); await page.keyboard.press('Enter'); }
    check(!(await on()) && await page.evaluate(() => !S.waveActive && !$('modal').classList.contains('hidden') && S.paused), 'keys close it, start no wave, and the waiting class pick opens');
    await page.click('#card .opt');
    await page.evaluate(() => closeMerge());   // the first-class scene

    // a stronghold: the scene waits for the pick, and shows the foe that was picked
    await page.evaluate(() => { loadRegion(3); S.state = 'cleared'; G.told = talkKey(); marchOn(); });
    check(!(await on()), 'past a stronghold the Quest Board comes first');
    await page.click('#card .opt[data-k="undead"]');
    check(await on() && /Wight/.test(await info()) && await page.evaluate(() => panels.list[0].d.foe === 'undead'), 'then the scene shows the foe you picked');
    await page.evaluate(() => { dropFilm(); loadRegion(9); S.state = 'world'; G.told = talkKey(); marchOn(); });
    await page.click('#card .opt[data-k="dragonkin"]');
    check(!(await on()), 'a new phase still asks for the decree');
    await page.click('#card .opt[data-k="twin"]');
    check(await page.evaluate(() => panels?.intro && panels.list[0].kind === 'dawn' && panels.list[0].d.party[0].sp === 'elf' && !panels.list[0].feed.some(x => x.name)), 'a new phase opens its story on the same main character');
    await page.click('#pnSkip');
    check(await on() && /and a second Young Red Dragon/.test(await info()) && /Phase 2/.test(await info()) && await page.evaluate(() => panels.list[0].d.twin), 'and the decree shows: twin warlords bring two bosses');
    await page.evaluate(() => dropFilm());

    // no replay on retry
    await page.evaluate(() => { S.state = 'lost'; $('bWave').click(); });
    check(!(await on()) && await page.evaluate(() => S.state === 'play'), 'a retry goes straight back to the map');

    // story lines, one per tap; a hero line needs a hero
    await page.evaluate(() => { G.phase = 1; G.mutator = null; G.faction = 'undead'; G.story = null; loadRegion(0); S.towers = [];
      STORY['undead:0'] = [{ who: 'boss', text: 'One' }, { who: 'hero', text: 'Two' }, { who: 'narrator', text: 'Three [region]' }]; openScene(); });
    check(await page.evaluate(() => panels.list[0].lines.length === 2), 'a hero line is dropped when there is no hero');
    await page.evaluate(() => { dropFilm(); loadRegion(0); G.build = 'dwarf'; S.gold = 999; tryPlace(200, 180); S.towers[0].look.name = 'Bram'; openScene(); });
    check(/One/.test(await say()), 'the boss speaks first');
    check(/Bram.*Two/.test(await say()) && await page.evaluate(() => !!panels.list[0].art.heads[S.towers[0].uid]), 'a tap turns to the hero, over their head');
    check(/Three Wildwood Grove/.test(await say()), 'then the narrator, with the region filled in');
    check(await page.evaluate(() => { readFilm(); return !panels; }), 'the last taps end it');

    // every foe and region can be shown, in reduced motion too
    const all = await page.evaluate(() => { settings.motion = 'reduce'; const bad = [];
      for (const k of Object.keys(FACTIONS)) if (!BOSS_ART[k] || !FACTIONS[k].units.boss.cry) bad.push(k);
      for (let i = 0; i < REGIONS.length; i++) { loadRegion(i); if (!VISTAS[S.region.name]) bad.push(S.region.name); openScene(); panelStep(0); panelStep(1); if (panels.line !== 0) bad.push('silent ' + i); for (let n = 0; n < 50; n++) panelStep(1); if (panels.line !== 0) bad.push('not still ' + i); dropFilm(); }
      settings.motion = 'auto'; return bad; });
    check(all.length === 0, 'every faction has a boss portrait and cry, every region a backdrop ' + all.join());

    // side modes, and the setting
    await page.evaluate(() => { startExpedition(); });
    check(await on() && /Leg 1 of/.test(await info()), 'Expedition legs play it');
    await page.evaluate(() => { dropFilm(); leaveSide(); startDaily(); });
    check(await on() && /Daily quest/.test(await info()), 'so does the daily quest');
    await page.evaluate(() => { dropFilm(); SIDE.daily.retry(); });
    check(!(await on()), 'but not when it is retried');
    await page.evaluate(() => { leaveSide(); leaveHome(); openSettings(); });
    await page.click('[data-set="scenes"] button[data-v="false"]');
    await page.evaluate(() => { closeModal(); loadRegion(0); S.state = 'cleared'; marchOn(); });
    check(!(await on()) && await page.evaluate(() => S.regionIdx === 1), 'Settings can turn it off');
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
