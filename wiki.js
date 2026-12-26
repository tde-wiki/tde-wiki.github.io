'use strict';

const groups = {
  'Towers & Units': ['towers', 'units'],
  'Enemies & Bosses': ['enemies', 'bosses'],
  'Gameplay': ['maps', 'gamemodes', 'waves', 'modifiers'],
  'Progression': ['mastery', 'skins', 'cores', 'achievements'],
};
const icons = {
  towers: 'tower', units: 'units', enemies: 'enemy', bosses: 'boss',
  maps: 'maps', gamemodes: 'gamemodes', waves: 'wave', modifiers: 'modifiers',
  mastery: 'mastery', skins: 'skins', cores: 'core', achievements: 'achievements',
  journal: 'journal', 'towers/compare': 'dps',
};
const categories = Object.values(groups).flat();
const towerPages = new Map(towerList.map(tower => ['towers/' + tower.id, tower]));
const sections = [...categories, 'journal', 'towers/compare', ...towerPages.keys(), ...encounterPages.keys()];
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const input = $('#query');
const results = $('#results');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionChoice = null;
try { motionChoice = localStorage.getItem('tde.motion'); } catch {}
function updateMotion() {
  const enabled = motionChoice === null ? !reducedMotion.matches : motionChoice === 'on';
  document.documentElement.classList.toggle('motion',enabled);
  $('#motion').setAttribute('aria-checked',enabled);
  if (!enabled) document.getAnimations().forEach(animation => animation.cancel());
}
$('#motion').onclick = () => {
  motionChoice = document.documentElement.classList.contains('motion') ? 'off' : 'on';
  try { localStorage.setItem('tde.motion',motionChoice); } catch {}
  updateMotion();
};
reducedMotion.addEventListener('change', updateMotion);
window.addEventListener('storage', event => {
  if (event.key === 'tde.motion' || event.key === null) {
    motionChoice = event.newValue;
    updateMotion();
  }
});
updateMotion();

function label(id) {
  if (id === 'towers/compare') return 'Compare towers';
  if (encounterPages.has(id)) return encounterPages.get(id).name;
  if (towerPages.has(id)) return towerPages.get(id).name;
  return id[0].toUpperCase() + id.slice(1);
}

function titleWithIcon(id) {
  const image = encounterPages.has(id) ? artPath(encounterPages.get(id)) : towerPages.get(id)?.image || '/assets/ui/' + icons[id] + '.png';
  return '<img src="' + image + '" alt="">' + label(id);
}

function link(id) {
  return '<a href="/' + id + '/">' + titleWithIcon(id) + '</a>';
}

function buildNavigation() {
  const menus = Object.entries(groups).map(([group, ids]) => {
    const menuID = 'menu-' + ids[0];
    return '<div class="dropdown">' +
      '<button type="button" aria-expanded="false" aria-controls="' + menuID + '">' +
        group + '<svg class="chevron" aria-hidden="true"><use href="#down"/></svg>' +
      '</button>' +
      '<div class="popup" id="' + menuID + '" hidden>' + ids.map(link).join('') + '</div>' +
    '</div>';
  });
  $('#nav').innerHTML = '<a href="/">Main Page</a>' + menus.join('') + '<a href="/journal/">Journal</a>';

  $('#directory').innerHTML = [...categories, 'journal'].sort().map(link).join('');
}

