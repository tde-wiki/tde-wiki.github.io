'use strict';

// Map each skin's level keys to local image paths, e.g. { '4A': '/assets/gallery/orbital-striker/default/4a.png' }.
const defaultLevels = (id, max = Infinity) => Object.fromEntries(towerList.find(t => t.id === id).levels
  .filter(level => parseInt(level, 10) <= max)
  .map(level => [level, '/assets/gallery/' + id + '/default/' + parseInt(level, 10) + '.png']));
const skinRenders = {
  striker: { Default: defaultLevels('striker') },
  survivalist: { Default: defaultLevels('survivalist'), Elite: {} },
  anarchist: { Default: defaultLevels('anarchist') },
  cryotech: { Default: defaultLevels('cryotech') },
  sharpshooter: { Default: defaultLevels('sharpshooter') },
  factory: { Default: defaultLevels('factory') },
  'assault-outpost': { Default: defaultLevels('assault-outpost') },
  'orbital-striker': { Default: defaultLevels('orbital-striker', 5) },
  'ashen-reaper': { Default: defaultLevels('ashen-reaper') },
};

function towerTabs(tower, pathB, gallery) {
  const base = '/towers' + (tower ? '/' + tower.id : '') + (pathB ? '/b' : '');
  const active = ' aria-current="page"';
  return '<div class="page-tabs" role="navigation" aria-label="Tower pages">' +
    '<a href="' + base + '/"' + (gallery ? '' : active) + '>' + (tower ? 'Article' : 'Towers') + '</a>' +
    '<a href="' + base + '/gallery/"' + (gallery ? active : '') + '>' +
    '<img src="/assets/ui/camera.png" alt="">Gallery</a></div>';
}

function towerProfile(tower, indices, pathB) {
  const { Price, 'Total spent': total } = tower.groups.Upgrades;
  const last = indices.at(-1);
  const unlock = tower.tokens == null ? '' :
    '<div><dt>Unlock cost</dt><dd class="unlock">' + unlockPrice(tower) + '</dd></div>';
  return '<aside class="tower-intro" aria-label="Tower information">' +
    '<a class="portrait-link art" href="/towers/' + tower.id + (pathB ? '/b' : '') + '/gallery/">' +
    portrait(tower) + '<span>View gallery <svg aria-hidden="true"><use href="#external"/></svg></span></a>' +
    '<p class="tower-role"><strong>' + tower.category + '</strong> · ' + tower.role + '</p>' +
    '<dl>' + unlock + '<div><dt>Placement</dt><dd>' + formatStat('Price', Price[0]) + '</dd></div>' +
    (tower.limit ? '<div><dt>Placement limit</dt><dd>' + tower.limit + '</dd></div>' : '') +
    '<div><dt>Max level</dt><dd>' + tower.levels[last] + '</dd></div>' +
    '<div><dt>Total cost</dt><dd>' + formatStat('Total spent', total[last]) + '</dd></div></dl></aside>';
}

const levelStats = {
  anarchist: ['Burn DPS', 'Stacked burn DPS', 'Range', 'Cooldown', 'Burn stacks', 'Bomb count'],
  factory: ['Cash per wave', 'Total payback', 'HP', 'Range', 'Bonus per tower', 'Maximum bonus'],
  'assault-outpost': ['HP', 'Range', 'Spawn gap', 'Cycle duration', 'Unit HP per cycle', 'Unit HP per second'],
  'orbital-striker': ['Damage', 'Cooldown', 'Range', 'Shot DPS', 'HP', 'Shot type'],
  'ashen-reaper': ['Damage', 'Cooldown', 'Range', 'DPS', 'HP', 'Splash range'],
  cryotech: ['Damage', 'Cooldown or aim', 'Range', 'DPS', 'HP', 'Chill per hit'],
};

function levelSummary(tower, indices, position) {
  const stats = towerStats(tower);
  const index = indices[position];
  const previous = indices[position - 1];
  const fields = levelStats[tower.id] || ['Damage', 'Cooldown', 'Range', 'DPS', 'HP', 'Detection'];
  function value(name, i) {
    if (name === 'Detection') {
      return stats['Detection unlock'].slice(0, i + 1).find(Boolean) || null;
    }
    return stats[name][i];
  }
  function display(name, v) {
    return formatStat(name, v) + (name === 'Total payback' ? ' waves' : '');
  }
  const lines = fields.map(name => {
    const current = value(name, index);
    const old = position ? value(name, previous) : null;
    const change = old != null && old !== current ?
      '<span class="was">' + display(name, old) + ' → </span>' : '';
    return '<div><dt>' + statLabel(name) + '</dt><dd>' + change + display(name, current) + '</dd></div>';
  });
  const price = formatStat('Price', stats.Price[index]);
  const spent = formatStat('Total spent', stats['Total spent'][index]);
  return '<div class="level-cost"><strong>' + (position ? 'Upgrade' : 'Placement') + ' · ' + price +
    '</strong><span>Total spent ' + spent + '</span></div><dl class="level-facts">' + lines.join('') + '</dl>';
}

