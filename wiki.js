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
  journal: 'journal',
};
const categories = Object.values(groups).flat();
const towerPages = new Map(towerList.map(tower => ['towers/' + tower.id, tower]));
const sections = [...categories, 'journal', ...towerPages.keys(), ...encounterPages.keys()];
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const input = $('#query');
const results = $('#results');

function label(id) {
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
  const topics = ['units', 'enemies', 'mastery', 'maps', 'skins', 'gamemodes', 'cores', 'waves', 'achievements', 'modifiers'];
  $('#index').innerHTML = `
      <p class="wiki-intro">Tower Defense Elite is a Roblox tower defense game. Compare tower upgrades, check enemy stats and plan for each wave by gamemode.</p>
      <div class="features">
        <a href="/towers/">
          <span class="picture squad" aria-hidden="true">
            <img class="left" src="/assets/gallery/anarchist/default/1.png" alt="">
            <img class="right" src="/assets/gallery/survivalist/default/1.png" alt="">
            <img class="center" src="/assets/gallery/striker/default/1.png" alt="">
          </span>
          <span class="caption"><img src="/assets/ui/tower.png" alt="">Towers</span>
        </a>
        <a href="/bosses/">
          <span class="picture boss" aria-hidden="true"><img src="/assets/enemies/the-bastion.png" alt=""></span>
          <span class="caption"><img src="/assets/ui/boss.png" alt="">Bosses</span>
        </a>
      </div>
      <div class="topics">${topics.map(link).join('')}</div>
    `;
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
function search() {
  const query = input.value.toLowerCase().trim();
  $('#clear').hidden = !input.value;
  closeSearch();
  if (!query) return;
  const matches = sections.filter(id => label(id).toLowerCase().includes(query.replaceAll('’', "'")));
  results.innerHTML = matches.map(id =>
    '<a role="option" aria-selected="false" tabindex="-1" id="match-' + id +
    '" href="/' + id + '/">' + titleWithIcon(id) + '</a>'
  ).join('');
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
  if (!event.target.closest('#nav, #mobile, .history')) dismissMenus();
}
document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('focusin', dismissOutside);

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
  const item = sections.includes(hash) ? hash : null;
  const directory = hash === 'categories';
  const home = !item && !directory;
  dismissMenus();
  resetSearch();
  $('#index').hidden = !home;
  if (home) renderHome();
  else $('#index').replaceChildren();
  $('#directory').hidden = !directory;
  const tower = towerPages.get(item);
  const inTowers = item === 'towers' || !!tower;
  const guide = $('#guide');
  const inGuide = directory || (!!item && !inTowers);
  const category = entry ? (entry.waves ? 'gamemodes' : entry.size === 'Boss' ? 'bosses' : 'enemies') :
    tower ? 'towers' : null;
  guide.hidden = !inGuide;
  renderGuide(guide, directory ? 'categories' : item, wave);
  const content = $('#tower-content');
  content.hidden = !inTowers;
  content.replaceChildren();
  if (inTowers) renderTowers(content, tower, pathB, gallery);
  const parent = $('.crumbs a:last-child');
  parent.href = '/' + (category || 'categories') + '/';
  parent.textContent = category ? label(category) : 'All Categories';
  $('.crumbs').hidden = home;
  $('.crumbs span').hidden = parent.hidden = directory || item === 'journal';
  $('.switch').hidden = !home;
  const heading = item ? label(item) : directory ? 'All Categories' : 'Tower Defense Elite Wiki';
  const summaries = {
    '': 'Explore Tower Defense Elite on Roblox. Browse tower upgrades, enemies, bosses, gamemodes and wave schedules.',
    categories: 'Browse all Tower Defense Elite Wiki categories, from towers and enemies to gamemodes and waves.',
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
  const suffix = gallery ? ' Gallery' : pathB ? ' · Path B' : wave ? ' · Wave ' + wave : '';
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
  const empty = gallery && tower && !$('.skin-thumb');
  $('meta[name="robots"]').content = empty ? 'noindex,follow' : 'index,follow';
  $('meta[name="description"]').content = description || heading + ' · Tower Defense Elite Wiki';
  const canonical = wave === 1 ? item : gallery && pathB ? item + '/gallery' : route;
  $('link[rel="canonical"]').href = 'https://tde-wiki.github.io/' + (canonical ? canonical + '/' : '');
  const topic = hash.split('/')[0];
  const textSection = ['enemies', 'bosses', 'journal'].includes(topic) ? 'enemies' :
    ['towers', 'skins'].includes(topic) ? 'towers' :
    ['gamemodes', 'waves'].includes(topic) ? 'waves' : 'guides';
  $('#plain-text').href = home || directory ? '/llms.txt' : '/text/' + textSection + '.txt';
  showRecent(item);
  $$('header [aria-current]').forEach(el => el.removeAttribute('aria-current'));
  const current = category || item || (home ? 'home' : 'categories');
  $$('header a[href="' + (home ? '/' : '/' + current + '/') + '"]').forEach(el => el.setAttribute('aria-current', 'page'));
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