function renderHome() {
  const bossCount = enemyList.filter(e => e.size === 'Boss').length;
  const featured = [
    ['towers', towerList.length + ' towers', ['anarchist', 'striker', 'sharpshooter']],
    ['enemies', enemyList.length + ' entries', ['demon', 'heavy', 'alchemist']],
    ['bosses', bossCount + ' bosses', ['executioner', 'the-bastion']],
  ];
  const cards = featured.map(([id, count, ids]) => {
    const images = ids.map(slug => id === 'towers' ? towerPages.get('towers/' + slug).image :
      artPath(encounterPages.get('enemies/' + slug)));
    return '<a href="/' + id + '/" class="feature-' + id + '">' +
      '<span class="picture" aria-hidden="true">' + images.map(src => '<img src="' + src + '" alt="">').join('') +
      '</span><span class="caption">' + titleWithIcon(id) + '<small>' + count + '</small></span></a>';
  });
  const topics = {
    'Towers & units': ['towers/compare', 'units', 'skins'],
    'Gameplay': ['gamemodes', 'waves', 'maps', 'modifiers'],
    'Progression': ['mastery', 'cores', 'achievements', 'journal'],
  };
  $('#index').innerHTML = '<p class="wiki-intro">Explore Tower Defense Elite on Roblox. Compare upgrades, check enemy weaknesses and plan your waves.</p>' +
    '<div class="features">' + cards.join('') + '</div><div class="topics">' +
    Object.entries(topics).map(([group, ids]) => '<section><h2>' + group + '</h2>' + ids.map(link).join('') + '</section>').join('') +
    '</div>';
}

function readHistory() {
  try {
    return (localStorage.getItem('tde.recent') || '').split(',').filter(id => sections.includes(id));
  } catch {
    return [];
  }
}
let recent = readHistory();

function showRecent(item) {
  if (item) {
    recent = [item, ...recent.filter(id => id !== item)].slice(0, 6);
    try {
      localStorage.setItem('tde.recent', recent.join(','));
    } catch {
      // The list remains available in memory if storage is disabled.
    }
  }
  $('#recent').innerHTML = recent.length ? recent.map(link).join('') : '<p>No recent pages.</p>';
}

const favoriteKey = 'tde.favorites';
const favoriteMenu = $('#favorites');
const favoriteButton = $('.favorites > button');
let canSave = true;
function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoriteKey) || '[]');
    return saved.filter(page => typeof page?.name === 'string' && typeof page.path === 'string' &&
      /^\/(?:[a-z0-9-]+\/)*$/.test(page.path));
  } catch {
    return [];
  }
}
let favorites = readFavorites();

function showFavorites() {
  const path = location.pathname.replace(/\/index\.html$/, '/');
  const saved = favorites.some(page => page.path === path);
  favoriteButton.classList.toggle('saved', saved);
  favoriteMenu.innerHTML = '<strong>Favorites</strong>';
  function toggle(target) {
    if (favorites.some(page => page.path === target)) {
      favorites = favorites.filter(page => page.path !== target);
    } else {
      favorites.unshift({path, name:$('h1').textContent});
    }
    try {
      localStorage.setItem(favoriteKey, JSON.stringify(favorites));
      canSave = true;
    } catch {
      canSave = false;
    }
    showFavorites();
    (favoriteMenu.querySelector('button') || favoriteButton).focus({preventScroll:true});
  }
  if ($('#missing').hidden) {
    const action = document.createElement('button');
    action.className = 'save-page';
    action.innerHTML = '<svg aria-hidden="true"><use href="#star"/></svg>' +
      (saved ? 'Remove this page' : 'Add this page');
    action.setAttribute('aria-pressed', saved);
    action.onclick = () => toggle(path);
    favoriteMenu.append(action);
  }
  for (const page of favorites) {
    const row = document.createElement('div');
    const a = document.createElement('a');
    a.href = page.path;
    a.textContent = page.name;
    if (page.path === path) a.setAttribute('aria-current','page');
    const remove = document.createElement('button');
    remove.setAttribute('aria-label','Remove ' + page.name + ' from favorites');
    remove.innerHTML = '<svg aria-hidden="true"><use href="#close"/></svg>';
    remove.onclick = () => toggle(page.path);
    row.append(a, remove);
    favoriteMenu.append(row);
  }
  const note = document.createElement('p');
  note.textContent = !canSave ? 'Storage unavailable. Favorites last until you reload.' :
    favorites.length ? 'Saved in this browser.' : 'No favorite pages yet.';
  favoriteMenu.append(note);
}
window.addEventListener('storage', event => {
  if (event.key === favoriteKey || event.key === null) {
    favorites = readFavorites();
    showFavorites();
  }
});

