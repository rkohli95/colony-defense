// The map of the known world (js/world-map.js): it shows what the story has reached and names nothing else, at phone sizes, in all three books.
const { open, check } = require('./lib');

(async () => {
  console.log('worldmap');
  const { browser, page, errors } = await open({ width: 390, height: 760 });
  try {
    await page.evaluate(() => { P.tutorial = 999; P.lessons = { merge: 1, ascend: 1 }; P.tips.stars = 1; yearNew = { names: {} }; startYear(); if (panels) closePanels(); closeModal();
      window.kwAt = (ph, i, st = 'play') => { closeModal(); G.phase = ph; G.story = { id: YEAR_IDS[ph - 1], phase: ph, p: {} }; S.regionIdx = i; S.region = mapAt(i); S.state = st; openWorldMap(); };
      window.words = () => [...document.querySelectorAll('.kw text')].map(t => t.textContent); });

    const all = await page.evaluate(() => { const bad = [], hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 4 && b.top < a.bottom - 4;
      for (const ph of [1, 2, 3]) for (let i = 0; i < 10; i++) { kwAt(ph, i); const n = document.querySelectorAll('.kw .stop').length, box = document.querySelector('.kw').getBoundingClientRect(), T = [...document.querySelectorAll('.kw text')].map(t => [t.textContent, t.getBoundingClientRect()]);
        if (n !== i + 1) bad.push(`${ph}:${i} shows ${n} stops`);
        for (const [t, r] of T) { if (r.left < box.left || r.right > box.right) bad.push(`${ph}:${i} ${t} is cut off`); for (const [u, q] of T) if (u > t && hit(r, q)) bad.push(`${ph}:${i} ${t} on ${u}`); }
        const later = YEAR_MAPS[YEAR_IDS[ph - 1]].slice(i + 1).map(m => m.name).filter(m => $('card').textContent.includes(m)); if (later.length) bad.push(`${ph}:${i} gives away ${later}`);
        const p = document.querySelector('.stop.here').getBoundingClientRect(); if (p.left < box.left || p.right > box.right) bad.push(`${ph}:${i} your marker is cut off`); }
      return [...new Set(bad)]; });
    check(!all.length, 'thirty places: only what was reached is shown, names are whole and clear of each other ' + all.join(' | '));

    check(await page.evaluate(() => { kwAt(1, 0); const a = words(); kwAt(1, 1); const b = words(); return !a.includes('The Hollows') && b.includes('The Hollows') && a.includes('Rimehold') && ![...a, ...b].includes('The Cradle'); }), 'the kingdoms are known from the start, the Hollows once you are there');
    check(await page.evaluate(() => { kwAt(1, 6); const a = KW.state(); kwAt(1, 7); const b = KW.state(); kwAt(1, 9); const c = KW.state(); return !a.truth && b.truth && !b.sunk && c.sunk; }), 'what sleeps near the cities shows after the Warm Door, and Dawnmere sinks before the bridge');

    const next = await page.evaluate(async () => { kwAt(1, 1, 'cleared'); const px = () => { const c = document.querySelector('.kw canvas'), H = KW_BOOKS[1].h; return [...c.getContext('2d').getImageData(0, 0, c.width, c.height).data].filter((v, i) => i % 4 === 0 && v > 235).length; };
      const o = { n: document.querySelectorAll('.kw .stop').length, go: $('wmGo').textContent }; kwAt(1, 3, 'cleared'); const t0 = px(); await new Promise(r => setTimeout(r, 2600)); o.parted = px() < t0; return o; });
    check(next.n === 3 && /Frostpeak Pass/.test(next.go) && next.parted, 'after a region the next place shows, and the clouds part over it ' + JSON.stringify(next));
    await page.click('.kw .stop[data-i="0"]'); check(/East Wall/.test(await page.textContent('#wmInfo')), 'tapping a flag tells about that place');

    // the journey to a new place (KW.trip): the first shot of the arrival film
    const legs = await page.evaluate(() => { const bad = []; for (const bk of [1, 2, 3]) for (let i = 1; i < 10; i++) { const L = KW.legOf(bk, i), B = KW_BOOKS[bk], s = B.stops;
      if (L.at(0) + '' !== s[i - 1] + '' || L.at(1e9) + '' !== s[i] + '') bad.push(`${bk}:${i} does not join its places`); if (L.p.some(([x, y]) => x < 0 || x > 1080 || y < 0 || y > B.h)) bad.push(`${bk}:${i} leaves the map`); } return bad; });
    check(!legs.length, 'twenty-seven journeys lead from one place to the next ' + legs.join(' | '));
    const card = await page.evaluate(() => { settings.scenes = true; kwAt(1, 0, 'cleared'); const o = { words: words(), stops: document.querySelectorAll('.kw .stop').length, now: KW.state().now }; settings.scenes = false; return o; });
    check(card.now === 0 && card.stops === 2 && !card.words.includes('The Hollows'), 'with the scenes on, the map card leaves the clouds to the journey');
    const film = await page.evaluate(() => { closeModal(); const was = openFilm, got = []; openFilm = L => got.push(L[0]?.kind); G.phase = 1; settings.scenes = true;
      for (const i of [1, 9]) { G.story = null; loadRegion(i); arrive(); } settings.scenes = false; G.story = null; loadRegion(1); arrive(); openFilm = was; G.story = null; loadRegion(0); S.paused = false; return got; });
    check(film.slice(0, 2).join() === 'trip,trip' && !film.slice(2).includes('trip'), 'every new place is reached over the map, and not with the scenes off ' + film);
    for (const [w, h] of [[320, 568], [430, 932], [1280, 800]]) { await page.setViewportSize({ width: w, height: h });
      const o = await page.evaluate(async () => { let n = 0, out = []; const fig = drawHero, raf = window.requestAnimationFrame; settings.motion = 'full'; S.gold = 9999; G.phase = 1; if (!S.towers.length) for (const sp of ['dwarf', 'elf']) { const m = S.towers.length; G.build = sp; for (let y = 120; y < 640 && S.towers.length === m; y += 30) for (let x = 40; x < 450 && S.towers.length === m; x += 30) tryPlace(x, y); } cancelMode(true); const T = S.towers.slice(0, 2);
        drawHero = (...a) => { const p = ctx.getTransform(); if (p.e < 0 || p.e > ctx.canvas.width || p.f < 0 || p.f > ctx.canvas.height) out.push([S.regionIdx, Math.round(p.e), Math.round(p.f)].join(':')); n++; return fig(...a); };
        for (const i of [1, 4, 9]) { panels = null; loadRegion(i, { gold: 9, towers: T }); openFilm([KW.trip()], () => {}, { scene: true }); let g = 0; while (panels && !panels.ready && g++ < 4000) panelStep(0); for (const t of [1.6, 2.6, 3.2, 3.9, 5.4]) { panels.T = t; panelDraw(); } }
        drawHero = fig; panels = null; document.getElementById('panels').classList.add('hidden'); S.paused = false; return { n, out }; });
      check(o.n >= 20 && !o.out.length, `${w}x${h}: your heroes stay in the picture all the way ` + JSON.stringify(o)); }

    for (const [w, h] of [[320, 568], [360, 640], [430, 932]]) { await page.setViewportSize({ width: w, height: h });
      const fit = await page.evaluate(() => { const o = []; P.stars['y1:0'] = 3; for (const [ph, i, st] of [[1, 0, 'cleared'], [2, 9, 'play'], [3, 9, 'world']]) { kwAt(ph, i, st); const b = document.querySelector('.wmBox').getBoundingClientRect(), s = $('card').querySelector('.stop.here').getBoundingClientRect(), c = $('wmCamp'); 
        if (c.scrollWidth > c.clientWidth + 1 || c.getBoundingClientRect().bottom > innerHeight) o.push(`${ph}:${i} camp button`); if (st !== 'cleared' && (s.bottom < b.top || s.top > b.bottom)) o.push(`${ph}:${i} you are out of sight`); } return o; });
      check(!fit.length, `${w}x${h}: buttons fit and the map opens where you are ${fit.join(' | ')}`); }
    check(await page.evaluate(() => { G.phase = 4; G.story = null; loadRegion(0); closeModal(); openWorldMap(); return !document.querySelector('.kw') && document.querySelectorAll('.wm .stop').length === 10; }), 'after the three books the road map is as it was');
  } finally { await browser.close(); }
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
})().catch(e => { console.error(e.message || e); process.exit(1); });
