// The scenes of the three books (js/year-scenes.js) on a phone: whoever is in the picture is on the screen and known to the engine, no bubble lies
// over a face (the speaker's own included, Ravi's playtest of 2026-12-30), and the narrator's words are large and stay above everybody.
const { open, films, check } = require('./lib');

(async () => {
  console.log('year scenes');
  const { browser, page, errors } = await open({ width: 393, height: 852, scenes: true });
  try {
    await page.evaluate(() => { P.tutorial = 999; }); await page.click('#hPlay'); await page.waitForTimeout(80); await films(page);
    await page.evaluate(async () => { requestAnimationFrame = () => 0; await document.fonts.load("700 40px 'Grenze Gotisch'"); document.head.insertAdjacentHTML('beforeend', '<style>.bub{animation:none!important}</style>'); });
    for (const [w, h, least] of [[393, 852, 28], [393, 700, 22], [320, 568, 16]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(60);
      const r = await page.evaluate(least => { const bad = new Set(), sizes = [], look = id => ({ ...yearLook(id) }), was = (id, sp) => ({ id, sp, name: YEAR_ALL[id].name, cls: [], rank: 0, level: 9, look: look(id) }); let n = 0;
        const all = [[1, 'film', Object.values(YEAR_FILM).filter(Array.isArray).flat()], ...YEAR_IDS.flatMap((id, b) => YEAR_BOOKS[id].ch.map((c, i) => [b + 1, id + (i + 1), [...c.arrive, ...(c.mid || []), ...c.fire]]))]; G.tale = 'year';
        for (const [phase, at, L] of all) for (const [sc, o, text, x = {}] of L) { G.phase = phase; G.year = { names: {}, p: {}, two: ['gerda', 'jack'], guest: { ...YEAR_GUESTS.una, id: 'una', rank: 0, level: 9 }, lit: 'rip', fallen: was('brokk', 'dwarf'), old: [was('puck', 'elf'), was('gerda', 'human'), was('jack', 'halfling')] };
          panels = null; openFilm([bookShot([sc, o, '', { ...x, if: null, title: null }])], () => {}); const m = panels; panelStep(0); const p = m.list[0], heads = Object.entries(p.art.heads), V = m.VP, X = q => V.x + q[0] * V.k, Y = q => V.y + q[1] * V.k;
          for (const [id] of Array.isArray(o.who) ? o.who : []) if (!heads.some(([k]) => k === id)) bad.add(`${at}: ${id} is painted, but the engine does not know where`);
          for (const [k, q] of heads) if (sc === 'yr' && w393() && (X(q) < 8 || X(q) > m.V.w - 8 || Y(q) < m.V.row + 60)) bad.add(`${at}: ${k} is off the screen`);
          for (const row of (text || '').split('\n').filter(l => l.trim() && !/^(\([^)]*\) ?)?@/.test(l.trim()))) { n++; const item = storyLines(row.replace(/^\([^)]*\)\s*/, ''))[0]; p.lines.push(bookLine(item, p)); panelSay(p.lines.length - 1); const l = p.lines.at(-1), say = `${at} "${l.text}"`;
            const b = l.nar ? { left: m.let.box.x, right: m.let.box.x + m.let.box.w, top: m.let.box.y, bottom: m.let.box.y + m.let.box.h } : $('pnSay').firstChild.getBoundingClientRect();
            if (l.nar) { sizes.push(m.let.small); if (sc === 'yr' && m.let.small < least && !(o.p || []).some(q => q[0] === 'dragon')) bad.add(say + ' is small: ' + m.let.small.toFixed(1)); }
            if (b.left < 0 || b.right > m.V.w || b.top < m.V.row - 2) bad.add(say + ' off the screen');
            if (p.art.heads[item.who] && l.uid !== item.who) bad.add(say + ' has no tail to its speaker');
            for (const [k, q] of heads) { if (l.nar ? b.bottom > Y(q) + 4 : X(q) > b.left - 20 && X(q) < b.right + 20 && b.bottom > Y(q) + 8 && b.top < Y(q) + 260 * V.k) bad.add(`${say} lies over ${k}`); } } }
        function w393() { return innerWidth === 393; }
        panels = null; return { bad: [...bad], n, least: Math.min(...sizes), mean: sizes.reduce((a, z) => a + z, 0) / sizes.length }; }, least);
      check(r.n > 280 && !r.bad.length, `${w}x${h}: ${r.n} lines, every face is free, narration ${r.least.toFixed(0)} to ${r.mean.toFixed(0)} px on average ${r.bad.length} ${r.bad.slice(0, 25).join('\n')}`);
    }
  } finally { await browser.close(); }
  if (errors.length) throw new Error('page errors: ' + errors.join(' | '));
})().catch(e => { console.error(e.message || e); process.exit(1); });
