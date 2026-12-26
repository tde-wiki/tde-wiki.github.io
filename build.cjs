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
  await page.addInitScript({ path: path.join(__dirname, 'text.js') });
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
    const paths = new Set(['/', '/404.html', '/categories/', ...sections.map(id => '/' + id + '/')]);
    const pages = [];
    // Follow rendered links too, including wave schedules, galleries and upgrade paths.
    for (const url of paths) {
      history.replaceState(null, '', url);
      renderPage(false);
      const html = document.documentElement.cloneNode(true);
      html.removeAttribute('class');
      html.querySelector('#motion').setAttribute('aria-checked','false');
      const tail = html.querySelector('body').lastChild;
      if (tail.nodeType === Node.TEXT_NODE && !tail.textContent.trim()) tail.remove();
      for (const el of html.querySelectorAll('#recent, #favorites, #directory[hidden], #nav .popup')) el.replaceChildren();
      // Static readers cannot operate the JS switches. Keep both comparisons and the full level tables.
      const compare = html.querySelector('.compare');
      if (compare) {
        compare.querySelector('.stat-toolbar').remove();
        compare.querySelector('.comparison-body').innerHTML = '<h2>At placement</h2>' + comparisonTables(false) +
          '<h2>At max level</h2>' + comparisonTables(true);
      }
      for (const el of html.querySelectorAll('.mastery-control, .factory-calc, .catalog-tools, dialog, .gallery-arrow, .duo-selects, .tower-views, .level-picker, .level-readout, .compare-controls, .upgrade-difference, .enemy-tools, .enemy-empty')) el.remove();
      html.querySelector('.level-comparison')?.classList.remove('paired');
      for (const cell of html.querySelectorAll('.level-stats :is(.selected, [hidden])')) {
        cell.removeAttribute('class');
        cell.hidden = false;
      }
      for (const th of html.querySelectorAll('.enemy-table thead th')) th.textContent = th.querySelector('button').firstChild.data;
      if (!html.querySelector('.stat-toolbar .stat-switch')) html.querySelector('.article-body .stat-toolbar')?.remove();
      // The tables already contain all levels. Expose both upgrade branches as links.
      for (const [i, button] of html.querySelectorAll('[aria-label="Upgrade path"] button').entries()) {
        const a = document.createElement('a');
        a.href = '/towers/orbital-striker/' + (i ? 'b/' : '');
        a.textContent = button.textContent;
        if (button.getAttribute('aria-pressed') === 'true') a.setAttribute('aria-current', 'page');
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
      const canonical = html.querySelector('link[rel=canonical]')?.href;
      const missing = !html.querySelector('#missing').hidden;
      if (missing !== (url === '/404.html')) throw Error('Invalid route ' + url);
      const index = html.querySelector('meta[name=robots]').content.startsWith('index');
      if (missing && (index || canonical)) throw Error('404 page must be excluded from indexing');
      if (index && !['/', '/categories/'].includes(url)) {
        const body = html.querySelector('#guide:not([hidden]), #tower-content:not([hidden])');
        if (!body?.textContent.trim() || /There are no articles|Enable JavaScript/i.test(body.textContent)) {
          throw Error('Missing static content on ' + url);
        }
      }
      if (url !== '/' && !html.querySelector('#index').hidden) throw Error('Unknown page ' + url);
      // Separate values even in readers that simply strip tags.
      for (const el of html.querySelectorAll('main tr, main dd, main h2, main h3, main p')) {
        if (el.nextSibling?.nodeType !== Node.TEXT_NODE) el.after('\n');
      }
      for (const el of html.querySelectorAll('main th + *, main td + td, main dd, main a + a, main small, .wave-info span + span')) {
        if (!/\s$/.test(el.previousSibling?.textContent)) el.before(' ');
      }
      const page = { url, index: index && canonical === location.href, html: '<!doctype html>\n' + html.outerHTML.replace(/^[ \t]+$/gm, '') + '\n' };
      if (page.index) {
        const schema = JSON.parse(html.querySelector('#page-schema').textContent);
        if (schema.url !== canonical || !schema.description) throw Error('Invalid metadata on ' + url);
        const images = Array.from(html.querySelectorAll('.skin-thumb img, .portrait-link .portrait, .enemy-article .render'),
          img => new URL(img.src).pathname);
        page.images = [...new Set(images.filter(src => !src.startsWith('/assets/ui/')))];
        page.title = html.querySelector('h1').textContent;
        page.file = html.querySelector('#plain-text').pathname;
        page.text = articleText(html, url);
      }
      pages.push(page);
    }
    for (const enemy of enemyCatalog) {
      if (enemyByName.has(enemy.name)) continue;
      pages.push({ url: '/enemies/' + enemy.id + '/', index: false,
        html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Enemies · Tower Defense Elite Wiki</title>' +
          '<meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=/enemies/">' +
          '</head><body><a href="/enemies/">Enemies</a></body></html>\n' });
    }
    const schedules = pages.filter(p => p.index && p.url.startsWith('/gamemodes/') && p.url !== '/gamemodes/');
    if (schedules.length !== modeList.reduce((sum, mode) => sum + mode.waves.length, 0) ||
        schedules.some(p => !p.text.includes('Enemy | Count | Delay | Interval'))) {
      throw Error('Incomplete wave schedules in the text export');
    }
    return pages;
  }, versions);
  if (errors.length) throw Error(errors.join('\n'));
  await require('./previews.cjs')(browser, page, origin);
  const topics = {
    towers: 'Towers, upgrades, Mastery and skins',
    enemies: 'Enemies, bosses and journal rewards',
    waves: 'Gamemodes and wave schedules',
    guides: 'Units, maps, modifiers, Mastery, Cores and achievements',
  };
  const title = '# Tower Defense Elite Wiki';
  const directory = [title, '', '> Official wiki for Tower Defense Elite on Roblox.', '',
    '## Plain text', '', '- [Full wiki](' + origin + '/llms-full.txt)'];
  const full = [title];
  fs.mkdirSync(path.join(__dirname, 'text'), { recursive: true });
  // Order articles by path so numeric wave links stay together, independent of discovery order.
  const sorted = pages.filter(p => p.index).sort((a, b) => a.url.localeCompare(b.url, 'en', { numeric: true }));
  for (const [id, label] of Object.entries(topics)) {
    const file = '/text/' + id + '.txt';
    const articles = sorted.filter(p => p.file === file && p.text);
    if (!articles.length) throw Error('Empty text section ' + id);
    const body = articles.map(p => '## ' + p.title + '\n' + origin + p.url + '\n\n' + p.text).join('\n\n');
    fs.writeFileSync(path.join(__dirname, file), title + ' — ' + label + '\n\n' + body + '\n');
    directory.push('- [' + label + '](' + origin + file + ')');
    full.push(body);
  }
  directory.push('', '## Articles', '');
  for (const p of sorted) directory.push('- [' + p.title + '](' + origin + p.url + ')');
  fs.writeFileSync(path.join(__dirname, 'llms.txt'), directory.join('\n') + '\n');
  fs.writeFileSync(path.join(__dirname, 'llms-full.txt'), full.join('\n\n') + '\n');
  const sitemap = [];
  for (const page of pages) {
    const file = path.join(__dirname, page.url, page.url.endsWith('/') ? 'index.html' : '');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page.html);
    if (!page.index) continue;
    const images = page.images.map(src => {
      if (!fs.existsSync(path.join(__dirname, src))) throw Error('Missing sitemap image ' + src);
      return '<image:image><image:loc>' + origin + src + '</image:loc></image:image>';
    });
    sitemap.push('  <url><loc>' + origin + page.url + '</loc>' + images.join('') + '</url>');
  }
  fs.writeFileSync(path.join(__dirname, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
  fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...sitemap, '</urlset>', ''
  ].join('\n'));
  console.log(pages.length, 'HTML pages,', sitemap.length, 'canonical URLs');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try { await build(browser); } finally { await browser.close(); }
})();
