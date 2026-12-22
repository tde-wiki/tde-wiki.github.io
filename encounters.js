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

function enemyClass(enemy) {
  if (enemy.size === 'Boss') return 'Bosses';
  if (direct.get(enemy).length) return 'Wave enemies';
  if (parents(enemy).length) return 'Summons and transformations';
  return 'Other enemies';
}

function enemyCard(enemy) {
  return '<a class="foe-card" href="/enemies/' + enemy.id + '/">' +
    '<span class="guide-art ' + encounterIcon(enemy) + '-art">' + enemyArt(enemy) + '</span>' +
    '<span><strong>' + enemy.name + '</strong><small>' + fmt(enemy.hp) + ' HP · ' +
    fmt(enemy.speed) + ' speed</small></span></a>';
}

function enemyIndex(root, bosses) {
  const tabs = '<div class="page-tabs" role="navigation" aria-label="Enemy pages">' +
    ['Enemies', 'Bosses'].map((name,i) => '<a href="/' + name.toLowerCase() + '/"' +
      (Boolean(i) === bosses ? ' aria-current="page"' : '') + '>' + name + '</a>').join('') + '</div>';
  if (bosses) {
    const leaders = enemyList.filter(e => e.size !== 'Boss' &&
      direct.get(e).some(m => appearances(e,m).some(a => a.boss)));
    root.innerHTML = tabs + '<div class="boss-list">' +
      enemyList.filter(e => e.size === 'Boss').map(e => '<a class="boss-entry" href="/enemies/' + e.id +
      '/"><span class="guide-art boss-art">' + enemyArt(e) + '</span><strong>' + e.name + '</strong>' +
      '<span>' + fmt(e.hp) + ' base HP</span><small>' +
      (direct.get(e).map(m => m.name).join(' · ') || 'No scheduled waves') + '</small></a>').join('') +
      '</div>' + titleBlock('Wave bosses', '<p>These enemies have the Boss attribute on specific waves.</p>' +
        '<div class="foe-grid">' + leaders.map(enemyCard).join('') + '</div>');
    return;
  }
  root.innerHTML = tabs + '<div class="foe-filters"><input type="search" placeholder="Find an enemy" aria-label="Find an enemy">' +
    '<select aria-label="Filter by scheduled waves"><option value="">All enemies</option>' +
    modeList.map(m => '<option value="' + m.id + '">' + m.name + ' waves</option>').join('') +
    '</select><span aria-live="polite"></span></div><div class="foe-results"></div>';
  const search = root.querySelector('input');
  const select = root.querySelector('select');
  function filter() {
    const query = search.value.toLowerCase().trim().replaceAll('’', "'");
    const entries = enemyList.filter(e => e.name.toLowerCase().includes(query) &&
      (!select.value || direct.get(e).some(m => m.id === select.value)));
    root.querySelector('.foe-filters span').textContent = entries.length + ' / ' + enemyList.length;
    const sections = ['Wave enemies', 'Bosses', 'Summons and transformations', 'Other enemies'];
    root.querySelector('.foe-results').innerHTML = sections.map(group => {
      const match = entries.filter(e => enemyClass(e) === group);
      return match.length ? titleBlock(group, '<div class="foe-grid">' +
        match.map(enemyCard).join('') + '</div>') : '';
    }).join('') || '<p>No matching enemies.</p>';
  }
  search.addEventListener('input', filter);
  select.addEventListener('change', filter);
  filter();
}

function resistanceList(label, values) {
  return values ? titleBlock(label, factList(Object.entries(values).map(([name,value]) =>
    [name, fmt(value * 100) + '%']))) : '';
}

