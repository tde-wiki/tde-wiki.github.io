// Run node build.cjs with Playwright installed after changing wiki data or templates.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const origin = 'https://tde-wiki.github.io';

async function build(browser) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || route.request().resourceType() === 'image') return route.abort();
    return route.fulfill({ path: path.join(__dirname, url.pathname === '/' ? 'index.html' : url.pathname) });
  });
  await page.goto(origin);
  if (errors.length) throw Error(errors.join('\n'));

  const pages = await page.evaluate(() => {
    const paths = new Set(['/', '/categories/', ...sections.map(id => '/' + id + '/')]);
    const pages = [];
    // Follow rendered links too, including wave schedules, galleries and upgrade paths.
    for (const url of paths) {
      history.replaceState(null, '', url);
      renderPage(false);
      const html = document.documentElement.cloneNode(true);
      const tail = html.querySelector('body').lastChild;
      if (tail.nodeType === Node.TEXT_NODE && !tail.textContent.trim()) tail.remove();
      html.querySelector('#recent').replaceChildren();
      for (const el of html.querySelectorAll('#directory[hidden], #index[hidden] .topics')) el.replaceChildren();
      // The tables already contain all levels. Expose both upgrade branches as links.
      for (const [i, button] of html.querySelectorAll('[aria-label="Upgrade path"] button').entries()) {
        const a = document.createElement('a');
        a.href = '/towers/orbital-striker/' + (i ? 'b/' : '');
        a.textContent = button.textContent;
        button.replaceWith(a);
      }
      for (const button of html.querySelectorAll('.skin-thumb, .gallery-preview')) {
        const a = document.createElement('a');
        a.href = button.querySelector('img').src;
        a.className = button.className;
        a.innerHTML = button.innerHTML;
        button.replaceWith(a);
      }
      for (const a of html.querySelectorAll('a[href^="/"]')) {
        if (a.pathname.endsWith('/')) paths.add(a.pathname);
      }
      const canonical = html.querySelector('link[rel=canonical]').href;
      const index = html.querySelector('meta[name=robots]').content.startsWith('index');
      if (url !== '/' && !html.querySelector('#index').hidden) throw Error('Unknown page ' + url);
      pages.push({ url, index: index && canonical === location.href, html: '<!doctype html>\n' + html.outerHTML + '\n' });
    }
    return pages;
  });
  if (errors.length) throw Error(errors.join('\n'));
  const sitemap = [];
  for (const page of pages) {
    const dir = path.join(__dirname, page.url);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), page.html);
    if (page.index) sitemap.push('  <url><loc>' + origin + page.url + '</loc></url>');
  }
  fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemap, '</urlset>', ''
  ].join('\n'));
  console.log(pages.length, 'HTML pages,', sitemap.length, 'canonical URLs');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try { await build(browser); } finally { await browser.close(); }
})();
