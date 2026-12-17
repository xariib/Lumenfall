'use strict';

// Study only. Read existing rewards, then price the options outside combat.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { app, clone } = require('../../../tests/behavioral/forge-expansion-harness.cjs');
const saved = require('../../../tests/behavioral/fixtures/team-progression-user-save.json');
const source = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const marker = "if(document.readyState==='loading'){";
assert.equal(source.split(marker).length, 2);
const hooks = 'window.endlessQa={farm:selectFarmDepth,rate:offlineRate,plan:getWispModulePlan};';
const { q, clock } = app(source.replace(marker, hooks + marker), undefined,
  {clockDate:true, retainWrites:false});
const start = saved.lastSeen;
clock(start);
q.set(clone(saved));
q.restoreEnemy();
q.offline();
const developed = clone(q.get());
assert.equal(developed.legacyDamagePending, false);

// One possible set of modifiers matching the four visible cards on Amber.
// The player's actual studies, Rift, charge rate and income are unknown.
const early = q.fresh();
Object.assign(early, {depth:120, maxDepthEver:120, lastSeen:start,
  activeParty:['ember','tide','stone','gale'], totalKills:1000, ascendCount:1,
  lumen:3.27e9, shards:1.2e9});
early.achieved.autotap = true;
early.nodes.bonds = .5;
early.nodes.momentum = 1;
Object.assign(early.spirits, {ember:115,tide:105,stone:109,gale:10});
Object.assign(early.heroRarity, {ember:2,tide:2,stone:2});
Object.assign(early.longStudyLevels, {wispascend:19, formationstudy:16, wispdamage:20,
  wispcritchance:2, wispcritdamage:1, shardstudy:15});
for (const id of early.activeParty) early.recruitmentEntitlements[id] = true;
for (const key of Object.keys(early.formationPresets)) early.formationPresets[key] = early.activeParty.slice();

function prepare(s) {
  for (const key of ['empowerQueue','researchQueue','studyQueue']) {
    for (const id of Object.keys(s[key])) s[key][id] = false;
  }
  s.activeStudies = [];
  s.studyBoostQueue = {};
  s.studyBoosts = {};
  s.depth = s.farmReturnDepth || s.depth;
  s.riftMode = 'push';
  s.farmAutoResume = false;
  s.farmDepth = s.farmReturnDepth = s.enemyDepth = 0;
  clock(start);
  q.set(clone(s));
  q.restoreEnemy();
  return clone(q.get());
}
const minutes = 10;
const pct = (level,rank) => level ? 24 * level / (level + 50) + .5 * rank : 0;
function measure(snapshot, depth, kind = 'live') {
  clock(start);
  q.set(clone(snapshot));
  if (depth !== snapshot.depth) assert(q.endless.farm(depth));
  const s = q.get();
  assert.deepEqual(s.activeParty,snapshot.activeParty);
  assert(!s.spirits.thorn);
  const level = s.activeParty.includes('gale') ? s.spirits.gale : 0;
  const rank = s.wispModules.gale;
  const scale = kind === 'live' ? 1 : q.endless.rate();
  const perKill = q.shards(depth,false);
  assert.equal(perKill,q.shards(depth,true));
  const cast = level ? q.abilityReward('gale').shards : 0;
  const initial = s.shards;
  const summary = q.advance(minutes*60, {kind,clockStartMs:start,visual:false});
  assert.equal(q.get().depth,depth);
  for (const key of ['empowers','researchBought','studiesStarted','ascends']) assert.equal(summary[key],0);
  assert(Math.abs(q.get().shards - initial - summary.shardGained) < .02);
  const kills = summary.kills / minutes;
  const income = summary.shardGained / minutes;
  const killIncome = perKill * kills * scale;
  const volley = income - killIncome;
  if (level) assert(volley > 0);
  else assert(Math.abs(volley)<.001);
  // A single share of adjusted kill income. Neither ability payouts nor
  // wallet balances feed the bonus. Keep fractional Shards in this estimate.
  const bonus = pct(level,rank) / 100 * killIncome;
  return {depth,level,rank,kills,perKill,cast,income,volley,
    share:100*volley/income,bonus,total:income+bonus,gain:100*bonus/income};
}
const light = prepare(early);
assert(q.endless.farm(88));
const cards = light.activeParty.map(id => [id, q.chip(id,1), q.empowerCost(id)]);
assert.deepEqual(cards.map(([,d,c]) => [d<1000 ? Math.round(d) : Math.round(d/10)*10,
  Math.round(c/10000)]), [[6430,1252],[5120,2212],[10390,21642],[130,789]]);