function setMenu(toggle, open) {
  toggle.setAttribute('aria-expanded', open);
  const target = document.getElementById(toggle.getAttribute('aria-controls'));
  if (toggle.id === 'mobile') {
    target.classList.toggle('open', open);
    $('#mobile use').setAttribute('href', open ? '#close' : '#bars');
  } else {
    target.hidden = !open;
  }
}

function dismissMenus(keepNav = false) {
  $$('header button[aria-expanded="true"]').forEach(toggle => {
    if (keepNav && toggle.id === 'mobile') return;
    setMenu(toggle, false);
  });
}

$('header').addEventListener('click', event => {
  const toggle = event.target.closest('button[aria-controls]');
  if (toggle) {
    const open = toggle.getAttribute('aria-expanded') === 'false';
    dismissMenus(!!toggle.closest('nav'));
    setMenu(toggle, open);
  }
});
window.matchMedia('(max-width: 860px)').addEventListener('change', () => dismissMenus());

let active = -1;
function closeSearch() {
  $('#matches').hidden = true;
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
  active = -1;
}
function resetSearch() {
  closeSearch();
  input.value = '';
  $('#clear').hidden = true;
}
// Search terms are lookup hints only. Display names always come from the wiki.
const searchAliases = {
  towers: ['башни', 'turrets'], enemies: ['mobs', 'враги'], bosses: ['боссы'],
  'towers/compare': ['vs', 'comparison', 'сравнение', 'сравнить башни'],
  gamemodes: ['modes', 'режимы'], maps: ['карты'], waves: ['волны'],
  units: ['troops', 'юниты'], mastery: ['мастерство'], skins: ['скины'],
  achievements: ['ачивки', 'достижения'], cores: ['ядра'], journal: ['журнал'],
  modifiers: ['модификаторы'], striker: ['страйкер'], survivalist: ['выживальщик'],
  anarchist: ['анархист', 'molotov'], cryotech: ['криотех', 'freezer', 'ice tower'],
  sharpshooter: ['sniper', 'снайпер', 'шарпшутер'], factory: ['factory calculator', 'economy calculator', 'калькулятор', 'farm', 'ферма', 'фабрика'],
  'assault-outpost': ['outpost', 'barracks', 'аванпост', 'казарма'],
  'orbital-striker': ['orbital', 'орбитальный страйкер'], 'ashen-reaper': ['жнец'],
  'the-bastion': ['бастион'], executioner: ['палач'],
};
function normalizeSearch(value) {
  return String(value).toLowerCase().replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/[’']/g, '').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();
}

function searchRecord(id) {
  const tower = towerPages.get(id);
  const entry = encounterPages.get(id);
  const key = tower?.id || entry?.id || id;
  const aliases = (searchAliases[key] || []).map(normalizeSearch);
  const terms = [];
  let kind = 'Guide';
  if (tower) {
    kind = 'Tower';
    terms.push(tower.role, tower.category, tower.description, tower.gameDescription);
    if (tower.tokens != null) terms.push(tower.tokens + ' Tokens');
    for (const [group, rows] of Object.entries(tower.groups)) {
      terms.push(group);
      for (const [stat, values] of Object.entries(rows)) {
        const listed = [...new Set(values.filter(v => v != null))];
        if (stat === 'Detection unlock') terms.push('Hidden detection', 'HD');
        for (const v of listed) terms.push(stat + ' ' + v);
      }
    }
  } else if (entry?.waves) {
    kind = 'Gamemode';
    terms.push(entry.about, entry.waves.length + ' waves', entry.tokens + ' Tokens');
  } else if (entry) {
    kind = entry.size === 'Boss' ? 'Boss' : 'Enemy';
    terms.push(enemyNotes[key], entry.about, entry.size, ...(entry.traits || []),
      'HP ' + entry.hp, 'Speed ' + entry.speed, 'Cash ' + entry.cash, ...(entry.phases || []).flat());
    if (entry.shield) terms.push('Shield ' + entry.shield);
    for (const [stat, value] of Object.entries(entry.attack || {})) terms.push(stat + ' ' + value);
    for (const [type, values] of [['Damage', entry.damage], ['Effect', entry.effects]]) {
      for (const [name, value] of Object.entries(values || {})) {
        const detail = value < 0 ? 'weakness' : value === 1 ? 'immunity' : 'resistance';
        terms.push(name + ' ' + detail + ' ' + fmt(value * 100) + '% · ' + type);
      }
    }
  }
  const fields = terms.filter(Boolean).map(text => ({text, key:normalizeSearch(text)}));
  const name = normalizeSearch(label(id));
  return {id, name, aliases, fields, kind};
}
const searchRecords = sections.map(searchRecord);

const searchTerms = {
  урон:'damage', дпс:'dps', здоровье:'hp', хп:'hp', дальность:'range',
  заморозка:'freeze', яд:'poison', огонь:'fire', оглушение:'stun',
  слабость:'weakness', иммунитет:'immunity', щит:'shield', скорость:'speed',
  невидимость:'hidden', цена:'price', health:'hp',
};
function wikiMatches(query) {
  const tokens = normalizeSearch(query).split(' ').map(t => Object.hasOwn(searchTerms,t) ? searchTerms[t] : t);
  const q = tokens.join(' ');
  if (!q) return [];
  const matches = [];
  for (const {name, aliases, fields, kind, id} of searchRecords) {
    const alias = aliases.find(a => a.startsWith(q));
    let rank = name === q ? 0 : name.startsWith(q) ? 1 : name.includes(q) ? 2 : alias ? 3 : 4;
    let detail = rank === 3 ? alias : '';
    if (rank === 4) {
      if (q.length < 2) continue;
      const terms = tokens.filter(t => !name.includes(t) && !aliases.some(a => a.includes(t)));
      const contains = (field,t) => /^\d/.test(t) ? field.key.split(' ').includes(t) : field.key.includes(t);
      const together = fields.filter(f => terms.every(t => contains(f,t)));
      // A number or resistance must match the requested stat, not an unrelated value on the page.
      if (!together.length && (terms.some(t => /^(\d|resist|weak|immun)/.test(t)) ||
          !terms.every(t => fields.some(f => contains(f,t))))) continue;
      const exact = together.find(f => f.key === q);
      const prefix = together.find(f => f.key.startsWith(q));
      const field = exact || prefix || together.find(f => f.key.includes(q)) || together[0] ||
        fields.find(f => terms.some(t => contains(f,t)));
      if (!field) continue;
      rank = exact ? 4 : prefix ? 5 : together.length ? 6 : 7;
      const offset = Math.max(0,field.key.indexOf(terms[0]) - 20);
      detail = offset ? '…' + field.text.slice(offset) : field.text;
    }
    matches.push({id, rank, hint:kind + (detail ? ' · ' + detail : '')});
  }
  return matches.sort((a,b) => a.rank - b.rank);
}

function search() {
  const query = input.value.toLowerCase().trim();
  $('#clear').hidden = !input.value;
  closeSearch();
  if (!query) return;
  const matches = wikiMatches(query);
  results.innerHTML = matches.map(({id, hint}) =>
    '<a role="option" aria-selected="false" tabindex="-1" id="match-' + id +
    '" href="/' + id + '/"><span>' + titleWithIcon(id) + '</span><small>' + hint + '</small></a>'
  ).join('');
  $('#matches').scrollTop = 0;
  $('.no-results').hidden = matches.length > 0;
  $('#matches').hidden = false;
  input.setAttribute('aria-expanded', 'true');
}
input.addEventListener('input', search);
input.addEventListener('focus', search);
input.addEventListener('click', search);
input.addEventListener('keydown', event => {
  const count = results.childElementCount;
  if ($('#matches').hidden || !count || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'ArrowDown' ? active + 1 : (active < 0 ? -1 : active - 1);
  active = (next + count) % count;
  const option = results.children[active];
  for (const el of results.children) el.setAttribute('aria-selected', option === el);
  input.setAttribute('aria-activedescendant', option.id);
  option.scrollIntoView({ block: 'nearest' });
});
$('.finder').addEventListener('submit', event => {
  event.preventDefault();
  if (!input.value.trim()) {
    input.focus();
    return;
  }
  if ($('#matches').hidden) search();
  const chosen = results.children[Math.max(active, 0)];
  if (chosen) chosen.click();
  else input.focus();
});
$('#clear').addEventListener('click', () => { resetSearch(); input.focus(); });

document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]')) return;
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.matches('input, select, textarea')) {
    event.preventDefault();
    input.focus();
    input.select();
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    const open = $('.dropdown [aria-expanded="true"]') || $('#mobile[aria-expanded="true"]');
    if (open) {
      setMenu(open, false);
      open.focus();
    } else {
      resetSearch();
      input.blur();
    }
  }
});

