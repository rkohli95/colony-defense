// The music of the opening and of the maps: it exists, fits its bars and chords, is heard, follows the story and the battle, and its switches hold.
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

    const wrong = await page.evaluate(() => { const out = [], seen = new Set();
      for (const b of YEAR_IDS) { if (YEAR_MUSIC[b].length !== YEAR_MAPS[b].length) out.push(b); for (const k of YEAR_MUSIC[b]) { if (!BATTLE_MUSIC[k] || seen.has(k)) out.push('row ' + k); seen.add(k); } }
      const tunes = new Set(); for (const [k, m] of Object.entries(BATTLE_MUSIC)) { const N = FEEL[m.feel]?.beats; if (tunes.has(m.A)) out.push(k + ' has the tune of another map'); tunes.add(m.A); for (const q of m.color) if (!COLOR[q]) out.push(k + ' color ' + q);
        for (const [T, C] of [[m.A, m.CA], [m.B, m.CB]]) { const t = Music.tune(T), c = Music.chord(C); if (t.length !== 8 || c.length !== 8) out.push(k + ' bars');
          t.forEach((bar, i) => { if (Math.abs(bar.reduce((a, x) => a + x[1], 0) - N) > .001) out.push(`${k} bar ${i + 1} beats`); for (const [n, d] of bar) if (n != null && d > N / 2 && !c[i].some(x => (x - n) % 12 === 0)) out.push(`${k} bar ${i + 1} clash`); }); } }
      return out; });
    check(!wrong.length, 'thirty maps, thirty tunes, every bar full and every long note in its chord ' + wrong.join(' | '));

    await page.evaluate(() => { yearNew = { names: {} }; startYear(); panels = null; $('panels').classList.add('hidden'); closeModal(); S.paused = false; });
    check(await page.evaluate(() => musicWant().join()) === 'wall,calm', 'the first map plays its own music, calm before the wave');
    await page.waitForTimeout(2500);
    check(await loud() > .008, 'and it is heard');
    const at = await page.evaluate(async () => { S.waveActive = true; const f = musicWant()[1]; S.waveActive = false; const i = S.regionIdx; S.regionIdx = 4; const c = musicWant()[0]; S.regionIdx = i; G.home = true; const h = musicWant(); G.home = false; return [f, c, h].join(); });
    check(at === 'fight,coast,', 'a wave, another map and the tavern each change it');
    const boss = await page.evaluate(() => { const was = S.enemies, a = { role: 'boss', hp: 100, maxHp: 100 }, b = { role: 'boss', hp: 100, maxHp: 100 }, out = [], w = () => out.push(musicWant()[1]); S.waveActive = true;
      S.enemies = [a]; w(); a.hp = 25; w(); a.hp = 60; w(); S.enemies = [{ role: 'boss', hp: 10, maxHp: 100 }, b]; w(); S.queue.push({ role: 'boss' }); b.hp = 1; w(); S.queue.pop(); w();
      a.dead = true; S.enemies = [a, b]; emit('kill', { e: a }); w(); b.dead = true; emit('kill', { e: b }); w(); S.waveActive = false; w(); const until = music.win.until; music.win.until = 0; w(); S.enemies = was; return { out: out.join(), left: until - audio.ctx.currentTime }; });
    check(boss.out === 'boss,last,last,boss,boss,last,last,win,win,calm' && boss.left > 4, 'a boss: the drop, the lift when nearly beaten (two count together), and a chord when the last one falls ' + boss.out);
    const parts = await page.evaluate(() => { const out = []; for (const k in BATTLE_MUSIC) { const C = Music.TRACKS[k].cues, L = [], c = new OfflineAudioContext(1, 44100, 44100), M = Music.make(c, c.destination); let now = 0; const real = {}; for (const q in C) { real[q] = C[q].play; C[q].play = (I, b, t, i, s, j) => { const all = []; const band = new Proxy({}, { get: () => (b, t, ...a) => all.push(t, ...a.flat().filter(x => x != null)) }); real[q](band, b, t, i, s, j); L.push([q, j, all.every(x => typeof x !== 'number' || Number.isFinite(x)) && all.length > 0, t]); }; }
      M.play(k); for (const [q, secs] of [['calm', 3], ['fight', 6], ['boss', 9], ['last', 9], ['win', 5], ['calm', 4]]) { M.cue(q); for (const end = now + secs; now < end; now += .05) M.tick(now); } for (const q in C) C[q].play = real[q];
      const order = L.map(x => x[0]).filter((q, i, a) => q !== a[i - 1]).join(), first = L.every((x, i) => (i && L[i - 1][0] === x[0]) ? x[1] === L[i - 1][1] + 1 : x[1] === 0), b = L.findIndex(x => x[0] === 'boss'); if (order !== 'calm,fight,boss,last,win,calm' || !first || L.some(x => !x[2]) || L[b][3] < 9.4 || L[b][3] > 9.7) out.push(k + ' ' + order + ' ' + L[b]?.[3]); } return out; });
    check(!parts.length, 'on all thirty maps the boss cuts in after a silence and every part is written ' + parts.join(' | '));
    const all = await page.evaluate(() => { const was = [G.tale, S.regionIdx, S.map], out = []; G.tale = ''; for (S.regionIdx = 0; S.regionIdx < 10; S.regionIdx++) for (S.map = 0; S.map < 4; S.map++) out.push(!!BATTLE_MUSIC[mapMusic()]); [G.tale, S.regionIdx, S.map] = was; return out.every(Boolean); });
    check(all, 'every road of an older run has music too');
    const gaps = await page.evaluate(async () => { const T = Music.TRACKS.wall.cues.calm, play = T.play, L = []; T.play = (I, b, t, ...a) => { L.push([G.speed, t]); return play(I, b, t, ...a); }; const nap = s => new Promise(r => setTimeout(r, s * 1000));
      G.speed = 1; await nap(T.bar * 2.6); G.speed = 3; await nap(T.bar * 2.6); T.play = play; G.speed = 1; return { bar: T.bar, L: L.slice(1).map(([s, t], i) => [s, +(t - L[i][1]).toFixed(3)]) }; });
    check(gaps.L.some(x => x[0] === 1) && gaps.L.some(x => x[0] === 3) && gaps.L.every(x => x[1] === gaps.bar), 'the tempo is the same at 1x and 3x');
    const ring = await page.evaluate(() => { yearNew = { names: {} }; startDrill(); const L = [musicWant().join()]; S.waveActive = true; L.push(musicWant().join()); merge = {}; L.push(musicWant()); merge = null; S.waveActive = false; return L.join(' '); });
    check(ring === 'drill,calm drill,fight ', 'the drill has its drums, and the first chord is heard alone');
    await page.waitForTimeout(1500); check(await loud() > .008, 'the drums are heard');
    const heard = await page.evaluate(() => { const L = []; sfx = k => { L.push(k); return []; }; const t = S.towers[0], e = { x: 0, y: 0, role: 'grunt' }; const go = () => { L.length = 0; emit('shot', { dtype: 'physical' }); emit('kill', { e }); emit('foeShot', {}); emit('leak', { e }); return L.join(); }; const off = go(); settings.battleSounds = true; const on = go(); settings.battleSounds = false; return [SETTINGS_DEFAULT.battleSounds, off, on]; });
    check(heard[0] === false && heard[1] === 'leak' && heard[2].startsWith('physical,kill,foeShot,leak'), 'battle sounds are off by default, a leak is still heard, and the switch brings them back ' + heard.join(' / '));
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
