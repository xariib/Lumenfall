'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { app, clone, CLOCK } = require('./forge-expansion-harness.cjs');
const source = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const {q} = app(source);
const owner = require('./fixtures/team-progression-user-save.json');
const close = (a,b) => assert(Math.abs(a/b-1)<1e-10, a+' vs '+b);
const results = [];
for (const seconds of [0,60]) {
  const save = clone(owner);
  save.lastSeen = save.offlineClockHighWaterMs = CLOCK-seconds*1000;
  q.set(save);
  assert(q.get().legacyDamagePending);
  q.restoreEnemy();
  const old = clone(q.get());
  const cap = old.maxDepthEver;
  const oldRatio = q.sustained(cap)/q.enemyHp(cap);
  const oldHpFraction = old.enemyHp / old.enemyMaxHp;
  q.offline();
  const updated=clone(q.get());
  assert.equal(updated.legacyDamagePending,false);
  assert.equal(updated.schemaVersion,7);
  assert.equal(updated.reachedRiftProtection.depth,cap);
  assert(q.sustained(cap)/q.enemyHp(cap)>=oldRatio);
  if (!seconds) {
    close(updated.enemyHp/updated.enemyMaxHp,oldHpFraction);
    for(const key of ['spirits','heroRarity','wispModules','wispMastery','lumen','shards','maxDepthEver','activeParty'])
      assert.deepEqual(updated[key],old[key]);
  }
  q.save();q.load();assert.deepEqual(q.get(),updated);
  results.push({seconds,depth:cap,before:oldRatio,after:q.sustained(cap)/q.enemyHp(cap)});
}
// A tap-led early account keeps its hits-to-clear on the reached boss.
{
  const save=q.fresh();save.schemaVersion=6;save.depth=save.enemyDepth=save.maxDepthEver=10;
  save.spirits.ember=25;save.lastSeen=save.offlineClockHighWaterMs=CLOCK;
  q.set(save);q.restoreEnemy();
  const oldHit=q.tapAt(10,1,1),oldHp=q.enemyHp(10);
  q.offline();
  assert(q.tapAt(10,1,1)/q.enemyHp(10)>=oldHit/oldHp*(1-1e-12));
}
// A previously earned boss must still be clearable after a real save return.
for (const kind of ['live','offline']) {
  const save=clone(owner);
  save.depth=save.enemyDepth=270;
  save.riftMode='push';save.farmReturnDepth=save.farmDepth=0;
  save.enemyHp=save.enemyMaxHp=1;
  save.lastSeen=save.offlineClockHighWaterMs=CLOCK;
  q.set(save);q.restoreEnemy();q.offline();
  const outcome=q.advance(600,{kind,clockStartMs:CLOCK,visual:false});
  assert(outcome.kills>=10 && q.get().depth>=280,'owner can clear the previously reached boss route '+kind);
}
const s=q.fresh();s.lastSeen=CLOCK;s.totalKills=1000;s.longStudyLevels.wispascend=47;
s.depth=s.maxDepthEver=100;s.spirits.ember=s.spirits.stone=95;s.activeParty=['ember','stone'];
s.lumen=1e12;q.set(s);const before=q.power('ember'),wallet=q.get().lumen,cost=q.empowerCost('ember');
assert(q.empower('ember'));close(q.power('ember')/before,96*195/(95*194)*(294/295)**.75);
assert.equal(q.get().lumen,wallet-cost);
for(const depth of [10,95,101,1500]){
  const push=q.lumen(depth),shards=q.shards(depth);
  q.get().riftMode='farm';
  const factor=1+Math.min(1,Math.max(0,(depth-10)/90))*.1;
  assert(Math.abs(q.lumen(depth)-push*factor)<=Math.max(2,push*1e-12));
  assert(Math.abs(q.shards(depth)-shards*factor)<=Math.max(2,shards*1e-12));
  q.get().riftMode='push';
}
console.log(JSON.stringify({status:'PASS',owner:results,emberGain:q.power('ember')/before-1}));