function enemyPage(root, e) {
  const stats = [['Base HP', fmt(e.hp)], ['Speed', fmt(e.speed)], ['Size', e.size]];
  if (e.shield) stats.push(['Shield',fmt(e.shield)]);
  if (e.traits) stats.push(['Attributes',e.traits.join(', ')]);
  stats.push(['Base cash',cash(e.cash)], ['Journal',tokenText(e.journal)]);
  const scheduled = direct.get(e);
  let body = '<h2>Overview</h2><p>' + e.about + '</p>';
  if (e.phases) body += titleBlock('Phases', '<ol class="phases">' + e.phases.map(([title,desc]) =>
    '<li><strong>' + title + '</strong><p>' + desc + '</p></li>').join('') + '</ol>');
  if (e.attack) body += titleBlock('Tower attack', factList(Object.entries(e.attack).map(([k,v]) =>
    [k,fmt(v) + (['Stun','Cooldown'].includes(k) ? 's' : '')])));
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
  root.innerHTML = '<div class="guide-layout">' + sidebar + '<div class="guide-copy">' + body +
    '</div></div><div class="resist">' + resistanceList('Damage resistance',e.damage) +
    resistanceList('Effect resistance',e.effects) + '</div>' +
    '<p class="fine">Base stats can change with the gamemode, wave, party size and modifiers.' +
    (e.damage || e.effects ? ' Negative resistance indicates a weakness.' : '') + '</p>';
}

function modeIndex(root) {
  root.innerHTML = '<p>Each gamemode has its own wave schedule and rewards. Difficulty is a property of the map.</p>' +
    '<div class="mode-index">' + modeList.map(mode => {
      const boss = mode.waves.at(-1).groups.find(g => enemyByName.get(g.name).size === 'Boss');
      return '<a class="mode-entry ' + mode.id + '" href="/gamemodes/' + mode.id + '/">' +
        '<span class="guide-art">' + icon('gamemodes') + '</span><span class="mode-summary">' +
        '<strong>' + mode.name + '</strong><span>' + mode.waves.length + ' waves · ' +
        fmt(mode.base) + ' base HP</span><small>Final boss · ' + boss.name + '</small></span>' +
        '<span class="mode-loot">' + tokenText(mode.tokens) + '<span>' + fmt(mode.xp) + ' XP</span></span></a>';
    }).join('') + '</div><p class="fine">Rewards shown are base victory rewards before bonuses and modifiers.</p>';
}