function dismissOutside(event) {
  if (!event.target.closest('.finder')) closeSearch();
  if (!event.target.closest('#nav, #mobile, .history, .favorites')) dismissMenus();
}
document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('focusin', dismissOutside);

// Discord reads the initial Open Graph metadata without executing scripts.
function setPreview(item, description, missing) {
  $$('meta[property^="og:"]').forEach(el => el.remove());
  if (missing) return;
  const entry = encounterPages.get(item);
  const tower = towerPages.get(item);
  const card = tower?.id || (entry?.waves || entry?.image ? entry.id : 'wiki');
  const tags = {
    'site_name':'Tower Defense Elite Wiki', type:'website',
    title:$('h1').textContent, description,
    image:'https://tde-wiki.github.io/assets/previews/' + card + '.jpg',
    'image:width':'1200', 'image:height':'630',
    'image:alt':card === 'wiki' ? 'Tower Defense Elite Wiki' : label(item) + ' · Tower Defense Elite Wiki',
  };
  for (const [key,value] of Object.entries(tags)) {
    const meta = document.createElement('meta');
    meta.setAttribute('property','og:' + key);
    meta.content = value;
    document.head.append(meta);
  }
}

function setPageMetadata({path, description, hidden, image, missing}) {
  const base = 'https://tde-wiki.github.io/';
  const siteName = 'Tower Defense Elite Wiki';
  $('meta[name="robots"]').content = hidden ? 'noindex,follow' : 'index,follow,max-image-preview:large';
  $('meta[name="description"]').content = description;
  $('#page-schema')?.remove();
  let canonical = $('link[rel="canonical"]');
  if (missing) {
    canonical?.remove();
    return;
  }
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = base + (path ? path + '/' : '');
  if (hidden) return;
  const schema = {
    '@context':'https://schema.org',
    '@type':path ? 'WebPage' : 'WebSite',
    url:canonical.href, name:path ? $('h1').textContent : siteName, description, inLanguage:'en',
  };
  if (image) schema.image = new URL(image, base).href;
  if (path) {
    const trail = Array.from($$('.crumbs a:not([hidden])'), a => [a.textContent, new URL(a.pathname,base).href]);
    trail.push([schema.name, canonical.href]);
    schema.breadcrumb = {
      '@type':'BreadcrumbList',
      itemListElement:trail.map(([name,item],i) => ({'@type':'ListItem',position:i+1,name,item})),
    };
  }
  const script = document.createElement('script');
  script.id = 'page-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
  document.head.append(script);
}