function upgradePanel(tower, indices, pathB) {
  const branch = tower.levels.includes('4B') ?
    switcher('Upgrade path', ['Path A', 'Path B'], pathB ? 'Path B' : 'Path A') : '';
  return '<div class="stat-toolbar"><h2>Upgrades</h2>' + branch + '</div>' +
    '<div class="level-picker" role="group" aria-label="Tower level">' +
    indices.map((i, j) => '<button type="button" aria-pressed="' + (j === 0) + '">' +
      '<span>Lv.</span> ' + tower.levels[i] + '</button>').join('') +
    '</div><div class="level-readout" aria-live="polite">' + levelSummary(tower, indices, 0) + '</div>';
}

function towerArticle(root, tower, pathB) {
  const { levels, groups, mastery } = tower;
  const indices = levels.map((_, i) => i).filter(i => !levels[i].endsWith(pathB ? 'A' : 'B'));
  const intro = '<div class="article-lead" data-category="' + tower.category + '">' +
    towerProfile(tower, indices, pathB) + '<div class="article-body"><h2>Overview</h2>' +
    '<p><em>“' + tower.gameDescription + '”</em></p><p>' + tower.description + '</p>' +
    upgradePanel(tower, indices, pathB) + '</div></div>';
  let tables = Object.entries(groups).map(([title, rows]) => {
    let note = '';
    if (title === 'Units per cycle') note = '<p class="table-note">The first unit of each type starts two seconds after the previous type. Repeated units are spaced evenly within the cycle. HP totals exclude shields and Vanguard.</p>';
    if (title === 'Humvee') note = '<h2>Unit stats by outpost level</h2>';
    if (title === 'Vanguard') note = '<h2>Direct control</h2><p>At level 6, press F to buy a Vanguard or take control of this outpost’s existing Vanguard.</p>';
    return note + statTable(title, levels, rows, indices);
  }).join('');
  if (tower.id === 'sharpshooter') {
    tables += '<p class="table-note">DPS assumes continuous fire. Each shot requires aim time. After the last shot, reload replaces the usual cooldown. With a partial magazine, Sharpshooter starts a tactical reload after 3 seconds without a target.</p>';
  }
  if (tower.id === 'anarchist') {
    tables += '<p class="table-note">Burn DPS assumes one active stack. Stacked burn DPS uses the maximum number of stacks. Bomb damage is listed separately.</p>';
  }
  if (tower.id === 'factory') {
    tables += '<p class="table-note">Total payback counts the waves needed to recover all costs at the current income rate. ' +
      'Upgrade payback uses only the extra income from that upgrade. Both exclude placement bonuses and round up to full waves.</p>';
  }
  if (levels.includes('4B')) {
    tables += '<p class="table-note">Shot DPS covers regular attacks. Average DPS estimates assume continuous fire against one target. Cost per DPS includes the average contribution from Overcharge or the beam.</p>';
  }
  if (mastery) {
    tables += '<h2>Mastery</h2><p>The first upgrade costs ' + mastery.start.Modules + ' Modules and ' +
      mastery.start.Tokens + ' Tokens. Each row shows the total bonus earned during that stage.</p>' +
      guideTable('Mastery', ['Levels', 'Stat', 'Stage bonus'], mastery.stages);
    if (tower.id === 'sharpshooter') tables += '<p class="table-note">At maximum Mastery, the last round deals 20% more damage and fully pierces resistance.</p>';
  }
  root.innerHTML = intro + '<h2 class="full-heading">Level stats</h2>' +
    '<p class="scroll-hint">Scroll sideways to compare levels. The tables move together.</p>' + tables +
    '<p class="related"><a href="/towers/">All towers</a></p>';
  const scrollers = root.querySelectorAll('.stat-scroll:not([aria-label="Unit"])');
  for (const scroller of scrollers) {
    scroller.addEventListener('scroll', () => {
      for (const other of scrollers) {
        if (other.scrollLeft !== scroller.scrollLeft) other.scrollLeft = scroller.scrollLeft;
      }
    });
  }
  const levelButtons = root.querySelectorAll('.level-picker button');
  const renders = skinRenders[tower.id]?.Default;
  const model = root.querySelector('.portrait-link img');
  levelButtons.forEach((button, j) => button.addEventListener('click', () => {
    model.src = renders?.[levels[indices[j]]] || tower.image;
    levelButtons.forEach(b => b.setAttribute('aria-pressed', b === button));
    root.querySelector('.level-readout').innerHTML = levelSummary(tower, indices, j);
  }));
  root.querySelectorAll('.stat-switch button').forEach((button, i) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const selected = [...levelButtons].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      history.replaceState(null, '', '/towers/' + tower.id + (i ? '/b/' : '/'));
      renderPage(false);
      root.querySelectorAll('.level-picker button')[selected].click();
      root.querySelector('.stat-switch [aria-pressed="true"]').focus({ preventScroll: true });
    });
  });
}

