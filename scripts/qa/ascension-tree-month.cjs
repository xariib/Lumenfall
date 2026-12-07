'use strict';

// Simulate the player's choices. The bundled game owns time, costs, fights and payouts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {app} = require('../../tests/behavioral/forge-expansion-harness.cjs');
const Amount = require('../lib/game-amount.cjs');
process.env.TZ = 'UTC';

const [profile, output, dayLimit = '30'] = process.argv.slice(2);
const schedules = {light: {visits: 3, minutes: 2}, active: {visits: 6, minutes: 10}, prism: {visits: 6, minutes: 10}};
const schedule = schedules[profile], days = Number(dayLimit);
assert(schedule && output && Number.isInteger(days) && days > 0 && days <= 30);
const source = fs.readFileSync('index.html', 'utf8');
const marker = "if(document.readyState==='loading'){";
assert.equal(source.split(marker).length, 2);
const hooks = `window.endlessQa = {
  nodes: NODES.filter(function(n){return !n.retired && !n.retiredTo;}),
  wisps: SPIRITS, treePlan: getNodeBuyPlan, treeBuy: buyNode, treeCost: nodeCost,
  wispPlan: getSpiritBuyPlan, rarity: buyRarity, module: buyModule,
  field: commitFormationMembers, push: enterPushMode, day: ensureDaily,
  claim: function(){state.questIds.forEach(function(id){claimQuest(id);});}
};`;
const instrumented = source.replace(marker, hooks + marker);
const makeGame = () => app(instrumented, undefined, {clockDate:true, retainWrites:false});

// Price-only sandbox. Full Swift Charter is attainable before buying Swift rank 21.
const pricing = makeGame().q, pricingApi = pricing.endless;
const catalog = pricingApi.nodes.map(node => {
  const state = pricing.get();
  state.nodes.swiftcharter = 1;
  let minPrisms = 0;
  for (let rank = 0; rank < node.levelCap; rank++) {
    state.nodes[node.id] = rank * (node.rankStep || 1);
    const cost = pricingApi.treeCost(node);
    assert(Number.isSafeInteger(cost) && cost > 0);
    minPrisms += cost;
  }
  return {id:node.id, name:node.name, cap:node.levelCap, minPrisms};
});
const totalRanks = catalog.reduce((sum,n) => sum+n.cap, 0);
const minPrisms = catalog.reduce((sum,n) => sum+n.minPrisms, 0);

const game = makeGame(), q = game.q, api = q.endless;
const start = Date.UTC(2033, 4, 19);
game.clock(start);
q.set(q.fresh());
q.restoreEnemy();
assert.equal(q.get().depth, 1);
assert.equal(q.get().prisms, 0);
assert(Object.values(q.get().nodes).every(value => value === 0));
let elapsed = 0, live = 0, offline = 0, earnedOnRecords = 0, earnedOnRepeats = 0;
let records = 0, repeats = 0, spent = 0, purchases = 0, nextReset = 0;
let manualTaps = 0;
const daily = [];
const rankOf = n => q.get().nodes[n.id] / (n.rankStep || 1);
const forge = q.defs().filter(n => !n.retiredTo);
const studies = ['wispascend','guardmastery','wispdamage','lumenstudy','shardstudy','measuredinquiry','labcapacity'];

