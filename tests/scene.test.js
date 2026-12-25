// Arrival scene: every new map opens with the place, the foes, their boss and your heroes, over the paused map.
// Checks when it plays and when it doesn't, skipping, story lines, reduced motion and the setting.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('scene');
  const { browser, page, errors } = await open({ width: 390, height: 740, scenes: true });
  const on = () => page.evaluate(() => !!scene && !$('scene').classList.contains('hidden'));
  const text = id => page.evaluate(id => $(id).textContent, id);
  try {
    await newRun(page);
    check(await on() && await page.evaluate(() => S.paused), 'a new campaign opens with the scene, map paused');
    check(/Wildwood Grove/.test(await text('scTitle')) && /Baroness of the Grove/.test(await text('scBoss')) && /King Nib/.test(await text('scSay')) && /Goblin Rabble.*Wolf Rider.*Bugbear/.test(await text('scFoes')), 'it names the place, the story\'s boss and the foes, and the villain speaks');
    await page.evaluate(() => { scene.T = 0.1; sceneTap(); });
    check(await page.evaluate(() => scene && scene.T < scene.end), 'a double tap on the last button does not skip it');
    await page.evaluate(() => { scene.T = 0.6; }); await page.click('#scene');
    check(await page.evaluate(() => scene && scene.T >= scene.end), 'a tap jumps to the end');
    check(await page.evaluate(() => { const k = document.querySelector('#scTitle .mgKick'), n = document.querySelector('#scTitle .scPlace'), R = e => e.getBoundingClientRect(), px = parseFloat(getComputedStyle(k).fontSize) * R(k).height / k.offsetHeight;
      return px > 14 && R(k).top >= 0 && R(k).bottom <= R(n).top + 1 && [k, document.querySelector('#scBoss .scFac')].every(e => +getComputedStyle(e).zIndex > 0); }), 'the small title lines keep a readable size, clear of the name and above its shadow');
    for (let n = await page.evaluate(() => scene.lines.length); n > 0; n--) await page.click('#scene');
    check(!(await on()) && await page.evaluate(() => !S.paused), 'the next taps read the lines and start the map');

    // marching on, with heroes and a waiting class pick
    await page.evaluate(() => { S.gold = 9999; G.build = 'elf'; tryPlace(200, 180); const t = S.towers[0]; t.look.name = 'A<b>x'; t.level = 3; S.state = 'cleared'; G.told = talkKey(); marchOn(); });
    check(await on() && /Frostpeak Pass/.test(await text('scTitle')), 'marching on plays it for the next region');
    check(/Flying/.test(await text('scNew')), 'it warns of the traits that first appear here');
    check(/A<b>x holds the road/.test(await text('scParty')) && await page.evaluate(() => $('scParty').querySelectorAll('svg[role=img]').length === 1), 'your heroes are shown by name, escaped');
    check(await page.evaluate(() => scene.end < SCENE.place + SCENE.march + SCENE.boss + SCENE.stand), 'the foe you just fought gets a shorter scene');
    await page.evaluate(() => { scene.T = scene.end; }); for (let n = await page.evaluate(() => scene.lines.length); n > 0; n--) await page.keyboard.press('Enter');
    check(!(await on()) && await page.evaluate(() => !!muster && S.paused), 'then the hero who has grown steps forward (heroes.test.js)');
    await page.evaluate(() => { muster.T = 9; }); await page.keyboard.press('Enter');
    check(!(await on()) && await page.evaluate(() => !S.waveActive && !$('modal').classList.contains('hidden') && S.paused), 'a key closes it, starts no wave, and the waiting class pick opens');
    await page.click('#card .opt');
    await page.evaluate(() => closeMerge());   // the first-class scene

    // a stronghold: the scene waits for the pick, and shows the foe that was picked
    await page.evaluate(() => { loadRegion(3); S.state = 'cleared'; G.told = talkKey(); marchOn(); });
    check(!(await on()), 'past a stronghold the Quest Board comes first');
    await page.click('#card .opt[data-k="undead"]');
    check(await on() && /Wight/.test(await text('scBoss')), 'then the scene shows the foe you picked');
    await page.evaluate(() => { closeScene(); loadRegion(9); S.state = 'world'; G.told = talkKey(); marchOn(); });
    await page.click('#card .opt[data-k="dragonkin"]');
    check(!(await on()), 'a new phase still asks for the decree');
    await page.click('#card .opt[data-k="twin"]');
    check(await page.evaluate(() => talk?.intro && /Elf of the Watch/.test($('tkTitle').textContent) && !/What do they call/.test($('tkText').textContent)), 'a new phase opens its story on the same main character');
    await page.click('#tkSkip');
    check(await on() && /and a second Young Red Dragon/.test(await text('scBoss')) && /Phase 2/.test(await text('scTitle')), 'and the decree shows: twin warlords bring two bosses');
    await page.evaluate(() => closeScene());

    // no replay on retry
    await page.evaluate(() => { S.state = 'lost'; $('bWave').click(); });
    check(!(await on()) && await page.evaluate(() => S.state === 'play'), 'a retry goes straight back to the map');

    // story lines, one per tap; a hero line needs a hero
    await page.evaluate(() => { G.phase = 1; G.mutator = null; G.faction = 'undead'; G.story = null; loadRegion(0); S.towers = [];
      STORY['undead:0'] = [{ who: 'boss', text: 'One' }, { who: 'hero', text: 'Two' }, { who: 'narrator', text: 'Three [region]' }]; openScene(); });
    check(await page.evaluate(() => scene.lines.length === 2), 'a hero line is dropped when there is no hero');
    await page.evaluate(() => { closeScene(); loadRegion(0); G.build = 'dwarf'; S.gold = 999; tryPlace(200, 180); S.towers[0].look.name = 'Bram'; openScene(); scene.T = scene.end; });
    check(/One/.test(await text('scSay')), 'the boss speaks first');
    await page.click('#scene');
    check(/Bram.*Two/.test(await text('scSay')) && await page.evaluate(() => !!document.querySelector('#scParty i.on')), 'a tap turns to the hero, whose portrait steps up');
    await page.click('#scene');
    check(/Three Wildwood Grove/.test(await text('scSay')), 'then the narrator, with the region filled in');
    await page.click('#scene'); check(!(await on()), 'the last tap ends it');

    // every foe and region can be shown, in reduced motion too
    const all = await page.evaluate(async () => { settings.motion = 'reduce'; const bad = [];
      for (const k of Object.keys(FACTIONS)) { if (!BOSS_ART[k] || !FACTIONS[k].units.boss.cry) bad.push(k); G.faction = k; openScene(); await scene.img.decode().catch(() => bad.push('art ' + k)); closeScene(); }
      for (let i = 0; i < REGIONS.length; i++) { loadRegion(i); if (!VISTAS[S.region.name]) bad.push(S.region.name); openScene(); if (scene.T !== scene.end) bad.push('not still ' + i); closeScene(); }
      settings.motion = 'auto'; return bad; });
    check(all.length === 0, 'every faction has a boss portrait and cry, every region a backdrop ' + all.join());

    // side modes, and the setting
    await page.evaluate(() => { startExpedition(); });
    check(await on() && /Leg 1 of/.test(await text('scTitle')), 'Expedition legs play it');
    await page.evaluate(() => { closeScene(); leaveSide(); startDaily(); });
    check(await on() && /Daily quest/.test(await text('scTitle')), 'so does the daily quest');
    await page.evaluate(() => { closeScene(); SIDE.daily.retry(); });
    check(!(await on()), 'but not when it is retried');
    await page.evaluate(() => { leaveSide(); leaveHome(); openSettings(); });
    await page.click('[data-set="scenes"] button[data-v="false"]');
    await page.evaluate(() => { closeModal(); loadRegion(0); S.state = 'cleared'; marchOn(); });
    check(!(await on()) && await page.evaluate(() => S.regionIdx === 1), 'Settings can turn it off');
    if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
