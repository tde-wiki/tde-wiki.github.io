'use strict';

const statNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const statIcons = [
  [/price|total spent|cost per/i, 'price'],
  [/payback|per wave|bonus per tower|maximum bonus/i, 'cash'],
  [/cooldown/i, 'cooldown'],
  [/interval|duration|aim time|spawn gap/i, 'timer'],
  [/range|radius/i, 'range'],
  [/DPS/, 'dps'],
  [/HP|heal/, 'hp'],
  [/detection/i, 'detection'],
  [/slow/i, 'slow'],
  [/crit/i, 'critical'],
  [/chill|freeze/i, 'freeze'],
  [/bomb|shell|rocket|death damage/i, 'explosion'],
  [/burn|fire/i, 'fire'],
  [/shot type/i, 'bullet'],
  [/beam|pulse|charge|buff/i, 'laser'],
  [/damage/i, 'damage'],
];

function statLabel(name) {
  const icon = statIcons.find(([pattern]) => pattern.test(name))?.[1] || 'units';
  return '<span class="stat-label"><img src="/assets/ui/' + icon + '.png" alt="">' + name + '</span>';
}

function formatStat(key, value) {
  if (value == null) return '<span class="absent">—</span>';
  if (typeof value !== 'number') return value;
  const number = statNumber.format(value);
  if (/^(Price|Total spent|Cost per|Cash per wave)/.test(key)) return '$' + number;
  if (/interval|duration|cooldown|aim time|spawn gap|reload delay/i.test(key)) return number + 's';
  return number;
}

function switcher(label, options, selected) {
  return '<div class="stat-switch" role="group" aria-label="' + label + '">' +
    options.map(option => '<button type="button" aria-pressed="' + (option === selected) + '">' +
      option + '</button>').join('') + '</div>';
}

function portrait(tower) {
  const small = tower.image.startsWith('/assets/ui/');
  return '<img class="portrait' + (small ? ' symbol' : '') + '" src="' + tower.image + '" alt="">';
}

const towerCategories = ['Starter', 'Intermediate', 'Advanced', 'Elite', 'Unreleased', 'Admin Only'];

function unlockPrice(tower) {
  if (tower.tokens == null) return tower.category;
  if (tower.tokens === 0) return 'Free';
  return '<img src="/assets/ui/token.png" alt="Tokens" title="Tokens">' + statNumber.format(tower.tokens);
}

function towerCard(tower) {
  const subtitle = tower.tokens == null ? tower.role : tower.category;
  return '<a class="tower-card" href="/towers/' + tower.id + '/">' +
    '<strong>' + tower.name + '</strong><small>' + subtitle + '</small>' +
    portrait(tower) + '<span class="unlock">' + unlockPrice(tower) + '</span></a>';
}

function towerCategory(category) {
  const towers = towerList.filter(tower => tower.category === category)
    .sort((a, b) => a.tokens - b.tokens);
  return '<section class="tower-category" data-category="' + category + '">' +
    '<h2>' + category + '</h2><div class="tower-grid">' +
    towers.map(towerCard).join('') + '</div></section>';
}

const columns = ['Tower', 'Total spent', 'Damage', 'Cooldown', 'Range', 'HP', 'DPS'];

function towerStats(tower) {
  const groups = tower.groups;
  // A deployment table is followed by per-unit rows with their own HP, prices and cooldowns.
  return groups.Deployment ? { ...groups.Deployment, ...groups.Upgrades } :
    Object.assign({}, ...Object.values(groups));
}