function modePage(root, mode, waveNumber) {
  const reward = [['Waves',mode.waves.length],['Base HP',fmt(mode.base)],
    ['Victory',tokenText(mode.tokens)],['Experience',fmt(mode.xp) + ' XP']];
  if (mode.core) reward.push(['Core', mode.core]);
  if (mode.speedrun) reward.push(['Speedrun',mode.speedrun / 60 + ' min']);
  if (mode.id === 'trial') reward.push(['Player limit',mode.party.length]);
  if (mode.props) reward.push(['Prop cost','×' + mode.props]);
  const roster = enemyList.filter(e => direct.get(e).includes(mode));
  const firstWave = e => appearances(e,mode)[0].number;
  roster.sort((a,b) => firstWave(a) - firstWave(b));
  const intro = '<div class="guide-layout ' + mode.id + '"><aside class="guide-info">' +
    '<div class="guide-art">' + icon('gamemodes') + '</div>' + factList(reward) + '</aside>' +
    '<div class="guide-copy"><h2>Overview</h2><p>' + mode.about + '</p>' +
    '<p class="fine">Victory rewards are listed before bonuses and modifiers.' +
    (mode.speedrun ? ' Winning within 10 minutes adds a 10% speedrun bonus.' : '') + '</p>' +
    titleBlock('Scheduled enemies','<p class="roster-links">' + roster.map(e => enemyAnchor(e.name)).join(' · ') + '</p>') +
    (mode.id === 'tutorial' ? titleBlock('Starting loadout','<p><a href="/towers/striker/">Striker</a> · $600 starting cash</p>') :
    titleBlock('Party scaling',guideTable('Party scaling',['Players','Starting cash','Tower limit','Enemy HP','Bonus pool'],
      mode.party.map(([start,limit,health,pool],i)=>[i+1,cash(start),limit,'×'+health,'×'+pool])))) + '</div></div>';
  const allWaves = mode.waves.map((w,i) => {
    const boss = w.groups.some(g => g.traits?.includes('Boss') || enemyByName.get(g.name).size === 'Boss');
    return '<a href="/gamemodes/' + mode.id + '/' + (i+1) + '/"' +
      (waveNumber === i+1 ? ' aria-current="page"' : '') + (boss ? ' class="boss-wave"' : '') +
      ' aria-label="Wave ' + (i+1) + (boss ? ', boss wave' : '') + '">' + (i+1) + '</a>';
  }).join('');
  const w = mode.waves[waveNumber-1];
  const count = w.groups.reduce((n,g) => n + g.count,0);
  const groups = [...w.groups].sort((a,b) => (a.delay || 0) - (b.delay || 0)).map(g => {
    const changes = [...(g.traits || [])];
    if (g.mults) for (const [k,v] of Object.entries(g.mults)) changes.push(k + ' ×' + v);
    return [enemyAnchor(g.name),g.count,(g.delay ?? 0)+'s',g.count > 1 ? g.interval+'s' : '—',changes.join(' · ') || ''];
  });
  const schedule = '<section class="guide-section wave-guide"><h2>Waves</h2>' +
    '<div class="wave-picker" role="navigation" aria-label="Select a wave">' + allWaves + '</div>' +
    '<p class="fine">Gold numbers mark boss waves. Counts exclude summons and modifiers.</p>' +
    '<h3 tabindex="-1">Wave ' + waveNumber + '</h3><div class="wave-info"><span>' + count +
    ' enemies</span><span>' + (w.clear ? 'Clear all enemies' : w.time + 's timer') + '</span><span>Base bonus ' + cash(w.bonus) +
    '</span>' + (waveNumber < mode.waves.length && w.skip < w.time ? '<span>Skip vote after ' + w.skip + 's</span>' : '') + '</div>' +
    guideTable('Spawn groups',['Enemy','Count','Delay','Interval','Wave changes'], groups) +
    '<p class="fine">Delays start at the beginning of the wave. The bonus pool is split between players.</p></section>';
  const challenges = mode.challenges ? titleBlock('Trial variants',
    '<p class="fine">Variants change the match rules. Availability depends on the map.</p>' +
    '<div class="trials">' + mode.challenges.map(t => '<div><strong>' + t.name + '</strong><p>' +
      t.description + '</p>' + (t.restricted ? '<small>Restricted to hidden maps</small>' : '') + '</div>').join('') + '</div>') : '';
  const milestones = titleBlock('Defeat rewards',
    '<p>Rewards between these waves scale gradually from one checkpoint to the next.</p>' +
    guideTable('Base defeat rewards',['Wave','Tokens','XP'],mode.checkpoints.map(r=>r.map(fmt))));
  root.innerHTML = intro + schedule + challenges + milestones;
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
  if (key === 'achievements') root.innerHTML = achievementGuide();
  else if (key === 'cores') root.innerHTML = coreGuide();
  else if (key === 'modifiers') root.innerHTML = modifierGuide();
  else if (key === 'maps') root.innerHTML = mapGuide();
  else if (key === 'mastery') root.innerHTML = masteryGuide();
  else if (key === 'units') root.innerHTML = unitGuide();
  else if (key === 'enemies' || key === 'bosses') enemyIndex(root,key === 'bosses');
  else if (key === 'gamemodes') modeIndex(root);
  else if (key === 'waves') {
    root.innerHTML = modeList.map(m => titleBlock(modeAnchor(m), '<div class="wave-picker">' +
      m.waves.map((w,i) => modeAnchor(m, i + 1, String(i + 1))).join('') + '</div>')).join('');
  }
  else if (entry?.waves) modePage(root, entry, wave || 1);
  else if (entry) enemyPage(root, entry);
}
