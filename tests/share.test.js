// Link preview and icons: every image the <head> names is in the repo, at the size the tags claim.
const fs = require('fs'), path = require('path');
const { run, check } = require('./lib');
const SITE = 'https://rkohli95.github.io/colony-defense/';

run('share', async ({ page }) => {
  const head = await page.evaluate(() => {
    const og = k => document.querySelector(`meta[property="og:${k}"]`)?.content;
    return { title: og('title'), text: og('description'), image: og('image'), size: og('image:width') + 'x' + og('image:height'),
      icons: [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map(l => ({ file: l.getAttribute('href'), size: l.getAttribute('sizes') })) };
  });
  check(head.title && head.text, 'the link has a title and a description');
  check(head.image.startsWith(SITE), 'the cover has a full address');
  check(head.icons.length === 3, 'tab and home screen icons are set');
  for (const { file, size } of [{ file: head.image.slice(SITE.length), size: head.size }, ...head.icons]) {
    const data = fs.readFileSync(path.resolve(__dirname, '..', file));
    const type = file.endsWith('.jpg') ? 'jpeg' : 'png';
    const real = await page.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); return i.naturalWidth + 'x' + i.naturalHeight; }, `data:image/${type};base64,${data.toString('base64')}`);
    check(real === size, `${file} is ${size}`);
    check(data.length < 300e3, `${file} is under 300 KB`);
  }
}).catch(e => { console.error(e); process.exit(1); });
