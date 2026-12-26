'use strict';

// Start with scheduled enemies and follow summons and transformations recursively.
const scheduledNames = new Set(modeList.flatMap(mode =>
  mode.waves.flatMap(wave => wave.groups.map(group => group.name))));
for (const name of scheduledNames) {
  const enemy = enemyCatalog.find(entry => entry.name === name);
  for (const related of enemy.related || []) scheduledNames.add(related);
}
const enemyList = enemyCatalog.filter(enemy => scheduledNames.has(enemy.name));
const enemyByName = new Map(enemyList.map(enemy => [enemy.name, enemy]));
const encounterPages = new Map([
  ...enemyList.map(e => ['enemies/' + e.id, e]),
  ...modeList.map(m => ['gamemodes/' + m.id, m]),
]);
const encounterIcon = entry => entry.waves ? 'gamemodes' : entry.size === 'Boss' ? 'boss' : 'enemy';
const artPath = entry => entry.image || '/assets/ui/' + encounterIcon(entry) + '.png';
const enemyArt = enemy => '<img src="' + artPath(enemy) + '" alt=""' + (enemy.image ? ' class="render"' : '') + '>';
const fmt = value => value.toLocaleString('en-US', {maximumFractionDigits: 3});
const cash = value => '$' + fmt(value);
const icon = name => '<img src="/assets/ui/' + name + '.png" alt="">';
const tokenText = value => '<span class="token-text">' + icon('token') + fmt(value) + ' Tokens</span>';
const enemyAnchor = name => '<a href="/enemies/' + enemyByName.get(name).id + '/">' + name + '</a>';
const modeAnchor = (mode, number, title) => '<a href="/gamemodes/' + mode.id +
  (number ? '/' + number : '') + '/">' + (title || mode.name) + '</a>';