function galleryIndex(root) {
  const sorted = towerCategories.flatMap(group => towerList.filter(t => t.category === group));
  root.innerHTML = '<div class="gallery-grid">' + sorted.map(tower =>
    '<a href="/towers/' + tower.id + '/gallery/" data-category="' + tower.category + '">' +
      '<span class="art">' + portrait(tower) + '</span><strong>' + tower.name +
      '</strong><small>' + tower.category + '</small></a>').join('') + '</div>';
}

function towerGallery(root, tower) {
  const skins = skinRenders[tower.id] || { Default: {} };
  const icon = tower.image.startsWith('/assets/ui/');
  const images = [];
  let missing = false;
  const rows = Object.entries(skins).map(([skin, renders]) => {
    const cells = tower.levels.map(level => {
      const label = 'Lv. ' + level;
      const title = skin + ' · Level ' + level;
      if (!renders[level]) {
        missing = true;
        return '<span class="pending" title="No render yet">' + label + '</span>';
      }
      const i = images.push({ src: renders[level], title }) - 1;
      return '<button type="button" class="skin-thumb" data-image="' + i + '" aria-label="' + title +
        '"><img src="' + renders[level] + '" alt="">' + label + '</button>';
    }).join('');
    return '<section class="skin-row"><h3>' + skin + '</h3><div>' + cells + '</div></section>';
  }).join('');
  root.innerHTML = '<div class="gallery-view" data-category="' + tower.category + '">' +
    '<figure><button class="art gallery-preview" type="button" aria-label="Enlarge image">' +
    '<img alt=""><svg aria-hidden="true"><use href="#external"/></svg></button><figcaption></figcaption></figure>' +
    '<div class="skin-list"><h2>Skins</h2>' + rows +
    (missing ? '<p class="table-note">Dimmed levels don’t have renders yet.</p>' : '') +
    '<p class="related"><a href="/towers/gallery/">All tower galleries</a></p></div></div>' +
    '<dialog aria-label="Enlarged image"><button type="button" aria-label="Close image">' +
    '<svg><use href="#close"/></svg></button><img alt=""><p></p></dialog>';
  if (!images.length) images.push({ src: tower.image, title: tower.name + ' · Wiki icon' });
  const preview = root.querySelector('.gallery-preview');
  const dialog = root.querySelector('dialog');
  const buttons = root.querySelectorAll('[data-image]');
  function select(index) {
    const image = images[index];
    for (const img of root.querySelectorAll('.gallery-preview img, dialog img')) {
      img.src = image.src;
      img.alt = image.title;
    }
    preview.classList.toggle('is-icon', icon && index === 0);
    buttons.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.image) === index));
    root.querySelector('figcaption').textContent = image.title;
    dialog.querySelector('p').textContent = image.title;
  }
  buttons.forEach(button => button.addEventListener('click', () => select(Number(button.dataset.image))));
  preview.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  select(0);
}

function renderTowers(root, tower, pathB, gallery = false) {
  if (gallery) {
    if (tower) towerGallery(root, tower);
    else galleryIndex(root);
  } else if (tower) {
    towerArticle(root, tower, pathB);
    const source = tower.id === 'sharpshooter' ? 'DEV Game' : 'Core Game · December 21, 2026';
    root.insertAdjacentHTML('beforeend', '<p class="balance-note">' + source + '. Level stats exclude Mastery and external buffs. A dash means no value is listed.</p>');
  } else {
    towerIndex(root);
  }
  root.insertAdjacentHTML('afterbegin', towerTabs(tower, pathB, gallery));
}
