// The music of the opening: every cue a shot asks for exists, it is heard, it follows the story, and its switches hold.
const { open, check } = require('./lib');

(async () => {
  console.log('music');
  const { browser, page, errors } = await open({ scenes: true });
  const cue = () => page.evaluate(() => musicCue());
  const loud = () => page.evaluate(async () => { const d = new Float32Array(4096); let top = 0; for (let i = 0; i < 14; i++) { await new Promise(r => setTimeout(r, 60)); ear.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); } return top; });
  try {
    const bad = await page.evaluate(() => Object.values(YEAR_FILM).flat().flatMap(s => [s[3]?.music ?? 'none'].flat()).filter(k => !Music.TRACKS.song.cues[k]));
    check(!bad.length, 'every shot of the opening has a cue that exists ' + bad.join());
    await page.click('#hPlay'); await page.waitForTimeout(300);
    check(await page.evaluate(() => audio.ctx?.state) === 'running', 'the first tap starts the sound');
    await page.evaluate(() => { sfx = () => []; window.ear = audio.ctx.createAnalyser(); ear.fftSize = 4096; audio.out.connect(ear); });   // the music alone
    await page.waitForFunction(() => panels?.ready);
    await page.waitForTimeout(700);
    check(await cue() === 'legend' && await loud() > .02, 'the opening begins with the hymn, and it is heard');
    await page.evaluate(() => { settings.music = false; }); await page.waitForTimeout(3200);   // the echo dies away
    check(await loud() < .004, 'Music off is silent');
    await page.evaluate(() => { settings.music = true; settings.muted = true; }); await page.waitForTimeout(300);
    check(await loud() < .004, 'so is Sound off');
    await page.evaluate(() => { settings.muted = false; }); await page.waitForTimeout(700);
    check(await loud() > .02, 'and it comes back');
    await page.evaluate(() => closePanels()); await page.waitForTimeout(100);
    check(await cue() === null && await page.evaluate(() => !music.on), 'it ends with the scene');
    const told = await page.evaluate(() => { document.getElementById('yrRow').hidden = true; yearFilm(YEAR_FILM.chord.slice(1), () => {}, ''); const out = []; for (const n of [0, 1, 2]) { panels.line = n; out.push(musicCue()); } dropped = panels; panels = null; return out.join(); });
    check(told === 'after,outside,run', 'the last shot changes with who speaks');
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
