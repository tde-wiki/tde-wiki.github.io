// Runs in the build browser, on a detached copy of the pre-rendered article.
window.articleText = function articleText(html, url) {
  const root = html.querySelector('#guide:not([hidden]), #tower-content:not([hidden])');
  if (!root || url === '/categories/' || url === '/waves/' || url.endsWith('/gallery/')) return '';

  // A mode overview includes wave 1. Later wave pages repeat the overview.
  const wave = root.querySelector('.wave-guide');
  root.querySelector('.mode-tabs')?.remove();
  if (wave) {
    wave.querySelector('.jump-wave').remove();
    wave.querySelectorAll('.wave-controls > :not(h3)').forEach(el => el.remove());
    if (/\/\d+\/$/.test(url)) {
      root.replaceChildren(wave);
      wave.querySelectorAll('h2, h3, .fine').forEach(el => el.remove());
    } else {
      wave.querySelector('h3').textContent = html.querySelector('h1').textContent + ' · Wave 1';
      wave.querySelector('h2').textContent = 'Waves (counts exclude summons and modifiers)';
      wave.querySelector('.fine').remove();
    }
  }
  root.querySelectorAll('[hidden], [aria-hidden=true], .page-tabs, .portrait-link, .stat-switch, .related, .scroll-hint, .wave-picker, .enemy-tools, .boss-more, summary').forEach(el => el.remove());
  for (const img of root.querySelectorAll('.unlock img')) {
    img.parentElement.append(' ' + img.alt);
    img.remove();
  }
  // Keep the meaning of table columns and prevent adjacent numbers from running together.
  for (const br of root.querySelectorAll('br')) br.replaceWith(', ');
  for (const small of root.querySelectorAll('table small:not(.shield)')) small.before(' · ');
  for (const image of root.querySelectorAll('.skin-line a')) image.append(' ' + image.href + '\n');
  for (const card of root.querySelectorAll('.tower-card, .mode-entry, .boss-schedule a')) card.after('\n');
  for (const item of root.querySelectorAll('.wave-info span + span')) item.before(' · ');
  for (const table of root.querySelectorAll('table')) {
    const rows = Array.from(table.rows, row =>
      Array.from(row.cells, cell => words(cell) || '—').join(' | '));
    if (rows.length < 2) throw Error('Empty table on ' + url);
    table.replaceWith(document.createTextNode('\n' + rows.join('\n') + '\n'));
  }
  function words(el) {
    return el.textContent.replace(/\s+/g, ' ').trim();
  }
  for (const list of root.querySelectorAll('dl')) {
    const facts = Array.from(list.children, row =>
      words(row.querySelector('dt')) + ' = ' + words(row.querySelector('dd')));
    list.replaceWith(document.createTextNode('\n' + facts.join('\n') + '\n'));
  }
  function format(el) {
    if (el.nodeType === Node.TEXT_NODE) return el.data;
    const value = Array.from(el.childNodes, format).join('');
    switch (el.tagName) {
      case 'H2': case 'H3': return '\n\n' + value + '\n';
      case 'DIV': case 'P': case 'LI': case 'ARTICLE': case 'SECTION': return '\n' + value + '\n';
      case 'A': case 'SMALL': case 'STRONG': case 'SPAN': return ' ' + value + ' ';
      default: return value;
    }
  }
  return format(root).replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n').replace(/ +([.,])/g, '$1').trim();
};
