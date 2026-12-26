// Potential as a build: two paths past the first node, free changes between waves, merges and saves that lose nothing.
const { check, run } = require('./lib');

run('paths', async ({ page }) => {
  await page.evaluate(() => { P.tutorial = 999; G.mc = null; S.gold = 99999; S.towers = []; for (const [sp, x] of [['human', 200], ['dwarf', 260]]) { G.build = sp; const m = S.towers.length; for (let y = 120; y < 640 && S.towers.length === m; y += 20) tryPlace(x, y); }
    window.set = (t, o) => Object.assign(t, { cls: ['wizard'], level: 20, rank: 4, ins: 5000, pot: {}, kin: [], ...o }); window.a = S.towers[0]; window.b = S.towers[1]; });
  const r = await page.evaluate(() => { const o = {}; set(a); o.taste = ['banner', 'trades', 'might', 'swift'].every(k => buyNode(a, k) === true); o.full = [buyNode(a, 'might'), buyNode(a, 'banner')].every(x => x === true); o.no = buyNode(a, 'swift'); o.shut = pathShut(a, 'swift') && a.pot.swift === 1;
    for (let i = 0; i < 3; i++) buyNode(a, 'might'); o.done = a.pot.might; o.spent = 5000 - a.ins; S.waveActive = true; o.mid = leavePath(a, 'might'); S.waveActive = false; o.left = leavePath(a, 'might'); o.back = a.ins; o.pot = { ...a.pot }; o.then = buyNode(a, 'swift'); return o; });
  check(r.taste && r.full && typeof r.no === 'string' && /Might and Banner|Banner and Might/.test(r.no) && r.shut, 'the first node of every path is open, two go further: ' + r.no);
  check(r.done === 5 && r.spent === 4 * 20 + 700 + 50 && typeof r.mid === 'string' && r.left === true && r.back === 5000 - 80 - 50 && r.pot.might === 1 && r.then === true, 'leaving a path is free between waves and pays back all but the first node');
  const m = await page.evaluate(() => { const o = {}; set(a, { cls: ['fighter'], pot: { might: 4, banner: 3, trades: 1 }, ins: 10 }); set(b, { cls: ['cleric'], pot: { hammer: 5, stonewall: 2, might: 2 }, ins: 5 }); const all = potSpent(a.pot) + potSpent(b.pot) + 15, h = fusedHero(a, b); o.pot = h.pot; o.kept = potSpent(h.pot) + h.ins === all; o.board = boardOf(h).join();
    set(a, { cls: ['fighter'], pot: { might: 4, banner: 3, trades: 3, swift: 4 } }); const g = fusedHero(a, b); o.old = g.pot; return o; });
  check(m.pot.hammer === 5 && m.pot.might === 4 && m.pot.banner === 1 && m.pot.stonewall === 1 && m.kept && /hammer,stonewall/.test(m.board), 'a merged hero follows its two furthest paths, can choose any either had begun, and no Insight is lost');
  check(m.old.trades === 3 && m.old.swift === 4 && m.old.hammer === 1, 'a lead with more than two paths from an older save keeps them in a merge');
  const s = await page.evaluate(() => { const o = {}; set(a, { pot: { banner: 4, trades: 4, might: 4, swift: 4 }, ins: 900 }); const d = JSON.parse(JSON.stringify(serialize())), st = towerStats(a); hydrate(d); const t = window.a = S.towers[0]; o.pot = JSON.stringify(t.pot); o.same = Math.abs(towerStats(t).dmg / st.dmg - 1) < 1e-9; o.before = fromBefore(t).length; o.go = buyNode(t, followed(t)[0]); o.no = typeof buyNode(t, fromBefore(t)[0]) === 'string';
    sheetTab = 'growth'; openSheet(t); const T = $('paneGrowth').textContent; o.tag = (T.match(/from before/g) || []).length; o.leave = document.querySelectorAll('.pot .leave').length; const old = fromBefore(t)[0], i = t.ins; document.querySelector(`.pot .leave[data-r="${old}"]`).click(); o.paid = t.ins - i; o.tip = $('potTip').textContent; closeModal(); return o; });
  check(s.pot === '{"banner":4,"trades":4,"might":4,"swift":4}' && s.same && s.before === 2 && s.go === true && s.no, 'an older save keeps every node; two paths grow on, the rest stay as they are');
  check(s.tag === 2 && s.leave === 4 && s.paid === 360 && /left/.test(s.tip), 'the sheet marks them "from before", and leaving one pays its Insight back');
  const w = await page.evaluate(() => { const t = S.towers[0]; set(t, { pot: { might: 3 } }); const one = talkPay(t, INSIGHT.talk); t.pot = {}; const none = talkPay(t, INSIGHT.talk); t.sp = 'dwarf'; t.pot = { hammer: 3, might: 3 }; return [one, none, pathNow(t, 'hammer'), pathNow(t, 'might')]; });
  check(w[0] === 80 && w[1] === 8, 'an answer at the fire is worth two fifths of the next node');
  check(/stops a foe for 0\.75 s/.test(w[2]) && /\+22% damage/.test(w[3]), 'a path says what it does now: ' + w.slice(2).join(' / '));
});