function overviewRow(tower, i) {
  const stats = towerStats(tower);
  const get = key => formatStat(key, stats[key]?.[i]);
  const level = tower.levels[i];
  const branch = level.match(/[AB]$/)?.[0];
  const href = '/towers/' + tower.id + (branch === 'B' ? '/b/' : '/');
  const suffix = branch ? ' · ' + level : '';
  let subtitle = tower.role;
  if (stats['Cash per wave']) subtitle = get('Cash per wave') + ' per wave';
  if (stats['Unit HP per cycle']) subtitle = get('Unit HP per cycle') + ' unit HP per cycle';
  if (stats['Shot DPS']) subtitle = get('Shot type') + ' · Shot DPS only';
  const dps = stats['Burn DPS'] ? get('Burn DPS') + (stats['Burn DPS'][i] === stats['Stacked burn DPS'][i] ? '' : '–' + get('Stacked burn DPS')) :
    get(stats['Shot DPS'] ? 'Shot DPS' : 'DPS');
  const values = [get('Total spent'), get('Damage'), get(stats['Cooldown or aim'] ?
    'Cooldown or aim' : stats['Cycle duration'] ? 'Cycle duration' : 'Cooldown'), get('Range'), get('HP'), dps];
  return '<tr><th scope="row"><a href="' + href + '">' + portrait(tower) +
    '<span>' + tower.name + suffix + '<small>' + subtitle + '</small></span></a></th>' +
    values.map((value, j) => '<td data-label="' + columns[j + 1] + '">' + value + '</td>').join('') + '</tr>';
}

function comparison(towers, title, max) {
  const rows = towers.map(tower => {
    const last = tower.levels.length - 1;
    const levels = !max ? [0] : tower.levels.includes('6A') ? [tower.levels.indexOf('6A'), last] : [last];
    return levels.map(i => overviewRow(tower, i)).join('');
  }).join('');
  const headers = columns.map((key, i) => '<th scope="col">' + (i ? statLabel(key) : key) + '</th>').join('');
  title += max ? ' at max level' : ' at placement';
  return '<table class="comparison" aria-label="' + title + '"><thead><tr>' + headers +
    '</tr></thead><tbody>' + rows + '</tbody></table>';
}

function comparisonTables(max) {
  return comparison(
    towerList.filter(t => t.tokens != null), 'Shop towers', max) +
    '<p class="table-note">Total spent includes placement and upgrades. Anarchist shows burn DPS from one stack to the stack cap.' +
    (max ? ' Cryotech shows aim time in the cooldown column.' : '') + '</p>' +
    ['Unreleased', 'Admin Only'].map(category =>
      '<h3>' + category + '</h3>' + comparison(towerList.filter(t => t.category === category), category, max)
    ).join('');
}

let comparisonMode = 'Placement';

function towerIndex(root) {
  root.innerHTML =
    '<div class="tower-overview"><p><strong>Towers</strong> defend the path against <a href="/enemies/">enemies</a>. ' +
    'Some deal damage or slow enemies down, while others deploy units or earn cash each wave.</p>' +
    '<p>Unlock towers with Tokens in the lobby. During a match, use cash to place and upgrade them.</p></div>' +
    '<details class="compare"><summary>Compare tower stats</summary>' +
    '<div class="stat-toolbar"><h2>In-game stats</h2>' +
      switcher('Comparison level', ['Placement', 'Max level'], comparisonMode) + '</div>' +
    '<div class="comparison-body" aria-live="polite"></div></details>' +
    towerCategories.map(towerCategory).join('');
  const buttons = root.querySelectorAll('.stat-switch button');
  function update() {
    const max = comparisonMode === 'Max level';
    buttons.forEach(button => button.setAttribute('aria-pressed', button.textContent === comparisonMode));
    root.querySelector('.comparison-body').innerHTML = comparisonTables(max);
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    comparisonMode = button.textContent;
    update();
  }));
  update();
}

// Only show rows that have values on the selected upgrade path.
function statTable(title, columns, rows, indices) {
  const keys = Object.keys(rows).filter(key => indices.some(i => rows[key][i] != null));
  if (!keys.length) return '';
  const headings = indices.map(i => '<th scope="col">Lv. ' + columns[i] + '</th>').join('');
  const body = keys.map(key => {
    const detection = key === 'Detection unlock';
    const label = detection ? 'Hidden detection' : key;
    const values = indices.map((i, j) => {
      const value = detection ? (indices.slice(0, j + 1).some(n => rows[key][n]) ? 'Yes' : 'No') :
        formatStat(key, rows[key][i]);
      return '<td data-level="Lv. ' + columns[i] + '">' + value + '</td>';
    });
    return '<tr><th scope="row">' + statLabel(label) + '</th>' + values.join('') + '</tr>';
  }).join('');
  return '<div class="stat-scroll"><table class="level-stats" aria-label="' + title +
    '"><thead><tr><th scope="col">' + title + '</th>' + headings + '</tr></thead><tbody>' + body + '</tbody></table></div>';
}
