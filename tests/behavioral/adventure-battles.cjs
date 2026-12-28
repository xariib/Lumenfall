'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const encounter = source.match(/\/\/ Adventure encounters\.[\s\S]*?\/\/ End adventure encounters/);
assert.ok(encounter, 'Encounter code is missing');

// Isolate the actual encounter code and drive both clocks without waiting for real timers.
const monday = Date.UTC(2026, 11, 28) / 86400000;
let day = monday, week = monday, time = 0, count = 8, timer = null;
const roster = 'ember tide stone gale thorn void aurora titan'.split(' ').map(id => ({
  id, shortName: id, abilityName: id
}));
const rewards = [];
const q = {
  state: { adventure: {stage: 0, dailyBest: 0, worldBest: 0} },
  adventureDay: () => day, adventureWeek: () => week,
  adventurers: () => roster.slice(0, count),
  adventureStats: () => ({ power: 1, passive: 1, charge: 1, ability: 1 }),
  adventurePortrait: () => '', adventureWorldPanel: () => '[world]', advButton: () => '[action]',
  ensureAdventureDate() {}, refreshAdventures() {},
  finishAdventureBattle(mode,score,won,fight) {
    assert.equal(fight.mode,mode);
    rewards.push([mode,score,won]);
    return 'Recorded';
  },
  document: {hidden: false, getElementById: () => null},
  performance: {now: () => time},
  setInterval(fn) { assert.equal(timer, null); timer = fn; return 1; },
  clearInterval() { timer = null; }
};
vm.runInNewContext(encounter[0], q);
function make(mode) {
  const f = q.advPreparation(mode);
  assert.ok(q.advTeamsReady(f));
  q.advDeploy(f);
  return f;
}
assert.equal(q.adventureDailyBoss(), 'The Hollow King');
let f = make('daily');
assert.equal(f.limit, 90);
assert.equal(f.size, 3);
q.advAdvance(f, 22);
assert.equal(f.hp, f.max - 15 * 6);
assert.equal(f.shield, true);
q.advCast(f, 'stone');
assert.equal(f.hp, f.max - 15 * 6 - 80);
assert.equal(f.shield, false);
const afterBreak = f.hp;
q.advCast(f, 'stone');
q.advCast(f, 'titan');
assert.equal(f.hp, afterBreak, 'Blocked cooldown and off-squad casts');
q.advCast(f, 'ember');
assert.equal(afterBreak - f.hp, 35 * 1.5 * 1.5);
q.advAdvance(f, 8);
assert.equal(f.shield, true);
day++;
f = make('daily');
q.advAdvance(f, 18);
assert.equal(f.hp, f.max - 18 * 6 + 60);
f = make('daily');
q.advAdvance(f, 16);
q.advCast(f, 'stone');
q.advAdvance(f, 2);
assert.equal(f.hp, f.max - 16 * 6 - 80 - 2 * 9, 'Interrupting the Queen cancels her heal');
day++;
f = make('daily');
q.advAdvance(f, 22);
assert.equal(f.hp, f.max - 27 * 6);
const originalStats = q.adventureStats;
q.adventureStats = () => ({ power: 1.1, passive: 1.2, charge: 1.5, ability: 1.4 });
f = make('daily');
assert.equal(f.units[0].cooldown, 6);
assert.ok(Math.abs(f.units[0].hit - 35 * 1.1 * 1.4) < 1e-8);
assert.ok(Math.abs(f.dps - 6 * 1.1 * 1.2) < 1e-8);
q.adventureStats = originalStats;

// Each third form changes play in addition to the ordinary stat multipliers.
q.adventureStats = () => ({ ...originalStats(), awakened:true });
function empowered(id) {
  const encounter = make('daily');
  encounter.teams[0] = [id, ...['ember','stone','gale'].filter(k => k !== id).slice(0,2)];
  q.advDeploy(encounter);
  return encounter;
}
f = empowered('ember');
f.open = 5;
q.advCast(f,'ember');
assert.equal(f.units[0].ready,7);
f = empowered('tide');
q.advCast(f,'tide');
assert.equal(f.boost,7);
f = empowered('stone');
f.shield = true;
q.advCast(f,'stone');
assert.equal(f.open,6);
f = empowered('gale');
f.shield = true;
q.advCast(f,'gale');
assert.equal(f.units[0].ready,0);
q.advCast(f,'gale');
assert.equal(f.units[0].ready,6);
f = empowered('thorn');
q.advCast(f,'thorn');
assert.equal(f.bloom,9);
f = empowered('void');
f.hp = f.max * .6;
assert.equal(q.advCastPower(f,f.units[0]),29*1.7);
f = empowered('aurora');
f.units[1].ready = 10;
q.advCast(f,'aurora');
assert.equal(f.units[1].ready,6);
f = empowered('titan');
assert.equal(q.advCastPower(f,f.units[0]),104);
q.advCast(f,'titan');
assert.equal(q.advCastPower(f,f.units[0]),52);
f.hp = 0;
f.elapsed = 83;
assert.equal(q.advFightScore(f),1070);
q.adventureStats = originalStats;

