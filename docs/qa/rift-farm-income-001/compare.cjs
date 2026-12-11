'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { app, clone } = require('../../../tests/behavioral/forge-expansion-harness.cjs');
const saved = require('../../../tests/behavioral/fixtures/team-progression-user-save.json');

const source = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const marker = "if(document.readyState==='loading'){";
assert.equal(source.split(marker).length, 2);
const hooks = 'window.endlessQa={farm:selectFarmDepth,isBoss:isBoss,rate:offlineRate};';
const { q, clock } = app(source.replace(marker, hooks + marker), undefined,
  { clockDate: true, retainWrites: false });
const seconds = 3600;
const start = saved.lastSeen;
clock(start);
q.set(clone(saved));
q.restoreEnemy();
q.offline();
assert.equal(q.get().legacyDamagePending, false);

// Keep the earned combat upgrades. Every trial uses the same party, charges,
// support timers and automation phase, with no spending or research in progress.
const party = clone(q.get());
for (const key of ['empowerQueue', 'researchQueue', 'studyQueue']) {
  for (const id of Object.keys(party[key])) party[key][id] = false;
}
party.activeStudies = [];
party.studyBoostQueue = {};
party.studyBoosts = {};
party.depth = party.farmReturnDepth;
party.riftMode = 'push';
party.farmAutoResume = false;
party.farmDepth = party.farmReturnDepth = 0;
party.enemyDepth = 0;
q.set(party);
q.restoreEnemy();

function advance(duration, kind, from) {
  clock(from);
  const result = q.advance(duration, { kind, clockStartMs: from, visual: false });
  for (const key of ['empowers', 'researchBought', 'studiesStarted', 'studySpeedPurchases', 'ascends']) {
    assert.equal(result[key], 0, key);
  }
  assert.equal(result.completedStudies.length, 0);
  return result;
}

const firstPush = advance(seconds / 2, 'live', start);
const wall = q.get().depth;
const stalled = advance(seconds / 2, 'live', start + seconds * 500);
assert(q.endless.isBoss(wall) && firstPush.kills > 0);
assert.equal(q.get().depth, wall);
assert.equal(stalled.kills, 0);
const assessment = q.assessment(wall);
assert.equal(assessment.verdict, 'wall');
const farmStart = start + seconds * 1000;
clock(farmStart);
const atWall = clone(q.get());

function measure(depth, kind) {
  q.set(clone(atWall));
  assert(q.endless.farm(depth));
  const hp = q.get().enemyMaxHp;
  assert.equal(q.get().enemyHp, hp);
  const tap = q.tapAt(depth, 1, 1);
  const highestCast = Math.max(...atWall.activeParty.map(id => q.abilityDamage(id, depth)));
  const basePassive = q.passive(depth);
  const startingWallets = { lumen: q.get().lumen, shards: q.get().shards, motes: q.get().motes };
  const normalLumen = q.lumen(depth), normalShards = q.shards(depth);
  const result = advance(seconds, kind, farmStart);
  assert.equal(q.get().depth, depth);
  assert.equal(q.get().farmReturnDepth, wall);
  assert.equal(result.bossKills, 0);
  assert.equal(result.sigilsGained, 0);
  assert.deepEqual(q.get().spirits, atWall.spirits);
  assert.deepEqual(q.get().research, atWall.research);
  assert.deepEqual(q.get().longStudyLevels, atWall.longStudyLevels);
  assert(result.autoTaps > 0 && result.kills > 0);
  const earnings = { lumen: result.lumenGained, shards: result.shardGained, motes: result.motesGained };
  for (const [currency, earned] of Object.entries(earnings)) {
    assert(Math.abs(q.get()[currency] - startingWallets[currency] - earned) <= Math.max(.001, earned * 1e-10), currency);
  }
  return { depth, tapKills: tap >= hp, castKills: highestCast >= hp, passiveSeconds: hp / basePassive,
    normalLumen, normalShards, kills: result.kills, ...earnings };
}

// Use the public manual attack between real elapsed-time intervals. The
// millisecond endpoints keep three taps evenly spaced in each exact second.
function measureManual(depth) {
  const duration = 600, tapsPerSecond = 3;
  clock(farmStart);
  q.set(clone(atWall));
  assert(q.endless.farm(depth));
  const state = q.get();
  const before = { lumen: state.lumen, shards: state.shards, motes: state.motes,
    kills: state.totalKills, taps: state.totalTaps };
  let elapsedMs = 0, autoTaps = 0;
  for (let tap = 1; tap <= duration * tapsPerSecond; tap++) {
    const nextMs = Math.round(tap * 1000 / tapsPerSecond);
    autoTaps += advance((nextMs - elapsedMs) / 1000, 'live', farmStart + elapsedMs).autoTaps;
    clock(farmStart + nextMs);
    q.manualTap();
    elapsedMs = nextMs;
  }
  assert.equal(q.get().depth, depth);
  assert.equal(q.get().totalTaps - before.taps, autoTaps + duration * tapsPerSecond);
  assert.deepEqual(q.get().spirits, atWall.spirits);
  return { depth, seconds: duration, manualTaps: duration * tapsPerSecond, autoTaps,
    kills: q.get().totalKills - before.kills, lumen: q.get().lumen - before.lumen,
    shards: q.get().shards - before.shards, motes: q.get().motes - before.motes };
}

if (process.argv[3] === '--manual') {
  const requested = process.argv.slice(4).map(Number);
  const nearWall = Array.from({ length: 15 }, (_, i) => wall - 15 + i).filter(d => !q.endless.isBoss(d));
  const depths = [...new Set([...requested, ...nearWall])].sort((a, b) => a - b);
  console.log(JSON.stringify({ wall, manual: depths.map(measureManual) }, null, 2));
  return;
}

const rows = [];
for (let depth = 1; depth < wall; depth++) {
  if (!q.endless.isBoss(depth)) rows.push(measure(depth, 'live'));
}
const nearWall = rows.filter(row => row.depth >= wall - 15);
assert.equal(nearWall.length, 14);
function bestDepths(list, field) {
  const highest = Math.max(...list.map(row => row[field]));
  return list.filter(row => row[field] === highest).map(row => row.depth);
}
const deepestTap = rows.filter(row => row.tapKills).at(-1).depth;
const deepestCast = rows.filter(row => row.castKills).at(-1).depth;
const passiveCap = rows.filter(row => row.passiveSeconds <= .5).at(-1).depth;
const oneSecondPassive = rows.filter(row => row.passiveSeconds <= 1).at(-1).depth;
const leaders = {};
for (const field of ['lumen', 'shards', 'motes']) {
  leaders[field] = { global: bestDepths(rows, field), nearWall: bestDepths(nearWall, field) };
}
const checked = [...new Set([deepestTap, deepestCast, passiveCap, oneSecondPassive, saved.farmDepth,
  ...Object.values(leaders).flatMap(leader => leader.global.concat(leader.nearWall)),
  ...nearWall.map(row => row.depth)])].sort((a, b) => a - b);
const offlineRate = q.endless.rate();
assert.equal(offlineRate, 1);
for (const depth of checked) {
  assert.deepEqual(measure(depth, 'offline'), rows.find(row => row.depth === depth), 'offline Rift ' + depth);
}
console.log(JSON.stringify({ seconds, originalFrontier: party.depth, wall, pushKills: firstPush.kills,
  continuedWallSeconds: seconds / 2, assessment, party: atWall.activeParty, deepestTap, deepestCast,
  passiveCap, oneSecondPassive, leaders, offlineRate, offlineDepths: checked, rows }, null, 2));
