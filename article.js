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
    (tower ? '' : '<a href="/towers/compare/">Compare</a>') +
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
    portrait(tower) + '<b>Lv. 1</b><span><img src="/assets/ui/camera.png" alt="">Gallery</span></a>' +
    '<p class="tower-role"><strong>' + tower.category + '</strong> · ' + tower.role + '</p>' +
    '<dl>' + unlock + '<div><dt>Placement</dt><dd>' + formatStat('Price', Price[0]) + '</dd></div>' +
    (tower.limit ? '<div><dt>Placement limit</dt><dd>' + tower.limit + '</dd></div>' : '') +
    '<div><dt>Total at Lv. ' + tower.levels[last] + '</dt><dd>' + formatStat('Total spent', total[last]) + '</dd></div></dl></aside>';
}

const levelStats = {
  anarchist: ['Burn DPS', 'Stacked burn DPS', 'Burn stacks', 'Range', 'Cooldown', 'Bomb count'],
  factory: ['Cash per wave', 'Cash per wave at cap', 'Total payback', 'Bonus per tower', 'Range', 'HP'],
  'assault-outpost': ['Unit HP per cycle', 'Unit HP per second', 'Cycle duration', 'Spawn gap', 'Range', 'HP'],
  'orbital-striker': ['Shot DPS', 'Damage', 'Cooldown', 'Range', 'HP', 'Shot type'],
  'ashen-reaper': ['DPS', 'Damage', 'Cooldown', 'Range', 'HP', 'Splash range'],
  cryotech: ['DPS', 'Damage', 'Cooldown or aim', 'Range', 'Chill per hit', 'Freeze duration'],
  sharpshooter: ['DPS', 'Damage', 'Cooldown', 'Range', 'Magazine', 'Reload duration'],
  survivalist: ['DPS', 'Damage', 'Cooldown', 'Range', 'HP', 'Critical damage'],
};

function levelSummary(tower, indices, position) {
  const stats = towerStats(tower);
  const index = indices[position];
  const previous = indices[position - 1];
  const fields = [...(levelStats[tower.id] || ['DPS', 'Damage', 'Cooldown', 'Range', 'HP', 'Damage type'])];
  if (tower.masteryLevel) {
    for (const name of ({cryotech:['Chill duration'],anarchist:['Fire pool duration'],sharpshooter:['Magazine','Magazine cycle duration']}[tower.id] || [])) fields.push(name);
  }
  const facts = fields.map(name => {
    const current = stats[name][index];
    const old = stats[name][previous];
    let label = name;
    if (name === 'Cooldown or aim') label = position >= 3 ? 'Aim time' : 'Cooldown';
    if (name === 'Cash per wave at cap') label = 'At max bonus';
    const value = current == null ? '—' : formatStat(name, current) + (name === 'Total payback' ? ' waves' : '');
    let change = '';
    if (position && current != null && current !== old) {
      if (typeof current === 'number' && typeof old === 'number') {
        const diff = Number((current - old).toFixed(6));
        const lowerIsBetter = /cooldown|reload|payback|cycle duration/i.test(name);
        const better = lowerIsBetter ? diff < 0 : diff > 0;
        change = '<small class="' + (better ? 'gain' : 'loss') + '">' +
          (diff > 0 ? '+' : '−') + formatStat(name, Math.abs(diff)) + '</small>';
      } else {
        change = '<small class="gain">' + (old == null ? 'New' : 'was ' + old) + '</small>';
      }
    }
    return '<div><dt>' + statLabel(label) + '</dt><dd>' + value + change + '</dd></div>';
  });
  const price = formatStat('Price', stats.Price[index]);
  const spent = formatStat('Total spent', stats['Total spent'][index]);
  const info = [];
  if (stats['Detection unlock']) {
    const unlock = stats['Detection unlock'].findIndex(Boolean);
    info.push('Hidden detection ' + (index >= unlock ? '<strong>Active</strong>' : 'from Lv. ' + tower.levels[unlock]));
  }
  if (tower.groups['Units per cycle']) {
    const units = Object.entries(tower.groups['Units per cycle']).filter(([, counts]) => counts[index]);
    info.push('Per cycle · ' + units.map(([unit, counts]) => counts[index] + ' × ' + unit).join(', '));
  }
  if (tower.id === 'factory') info.push('Maximum bonus · ' + (stats['Maximum bonus'][index] || 'None'));
  if (tower.id === 'anarchist') info.push('Damage per bomb · ' + (stats['Damage per bomb'][index] || 'No bombs'));
  return '<div class="level-cost"><span>' + (position ? 'Upgrade' : 'Placement') + ' <b>' + price +
    '</b></span><span>Total spent <b>' + spent + '</b></span></div>' +
    '<dl class="level-facts">' + facts.join('') + '</dl><div class="level-extra"><span>' + info.join(' · ') +
    '</span><span>' + (position ? 'Changes vs. Lv. ' + tower.levels[previous] : tower.masteryLevel ? 'Mastery ' + tower.masteryLevel : 'Base stats') + '</span></div>';
}