const first = q.endless.plan(q.sp('gale'));
assert(first.affordable);
console.log('Cards', cards, 'First Module', first.cost);
const spend = {};
let cost = 0;
for (let l=10; l<50; l++) {
  q.get().spirits.gale = l;
  cost += q.empowerCost('gale');
  if ([11,25,50].includes(l+1)) spend[l+1] = cost;
}
console.log('Cumulative Empower cost from 10',spend);
const rows = [];
function check(snapshot,depth) {
  const row = measure(snapshot,depth);
  const away = measure(snapshot,depth,'offline');
  assert.equal(away.kills,row.kills);
  for (const key of ['income','volley','bonus','total']) {
    assert(Math.abs(away[key]-row[key]*q.endless.rate()) < .001,key);
  }
  rows.push(row);
  return row;
}
for (const depth of [19,45,65,88,111]) {
  const current = check(light,depth);
  for (const level of [11,25,50]) {
    const s = clone(light);
    s.spirits.gale = level;
    const higher = check(s,depth);
    if (depth===19) assert.equal(current.cast,higher.cast);
  }
  const upgraded = clone(light);
  upgraded.wispModules.gale = 1;
  const next = check(upgraded,depth);
  assert.equal(next.kills,current.kills);
  const delta = next.income-current.income;
  const hours = gain => +(first.cost.shard/gain/60).toFixed(2);
  console.log('Rift',depth,'first Module Shard payback in hours', {
    current:hours(delta),doubleCast:hours(2*delta),proposal:hours(next.total-current.total)
  });
}
const bench = clone(light);
bench.activeParty = bench.activeParty.filter(id=>id!=='gale');
bench.activeFormationPreset = 'custom';
const without = check(bench,88);
assert.equal(without.level,0);
assert.equal(without.bonus,0);
const mature = prepare(developed);
for (const depth of [136,168,176,265]) check(mature,depth);
// Hypothetical fifth slot at equal development. Keep the roster identical
// for the collection bonus. Void enables Starcaller, Gale enables Quarry.
const full = clone(mature);
for (const id of ['void','aurora']) {
  full.recruitmentEntitlements[id] = true;
  for (const key of ['spirits','heroRarity','heroResource','wispModules']) full[key][id] = full[key].gale;
}
full.activeFormationPreset = 'custom';
for (const depth of [136,176,265]) {
  for (const choice of ['gale','void']) {
    full.activeParty = ['ember',choice,'tide','stone','aurora'];
    const row = check(full,depth);
    assert.equal(row.level,choice==='gale' ? 179 : 0);
    row.slot = choice;
  }
}
// Reach a stalled boss from the historical Push, then time another ten minutes.
clock(start);
q.set(clone(mature));
q.advance(1800,{kind:'live',clockStartMs:start,visual:false});
const stalled = clone(q.get());
assert.equal(stalled.depth%10,0);
const wall = check(stalled,stalled.depth);
assert.equal(wall.kills,0);
assert.equal(wall.bonus,0);
assert.equal(wall.total,wall.income);
assert.equal(pct(0,20),0);
for (let l=1; l<=10000; l++) {
  assert(pct(l,0)>pct(l-1,0) && pct(l,20)<34);
}
// Keep the figures quoted in the proposal reproducible on its baseline.
for (const [depth,level,rank,income,total] of [
  [19,10,0,2320,2408], [19,50,0,2320,2584], [88,10,0,316623,329254],
  [88,11,0,316713,330379], [88,25,0,321482,347007], [88,50,0,333330,372633],
  [88,10,1,316663,330873], [176,179,20,136203289,174429368], [310,179,20,3438700,3438700]
]) {
  const row = rows.find(r=>r.depth===depth && r.level===level && r.rank===rank);
  assert.deepEqual([Math.round(row.income), Math.round(row.total)],[income,total]);
}
console.table(rows.map(row => Object.fromEntries(Object.entries(row).map(([key,value]) =>
  [key, typeof value === 'number' ? +value.toFixed(3) : value]))));