const titleBlock = (title, body) => '<section class="guide-section"><h2>' + title + '</h2>' + body + '</section>';
const factList = rows => '<dl class="guide-facts">' + rows.map(([key, value]) =>
  '<div><dt>' + key + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
function guideTable(title, headers, rows) {
  return '<div class="guide-scroll" tabindex="0" role="region" aria-label="' + title +
    '"><table><thead><tr>' + headers.map(h => '<th scope="col">' + h + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map(row => '<tr><th scope="row">' + row[0] + '</th>' +
    row.slice(1).map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}

function appearances(enemy, mode) {
  return mode.waves.flatMap((w, index) => {
    const groups = w.groups.filter(g => g.name === enemy.name);
    if (!groups.length) return [];
    return [{number:index + 1, count:groups.reduce((sum,g) => sum + g.count, 0),
      boss:groups.some(g => g.traits?.includes('Boss'))}];
  });
}
const direct = new Map(enemyList.map(enemy =>
  [enemy, modeList.filter(mode => appearances(enemy, mode).length)]));
const parents = enemy => enemyList.filter(e => e.related?.includes(enemy.name));

// Short identifiers for the comparison table. Full mechanics live on each article.
const enemyNotes = {
  abwasted: 'Weak to bullets and explosions', alchemist: 'Heals and conceals allies',
  brute: 'Speeds up when Leasher dies', bulky: 'Resists melee damage',
  bulwark: 'Stuns towers for 2s', delver: 'Creates rocks on the path',
  demon: 'Splits into three Imps', dormant: 'Transforms after 4–6s',
  enraged: 'Fast form of Dormant', executioner: 'Rage at 40% HP',
  faded: 'Requires hidden detection', 'flesh-cluster': 'Released by Splatter',
  heavy: 'Slow, high early HP', hellspawn: 'Releases three Demons',
  imp: 'Explodes on death', ironclad: 'Speeds up at 25% HP',
  leasher: 'Restrains Brute', mouse: 'Weak to poison', occultist: 'Summons 3–5 enemies',
  plated: '20% damage resistance', raider: 'Slows when its shield breaks',
  rapid: 'Fast early attacker', regular: 'Opening wave enemy',
  scavenger: 'Stuns towers in melee range', slinger: 'Gains damage near allies',
  spiky: 'Resists bullets', splatter: 'Explodes and releases clusters',
  swift: 'Fast early attacker', 'the-bastion': 'Shield, sword and final rush',
  torcher: 'Reveals concealed enemies', warden: 'Area stun for 5s', wasted: 'Opens Standard'
};

function modeLink(mode, wave, title) {
  return '<a class="wave-link ' + mode.id + '" href="/gamemodes/' + mode.id + '/' + wave +
    '/" aria-label="' + mode.name + ' wave ' + wave + '">' + title + '</a>';
}

function encounterStats(e, mode) {
  const change = mode?.overrides?.[e.name];
  return { hp: change?.HP ?? e.hp, speed: change?.Speed ?? e.speed, cash: change?.Reward ?? e.cash };
}

function enemyIdentity(e, note) {
  return '<a class="enemy-id" href="/enemies/' + e.id + '/"><span class="guide-art ' +
    encounterIcon(e) + '-art">' + enemyArt(e) + '</span><span><strong>' + e.name + '</strong>' +
    '<small>' + note + '</small></span></a>';
}

function enemyDirectory(root) {
  const columns = [['name','Enemy'],['hp','HP'],['speed','Speed'],['cash','Cash'],['wave','First wave']];
  const records = enemyList.map(e => {
    const waves = direct.get(e).map(mode => ({ mode, ...appearances(e, mode)[0] }));
    const kind = e.size === 'Boss' ? 'boss' : waves.length ? 'wave' : 'summon';
    const note = enemyNotes[e.id] || (e.id.startsWith('rock') ? 'Stationary · 95% damage resistance' : e.size);
    return { e, waves, kind, note };
  });
  const state = { mode: '', type: '', sort: 'wave', direction: 1, query: '', ...history.state?.directory };
  root.insertAdjacentHTML('beforeend',
    '<div class="enemy-tools"><div class="mode-pills" role="group" aria-label="Gamemode">' +
    [{id:'', name:'All modes'}, ...modeList].map(m => '<button class="' + m.id + '" data-mode="' +
      m.id + '">' + m.name + '</button>').join('') +
    '</div><div class="enemy-filters"><label><svg aria-hidden="true"><use href="#search"/></svg>' +
    '<input type="search" aria-label="Search enemies" placeholder="Search enemies"></label>' +
    '<select aria-label="Enemy type"><option value="">All types</option><option value="wave">Wave enemies</option>' +
    '<option value="boss">Bosses</option><option value="summon">Summons &amp; forms</option></select></div></div>' +
    '<div class="enemy-caption"><span></span><strong aria-live="polite"></strong></div>' +
    '<table class="enemy-table" aria-label="Enemy comparison"><thead><tr>' +
    columns.map(([id,text]) => '<th scope="col"><button data-sort="' + id + '">' + text +
      '<span aria-hidden="true"></span></button></th>').join('') + '</tr></thead><tbody></tbody></table>' +
    '<p class="enemy-empty" hidden>No matches. <button>Clear filters</button></p>' +
    '<p class="fine">HP, speed and cash are shown before wave, party and modifier adjustments. Select a wave to see its spawn groups.</p>');
  const input = root.querySelector('input');
  const select = root.querySelector('select');
  const table = root.querySelector('table');
  const empty = root.querySelector('.enemy-empty');
  input.value = state.query;
  select.value = state.type;
  function refresh(save = true) {
    if (save) history.replaceState({directory: state}, '');
    const mode = modeList.find(m => m.id === state.mode);
    const query = state.query.trim().toLowerCase();
    const rows = [];
    for (const {e, waves, kind, note} of records) {
      if (state.type && state.type !== kind) continue;
      const active = waves.filter(w => !mode || mode === w.mode);
      const sources = parents(e).filter(p => !mode || direct.get(p).includes(mode));
      if (mode && !active.length && (!sources.length || mode.id === 'tutorial')) continue;
      const detail = mode?.id === 'tutorial' ? 'Tutorial variant' : note;
      if (![e.name, detail, e.size, ...(mode?.id === 'tutorial' ? [] : e.traits || []), ...sources.map(p => p.name)].join(' ').toLowerCase().includes(query)) continue;
      const wave = Math.min(...active.map(w => w.number));
      const links = active.length ? active.map(w => modeLink(w.mode, w.number, w.mode.name + ' ' + w.number)).join('') :
        'Via ' + sources.map(p => enemyAnchor(p.name)).join(', ');
      rows.push({e, name:e.name, wave, detail, links, ...encounterStats(e,mode)});
    }
    rows.sort((a,b) => state.direction * (state.sort === 'name' ? a.name.localeCompare(b.name) :
      a[state.sort] - b[state.sort]) || a.name.localeCompare(b.name));
    for (const b of root.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === state.mode);
    for (const b of table.querySelectorAll('button')) {
      const current = b.dataset.sort === state.sort;
      b.parentElement.setAttribute('aria-sort', current ? (state.direction === 1 ? 'ascending' : 'descending') : 'none');
      b.lastChild.textContent = current ? (state.direction === 1 ? '↑' : '↓') : '↕';
    }
    root.querySelector('.enemy-caption span').textContent = mode ? mode.name + ' stats · First scheduled wave or summon source' :
      'Base stats · First scheduled wave by gamemode';
    root.querySelector('.enemy-caption strong').textContent = rows.length + ' / ' + records.length;
    empty.hidden = !!rows.length;
    table.hidden = !rows.length;
    table.tBodies[0].innerHTML = rows.map(({e, detail, links, hp, speed, cash: reward}) =>
      '<tr><th scope="row">' + enemyIdentity(e, detail) + '</th><td data-stat="HP">' + fmt(hp) +
      (e.shield ? '<small class="shield">+' + fmt(e.shield) + ' shield</small>' : '') + '</td>' +
      '<td data-stat="Speed">' + fmt(speed) + '</td><td data-stat="Cash">' + cash(reward) +
      '</td><td><div class="first-waves">' + links + '</div></td></tr>').join('');
  }
  input.oninput = () => { state.query = input.value; refresh(); };
  select.onchange = () => { state.type = select.value; refresh(); };
  for (const b of root.querySelectorAll('[data-mode]')) b.onclick = () => {
    state.mode = b.dataset.mode;
    if (state.sort === 'wave') state.direction = 1;
    refresh();
  };
  for (const b of table.querySelectorAll('button')) b.onclick = () => {
    const next = b.dataset.sort;
    state.direction = state.sort === next ? -state.direction : ['wave','name'].includes(next) ? 1 : -1;
    state.sort = next;
    refresh();
  };
  empty.querySelector('button').onclick = () => {
    state.mode = state.query = state.type = input.value = select.value = '';
    refresh();
    input.focus();
  };
  refresh(false);
}

function bossProfile(e) {
  const phaseNames = e.phases.slice(1).map(([name]) => name.split(' · '));
  const waves = direct.get(e).map(mode => {
    const links = appearances(e, mode).map(({number}) => {
      const group = mode.waves[number - 1].groups.find(g => g.name === e.name);
      const hp = encounterStats(e, mode).hp * (group.mults?.HP ?? 1);
      return modeLink(mode, number, 'Wave ' + number + ' · ' + fmt(hp) + ' HP');
    });
    return '<div class="boss-schedule ' + mode.id + '"><strong>' + mode.name + '</strong><div>' +
      links.join('') + '</div></div>';
  }).join('');
  return '<article class="boss-profile ' + e.id + '"><a href="/enemies/' + e.id +
    '/" class="boss-hero">' + enemyArt(e) + '<div><h2>' + e.name + '</h2><strong>' +
    fmt(e.hp) + ' <small>base HP</small></strong><span>' + fmt(e.speed) + ' speed · ' +
    cash(e.cash) + ' base cash</span></div></a>' +
    '<div class="boss-body"><p>' + e.about + '</p><div class="phase-strip">' +
    phaseNames.map(([hp, title]) => '<span><b>' + hp + '</b> ' + title + '</span>').join('') +
    '</div>' + waves + (e.related?.length ? '<div class="boss-allies"><strong>Reinforcements</strong><br>' +
      e.related.map(enemyAnchor).join(' · ') + '</div>' : '') + '<a class="boss-more" href="/enemies/' + e.id +
    '/">View ' + e.name + ' phases and abilities →</a></div></article>';
}

function bossDirectory(root) {
  const main = enemyList.filter(e => e.size === 'Boss');
  const schedules = modeList.map(mode => {
    const encounters = mode.waves.flatMap((wave, i) => wave.groups.filter(g =>
      g.traits?.includes('Boss') && enemyByName.get(g.name).size !== 'Boss').map(group => {
      const enemy = enemyByName.get(group.name);
      const extra = group.traits.filter(t => t !== 'Boss');
      if (group.mults?.HP) extra.push('HP ×' + fmt(group.mults.HP));
      return '<li>' + modeLink(mode, i + 1, 'Wave ' + (i + 1)) + '<a href="/enemies/' + enemy.id +
        '/">' + enemyArt(enemy) + '<span>' + enemy.name + (group.count > 1 ? ' ×' + group.count : '') +
        (extra.length ? '<small>' + extra.join(' · ') + '</small>' : '') + '</span></a></li>';
    }));
    return encounters.length ? '<section class="' + mode.id + '"><h3>' + modeAnchor(mode) +
      '</h3><ul>' + encounters.join('') + '</ul></section>' : '';
  });
  root.insertAdjacentHTML('beforeend', '<div class="boss-profiles">' + main.map(bossProfile).join('') +
    '</div><p class="fine">Wave HP includes gamemode and wave changes, before party scaling or modifiers. Tutorial skips the Executioner’s abilities and phases.</p>' +
    titleBlock('Wave bosses', '<p>These enemies gain the Boss attribute on the listed waves. Select a wave for its full spawn schedule.</p>' +
      '<div class="boss-waves">' + schedules.join('') + '</div>'));
}

function enemyIndex(root, bosses) {
  root.innerHTML = '<div class="page-tabs" role="navigation" aria-label="Enemy pages">' +
    ['Enemies', 'Bosses'].map((name,i) => '<a href="/' + name.toLowerCase() + '/"' +
      (Boolean(i) === bosses ? ' aria-current="page"' : '') + '>' + name + '</a>').join('') + '</div>';
  if (bosses) bossDirectory(root);
  else enemyDirectory(root);
}

function journalGuide() {
  const rewards = [...new Set(enemyList.map(e => e.journal))].sort((a,b) => b-a);
  return '<p>Discover enemies to fill the in-game journal. The <a href="/achievements/">Field Notes and Know Your Enemy achievements</a> require 10 and 25 discoveries respectively.</p>' +
    titleBlock('Enemy discovery rewards', '<p>Select an enemy to find its waves or the enemy that summons it.</p>' +
      rewards.map(n => '<div class="journal-row"><strong>' + tokenText(n) + '</strong><div>' +
        enemyList.filter(e => e.journal === n).map(e => enemyAnchor(e.name)).join(' · ') + '</div></div>').join(''));
}

function skinGuide() {
  const galleries = towerList.flatMap(t => Object.entries(skinRenders[t.id] || {}).flatMap(([skin, renders]) => {
    const levels = t.levels.filter(level => renders[level]);
    if (!levels.length) return [];
    return titleBlock('<a href="/towers/' + t.id + '/gallery/">' + t.name + ' · ' + skin + '</a>',
      '<div class="skin-line">' + levels.map(level => '<a href="' + renders[level] + '"><img loading="lazy" src="' +
        renders[level] + '" alt="' + t.name + ' ' + skin + ' level ' + level + '">Lv. ' + level + '</a>').join('') + '</div>');
  }));
  return '<p>Compare tower skins across upgrade levels. Select an image for the full render or a tower name for its gallery.</p>' + galleries.join('');
}

function resistanceList(label, values) {
  if (!values) return '';
  const rows = Object.entries(values).sort((a,b) => a[1] - b[1]).map(([name,value]) => {
    const state = value < 0 ? 'weak' : value === 1 ? 'immune' : 'regular';
    const note = state === 'weak' ? 'Weak' : state === 'immune' ? 'Immune' : '';
    return '<div class="' + state + '" style="--amount:' + Math.min(Math.abs(value) * 100, 100) + '%">' +
      '<dt>' + name + '</dt><dd>' + (note ? '<small>' + note + '</small> ' : '') +
      fmt(value * 100) + '%</dd></div>';
  });
  return '<section><h2>' + label + '</h2><dl class="resist-list">' + rows.join('') + '</dl></section>';
}

function enemyPage(root, e) {
  const stats = [['Base HP', fmt(e.hp)], ['Speed', fmt(e.speed)], ['Size', e.size]];
  if (e.shield) stats.push(['Shield',fmt(e.shield)]);
  if (e.traits) stats.push(['Attributes',e.traits.join(', ')]);
  stats.push(['Base cash',cash(e.cash)], ['Journal',tokenText(e.journal)]);
  const scheduled = direct.get(e);
  let body = '<h2>Abilities & behavior</h2>' + (enemyNotes[e.id] ? '<strong class="enemy-note">' + enemyNotes[e.id] + '</strong>' : '') + '<p>' + e.about + '</p>';
  if (e.phases) body += titleBlock('Phases', '<ol class="phases">' + e.phases.map(([title,desc]) =>
    '<li><strong>' + title + '</strong><p>' + desc + '</p></li>').join('') + '</ol>');
  if (e.attack) body += titleBlock('Tower attack', factList(Object.entries(e.attack).map(([k,v]) =>
    [k,fmt(v) + (['Stun','Cooldown'].includes(k) ? 's' : '')])));
  if (e.damage || e.effects) body += '<div class="resist">' +
    resistanceList('Damage resistance', e.damage) + resistanceList('Effect resistance', e.effects) + '</div>';
  const from = parents(e);
  if (from.length) body += titleBlock('Can appear through', '<p>' + from.map(p => enemyAnchor(p.name)).join(' · ') + '</p>');
  if (e.related) body += titleBlock('Related enemies', '<p>' + e.related.map(enemyAnchor).join(' · ') + '</p>');
  const rounds = scheduled.map(mode => {
    const events = appearances(e,mode);
    const waveLinks = events.map(w => modeAnchor(mode,w.number, w.number + (w.boss ? ' ★' : ''))).join('');
    return '<div class="mode-waves"><strong>' + modeAnchor(mode) + '</strong><div>' + waveLinks + '</div></div>';
  }).join('');
  const marked = scheduled.some(mode => appearances(e, mode).some(w => w.boss));
  body += titleBlock('Wave appearances', rounds ? rounds + (marked ? '<p class="fine">★ Boss attribute on this wave.</p>' : '') :
    '<p>No direct spawns in the current wave schedules.</p>');
  const changes = scheduled.filter(m => m.overrides?.[e.name]);
  if (changes.length) body += titleBlock('Gamemode changes', changes.map(mode => {
    const o = mode.overrides[e.name];
    const fields = [fmt(o.HP) + ' HP'];
    if (o.Speed != null) fields.push(fmt(o.Speed) + ' speed');
    if (o.Reward != null) fields.push(cash(o.Reward) + ' base cash');
    if (o.DamageResistances) fields.push(fmt(o.DamageResistances.Bullet * 100) + '% bullet resistance');
    if (mode.id === 'tutorial') fields.push('Weak variant without special abilities or resistances');
    return '<p>' + modeAnchor(mode) + ' · ' + fields.join(' · ') + '</p>';
  }).join(''));
  const sidebar = '<aside class="guide-info"><div class="guide-art ' + encounterIcon(e) + '-art">' +
    enemyArt(e) + '</div>' + factList(stats) + '</aside>';
  root.innerHTML = '<div class="guide-layout enemy-article">' + sidebar +
    '<div class="guide-copy">' + body + '</div></div>' +
    '<p class="fine">Base stats can change with the gamemode, wave, party size and modifiers.</p>';
}

function modeIndex(root) {
  root.innerHTML = '<p>Each gamemode has its own wave schedule and rewards. Difficulty is a property of the map.</p>' +
    '<div class="mode-index">' + modeList.map(mode => {
      const boss = finalBoss(mode);
      return '<a class="mode-entry ' + mode.id + '" href="/gamemodes/' + mode.id + '/">' +
        '<span class="guide-art">' + enemyArt(boss) + '</span><span class="mode-summary">' +
        '<strong>' + mode.name + '</strong><span>' + mode.waves.length + ' waves · ' +
        fmt(mode.base) + ' base HP</span><small>Final boss · ' + boss.name + '</small></span>' +
        '<span class="mode-loot">' + tokenText(mode.tokens) + '<span>' + fmt(mode.xp) + ' XP</span></span></a>';
    }).join('') + '</div><p class="fine">Rewards shown are base victory rewards before bonuses and modifiers.</p>';
}

function finalBoss(mode) {
  return enemyByName.get(mode.waves.at(-1).groups.find(g => enemyByName.get(g.name).size === 'Boss').name);
}

function waveLinks(mode, selected) {
  return '<div class="wave-picker" role="navigation" aria-label="Select a wave">' + mode.waves.map((w,i) => {
    const boss = w.groups.some(g => g.traits?.includes('Boss') || enemyByName.get(g.name).size === 'Boss');
    return '<a href="/gamemodes/' + mode.id + '/' + (i+1) + '/"' +
      (selected === i+1 ? ' aria-current="page"' : '') + (boss ? ' class="boss-wave"' : '') +
      ' aria-label="Wave ' + (i+1) + (boss ? ', boss wave' : '') + '">' + (i+1) + '</a>';
  }).join('') + '</div>';
}

function modePage(root, mode, waveNumber) {
  const boss = finalBoss(mode);
  const countWaves = mode.waves.length;
  const reward = [['Waves',countWaves],['Base HP',fmt(mode.base)],
    ['Victory',tokenText(mode.tokens)],['Experience',fmt(mode.xp) + ' XP']];
  if (mode.core) reward.push(['Core', mode.core]);
  if (mode.speedrun) reward.push(['Speedrun',mode.speedrun / 60 + ' min']);
  if (mode.id !== 'tutorial') reward.push(['Party sizes','1–' + mode.party.length]);
  if (mode.props) reward.push(['Prop cost','×' + mode.props]);
  const roster = enemyList.filter(e => direct.get(e).includes(mode));
  const firstWave = e => appearances(e,mode)[0].number;
  roster.sort((a,b) => firstWave(a) - firstWave(b));
  const intro = '<div class="mode-tabs" role="navigation" aria-label="Gamemodes">' +
    modeList.map(m => '<a class="' + m.id + '" href="/gamemodes/' + m.id + '/"' +
      (m === mode ? ' aria-current="page"' : '') + '>' + m.name + '</a>').join('') + '</div>' +
    '<div class="mode-banner"><a class="mode-boss" href="/enemies/' + boss.id + '/">' +
    enemyArt(boss) + '<span>Final boss<strong>' + boss.name + '</strong></span></a>' + factList(reward) + '</div>' +
    '<p>' + mode.about + '</p>';
  const extra = (mode.id === 'tutorial' ? titleBlock('Starting loadout','<p><a href="/towers/striker/">Striker</a> · $600 starting cash</p>') :
    titleBlock('Party scaling',guideTable('Party scaling',['Players','Starting cash','Tower limit','Enemy HP','Bonus pool'],
      mode.party.map(([start,limit,health,pool],i)=>[i+1,cash(start),limit,'×'+health,'×'+pool])))) +
    titleBlock('First appearances','<div class="mode-roster">' + roster.map(e =>
      '<div>' + enemyAnchor(e.name) + modeAnchor(mode,firstWave(e),'Wave ' + firstWave(e)) + '</div>').join('') + '</div>');
  const w = mode.waves[waveNumber-1];
  const count = w.groups.reduce((n,g) => n + g.count,0);
  const groups = [...w.groups].sort((a,b) => (a.delay || 0) - (b.delay || 0)).map(g => {
    const changes = [...(g.traits || [])];
    if (g.mults) for (const [k,v] of Object.entries(g.mults)) changes.push(k + ' ×' + v);
    return [enemyAnchor(g.name),g.count,(g.delay ?? 0)+'s',g.count > 1 ? g.interval+'s' : '—',changes.join(' · ') || ''];
  });
  const first = roster.filter(e => firstWave(e) === waveNumber);
  const previous = waveNumber > 1 ? modeAnchor(mode,waveNumber-1,'‹ Previous') : '<span>‹ Previous</span>';
  const next = waveNumber < countWaves ? modeAnchor(mode,waveNumber+1,'Next ›') : '<span>Next ›</span>';
  const schedule = '<section class="guide-section wave-guide"><h2>' + mode.name + ' waves</h2>' +
    '<div class="wave-controls">' + previous + '<h3 tabindex="-1">Wave ' + waveNumber + ' / ' + countWaves + '</h3>' + next + '</div>' +
    '<div class="wave-track" aria-hidden="true"><div style="width:' + waveNumber/countWaves*100 + '%"></div></div>' +
    '<details class="jump-wave"' + (waveNumber === 1 ? ' open' : '') + '><summary>Jump to wave</summary>' +
    waveLinks(mode,waveNumber) + '<p class="fine">Gold numbers mark boss waves.</p></details>' +
    '<div class="wave-info"><span>' + count + (count === 1 ? ' enemy' : ' enemies') + '</span><span>' +
    (w.clear ? 'Clear all enemies' : w.time + 's timer') + '</span><span>Base bonus ' + cash(w.bonus) +
    '</span>' + (waveNumber < countWaves && w.skip < w.time ? '<span>Skip vote after ' + w.skip + 's</span>' : '') + '</div>' +
    (first.length ? '<p class="wave-debut">New this wave · ' + first.map(e => enemyAnchor(e.name)).join(' · ') + '</p>' : '') +
    guideTable('Spawn groups',['Enemy','Count','Delay','Interval','Wave changes'], groups) +
    '<p class="fine">Counts exclude summons and modifiers. Delays start at the beginning of the wave. The bonus pool is split between players.</p></section>';
  const challenges = mode.challenges ? titleBlock('Trial variants',
    '<p class="fine">Variants change the match rules. Availability depends on the map.</p>' +
    '<div class="trials">' + mode.challenges.map(t => '<div><strong>' + t.name + '</strong><p>' +
      t.description + '</p>' + (t.restricted ? '<small>Restricted to hidden maps</small>' : '') + '</div>').join('') + '</div>') : '';
  const milestones = titleBlock('Defeat rewards',
    '<p>Rewards between these waves scale gradually from one checkpoint to the next.</p>' +
    guideTable('Base defeat rewards',['Wave','Tokens','XP'],mode.checkpoints.map(r=>r.map(fmt))));
  root.innerHTML = '<div class="mode-page ' + mode.id + '">' + intro + schedule + extra + challenges + milestones +
    '<p class="fine">Victory rewards are listed before bonuses and modifiers.' +
    (mode.speedrun ? ' Winning within 10 minutes adds a 10% speedrun bonus.' : '') + '</p></div>';
  root.querySelector('.wave-picker [aria-current]').addEventListener('click', event => {
    event.stopPropagation();
    event.preventDefault();
  });
}

function unitGuide() {
  const { groups, levels } = towerList.find(tower => tower.id === 'assault-outpost');
  const counts = groups['Units per cycle'];
  const roster = levels.map((level, i) => {
    const units = Object.keys(counts).filter(name => counts[name][i]);
    return ['Lv. ' + level, groups.Deployment['Cycle duration'][i] + 's',
      units.map(name => counts[name][i] + ' × ' + name).join('<br>'),
      fmt(groups.Deployment['Unit HP per cycle'][i])];
  });
  const rows = Object.entries(counts).flatMap(([name, count]) =>
    levels.flatMap((level, i) => {
      if (!count[i]) return [];
      const stats = groups[name];
      const stat = key => formatStat(key, stats[key]?.[i]);
      return [[name, level, stat('HP'), stat('Speed'), stat('Shot damage'), stat('Shot cooldown'), stat('Range')]];
    }));
  const v = groups.Vanguard;
  const max = levels.length - 1;
  return '<p><a href="/towers/assault-outpost/">Assault Outpost</a> sends vehicles and infantry along the path toward incoming enemies. The outpost level determines which units deploy and how strong they are.</p>' +
    titleBlock('Deployment cycles', guideTable('Deployment cycles', ['Level', 'Cycle', 'Units deployed', 'Total HP'], roster) +
      '<p class="fine">Each unit type starts two seconds after the previous type. Repeated units of the same type deploy at even intervals. Total HP excludes shields and Vanguard.</p>') +
    titleBlock('Unit stats by outpost level', guideTable('Unit stats', ['Unit', 'Level', 'HP', 'Speed', 'Shot damage', 'Cooldown', 'Range'], rows) +
      '<p class="fine">Shot damage covers the primary weapon. Both tanks also fire shells, and the Elite Tank adds rocket salvos. See <a href="/towers/assault-outpost/">Assault Outpost</a> for splash damage and weapon cooldowns.</p>') +
    titleBlock('Vanguard', '<p>At level ' + levels[max] + ', press <strong>F</strong> to buy a Vanguard for ' +
      cash(v.Price[max]) + ' or take control of the one your outpost already has. Vanguard has ' + fmt(v.HP[max]) +
      ' HP and a ' + v.Cooldown[max] + '-second cooldown. It deploys separately from the regular cycle.</p>');
}

function masteryGuide() {
  const towers = towerList.filter(t => t.mastery).sort((a, b) => a.tokens - b.tokens);
  const rows = towers.map(({ id, name, mastery: { start, stages } }) => [
    '<a href="/towers/' + id + '/">' + name + '</a>',
    start.Modules + ' Modules<br>' + tokenText(start.Tokens),
    ...stages.map(([levels, stat, bonus]) => 'Lv. ' + levels + '<br>' + stat + ' ' + bonus)
  ]);
  return '<p>Mastery improves a tower across matches. Each stage adds a bonus over several levels. Earlier bonuses carry over when the next stage begins.</p>' +
    titleBlock('Tower progression', guideTable('Mastery by tower',
      ['Tower', 'First upgrade', 'Stage 1', 'Stage 2', 'Stage 3'], rows) +
      '<p class="fine">Costs cover the upgrade from level 1 to 2. Percentages show the total gain across each stage. A lower cooldown means less time between attacks or deployments.</p>') +
    titleBlock('How bonuses add up', '<p>At Mastery level 7, <a href="/towers/striker/">Striker</a> has gained 20% damage. At level 12 it keeps that damage and gains 10% range. At level 16 its cooldown is also 25% shorter.</p>');
}

function mapGuide() {
  const maps = [
    ['Scorched Desert', 'Easy', 178, 'scorched-desert', 'A winding path through dunes, cacti and wooden fences.'],
    ['Pinewood Isles', 'Normal', 195, 'pinewood-isles', 'Wooden bridges connect pine-covered islands across the river.']
  ];
  return '<p>Difficulty describes the map. The <a href="/gamemodes/">gamemode</a> determines which enemies appear in each <a href="/waves/">wave</a>.</p>' +
    guideTable('Map comparison', ['Map', 'Difficulty', 'Path length'],
      maps.map(([name, difficulty, length]) => [name, difficulty, length + ' studs'])) +
    titleBlock('Map previews', '<div class="gallery-view">' + maps.map(([name, , , id, alt]) =>
      '<figure><a href="/assets/maps/' + id + '.png"><img style="display:block;width:100%;height:auto" src="/assets/maps/' +
      id + '.png" width="420" height="236" alt="' + alt + '"></a><figcaption>' + name + '</figcaption></figure>'
    ).join('') + '</div>');
}

function achievementGuide() {
  const groups = {
    'Casual': [
      ["Head Hunter","Beat Casual.",100],
      ["Clean Sweep","Beat Casual without taking base damage.",150],
      ["One Man Army","Beat Casual solo.",200,"Starter Core"],
      ["Back to Basics","Beat Casual using only Strikers as a team.",300,"Intermediate Core"],
    ],
    'Standard': [
      ["Castle Crasher","Beat Standard.",250,"Starter Core"],
      ["On a Budget","Beat Standard with no Factories on the team.",400,"Intermediate Core"],
      ["Lone Wolf","Beat Standard solo.",600,"Lone Wolf nametag"],
      ["Untouchable","Beat Standard without taking base damage.",500,"Untouchable nametag"],
    ],
    'Trial': [
      ["Against the Odds","Win a Trial.",350,"Intermediate Core"],
      ["Three of a Kind","Win a Trial with a team of three.",300],
      ["Last Man Standing","Win a Trial solo.",750,"Overclocked Core"],
    ],
    'Any mode': [
      ["On the Clock","Earn the speedrun bonus in any mode.",250],
    ],
    'Progress milestones': [
      ["Field Notes","Discover 10 enemies in the journal.",100],
      ["Know Your Enemy","Discover 25 enemies in the journal.",250,"Starter Core"],
      ["Full Loadout","Own 5 different towers.",250],
      ["Groundwork","Place 100 towers across matches.",200],
      ["Fortress","Place 500 towers across matches.",400,"Intermediate Core"],
      ["Crowd Control","Defeat 1,000 enemies as a team.",200],
      ["War of Attrition","Defeat 10,000 enemies as a team.",500,"Intermediate Core"],
      ["Regular","Win 10 matches.",300],
      ["Battle Tested","Win 50 matches.",750,"Overclocked Core"],
      ["Overlord","Win 100 matches.",1500,"Overlord nametag"],
    ],
  };
  const all = Object.values(groups).flat();
  return '<p>Complete all ' + all.length + ' achievements to earn ' +
    tokenText(all.reduce((sum, row) => sum + row[2], 0)) +
    ', 10 <a href="/cores/">Cores</a> and 3 nametags. Each reward can be claimed once.</p>' +
    Object.entries(groups).map(([group, rows]) => titleBlock(group,
      '<div class="trials">' + rows.map(([name, goal, tokens, extra]) =>
        '<div><strong>' + name + '</strong><p>' + goal + '</p><small>' + tokenText(tokens) +
        (extra ? ' · ' + extra : '') + '</small></div>').join('') + '</div>')).join('');
}

function coreGuide() {
  const cores = [
    ['Starter', 'Common', 3, 'casual', 'Castle Crasher, One Man Army, Know Your Enemy',
      [['striker', '4–12'], ['survivalist', '4–12'], ['anarchist', '4–12']]],
    ['Intermediate', 'Common', 5, 'standard', 'Against the Odds, Back to Basics, On a Budget, Fortress, War of Attrition',
      [['cryotech', '4–12'], ['factory', '4–12']]],
    ['Overclocked', 'Rare', 7, null, 'Last Man Standing, Battle Tested',
      [['factory', '8–18'], ['anarchist', '8–22'], ['assault-outpost', '8–22']]]
  ];
  return '<p>Cores contain tower Modules used for <a href="/mastery/">Mastery</a>. A single tower can receive Modules from more than one Core. For example, Factory Modules appear in both Intermediate and Overclocked Cores.</p>' +
    titleBlock('Where to get Cores', guideTable('Core rewards', ['Core', 'Rarity', 'Victory', 'Daily reward'],
      cores.map(([name, rarity, day, mode]) => [name, rarity, mode ? modeAnchor(modeList.find(m => m.id === mode)) : '—', 'Day ' + day]))) +
    titleBlock('Daily rewards', '<p>A full seven-day cycle gives 925 Tokens and one of each Core before bonuses.</p>' +
      guideTable('Daily rewards', ['Day', 'Tokens', 'Core'], [50, 75, 100, 125, 150, 175, 250].map((tokens, i) =>
        [i + 1, tokens, cores.find(core => core[2] === i + 1)?.[0] || '—'])) +
      '<p class="fine">Daily rewards become available 24 hours after each claim. After 48 hours without a claim, the cycle resets to day 1.</p>') +
    cores.map(([name, , , , achievements, drops]) => titleBlock(name + ' Core',
      '<p>Achievement rewards include this Core for completing ' + achievements + '.</p>' +
      guideTable(name + ' Core drops', ['Tower', 'Modules per drop'], drops.map(([id, amount]) =>
        ['<a href="/towers/' + id + '/">' + label('towers/' + id) + '</a>', amount])))).join('') +
    '<p class="fine">The tables cover released towers. Orbital Striker is listed in the Overclocked Core configuration but remains unreleased.</p>';
}

function modifierGuide() {
  const modifiers = [
    ["Lifespan","Towers expire after 60 seconds. Selling them gives no cash.",44],
    ["Fragile","The base has 1 HP and can't be healed.",42],
    ["Frail","Towers have 1 HP.",40],
    ["Mutagen","Enemies spawn with more HP each wave.",34],
    ["Cloaked","From wave 5 onward, all enemies are Hidden.",28],
    ["Lowtech","Towers max out at a lower level.",28],
    ["Inflation","Placing and upgrading towers costs 50% more.",27],
    ["Immunity","Enemies ignore status effects.",22],
    ["Stream","Enemy groups in the same wave can spawn at the same time.",22],
    ["Regen","Enemies recover 10% of their maximum HP every 2 seconds.",21],
    ["Pillage","Enemies that reach the base deal half damage to it, destroy a random tower, and hurt all players.",20],
    ["Haste","Enemies move 25% faster.",18],
    ["Crossroads","Enemies spawn on every path unless restricted to a single path.",18],
    ["Legion","More enemies spawn in each wave.",17],
    ["Fortified","Enemies spawn with extra shield.",17],
    ["Fog","Hides enemy HP, speed, and damage numbers shown on enemies.",5],
    ["Timelapse","Game speed is locked at 3x.",-10],
    ["Bounty","Damaging enemies earns more cash.",-10],
    ["Overflow","Removes tower placement limits.",-12],
  ];
  return '<p>Modifiers change the rules of a match. The percentages below apply to final rewards. Availability and values can vary by match.</p>' +
    '<div class="trials">' + modifiers.map(([name, effect, bonus]) =>
      '<div><strong>' + name + '</strong><p>' + effect + '</p><small>' +
      (bonus > 0 ? '+' : '') + bonus + '% Final Rewards</small></div>').join('') + '</div>';
}

function renderGuide(root, key, wave) {
  root.replaceChildren();
  const entry = encounterPages.get(key);
  if (key === 'categories') {
    const links = items => '<div class="article-index">' + items.join('') + '</div>';
    root.innerHTML = titleBlock('Towers', links(towerList.map(t => '<a href="/towers/' + t.id + '/">' + t.name + '</a>'))) +
      titleBlock('Enemies and bosses', links(enemyList.map(e => enemyAnchor(e.name)))) +
      titleBlock('Gamemodes', links(modeList.map(m => modeAnchor(m))));
  }
  else if (key === 'skins') root.innerHTML = skinGuide();
  else if (key === 'journal') root.innerHTML = journalGuide();
  else if (key === 'achievements') root.innerHTML = achievementGuide();
  else if (key === 'cores') root.innerHTML = coreGuide();
  else if (key === 'modifiers') root.innerHTML = modifierGuide();
  else if (key === 'maps') root.innerHTML = mapGuide();
  else if (key === 'mastery') root.innerHTML = masteryGuide();
  else if (key === 'units') root.innerHTML = unitGuide();
  else if (key === 'enemies' || key === 'bosses') enemyIndex(root,key === 'bosses');
  else if (key === 'gamemodes') modeIndex(root);
  else if (key === 'waves') {
    root.innerHTML = '<p>Choose a wave to see its spawn order, timing and rewards. Gold numbers mark boss waves.</p>' +
      modeList.map(m => titleBlock(modeAnchor(m) + ' · ' + m.waves.length + ' waves',waveLinks(m))).join('');
  }
  else if (entry?.waves) modePage(root, entry, wave || 1);
  else if (entry) enemyPage(root, entry);
}
