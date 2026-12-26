'use strict';

function comparisonStats(tower, index) {
  const values = {};
  const stats = towerStats(tower);
  for (const [name, levels] of Object.entries(stats)) {
    if (name === 'Detection unlock') {
      values['Hidden detection'] = levels.slice(0, index + 1).some(Boolean) ? 'Yes' : 'No';
    } else if (levels[index] != null) {
      values[name] = formatStat(name, levels[index]);
    }
  }
  values['Unlock cost'] = tower.tokens == null ? tower.category :
    tower.tokens ? statNumber.format(tower.tokens) + ' Tokens' : 'Free';
  if (tower.limit) values['Placement limit'] = tower.limit;
  const roster = tower.groups['Units per cycle'];
  if (roster) values['Units per cycle'] = Object.entries(roster)
    .filter(([, counts]) => counts[index])
    .map(([unit, counts]) => counts[index] + ' × ' + unit).join(', ');
  return values;
}

function comparisonRows(pair) {
  const values = pair.map(({tower, index, mastery}) => comparisonStats(withMastery(tower,mastery), index));
  const keys = new Set(values.flatMap(Object.keys));
  const costs = ['Total spent', 'Price', 'Unlock cost', 'Placement limit'];
  const primary = ['DPS', 'Shot DPS', 'Burn DPS', 'Stacked burn DPS', 'Cash per wave', 'Unit HP per second',
    'Damage', 'Cooldown', 'Cooldown or aim', 'Range', 'HP', 'Hidden detection', 'Damage type', 'Shot type'];
  const sections = [
    ['Key stats', primary],
    ['Costs & limits', costs],
    ['Special stats', [...keys].filter(k => !primary.includes(k) && !costs.includes(k))],
  ];
  const labels = {'Price':'Level cost', 'Total payback':'Payback (waves)', 'Upgrade payback':'Upgrade payback (waves)'};
  return sections.map(([title, list]) => {
    const rows = list.filter(name => keys.has(name));
    if (!rows.length) return '';
    return '<table aria-label="' + title + '"><thead><tr><th scope="col">' + title + '</th>' +
      pair.map(({tower,index,mastery}) => '<th scope="col">' + tower.name + '<small>Lv. ' + tower.levels[index] + (mastery > 1 ? ' · M' + mastery : '') + '</small></th>').join('') +
      '</tr></thead><tbody>' + rows.map(name =>
        '<tr><th scope="row">' + statLabel(labels[name] || name) + '</th>' +
        values.map(v => '<td>' + (v[name] ?? '<span class="absent">—</span>') + '</td>').join('') + '</tr>'
      ).join('') + '</tbody></table>';
  }).join('');
}

function renderComparison(root) {
  const params = new URLSearchParams(location.search);
  const pair = [];
  for (const key of ['a','b']) {
    const fallback = pair[0]?.tower.id === 'striker' ? 'sharpshooter' : 'striker';
    const tower = towerList.find(t => t.id === params.get(key)) || towerList.find(t => t.id === fallback);
    const index = tower.levels.indexOf(params.get(key + 'Level'));
    const requested = Number(params.get(key + 'Mastery'));
    const mastery = masteryLevels(tower).includes(requested) ? requested : 1;
    pair.push({tower, mastery, index:index < 0 ? tower.levels.length - 1 : index, key});
  }
  const names = towerList.map(t => '<option value="' + t.id + '">' + t.name + '</option>').join('');
  root.innerHTML = '<div class="page-tabs" role="navigation" aria-label="Tower pages">' +
    '<a href="/towers/">Towers</a><a href="/towers/compare/" aria-current="page">Compare</a>' +
    '<a href="/towers/gallery/">Gallery</a></div>' +
    '<div class="duo">' + pair.map(({key}) =>
      '<div class="duo-side"><a class="duo-preview"></a><div class="duo-selects">' +
      '<div class="duo-choice"><span aria-hidden="true"></span>' +
      '<select aria-label="Tower ' + key.toUpperCase() + '">' + names + '</select></div>' +
      '<select aria-label="Level ' + key.toUpperCase() + '"></select>' +
      '<label class="duo-mastery">Mastery<select aria-label="Mastery ' + key.toUpperCase() + '"></select></label></div></div>').join('') + '</div>' +
    '<div class="duo-results" aria-live="polite"></div>' +
    '<p class="table-note">Level cost is the price of this upgrade or the initial placement. Total spent includes all earlier levels. A dash means no value is listed. Mastery estimates use completed stages and exclude external buffs.</p>';

  function update(save) {
    const query = new URLSearchParams();
    pair.forEach(({tower,index,key,mastery}, i) => {
      const level = tower.levels[index];
      const preview = root.querySelectorAll('.duo-preview')[i];
      const src = skinRenders[tower.id]?.Default[level];
      preview.href = '/towers/' + tower.id + (level.endsWith('B') ? '/b/' : '/') + (mastery > 1 ? '?mastery=' + mastery : '');
      preview.setAttribute('aria-label', 'Read about ' + tower.name);
      root.querySelectorAll('.duo-choice span')[i].textContent = tower.name;
      preview.dataset.category = tower.category;
      preview.innerHTML = '<span class="tower-field"><img class="portrait' + (src ? '' : ' symbol') +
        '" src="' + (src || '/assets/ui/tower.png') + '" alt=""><small>' + tower.category + '</small></span>' +
        '<span class="duo-name">' + tower.name + ' · Lv. ' + level + '</span>';
      query.set(key, tower.id);
      query.set(key + 'Level', level);
      if (mastery > 1) query.set(key + 'Mastery',mastery);
    });
    root.querySelector('.duo-results').innerHTML = comparisonRows(pair);
    if (save) history.replaceState(history.state, '', location.pathname + '?' + query);
  }

  root.querySelectorAll('.duo-side').forEach((side, i) => {
    const choice = pair[i];
    const [names, levels, mastery] = side.querySelectorAll('select');
    function setLevels() {
      levels.innerHTML = choice.tower.levels.map(l => '<option value="' + l + '">Lv. ' + l + '</option>').join('');
      levels.selectedIndex = choice.index;
      mastery.innerHTML = masteryOptions(choice.tower);
      mastery.value = choice.mastery;
      mastery.disabled = !choice.tower.mastery;
    }
    names.value = choice.tower.id;
    setLevels();
    names.onchange = () => {
      choice.tower = towerList.find(t => t.id === names.value);
      choice.index = choice.tower.levels.length - 1;
      choice.mastery = 1;
      setLevels();
      update(true);
    };
    mastery.onchange = () => { choice.mastery = +mastery.value; update(true); };
    levels.onchange = () => {
      choice.index = levels.selectedIndex;
      update(true);
    };
  });
  update(false);
}
