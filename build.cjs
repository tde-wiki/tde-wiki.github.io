// Run node build.cjs with Playwright installed after changing wiki data or templates.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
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

  // Give changed scripts fresh URLs so cached data cannot overwrite newer article HTML.
  const scripts = await page.locator('script[src]').evaluateAll(nodes => nodes.map(n => new URL(n.src).pathname));
  const versions = Object.fromEntries(scripts.map(src => [src,
    createHash('sha256').update(fs.readFileSync(path.join(__dirname, src))).digest('hex').slice(0, 12)]));
  const pages = await page.evaluate(versions => {
    for (const script of document.querySelectorAll('script[src]')) {
      const src = new URL(script.src).pathname;
      script.setAttribute('src', src + '?v=' + versions[src]);
    }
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
      if (index && !['/', '/categories/'].includes(url)) {
        const body = html.querySelector('#guide:not([hidden]), #tower-content:not([hidden])');
        if (!body?.textContent.trim() || /There are no articles|Enable JavaScript/i.test(body.textContent)) {
          throw Error('Missing static content on ' + url);
        }
      }
      if (url !== '/' && !html.querySelector('#index').hidden) throw Error('Unknown page ' + url);
      pages.push({ url, index: index && canonical === location.href, html: '<!doctype html>\n' + html.outerHTML + '\n' });
    }
    for (const enemy of enemyCatalog) {
      if (enemyByName.has(enemy.name)) continue;
      pages.push({ url: '/enemies/' + enemy.id + '/', index: false,
        html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Enemies · Tower Defense Elite Wiki</title>' +
          '<meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=/enemies/">' +
          '</head><body><a href="/enemies/">Enemies</a></body></html>\n' });
    }
    return pages;
  }, versions);
  if (errors.length) throw Error(errors.join('\n'));
  const sitemap = [];
  for (const page of pages) {
    const dir = path.join(__dirname, page.url);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), page.html);
    if (page.index) sitemap.push('  <url><loc>' + origin + page.url + '</loc></url>');
  }
  fs.writeFileSync(path.join(__dirname, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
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