function advance(seconds) {
  const result = q.advance(seconds, {kind:'live', visual:false, clockStartMs:start+elapsed*1000});
  assert.equal(result.elapsedSec, seconds);
  assert.equal(result.ascends, 0);
  elapsed += seconds;
  live += seconds;
  game.clock(start + elapsed*1000);
}
function away(seconds) {
  assert(seconds <= 43200);
  assert(q.save(start + elapsed*1000));
  elapsed += seconds;
  game.clock(start + elapsed*1000);
  const result = q.offline();
  assert.equal(result.effectiveSec, seconds);
  assert.equal(result.ascends, 0);
  offline += seconds;
}
function treePriority(node) {
  if (profile !== 'prism') return 0;
  if (node.id === 'swiftcharter') return 4;
  if (node.id === 'swift' && q.get().nodes.swift < 10) return 3;
  if (node.id === 'frontier') return 2;
  if (node.id === 'swift') return 1;
  return 0;
}
function buyTree() {
  for (;;) {
    let best;
    for (const n of api.nodes) {
      const plan = api.treePlan(n);
      if (!plan.affordable) continue;
      const priority = treePriority(n);
      if (!best || priority > best.priority || (priority === best.priority && plan.cost < best.cost)) {
        best = {node:n, cost:plan.cost, priority};
      }
    }
    if (!best) return;
    const before = q.get().prisms, rank = rankOf(best.node);
    assert(api.treeBuy(best.node));
    assert.equal(before-q.get().prisms, best.cost);
    assert.equal(rankOf(best.node),rank+1);
    purchases++;
    spent += best.cost;
  }
}
function ascend() {
  const quote = q.prismPreview();
  if (elapsed < nextReset || quote.gain <= 0) return;
  const before = q.get().prisms, record = q.get().ascendRewardedDepth;
  if (profile === 'prism') {
    // Let the first run grow for a day. Keep a valuable repeat payout until
    // a deeper run offers at least as many Prisms as its predecessor.
    if (elapsed < 86400 || (quote.cleared > record && quote.gain < q.get().ascendRecordPrisms)) return;
  }
  assert(q.ascend());
  const gain = q.get().prisms - before;
  assert.equal(gain, quote.gain);
  if (quote.cleared > record) {
    records++;
    earnedOnRecords += gain;
  } else {
    repeats++;
    earnedOnRepeats += gain;
    assert.equal(gain, Math.floor(q.get().ascendRecordPrisms/10));
  }
  nextReset = elapsed + (profile === 'light' ? 86400 : 60);
}
function develop() {
  for (const id of studies) q.startStudy(id);
  for (let i=0; i<6; i++) {
    const option = forge.map(n => ({id:n.id, plan:q.plan(n.id,1)}))
      .filter(o => o.plan.affordable && Amount.le(o.plan.cost.lumen,Amount.mul(q.get().lumen,0.3)))
      .sort((a,b) => Amount.cmp(a.plan.cost.lumen,b.plan.cost.lumen))[0];
    if (!option) break;
    assert(q.buy(option.id,1));
  }
  for (const sp of api.wisps) {
    if (!q.get().spirits[sp.id] && api.wispPlan(sp).affordable) q.empower(sp.id);
    if (!q.get().spirits[sp.id]) continue;
    api.rarity(sp);
    api.module(sp);
    q.ultimate(sp.id);
  }
  for (let i=0; i<25; i++) {
    const option = api.wisps.map(sp => ({sp,plan:api.wispPlan(sp)}))
      .filter(o => o.plan.affordable).sort((a,b) => Amount.cmp(a.plan.cost,b.plan.cost))[0];
    if (!option) break;
    assert(q.empower(option.sp.id));
  }
  const party = api.wisps.filter(sp => q.get().spirits[sp.id]>0)
    .sort((a,b) => Amount.cmp(q.power(b.id),q.power(a.id))).slice(0,5).map(sp => sp.id);
  api.field(party);
}
function decide() {
  api.day();
  q.achievements();
  api.claim();
  ascend();
  buyTree();
  develop();
  if (q.get().riftMode === 'farm') api.push();
}
for (let day=1;day<=days;day++) {
  for (let visit=0;visit<schedule.visits;visit++) {
    for (let minute=0;minute<schedule.minutes;minute++) {
      decide();
      const taps = minute === 0 ? 10 : 0;
      for (let i=0;i<taps;i++) {q.manualTap(); manualTaps++; advance(1);}
      advance(60-taps);
    }
    away(86400/schedule.visits-schedule.minutes*60);
  }
  const state = q.get(), ranks = api.nodes.reduce((sum,n) => sum+rankOf(n),0);
  assert.equal(ranks,purchases);
  assert.equal(state.ascendCount, records+repeats);
  assert.equal(elapsed,day*86400);
  assert.equal(state.totalOfflineSeconds,offline);
  daily.push({day,ranks,maxed:api.nodes.filter(n=>rankOf(n)===n.levelCap).length,
    highestRiftReached:state.maxDepthEver,highestAscendedClear:state.ascendRewardedDepth,
    records,repeats,earnedOnRecords,earnedOnRepeats,spent,wallet:state.prisms});
  console.log(profile, JSON.stringify(daily.at(-1)));
}
const state = q.get();
const report = {profile,days,schedule,sourceSha256:createHash('sha256').update(source).digest('hex'),
  elapsed,live,offline,manualTaps,totalRanks,minPrisms,tracks:catalog.map((n,i)=>({...n,owned:rankOf(api.nodes[i])})),
  daily,otherPrisms:spent+state.prisms-earnedOnRecords-earnedOnRepeats,
  unclaimedAscendPreview:q.prismPreview().gain, allMaxed:api.nodes.every(n=>rankOf(n)===n.levelCap)};
assert.equal(live+offline,days*86400);
assert(report.otherPrisms>=0);
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
