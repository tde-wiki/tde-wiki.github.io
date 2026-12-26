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

function towerCard(tower, info, branch) {
  const price = tower.tokens == null ? '' : '<span class="unlock">' + unlockPrice(tower) + '</span>';
  return '<a class="tower-card" data-category="' + tower.category + '" href="/towers/' + tower.id + '/' + branch + '">' +
    '<span class="tower-field">' + portrait(tower) + '<small>' + tower.category + '</small></span>' +
    '<span class="tower-caption"><strong>' + tower.name + '</strong><small>' + tower.role + '</small>' +
    price + '</span>' + (info ? '<span class="card-metric">' + info + '</span>' : '') + '</a>';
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

// Sort the cards by a comparable max-level stat. For split upgrades, use the
// strongest matching shot path and link to that branch.
function catalogEntry(tower, damage) {
  const stats = towerStats(tower);
  const types = stats['Damage type'] || stats['Shot type'];
  const dps = stats.DPS || stats['Shot DPS'] || stats['Burn DPS'];
  const cost = stats['Cost per DPS'] || stats['Cost per burn DPS'];
  const maxLevel = Math.max(...tower.levels.map(Number.parseFloat));
  const indices = tower.levels.map((_,i) => i).filter(i =>
    Number.parseFloat(tower.levels[i]) === maxLevel && (!damage || !types || types[i] === damage));
  if (!indices.length) return null;
  const specialTypes = stats['Burn DPS'] ? ['Burn','Bombs'] : ['None'];
  if (!types && damage && !specialTypes.includes(damage)) return null;
  const i = dps ? indices.sort((a,b) => dps[b] - dps[a])[0] : indices[0];
  return {tower, level:tower.levels[i], hd:stats['Detection unlock']?.findIndex(Boolean) ?? -1,
    tokens:tower.tokens, placement:stats.Price[0], total:stats['Total spent'][i],
    dps:dps?.[i], efficiency:cost?.[i]};
}

function catalogTools(root) {
  const form = root.querySelector('.catalog-tools');
  const select = (name, label, options) => '<label>' + label + '<select name="' + name + '">' +
    options.map(([key,text]) => '<option value="' + key + '">' + text + '</option>').join('') + '</select></label>';
  const all = values => [['','All'], ...values.map(value => [value,value])];
  const budget = (name,label) => '<label>' + label + '<input type="number" inputmode="numeric" name="' +
    name + '" min="0" placeholder="Any"></label>';
  form.innerHTML = '<div class="catalog-bar"><button type="button" class="filter-toggle" aria-controls="tower-filters" aria-expanded="false">' +
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>Filters<span></span></button>' +
    select('sort','Sort by',[['','Default order'],['tokens','Unlock cost'],['placement','Placement cost'],
      ['total','Total cost'],['dps','Max-level DPS'],['efficiency','Cost per DPS']]) +
    '<button type="button" class="sort-order"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4v16m-4-4 4 4 4-4M13 5h8m-8 7h6m-6 7h3"/></svg></button></div>' +
    '<div id="tower-filters" hidden>' + select('tier','Class',all(towerCategories)) +
    select('damage','Damage type',all(['Bullet','Melee','Laser','Burn','Bombs','Darkness','None'])) +
    select('hd','Hidden detection',[['','All'],['yes','Has HD'],['no','No listed HD']]) +
    budget('tokens','Max tokens') + budget('placement','Max placement ($)') + '</div>' +
    '<div class="catalog-summary"><span role="status"></span><button type="button">Reset</button></div>' +
    '<p class="table-note" hidden></p>';
  const toggle = form.querySelector('.filter-toggle');
  const panel = form.querySelector('#tower-filters');
  const direction = form.querySelector('.sort-order');
  const sort = form.elements.sort;
  const reset = form.querySelector('.catalog-summary button');
  const summary = form.querySelector('[role=status]');
  const note = form.querySelector('.table-note');
  const params = new URLSearchParams(location.search);
  const fields = [...form.querySelectorAll('select, input')];
  for (const field of fields) {
    const value = params.get(field.name);
    if (!value) continue;
    field.value = value;
    if (!field.validity.valid || !field.value) field.value = '';
  }
  let descending = params.has('order') ? params.get('order') === 'desc' : sort.value === 'dps';

  function update(save) {
    const filters = Object.fromEntries(new FormData(form));
    for (const name of ['tokens','placement']) {
      if (!form.elements[name].validity.valid) filters[name] = '';
    }
    const {tier, damage, hd, tokens, placement, sort:key} = filters;
    const active = [tier,damage,hd,tokens,placement].filter(Boolean).length;
    const cards = towerCategories.flatMap(category => towerList.filter(t => t.category === category)
      .sort((a,b) => a.tokens - b.tokens)).map(t => catalogEntry(t,damage)).filter(row => row &&
        (!tier || row.tower.category === tier) && (!hd || (row.hd >= 0) === (hd === 'yes')) &&
        (!tokens || (row.tokens != null && row.tokens <= Number(tokens))) &&
        (!placement || row.placement <= Number(placement)));
    if (key) cards.sort((a,b) => {
      if (a[key] == null || b[key] == null) return Number(a[key] == null) - Number(b[key] == null);
      return (a[key] - b[key]) * (descending ? -1 : 1);
    });
    toggle.querySelector('span').textContent = active || '';
    direction.disabled = !key;
    direction.classList.toggle('descending',descending);
    direction.title = descending ? 'Descending · Switch to ascending' : 'Ascending · Switch to descending';
    direction.setAttribute('aria-label',direction.title);
    summary.textContent = cards.length ? cards.length + ' of ' + towerList.length + ' towers' : 'No matching towers';
    reset.hidden = !active && !key;
    note.hidden = !['dps','efficiency'].includes(key);
    note.textContent = (key === 'efficiency' ? 'Lower cost per DPS is better. ' : '') +
      'Max level, no buffs. Anarchist uses one burn stack. Orbital Striker uses shot DPS from the strongest matching path.';
    root.querySelector('.tower-grid').innerHTML = cards.map(row => {
      const metric = {placement:'Placement',total:'Total spent',dps:'DPS',efficiency:'Cost per DPS'}[key];
      const branch = row.level.endsWith('B') ? 'b/' : '';
      const value = row[key] == null ? '—' : (key === 'dps' ? '' : '$') + statNumber.format(row[key]);
      const info = metric ? metric + (/[AB]$/.test(row.level) ? ' · ' + row.level : '') + ' ' + value :
        hd === 'yes' ? 'HD at Lv. ' + row.tower.levels[row.hd] : '';
      return towerCard(row.tower, info, branch);
    }).join('');
    if (save) {
      const url = new URL(location.href);
      for (const [name,value] of Object.entries(filters)) {
        if (value) url.searchParams.set(name,value);
        else url.searchParams.delete(name);
      }
      if (key) url.searchParams.set('order',descending ? 'desc' : 'asc');
      else url.searchParams.delete('order');
      history.replaceState(history.state,'',url);
    }
  }
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded',!panel.hidden);
  };
  form.oninput = event => {
    if (event.target === sort) descending = sort.value === 'dps';
    update(true);
  };
  form.onsubmit = event => event.preventDefault();
  direction.onclick = () => { descending = !descending; update(true); };
  reset.onclick = () => { form.reset(); descending = false; update(true); toggle.focus(); };
  update(false);
  if (toggle.querySelector('span').textContent) {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded',true);
  }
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
    '<form class="catalog-tools" aria-label="Filter and sort towers"></form><div class="tower-grid"></div>';
  catalogTools(root);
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
