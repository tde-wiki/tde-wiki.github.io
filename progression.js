'use strict';

// The wiki lists cumulative stage rewards, not individual mastery increments.
function masteryLevels(tower) {
  return [1, ...(tower.mastery?.stages || []).map(([range]) => Number(range.split('–').at(-1)))];
}

function masteryOptions(tower) {
  const levels = masteryLevels(tower);
  return levels.map((level,i) => '<option value="' + level + '">' +
    (!i ? 'Base' : 'Lv. ' + level + (i === levels.length - 1 ? ' · Max' : '')) + '</option>').join('');
}

function masteryControl(tower) {
  if (!tower.mastery) return '';
  return '<div class="mastery-control"><label>' + icon('mastery') + 'Mastery' +
    '<select>' + masteryOptions(tower) + '</select></label><small></small></div>';
}

function masteryBonuses(tower,level) {
  const bonuses = {};
  const count = masteryLevels(tower).indexOf(level);
  for (const [,stat,amount] of tower.mastery.stages.slice(0,Math.max(0,count))) {
    bonuses[stat] = (bonuses[stat] || 0) + parseFloat(amount);
  }
  return bonuses;
}

function withMastery(tower, level) {
  if (!tower.mastery || level === 1 || !masteryLevels(tower).includes(level)) return tower;
  const bonus = masteryBonuses(tower,level);
  const factor = key => 1 + (bonus[key] || 0) / 100;
  const result = {...tower, groups:structuredClone(tower.groups), masteryLevel:level};
  const g = result.groups;
  const s = towerStats(result);
  const scale = (rows, key, multiplier) => {
    rows[key]?.forEach((value,i) => { if (value != null) rows[key][i] = value * multiplier; });
  };
  scale(s,'Damage',factor('Damage'));
  scale(s,'Critical damage',factor('Damage'));
  scale(s,'Cooldown',factor('Cooldown'));
  scale(s,'HP',factor('HP') * factor('HP and Range'));
  scale(s,'Range',factor('Range') * factor('HP and Range'));
  scale(s,'Chill duration',factor('Chill Duration'));
  scale(s,'Fire pool duration',factor('Puddle Duration'));
  for (const key of ['Burn damage per tick','Total burn damage','Burn DPS','Stacked burn DPS']) {
    scale(s,key,factor('Burn Damage'));
  }
  for (const key of ['Cash per wave','Cash per wave at cap']) scale(s,key,factor('Income'));
  if (g.Deployment) {
    for (const name of Object.keys(g['Units per cycle'])) {
      scale(g[name],'HP',factor('Unit HP'));
      for (const key of Object.keys(g[name])) {
        if (key.endsWith(' damage')) scale(g[name],key,factor('Unit Damage'));
      }
    }
    scale(s,'Unit HP per cycle',factor('Unit HP'));
    scale(s,'Cycle duration',factor('Spawn Cooldown'));
  }
  tower.levels.forEach((_,i) => {
    if (s.Magazine) {
      const rounds = s.Magazine[i] += bonus.Magazine || 0;
      const duration = rounds * s['Aim time'][i] + (rounds - 1) * s.Cooldown[i] + s['Reload duration'][i];
      s['Magazine cycle duration'][i] = duration;
      const lastRoundBonus = level === masteryLevels(tower).at(-1) ? 0.2 : 0;
      s.DPS[i] = s.Damage[i] * (rounds + lastRoundBonus) / duration;
    } else if (s.DPS) {
      // Cryotech uses aim time instead of cooldown at levels 4 and 5.
      if (s['Cooldown or aim'] && i < 3) s['Cooldown or aim'][i] *= factor('Cooldown');
      const interval = (s.Cooldown || s['Cooldown or aim'])[i];
      const hits = s['Hits per critical']?.[i];
      const average = hits ? ((hits - 1) * s.Damage[i] + s['Critical damage'][i]) / hits : s.Damage[i];
      s.DPS[i] = average / interval;
    }
    if (g.Deployment) s['Unit HP per second'][i] = s['Unit HP per cycle'][i] / s['Cycle duration'][i];
    for (const [cost,rate] of [['Cost per DPS','DPS'],['Cost per burn DPS','Burn DPS'],['Cost per stacked DPS','Stacked burn DPS']]) {
      if (s[cost]) s[cost][i] = s['Total spent'][i] / s[rate][i];
    }
    if (s['Cash per wave']) {
      const income = s['Cash per wave'];
      s['Total payback'][i] = Math.ceil(s['Total spent'][i] / income[i]);
      if (i) s['Upgrade payback'][i] = Math.ceil(s.Price[i] / (income[i] - income[i-1]));
    }
  });
  return result;
}