function upgradePanel(tower, indices, pathB) {
  const paths = ['Path A · Charged Rounds', 'Path B · Orbital Beam'];
  const branch = tower.levels.includes('4B') ? switcher('Upgrade path', paths, paths[pathB ? 1 : 0]) : '';
  return '<div class="stat-toolbar"><h2>Level stats</h2>' + branch + '</div>' +
    '<div class="level-picker" role="group" aria-label="Tower level">' +
    indices.map((i, j) => '<button type="button" aria-pressed="' + (j === 0) + '">' +
      '<span>Lv.</span> ' + tower.levels[i] + '</button>').join('') +
    '</div><div class="level-readout" aria-live="polite">' + levelSummary(tower, indices, 0) + '</div>';
}

function comparisonControls(levels, indices) {
  const options = indices.map((i, j) => '<option value="' + j + '">Lv. ' + levels[i] + '</option>').join('');
  return '<div class="compare-controls">' + switcher('Comparison view', ['All levels', 'Two levels'], 'All levels') +
    '<div class="pair" hidden><select aria-label="First level">' + options + '</select>' +
    '<span>vs.</span><select aria-label="Second level">' + options + '</select></div></div>';
}

function setupComparison(root, indices, totals) {
  const panel = root.querySelector('.level-comparison');
  const buttons = panel.querySelectorAll('.stat-switch button');
  const pair = panel.querySelector('.pair');
  const [first, second] = pair.querySelectorAll('select');
  const cost = panel.querySelector('.upgrade-difference');
  const rows = panel.querySelectorAll('.level-stats tr');
  let selected = 0;
  let custom = false;
  function refresh(two) {
    panel.classList.toggle('paired', two);
    pair.hidden = cost.hidden = !two;
    if (two) {
      const extra = totals[indices[second.selectedIndex]] - totals[indices[first.selectedIndex]];
      cost.textContent = first.selectedOptions[0].text + ' → ' + second.selectedOptions[0].text +
        ' costs ' + formatStat('Price', extra);
    }
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === Number(two)));
    for (const row of rows) {
      for (let j = 0; j < indices.length; j++) {
        const cell = row.cells[j + 1];
        cell.hidden = two && j !== first.selectedIndex && j !== second.selectedIndex;
        cell.classList.toggle('selected', j === (two ? second.selectedIndex : selected));
      }
    }
  }
  // Use chronological columns, even when the player starts with the later level.
  function setPair(a, b) {
    first.selectedIndex = Math.min(a, b);
    second.selectedIndex = Math.max(a, b);
    for (const choice of first.options) choice.disabled = choice.index === second.selectedIndex;
    for (const choice of second.options) choice.disabled = choice.index === first.selectedIndex;
  }
  pair.addEventListener('change', () => {
    custom = true;
    setPair(first.selectedIndex, second.selectedIndex);
    refresh(true);
  });
  buttons.forEach((button, i) => button.addEventListener('click', () => refresh(i === 1)));
  function selectLevel(j) {
    selected = j;
    if (!custom) setPair(j ? j - 1 : 0, j || indices.length - 1);
    refresh(!pair.hidden);
  }
  setPair(0, indices.length - 1);
  refresh(window.matchMedia('(max-width: 760px)').matches);
  return selectLevel;
}

function towerViews(mastery) {
  const views = ['Stats', 'Compare'];
  if (mastery) views.push('Mastery');
  return '<div class="tower-views" role="group" aria-label="Tower details">' +
    views.map((view, i) => '<button type="button" aria-controls="tower-' + view.toLowerCase() +
      '" aria-pressed="' + (i === 0) + '">' + view + '</button>').join('') + '</div>';
}

function setupViews(root) {
  const views = root.querySelector('.tower-views');
  const buttons = views.querySelectorAll('button');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const profileBottom = root.querySelector('.portrait-link').getBoundingClientRect().bottom + window.scrollY;
      for (const tab of buttons) tab.setAttribute('aria-pressed', tab === button);
      // The view switcher stays reachable even at the bottom of long unit tables.
      if (window.scrollY > profileBottom) window.scrollTo(0, profileBottom);
    });
  }
}

