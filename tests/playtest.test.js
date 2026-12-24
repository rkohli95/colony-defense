// Playtest stats reader: real exports from the game go through `node tests/playtest.js`, next to the harness targets.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { run, newRun, check } = require('./lib');
const { readExport, summarize } = require('./playtest');

run('playtest', async ({ page }) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'playtest-'));
  const file = (name, text) => { const f = path.join(dir, name); fs.writeFileSync(f, text); return f; };
  const read = (...files) => spawnSync(process.execPath, [path.join(__dirname, 'playtest.js'), ...files], { encoding: 'utf8' });
  try {
    // Ann: loses the first region to flyers, then clears it. The file is what the Export screen shows.
    await newRun(page);
    await page.evaluate(() => {
      S.banner = 0; S.lives = 2; startWave(); S.queue = []; S.enemies = [];
      for (let i = 0; i < 3; i++) { const e = spawn({ role: 'scout', n: 1, traits: ['flying'] }); e.d = e.len - 1 - i; }
      for (let i = 0; i < 60 && S.state === 'play'; i++) update(1 / 30);
      closeModal(); loadRegion(0, S.start); S.wave = WAVES_PER_REGION - 1; S.nextQueue = rollNext(); startWave(); S.queue = []; S.enemies = [];
      for (let i = 0; i < 10; i++) update(1 / 30);
      openSettings();
    });
    await page.click('#setStats');
    const ann = file('playtest-ann-2026-12-24.json', await page.evaluate(() => $('statsJson').value));
    const [a] = summarize([readExport(ann)]);
    check(a.key === '1:0' && a.cleared === 1 && a.lives === 20 && a.retries === 1, 'a real export gives lives and retries for its region');
    check(a.causes.join() === 'flying,1' && a.lostAt.join() === '1', '...and what the loss was to, on which wave');
    check(a.notes.join() === 'many lives left', '20 lives is above the target');

    // Bo: two campaigns in region 1, stuck in region 5, and a lost Heroic.
    const region = (name, o) => ({ region: name, phase: 1, tries: 0, clears: 0, losses: {}, bestLives: 0, lives: [], secs: [], ...o });
    const bo = file('playtest-bo-2026-12-24.json', JSON.stringify({ game: "Warden's Watch", regions: {
      'H1:0': region('First', { tries: 1, losses: { boss: 1 }, lostAt: [8] }),
      '1:4': region('Fifth', { tries: 5, losses: { tank: 4, boss: 1 }, lostAt: [6, 7, 7, 8, 8] }),
      '1:0': region('First', { tries: 8, clears: 2, losses: { rush: 6 }, lives: [8, 10], lostAt: [3, 3, 4, 4, 5, 5] }) } }));
    const rows = summarize([readExport(ann), readExport(bo)]);
    check(rows.map(r => r.key).join() === '1:0,1:4,H1:0', 'regions come in campaign order, Heroics last');
    check(rows[0].lives === 14.5 && rows[0].retries === 2, 'players weigh the same, and retries are per campaign');
    check(rows[0].notes.join() === 'too many retries', 'one player over the retry target shows even when the average is fine');
    check(rows[1].cleared === 0 && rows[1].lives === null && rows[1].maxRetries === null && !rows[1].notes.length, 'a region never cleared has no lives, and no retry target past region 3');

    const out = read(ann, bo);
    check(out.status === 0 && /all 2 players/.test(out.stdout) && /10-16/.test(out.stdout) && /<=2/.test(out.stdout) && /tank 4, boss 1/.test(out.stdout), 'the command prints everyone and each player next to the targets');
    const mixed = read(file('notes.json', '{"game":"Chess"}'), file('cut.json', '{"game":'), path.join(dir, 'none.json'), ann);
    check(mixed.status === 1 && mixed.stderr.split('skipped').length === 4 && /P1 R1/.test(mixed.stdout), 'files that are not exports are named and skipped, the rest still print');
    check(read().status === 1, 'no files prints how to use it');
    if (process.env.SHOW) console.log(out.stdout, mixed.stderr);
  } finally { fs.rmSync(dir, { recursive: true }); }
});
