// How a map of the three books begins (js/muster.js): everybody on the field and spread out, pieces in the bar, and the Rune Stones
// found at the fire of the second map. Runs saved before it, and campaigns from before the story, go on.
const { run, newRun, check } = require('./lib');

run('muster', async ({ page }) => {
  await newRun(page);
  const old = await page.evaluate(() => ({ n: S.towers.length, gold: S.gold, bar: fortRow(), runes: runesOpen(), gift: S.gift, was: START_GOLD }));
  check(old.n === 0 && old.gold === old.was && !old.bar && old.runes && !old.gift, 'a campaign from before the story still posts its own heroes and buys every piece');

  const a = await page.evaluate(() => { oldCampaign = false; settings.scenes = false; yearNew = { names: {} }; startYear(); closeModal(); S.banner = 0; S.paused = false; updateUI(); const T = S.towers;
    return { n: T.map(t => t.who).join(), gold: S.gold, near: Math.min(...T.flatMap(t => T.filter(o => o !== t).map(o => dist(o.x, o.y, t.x, t.y)))), ok: T.every(t => canStand(t.x, t.y, t)), bar: fortRow(), open: runesOpen() }; });
  check(a.n === 'brokk,puck,gerda,jack' && a.gold === 60 && a.ok, 'all four stand on the first map, on good ground, with 60 gold');
  check(a.near > await page.evaluate(() => TRAITS.keg.r), `nobody within a keg of another (${Math.round(a.near)})`);
  check(a.bar && await page.isVisible('#forts') && !await page.isVisible('#build') && !await page.isVisible('#bForts'), 'the bar shows the pieces');
  check(!a.open && await page.locator('#forts button', { hasText: 'Rune Stone' }).isDisabled(), 'Rune Stones wait for the story');

  await page.evaluate(() => saveGame()); await page.reload(); await page.waitForTimeout(150);

  const wave = await page.evaluate(() => { leaveHome(); closeModal(); S.paused = false; const t = S.towers[0]; const [x, y] = freeSpot(400, 600, t); [t.x, t.y] = [x, y]; startWave(); updateUI(); const quiet = fortRow() && !$('forts').classList.contains('hidden') && $('bForts').classList.contains('hidden'); chatSay({ who: 'jack', text: 'Here they come.' }); updateUI(); const o = { quiet, bar: fortRow(), but: $('bForts').textContent, moved: S.start.towers[0].x === x && S.start.towers[0].y === y }; $('bForts').click(); o.back = fortRow(); $('bForts').click(); o.chat = !fortRow();
    S.enemies = []; S.queue = []; for (let i = 0; i < 200 && S.waveActive; i++) update(1 / 60); o.after = !S.waveActive && fortRow(); return o; });
  check(wave.quiet, 'while nobody speaks the bar keeps the pieces, and never shows the cards of posted heroes');
  check(!wave.bar && /Build/.test(wave.but) && wave.back && wave.chat && wave.after, 'the chat has the bar during a wave, Build brings the pieces back, and so does the end of the wave ' + JSON.stringify(wave));
  check(wave.moved, 'Retry starts from where the player put everybody');

  const on = await page.evaluate(() => { const o = {}, go = () => { S.state = 'cleared'; G.told = talkKey(); marchOn(); while (panels) { panels = null; } $('panels').classList.add('hidden'); closeModal(); S.paused = false; };
    const say = YEAR_BOOKS.uninvited.ch[1].fire.map(s => s[2]).join(' '); o.scene = /stood an old stone/.test(say); go(); o.two = [S.regionIdx, runesOpen(), !!S.gift]; go(); o.three = [S.regionIdx, runesOpen(), !!S.gift]; o.apart = Math.min(...S.towers.flatMap(t => S.towers.filter(q => q !== t).map(q => dist(q.x, q.y, t.x, t.y))));
    let at = null; for (const t of S.towers) for (let r = 34; r < 120 && !at; r += 6) for (let q = 0; q < 6.2 && !at; q += .3) { const p = [t.x + Math.cos(q) * r, t.y + Math.sin(q) * r]; if (!runeBad(...p)) at = p; } const g = S.gold; S.fortPlacing = 'rune'; tryFort(...at); o.stone = S.runes.length === 1 && S.gold === g && !S.gift; saveGame();
    const d = JSON.parse(localStorage.getItem(SAVE_KEY)), was = m => { const c = structuredClone(d); delete c.S.gift; delete c.G.year.runes; m(c); hydrate(c); return [runesOpen(), S.towers.length, S.gift]; };
    o.saved = was(() => {}); o.placed = was(c => { c.S.regionIdx = 1; c.S.runes = []; }); o.first = was(c => { c.S.regionIdx = 0; c.S.runes = []; c.S.towers = c.S.towers.slice(0, 2); }); o.cards = fortRow(); return o; });
  check(on.scene && on.two.join() === '1,false,false' && on.three.join() === '2,true,true', 'found after the second map, and the first one is free on the third ' + JSON.stringify(on));
  check(on.apart > 75 && on.stone, 'everybody is spread out on a new map too, and the free stone can be placed');
  check(await page.evaluate(() => { const T = S.towers, R = S.runes, o = []; S.gold = 9999; S.gift = false; G.year.runes = true; for (const n of [1, 2]) { S.towers = T.slice(0, n); S.runes = []; for (let x = 20; x < W; x += 12) for (let y = 40; y < H; y += 12) if (!runeBad(x, y)) tryRune(x, y); o.push(S.runes.length); } S.towers = T; S.runes = R; G.year.runes = false; return o.join(); }) === '1,2', 'one stone for each hero on the field, never more');
  check(on.saved[0] && on.saved[1] === 4 && !on.saved[2], 'a run saved on map 3 with a stone keeps it, and no second one is free');
  check(!on.placed[0] && !on.first[0] && on.first[1] === 2 && !on.cards, 'one saved earlier finds them later, and can still post the heroes it has not bought');
});
