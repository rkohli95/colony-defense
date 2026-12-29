// Greetings on the home screen: enough of them, none repeated while unheard ones fit, true to the player's record, two rows at most.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('greetings');
  const { browser, page, errors } = await open({ width: 320, height: 568 });
  try {
    const table = await page.evaluate(() => { const all = Object.values(GREETINGS).flat(); return { n: all.length, ids: new Set(all.map(r => r[0])).size }; });
    check(table.n >= 50 && table.ids === table.n, `${table.n} greetings, each with its own id`);
    const shown = await page.evaluate(() => { const r = $('hGreet').getBoundingClientRect(); return { h: r.height, t: $('hGreet').textContent, fresh: GREETINGS.fresh.concat(GREETINGS.any).map(r => `"${r[2]}"`), seen: P.greet.seen.length }; });
    check(shown.h > 0 && shown.fresh.includes(shown.t) && shown.seen === 1, 'a new player gets a line for new players or about the tavern');
    const hear = n => page.evaluate(n => { const out = []; for (let i = 0; i < n; i++) { showHome(); out.push([P.greet.seen.at(-1), $('hGreet').textContent]); } return out; }, n);

    await newRun(page);
    await page.evaluate(() => { P.greet = cleanGreet(); S.gold = 999; G.build = 'elf'; tryPlace(240, 180); S.selected = null; });
    const early = await hear(35);
    check(new Set(early.map(r => r[0])).size === 35, 'the first 35 visits of a first run bring 35 different greetings');

    // a player some way in
    await page.evaluate(() => { P.greet = cleanGreet(); const t = S.towers[0]; Object.assign(P.stars, { '1:0': 3, '1:1': 3, '1:2': 1 }); P.laurels['1:0'] = true; P.expedition.best = 14; P.codex = { a: 1, b: 1, c: 1 };
      P.stats.regions = { '1:0': { tries: 1, clears: 1 }, '1:1': { tries: 4, clears: 1 }, '1:2': { tries: 3, clears: 1 } };
      loadRegion(3); S.wave = 3; S.towers = [{ ...t, uid: 'a', level: 8, rank: 1, cls: ['fighter', 'wizard'], renown: 999, look: { ...t.look, name: 'Brenna' } }, { ...t, uid: 'b', level: 3, cls: ['druid'] }]; });
    const pool = await page.evaluate(() => { const f = greetFacts(); return Object.keys(GREETINGS).flatMap(g => greetPool(f, g)).length; });
    check(pool >= 50, `${pool} greetings fit a player in region 4`);
    const lines = await hear(pool);
    check(new Set(lines.map(r => r[0])).size === pool, 'all of them are heard before any repeats');
    const again = await hear(5);
    check(again.every((r, i) => r[0] === lines[i][0]), 'then the one heard longest ago comes back first');
    check(lines.some(r => /Brenna/.test(r[1])), 'some name the player\'s heroes');

    // news comes first, once
    const news = await page.evaluate(() => { const last = () => P.greet.seen.at(-1), out = {}, isNow = id => GREETINGS.now.some(r => r[0] === id);
      P.stats.regions['1:3'] = { tries: 1, clears: 0 }; showHome(); out.loss = last(); showHome(); out.after = isNow(last());
      P.stats.regions['1:3'] = { tries: 2, clears: 1 }; P.stars['1:3'] = 2; showHome(); out.win = last(); 
      P.greet.day = '2020-01-01'; showHome(); out.away = last(); return out; });
    check(['rough', 'through', 'smoke', 'notgone', 'rethink'].includes(news.loss) && !news.after, 'a loss since the last visit is spoken of once');
    check(['stars', 'cheer', 'sing', 'roadsafe', 'traders'].includes(news.win), 'so is a region won');
    check(['while', 'dust', 'retired'].includes(news.away), 'and a long absence');

    // heard lines survive a reload; nonsense in the profile does not break it
    const kept = await page.evaluate(() => P.greet.seen.length); await page.reload();
    check(await page.evaluate(n => P.greet.seen.length >= n, kept), 'what was heard survives a reload');
    check(await page.evaluate(() => { const g = cleanGreet({ seen: ['dog', 'gone', 'dog', 7], day: 'x', was: 3 }); return g.seen.join() === 'dog' && g.day === '' && g.was === null && cleanGreet('?').seen.length === 0; }), 'a damaged record is cleaned');

    // every line, with the longest names, fits its two rows on the narrowest phone, also with large text
    const tall = await page.evaluate(() => { const N = 'Wilhelmina Thorn', bad = [], W = REGIONS.reduce((a, r) => r.name.length > a.length ? r.name : a, '');
      const f = new Proxy({ top: { name: N, level: 22 }, place: W, scrape: W, hero: N, famous: N, multi: N, champion: N, legend: N, ready: N, ascended: N }, { get: (o, k) => o[k] ?? 188 });
      showHome();
      for (const big of [false, true]) { settings.bigText = big; applySettings(); $('hGreet').textContent = '"x"'; const h = $('hGreet').offsetHeight;
        for (const [id, , line] of Object.values(GREETINGS).flat()) { $('hGreet').textContent = `"${typeof line === 'function' ? line(f) : line}"`;
          if ($('hGreet').offsetHeight > h || $('hGreet').scrollWidth > $('hGreet').clientWidth || /undefined|NaN/.test($('hGreet').textContent)) bad.push(id + (big ? ' (large text)' : '')); } }
      return bad; });
    check(tall.length === 0, 'every greeting fits two rows at 320 px ' + tall.join(', '));
    const hid = []; for (const [w, h, top] of [[320, 568, 10], [375, 553, 34], [390, 664, 34], [393, 740, 34], [430, 840, 34]]) { await page.setViewportSize({ width: w, height: h });
      const q = await page.evaluate(top => { settings.bigText = false; applySettings(); document.documentElement.style.setProperty('--sceneTop', top + 'px'); showHome(); const V = home.view, y = v => v * V.s + V.oy; return { sign: y(90) - $('hGreet').getBoundingClientRect().bottom, dog: $('hPlay').getBoundingClientRect().top - y(PET_SPOTS[2].y + 18) }; }, top); if (q.sign < 0 || q.dog < 0) hid.push(`${w}x${h} ${JSON.stringify(q)}`); }
    check(hid.length === 0, 'no words or buttons cover the name sign, the party or the dog on the rug ' + hid.join(', '));
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