function towerArticle(root, tower, pathB) {
  const { levels, groups, mastery } = tower;
  const indices = levels.map((_, i) => i).filter(i => !levels[i].endsWith(pathB ? 'A' : 'B'));
  const intro = '<div class="article-lead" data-category="' + tower.category + '">' +
    towerProfile(tower, indices, pathB) + towerViews(mastery) +
    '<div class="article-body" id="tower-stats"><p>' + tower.description + '</p>' +
    masteryControl(tower) + upgradePanel(tower, indices, pathB) + '</div></div>';
  let tables = Object.entries(groups).map(([title, rows]) => {
    let note = '';
    if (title === 'Units per cycle') note = '<p class="table-note">The first unit of each type starts two seconds after the previous type. Repeated units are spaced evenly within the cycle. HP totals exclude shields and Vanguard.</p>';
    if (title === 'Humvee') note = '<h2>Unit stats by outpost level</h2>';
    if (title === 'Vanguard') note = '<h2>Direct control</h2><p>At level 6, press F to buy a Vanguard or take control of this outpost’s existing Vanguard.</p>';
    const table = statTable(title, levels, rows, indices);
    if (groups['Units per cycle']?.[title]) {
      const active = indices.filter(i => groups['Units per cycle'][title][i]);
      const range = levels[active[0]] + (active.length > 1 ? '–' + levels[active.at(-1)] : '');
      return note + '<details class="unit-stats"><summary>' + title + ' · Lv. ' + range + '</summary>' + table + '</details>';
    }
    return note + table;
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
  tables = '<section class="level-comparison" id="tower-compare"><div class="comparison-heading"><h2 class="full-heading">Compare levels</h2>' +
    comparisonControls(levels, indices) + '</div>' + masteryControl(tower) + '<p class="upgrade-difference" aria-live="polite" hidden></p>' + tables + '</section>';
  if (mastery) {
    tables += '<section id="tower-mastery"><h2 class="mastery-heading">Mastery</h2><p>The first upgrade costs ' + mastery.start.Modules + ' Modules and ' +
      mastery.start.Tokens + ' Tokens. Each row shows the total bonus earned during that stage.</p>' +
      masteryControl(tower) + guideTable('Mastery', ['Levels', 'Stat', 'Stage bonus'], mastery.stages);
    if (tower.id === 'sharpshooter') tables += '<p class="table-note">At maximum Mastery, the last round deals 20% more damage and fully pierces resistance.</p>';
    tables += '</section>';
  }
  root.innerHTML = intro + tables +
    '<p class="game-quote">In-game description · <em>“' + tower.gameDescription + '”</em></p>' +
    '<p class="related"><a class="compare-link" href="/towers/compare/?a=' + tower.id +
    '&amp;aLevel=1">Compare towers</a><a href="/towers/">All towers</a></p>';
  setupViews(root);
  const selectLevel = setupComparison(root, indices, groups.Upgrades['Total spent']);
  const levelButtons = root.querySelectorAll('.level-picker button');
  const renders = skinRenders[tower.id]?.Default;
  const model = root.querySelector('.portrait-link img');
  let active = tower;
  let position = 0;
  const forecast = setupFactory(root,tower);
  function refreshReadout() {
    const level = levels[indices[position]];
    root.querySelector('.compare-link').href = '/towers/compare/?a=' + tower.id + '&aLevel=' + level +
      (active.masteryLevel ? '&aMastery=' + active.masteryLevel : '');
    root.querySelector('.level-readout').innerHTML = levelSummary(active, indices, position);
    forecast(active,indices[position]);
  }
  function applyMastery(level) {
    active = withMastery(tower,level);
    const bonuses = Object.entries(masteryBonuses(tower,level)).map(([key,amount]) =>
      key + ' ' + (amount > 0 ? '+' : '') + amount + (key === 'Magazine' ? '' : '%'));
    if (tower.id === 'sharpshooter' && level === 20) bonuses.push('Last round +20% with full pierce');
    if (tower.id === 'cryotech' && level === 17) bonuses.push('Aim time unchanged');
    for (const control of root.querySelectorAll('.mastery-control')) {
      control.querySelector('select').value = level;
      control.querySelector('small').textContent = bonuses.length ? 'Estimated · ' + bonuses.join(' · ') : '';
    }
    // Keep the selected level pair and open unit panels while updating values.
    for (const table of root.querySelectorAll('.level-stats')) {
      const rows = active.groups[table.getAttribute('aria-label')];
      const names = Object.keys(rows).filter(key => indices.some(i => rows[key][i] != null));
      [...table.tBodies[0].rows].forEach((row,k) => {
        const name = names[k];
        if (name === 'Detection unlock') return;
        indices.forEach((i,j) => { row.cells[j+1].innerHTML = formatStat(name,rows[name][i]); });
      });
    }
    refreshReadout();
  }
  for (const select of root.querySelectorAll('.mastery-control select')) select.onchange = () => applyMastery(+select.value);
  const initial = Number(new URLSearchParams(location.search).get('mastery'));
  if (mastery && initial > 1 && masteryLevels(tower).includes(initial)) applyMastery(initial);
  else forecast(active,0);
  levelButtons.forEach((button, j) => button.addEventListener('click', () => {
    selectLevel(j);
    const level = levels[indices[j]];
    position = j;
    const render = renders?.[level];
    root.querySelector('.portrait-link b').textContent = 'Lv. ' + level + (render ? '' : ' · No render');
    model.classList.toggle('symbol', !render);
    model.src = render || '/assets/ui/tower.png';
    levelButtons.forEach(b => b.setAttribute('aria-pressed', b === button));
    refreshReadout();
  }));
  root.querySelectorAll('.article-body .stat-switch button').forEach((button, i) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const selected = [...levelButtons].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      history.replaceState(null, '', '/towers/' + tower.id + (i ? '/b/' : '/'));
      renderPage(false);
      root.querySelectorAll('.level-picker button')[selected].click();
      root.querySelector('.article-body .stat-switch [aria-pressed="true"]').focus({ preventScroll: true });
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

function gallerySwipes(surface, step) {
  let start;
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  // Stop horizontal flicks from starting inertial scrolling that consumes the next tap.
  surface.addEventListener('touchmove', event => {
    if (!start || !event.cancelable || event.touches.length !== 1) return;
    const dx = Math.abs(event.touches[0].clientX - start.clientX);
    const dy = Math.abs(event.touches[0].clientY - start.clientY);
    if (dx > 8 && dx > dy * 1.5) event.preventDefault();
  }, {passive: false});
  surface.addEventListener('touchcancel', () => { start = null; });
  surface.addEventListener('touchend', event => {
    const first = start;
    start = null;
    const last = event.changedTouches[0];
    if (!first || event.touches.length || first.identifier !== last.identifier) return;
    const dx = last.clientX - first.clientX;
    const dy = last.clientY - first.clientY;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    // Keep a swipe from also activating the preview button.
    if (event.cancelable) event.preventDefault();
    step(dx < 0 ? 1 : -1);
  }, {passive: false});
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
        '"><img src="' + renders[level] + '" alt="' + tower.name + ' · ' + title + '">' + label + '</button>';
    }).join('');
    return '<section class="skin-row"><h3>' + skin + '</h3><div>' + cells + '</div></section>';
  }).join('');
  const arrow = (name, delta) => images.length < 2 ? '' :
    '<button type="button" class="gallery-arrow" data-step="' + delta + '" aria-label="' + name +
    ' image"><svg aria-hidden="true"><use href="#down"/></svg></button>';
  const controls = arrow('Previous', -1) + '<span aria-live="polite"></span>' + arrow('Next', 1);
  root.innerHTML = '<div class="gallery-view" data-category="' + tower.category + '">' +
    '<figure><button class="art gallery-preview" type="button" aria-label="Enlarge image">' +
    '<img alt=""><svg aria-hidden="true"><use href="#external"/></svg></button><figcaption class="gallery-controls">' + controls + '</figcaption></figure>' +
    '<div class="skin-list"><h2>Skins</h2>' + rows +
    (missing ? '<p class="table-note">Dimmed levels don’t have renders yet.</p>' : '') +
    '<p class="related"><a href="/towers/gallery/">All tower galleries</a></p></div></div>' +
    '<dialog aria-label="Enlarged image"><button type="button" aria-label="Close image">' +
    '<svg><use href="#close"/></svg></button><img alt=""><div class="gallery-controls">' + controls + '</div></dialog>';
  if (!images.length) images.push({ src: tower.image, title: tower.name + ' · Wiki icon' });
  const preview = root.querySelector('.gallery-preview');
  const dialog = root.querySelector('dialog');
  const buttons = root.querySelectorAll('[data-image]');
  let current = 0;
  function select(index) {
    current = index;
    const image = images[index];
    for (const img of root.querySelectorAll('.gallery-preview img, dialog img')) {
      img.src = image.src;
      img.alt = tower.name + ' · ' + image.title;
    }
    preview.classList.toggle('is-icon', icon && index === 0);
    buttons.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.image) === index));
    for (const caption of root.querySelectorAll('.gallery-controls span')) caption.textContent = image.title;
  }
  function step(delta) {
    select((current + delta + images.length) % images.length);
  }
  if (images.length > 1) {
    gallerySwipes(preview, step);
    gallerySwipes(dialog.querySelector('img'), step);
    for (const arrow of root.querySelectorAll('.gallery-arrow')) {
      arrow.addEventListener('click', () => step(Number(arrow.dataset.step)));
    }
    for (const area of [root.querySelector('figure'), dialog]) {
      area.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }
      });
    }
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
    root.insertAdjacentHTML('beforeend', '<p class="balance-note">' + source + '. Base stats exclude Mastery and external buffs. A dash means no value is listed.</p>');
  } else {
    towerIndex(root);
  }
  if (!tower || gallery) root.insertAdjacentHTML('afterbegin', towerTabs(tower, pathB, gallery));
}
