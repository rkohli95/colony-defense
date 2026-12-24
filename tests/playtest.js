// Playtest stats reader. Reads the files players export from Settings > Play stats and prints lives left, retries and
// causes of loss per region next to the harness targets (tests/targets.js).
//   node tests/playtest.js playtest-*.json
// Give it one file per player, their latest: an export holds everything since that player began. Nothing is sent anywhere.
const fs = require('fs'), path = require('path');
const TARGETS = require('./targets');

const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const num = v => Number.isFinite(v) && v > 0 ? v : 0;
const nums = v => Array.isArray(v) ? v.filter(Number.isFinite) : [];
const clean = s => String(s).replace(/[^\x20-\x7e]/g, '');   // the files come from other people's devices: no control codes in the terminal

// One export -> { name, regions: [{ key, heroic, phase, idx, region, clears, losses, retries, lives, causes, lostAt }] }. Throws on anything else.
function readExport(file) {
  let d;
  try { d = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
  catch (e) { throw new Error(e.code ? `can't read the file (${e.code})` : 'not valid JSON; was the whole export copied?'); }
  if (d?.game !== "Warden's Watch" || !d.regions || typeof d.regions !== 'object') throw new Error('not a play stats export (Settings > Play stats > Export)');
  const regions = [];
  for (const [key, r] of Object.entries(d.regions)) {
    const m = /^(H?)(\d+):(\d+)$/.exec(key); if (!m || !r || typeof r !== 'object') continue;
    const clears = num(r.clears), losses = Math.max(0, num(r.tries) - clears);
    regions.push({ key, heroic: !!m[1], phase: +m[2], idx: +m[3], region: clean(r.region || '?'), clears, losses,
      retries: losses / Math.max(1, clears),   // per campaign: a player who started over has cleared the region more than once
      lives: nums(r.lives), lostAt: nums(r.lostAt),
      causes: Object.entries(r.losses && typeof r.losses === 'object' ? r.losses : {}).map(([k, n]) => [clean(k), num(n)]) });
  }
  return { name: clean(path.basename(file, '.json').replace(/^playtest-/, '')), regions };
}

// All players' numbers per region, in campaign order with Heroics last. Every player weighs the same, however often they played.
function summarize(players) {
  const by = {};
  for (const p of players) for (const r of p.regions) (by[r.key] ||= []).push(r);
  return Object.values(by).map(rs => {
    const { key, heroic, phase, idx, region } = rs[0], causes = {};
    for (const r of rs) for (const [k, n] of r.causes) causes[k] = (causes[k] || 0) + n;
    const won = rs.filter(r => r.lives.length), lives = won.length ? avg(won.map(r => avg(r.lives))) : null;
    const retries = avg(rs.map(r => r.retries)), maxRetries = !heroic && phase === 1 && idx < TARGETS.retryRegions ? TARGETS.retries : null;
    const notes = [];
    if (!heroic && lives !== null && lives < TARGETS.lives[0]) notes.push('few lives left');
    if (!heroic && lives !== null && lives > TARGETS.lives[1]) notes.push('many lives left');
    if (maxRetries !== null && rs.some(r => r.retries > maxRetries)) notes.push('too many retries');
    return { key, heroic, phase, idx, region, players: rs.length, cleared: rs.filter(r => r.clears).length, lives, retries, maxRetries,
      causes: Object.entries(causes).sort((a, b) => b[1] - a[1]), lostAt: rs.flatMap(r => r.lostAt).sort((a, b) => a - b), notes };
  }).sort((a, b) => a.heroic - b.heroic || a.phase - b.phase || a.idx - b.idx);
}

function table(rows) {
  const cols = [
    ['region', r => `${r.heroic ? 'Heroic ' : ''}P${r.phase} R${r.idx + 1} ${r.region}`],
    ['cleared', r => `${r.cleared}/${r.players}`],
    ['lives', r => r.lives === null ? '-' : r.lives.toFixed(1)],
    ['target', r => r.heroic ? '-' : TARGETS.lives.join('-')],
    ['retries', r => r.retries.toFixed(1)],
    ['target', r => r.maxRetries === null ? '-' : `<=${r.maxRetries}`],
    ['lost to', r => r.causes.map(([k, n]) => `${k} ${n}`).join(', ') || '-'],
    ['on waves', r => r.lostAt.join(' ') || '-'],
    ['off target', r => r.notes.join(', ')],
  ];
  const cells = [cols.map(c => c[0]), ...rows.map(r => cols.map(c => c[1](r)))];
  const w = cols.map((_, i) => Math.max(...cells.map(c => c[i].length)));
  return cells.map(c => '  ' + c.map((s, i) => i > 0 && i < 6 ? s.padStart(w[i]) : s.padEnd(w[i])).join('  ').trimEnd()).join('\n');
}

function main(files) {
  if (!files.length) { console.error('usage: node tests/playtest.js <exported stats files>'); return 1; }
  const players = []; let bad = 0;
  for (const f of files) { try { players.push(readExport(f)); } catch (e) { bad++; console.error(`skipped ${clean(f)}: ${e.message}`); } }
  if (!players.length) return 1;
  const show = (title, ps) => { const rows = summarize(ps); console.log(`\n${title}\n${rows.length ? table(rows) : '  no finished region attempts'}`); };
  if (players.length > 1) show(`all ${players.length} players`, players);
  for (const p of players) show(p.name, [p]);
  console.log(`\nlives = average left after a clear; retries = losses per campaign, averaged over players; lost to = main cause of each loss.` +
    `\nTargets come from the balance bots: ${TARGETS.lives.join('-')} lives, and at most ${TARGETS.retries} retries in Phase 1 regions 1-${TARGETS.retryRegions}.`);
  return bad ? 1 : 0;
}

module.exports = { readExport, summarize };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
