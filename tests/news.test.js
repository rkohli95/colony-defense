// The "What's new" page: rows that follow the rules in js/news.js, the dot and New tags for players who missed an update, both ways in.
const { open, newRun, check } = require('./lib');

(async () => {
  console.log('news');
  const { browser, page, errors } = await open({ width: 360, height: 640 });
  try {
    const bad = await page.evaluate(() => { const out = [], names = new Set();
      for (const [k, T] of Object.entries(NEWS)) { if (!ICONS[T.icon]) out.push(`${k}: no icon ${T.icon}`);
        for (const [n, title, line] of T.rows) { if (!(Number.isInteger(n) && n >= 1 && n <= NEWS_DATES.length)) out.push(`${title}: update ${n}`);
          if (title.length > 32 || line.length > 125) out.push(`${title}: too long (${title.length}, ${line.length})`);
          if (/undefined|NaN/.test(title + line)) out.push(`${title}: a number is missing`);
          if (names.has(title)) out.push(`${title}: twice`); names.add(title); } }
      return out; });
    check(!bad.length, 'every row is short, dated and said once ' + bad.join(' | '));
    check(await page.evaluate(() => newsLatest().length >= 1 && newsLatest().length <= 10), 'the latest update has between 1 and 10 rows');

    const dot = () => page.evaluate(() => $('hNews').classList.contains('unseen'));
    check(!await dot(), 'a new player gets no dot');
    await page.evaluate(() => { const o = JSON.parse(JSON.stringify(P)); delete o.news; localStorage.setItem(PROFILE_KEY, JSON.stringify(o)); });
    await page.reload(); await page.waitForTimeout(100);
    check(await dot(), 'somebody who played before this page gets one');
    await page.click('#hNews');
    const seen = await page.evaluate(() => ({ latest: document.querySelectorAll('.newsTop li').length, want: newsLatest().length, topics: document.querySelectorAll('details.news').length, open: document.querySelectorAll('details.news[open]').length, tags: document.querySelectorAll('.news li i').length }));
    check(seen.latest === seen.want && seen.tags === seen.want, 'the latest update is on top, and only its rows are tagged New');
    check(seen.topics === await page.evaluate(() => Object.keys(NEWS).length) && !seen.open, 'every topic is there, folded');
    await page.click('details[data-k="heroes"] summary');
    check(await page.evaluate(() => document.querySelector('details[data-k="heroes"] li').offsetParent !== null), 'a tap opens a topic');
    await page.click('#mX');
    check(!await dot(), 'reading it clears the dot');
    await page.reload(); await page.waitForTimeout(100);
    check(!await dot(), 'and it stays clear after a reload');

    await newRun(page);
    await page.click('#bMute'); await page.click('#setNews');
    check(await page.evaluate(() => /What's new/.test($('card').textContent) && !document.querySelector('.news i')), 'Settings opens it during a run, with no tags left');
    await page.click('#mX');
    check(await page.evaluate(() => /Settings/.test($('card').textContent)), 'and closing it leads back to Settings');
    if (errors.length) throw new Error(errors.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