function factoryProjection(tower, from, to, nearby, waves) {
  const stats = towerStats(tower);
  function income(i) {
    if (i < 0) return 0;
    const bonus = parseFloat(stats['Bonus per tower'][i]) || 0;
    const cap = parseFloat(stats['Maximum bonus'][i]) || 0;
    return stats['Cash per wave'][i] * (100 + Math.min(nearby * bonus,cap)) / 100;
  }
  const cost = stats['Total spent'][to] - (stats['Total spent'][from] || 0);
  const gain = income(to) - income(from);
  return {cost, income:income(to), gain, payback:Math.ceil(cost/gain), net:waves * gain - cost};
}

function setupFactory(root, tower) {
  if (tower.id !== 'factory') return () => {};
  const box = document.createElement('section');
  box.className = 'factory-calc';
  const levels = tower.levels.map((l,i) => '<option value="' + i + '">Lv. ' + l + '</option>').join('');
  box.innerHTML = '<h2>Factory calculator</h2><div class="factory-fields">' +
    '<label>Current<select name="owned"><option value="-1">Not built</option>' + levels + '</select></label>' +
    '<label>Target<select name="target">' + levels + '</select></label>' +
    '<label>Nearby Factories<select name="nearby"><option>0</option><option>1</option><option>2</option><option value="3">3+</option></select></label>' +
    '<label>Waves left<input name="waves" type="number" min="1" max="999" step="1" inputmode="numeric" value="10"></label></div>' +
    '<div class="forecast" aria-live="polite"></div><p class="table-note">For one Factory at the selected Mastery. Each wave counts one payout. Net gain compares buying now with keeping your current setup. Nearby Factories stay in range.</p>';
  root.querySelector('.article-body').append(box);
  const [owned,target,nearby,waves] = box.querySelectorAll('select,input');
  owned.lastElementChild.remove();
  const output = box.querySelector('.forecast');
  let active = tower;
  function refresh() {
    const n = waves.valueAsNumber;
    if (!Number.isInteger(n) || n < 1 || n > 999) {
      output.textContent = 'Enter 1 to 999 remaining waves.';
      return;
    }
    const plan = factoryProjection(active,+owned.value,+target.value,+nearby.value,n);
    const metric = (name,value) => '<div><dt>' + name + '</dt><dd>' + value + '</dd></div>';
    output.innerHTML = '<dl>' + metric('Cost now',cash(plan.cost)) + metric('Income / wave',cash(plan.income)) +
      metric('Extra / wave','+' + cash(plan.gain)) + metric('Break-even',plan.payback + (plan.payback === 1 ? ' wave' : ' waves')) +
      '</dl><div class="net ' + (plan.net < 0 ? 'loss' : 'gain') + '">Net after ' + n + (n === 1 ? ' wave' : ' waves') +
      '<strong>' + (plan.net < 0 ? '−' : plan.net > 0 ? '+' : '') + cash(Math.abs(plan.net)) + '</strong></div>';
  }
  const buttons = root.querySelectorAll('.level-picker button');
  owned.onchange = () => {
    if (+owned.value >= +target.value) buttons[+owned.value + 1].click();
    else refresh();
  };
  target.onchange = () => buttons[+target.value].click();
  nearby.onchange = waves.oninput = refresh;
  return (updated,index) => {
    active = updated;
    target.selectedIndex = index;
    if (+owned.value >= index) owned.value = String(index - 1);
    refresh();
  };
}