function renderMissing() {
  $('#missing').innerHTML = '<div class="lost-art" aria-hidden="true">4<img src="/assets/enemies/imp.png" alt="">4</div>' +
    '<p>This page may have moved, or the link may be incorrect.</p>' +
    '<div class="lost-links"><a href="/">Main Page</a>' + ['towers','enemies','waves'].map(link).join('') + '</div>';
}

function renderPage(move = true) {
  const legacy = location.hash.slice(1);
  if (legacy && legacy !== 'top' && /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(legacy) &&
      (['home','categories'].includes(legacy) || sections.includes(legacy.split('/')[0]))) {
    history.replaceState(null, '', legacy === 'home' ? '/' : '/' + legacy + '/');
  }
  const route = location.pathname.replace(/\/index\.html$/, '/').slice(1).replace(/\/$/, '');
  const gallery = route.startsWith('towers/') && route.endsWith('/gallery');
  const page = gallery ? route.slice(0, -8) : route;
  const pathB = page === 'towers/orbital-striker/b';
  const waveRoute = page.match(/^gamemodes\/([a-z-]+)\/([1-9]\d?)$/);
  const hash = pathB ? 'towers/orbital-striker' : waveRoute ? 'gamemodes/' + waveRoute[1] : page;
  const entry = encounterPages.get(hash);
  const wave = waveRoute && Number(waveRoute[2]) <= entry?.waves?.length ? Number(waveRoute[2]) : null;
  const validGallery = !gallery || hash === 'towers' || towerPages.has(hash);
  const item = sections.includes(hash) && validGallery && (!waveRoute || wave) ? hash : null;
  const directory = route === 'categories';
  const home = route === '';
  const missing = !item && !directory && !home;
  dismissMenus();
  resetSearch();
  $('#missing').hidden = !missing;
  if (missing) renderMissing();
  else $('#missing').replaceChildren();
  $('#index').hidden = !home;
  if (home) renderHome();
  else $('#index').replaceChildren();
  $('#directory').hidden = !directory;
  const tower = towerPages.get(item);
  const comparing = item === 'towers/compare';
  const inTowers = item === 'towers' || !!tower || comparing;
  const guide = $('#guide');
  const inGuide = directory || (!!item && !inTowers);
  const category = entry ? (entry.waves ? 'gamemodes' : entry.size === 'Boss' ? 'bosses' : 'enemies') :
    (tower || comparing) ? 'towers' : null;
  guide.hidden = !inGuide;
  renderGuide(guide, directory ? 'categories' : item, wave);
  const content = $('#tower-content');
  content.hidden = !inTowers;
  content.replaceChildren();
  if (comparing) renderComparison(content);
  else if (inTowers) renderTowers(content, tower, pathB, gallery);
  const parent = $('.crumbs a:last-child');
  parent.href = '/' + (category || 'categories') + '/';
  parent.textContent = category ? label(category) : 'All Categories';
  $('.crumbs').hidden = home || missing;
  $('.crumbs span').hidden = parent.hidden = directory || item === 'journal';
  $('.switch').hidden = !home;
  const heading = missing ? '404 · Page not found' : item ? label(item) : directory ? 'All Categories' : 'Tower Defense Elite Wiki';
  const summaries = {
    '': 'Explore Tower Defense Elite on Roblox. Browse tower upgrades, enemies, bosses, gamemodes and wave schedules.',
    categories: 'Browse all Tower Defense Elite Wiki categories, from towers and enemies to gamemodes and waves.',
    'towers/compare': 'Compare two Tower Defense Elite towers at any level, including upgrade paths, total cost, DPS and special abilities.',
    towers: 'Compare tower unlock prices, placement costs and stats in Tower Defense Elite. Browse shop, unreleased and admin-only towers.',
    achievements: 'Check the requirements and Token, Core and nametag rewards for all 22 Tower Defense Elite achievements.',
    cores: 'Find Starter, Intermediate and Overclocked Cores in Tower Defense Elite. Compare victory rewards, daily rewards, achievements and tower Module drops.',
    modifiers: 'Compare the effects and final reward bonuses of Tower Defense Elite modifiers, including Fragile, Cloaked and Lifespan.',
    maps: 'Compare Scorched Desert and Pinewood Isles in Tower Defense Elite with map previews, difficulty ratings and path lengths.',
    mastery: 'Compare starting Module and Token costs, level ranges and stat bonuses for each tower in Tower Defense Elite Mastery.',
    units: 'Compare Assault Outpost units at every level in Tower Defense Elite. Check deployment counts, health, speed, weapons and Vanguard controls.',
    journal: 'Find enemy discovery rewards and journal achievement requirements in Tower Defense Elite.',
    skins: 'Browse Tower Defense Elite tower skins and compare full renders of every available upgrade level.',
    enemies: 'Compare enemy HP, shields, movement speed, cash and first wave appearances by gamemode in Tower Defense Elite.',
    bosses: 'Check Executioner and The Bastion phase thresholds, wave HP and every scheduled wave boss in Tower Defense Elite.',
    gamemodes: 'Compare Tower Defense Elite gamemodes, wave counts, party scaling and rewards.',
    waves: 'Browse every wave by gamemode to see enemy counts, spawn timing, bonuses and boss waves.'
  };
  const suffix = missing ? '' : gallery ? ' Gallery' : pathB ? ' · Path B' : wave ? ' · Wave ' + wave : '';
  $('h1').innerHTML = item && !tower && !entry && !suffix ? titleWithIcon(item) : heading + suffix;
  document.title = (home ? '' : heading + suffix + ' · ') + 'Tower Defense Elite Wiki';
  let description = tower?.description || entry?.about || summaries[route];
  if (entry && !entry.waves && !description.includes(entry.name)) {
    description = entry.name + ' in Tower Defense Elite. ' + description;
  }
  if (gallery) description = 'Browse ' + (tower ? heading : 'tower') + ' skins and level images in Tower Defense Elite.';
  if (pathB) description = heading + ' Path B upgrade costs, attack stats and level comparisons in Tower Defense Elite.';
  if (wave) {
    const groups = entry.waves[wave - 1].groups.map(g => g.count + ' × ' + g.name);
    description = heading + ' wave ' + wave + ' in Tower Defense Elite. Spawn groups include ' + groups.slice(0, 5).join(', ') + '.';
  }
  if (missing) description = 'This page could not be found. Browse towers, enemies and waves in the Tower Defense Elite Wiki.';
  const empty = gallery && tower && !$('.skin-thumb');
  setPageMetadata({
    path:wave === 1 ? item : gallery && pathB ? item + '/gallery' : route,
    description:description || heading + ' · Tower Defense Elite Wiki',
    hidden:missing || empty, missing, image:tower?.image || entry?.image,
  });
  setPreview(item, $('meta[name="description"]').content, missing);
  const topic = hash.split('/')[0];
  const textSection = ['enemies', 'bosses', 'journal'].includes(topic) ? 'enemies' :
    ['towers', 'skins'].includes(topic) ? 'towers' :
    ['gamemodes', 'waves'].includes(topic) ? 'waves' : 'guides';
  $('#plain-text').href = home || directory || missing ? '/llms.txt' : '/text/' + textSection + '.txt';
  showRecent(item);
  $$('header [aria-current]').forEach(el => el.removeAttribute('aria-current'));
  const current = category || item || (home ? 'home' : 'categories');
  if (!missing) $$('header a[href="' + (home ? '/' : '/' + current + '/') + '"]').forEach(el => el.setAttribute('aria-current', 'page'));
  showFavorites();
  if (move && document.documentElement.classList.contains('motion')) {
    const entering = wave ? $('.wave-guide') : $('main');
    entering.animate([{opacity:0.55},{opacity:1}], {duration:170,easing:'ease-out'});
  }
  if (wave) {
    $('.wave-guide h3').focus({ preventScroll: true });
    $('.wave-guide').scrollIntoView();
  } else if (move) {
    $('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

document.addEventListener('click', event => {
  const anchor = event.target.closest('a[href]');
  if (!anchor || anchor.target || anchor.origin !== location.origin || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  if (anchor.hash === '#top') {
    event.preventDefault();
    window.scrollTo(0, 0);
    $('.brand').focus({ preventScroll: true });
  } else if (!anchor.hash && anchor.pathname.endsWith('/')) {
    event.preventDefault();
    if (anchor.href !== location.href) history.pushState(null, '', anchor.href);
    renderPage();
  }
});
window.addEventListener('popstate', () => renderPage());
buildNavigation();
renderPage(false);