// Verify all 12 combinations of enemy rotation and weekly rule even for a new player.
function play(f) {
  const priority = ['gale', 'stone', 'tide', 'ember'];
  while (f.hp && f.elapsed < f.limit) {
    const units = f.units.slice().sort((a,b) => priority.indexOf(a.id) - priority.indexOf(b.id));
    for (const unit of units) {
      // Save breaker and burst for the next channel or exposed window.
      if (['stone','ember'].includes(unit.id) && f.next < f.limit &&
          f.next - f.elapsed <= (f.boss === 2 ? 6 : 5)) continue;
      q.advCast(f, unit.id);
    }
    q.advAdvance(f, .25);
  }
  return f;
}
for (count of [1, 2, 3, 4, 8]) {
  for (day = monday; day < monday + 3; day++) assert.equal(play(make('daily')).hp, 0);
  for (week = monday; week < monday + 12 * 7; week += 7) {
    for (let stage = 0; stage < 20; stage++) {
      q.state.adventure.stage = stage;
      const battle = make('weekly');
      assert.equal(battle.stage, stage + 1);
      assert.equal(battle.rule, ((week - monday) / 7) % 4);
      if (battle.rule === 0) assert.ok(battle.size <= 3);
      if (battle.rule === 1) assert.equal(battle.regen, 3);
      if (battle.rule === 2) assert.equal(battle.dps, 0);
      if (battle.rule === 3) assert.equal(new Set(battle.teams.flat()).size, Math.min(6,count));
      assert.equal(play(battle).hp, 0, 'Unwinnable stage ' + [count,week,stage + 1]);
      if (battle.rule === 3) assert.equal(battle.team, 1);
    }
  }
}
q.state.adventure.stage = 20;
assert.doesNotMatch(q.adventureBattlePage('weekly'), /fight-start/);
q.stopAdventureBattle();
q.state.adventure.stage = 0;
week = monday + 21;
assert.match(q.adventureBattlePage('weekly'), /Squad B/);
q.adventureBattleAction('fight-pick', '1-ember');
assert.equal(q.advTeamsReady(q.advFight), false, 'No duplicates with six recruits available');
q.stopAdventureBattle();
count = 0;
assert.doesNotMatch(q.adventureBattlePage('daily'), /fight-start/);
q.stopAdventureBattle();

count = 3;
assert.match(q.adventureBattlePage('world'), /\[world\]/);
q.adventureBattleAction('fight-start');
time = 10000;
timer();
q.document.hidden = true;
timer();
assert.equal(timer, null);
assert.ok(q.adventureBattleActive());
assert.match(q.adventureBattlePage('world'), /fight-resume/);
time += 100000;
q.document.hidden = false;
q.adventureBattleAction('fight-resume');
assert.equal(q.advFight.elapsed, 10);
time += 50000;
timer();
assert.deepEqual(rewards, [['world', Math.floor(90000/2150), false]]);
assert.match(q.adventureBattlePage('world'), /\[world\]/);
assert.equal(timer, null);
assert.equal(q.adventureBattleActive(), false);
q.adventureBattleAction('fight-cast','ember');
assert.equal(rewards.length, 1);
q.adventureBattleAction('fight-retry');
q.adventureBattleAction('fight-start');
q.advFight.hp = 1;
q.adventureBattleAction('fight-cast', 'ember');
assert.deepEqual(rewards[1], ['world', 1000, true]);
q.stopAdventureBattle();
q.adventureBattlePage('daily');
q.adventureBattleAction('fight-start');
day++;
timer();
assert.equal(rewards.length, 2, 'No stale rewards at midnight');
assert.equal(timer, null);
q.stopAdventureBattle();
q.adventureBattlePage('weekly');
q.adventureBattleAction('fight-start');
q.pauseAdventureBattle();
week += 7;
q.adventureBattleAction('fight-resume');
assert.equal(rewards.length, 2, 'No stale rewards on Monday resume');
assert.equal(timer, null);
q.adventureBattleAction('fight-retry');
q.adventureBattleAction('fight-start');
assert.equal(typeof timer, 'function');
q.stopAdventureBattle();
assert.equal(timer, null);
assert.equal(q.advFight, null);
console.log('PASS adventure battles · all boss rotations, 1,200 weekly clears, timers and score limits');
