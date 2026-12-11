'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { app, clone, CLOCK } = require('./forge-expansion-harness.cjs');
const marker = "if(document.readyState==='loading'){";
const source = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
assert.equal(source.split(marker).length, 2);
const instrumented = source.replace(marker, `window.endlessQa={
  begin:beginSaveHistory, point:addHistoryPoint, event:historyEvent, live:advanceLiveTick, resetClock:resetLiveClock,
  gate:function(id){return forgeGateText(getResearchBuyPlan(RESEARCH.find(function(n){return n.id===id;})));},
  clearSlot:clearStudySlot, queue:toggleStudyQueue, boost:setStudyBoostPreference, start:function(id){return startStudy(LONG_STUDIES.find(function(n){return n.id===id;}),0);}
};` + marker);
let mono = 100;
const game = app(instrumented, undefined, { clockDate:true, performanceNow:() => mono });
const q = game.q;
const baseline = q.fresh();
baseline.lumen = baseline.shards = 1e9;
baseline.maxDepthEver = 200;
baseline.research.resonancereclaim = 1;
baseline.questDay = q.day();
q.set(baseline);
q.endless.begin(true);
assert.equal(q.get().saveHistory.legacy, false);
assert.equal(q.get().saveHistory.points.length, 1);
assert.equal(q.endless.gate('resonancereclaim'), 'Continues at Rift 350');
assert.equal(q.endless.gate('harvesttempering'), 'Unlocks at Rift 200');
q.endless.resetClock();
mono += 1200;
q.endless.live(false);
assert.equal(q.get().saveHistory.activeMs, 1200);
assert.equal(q.get().saveHistory.awayMs, 0);
assert(q.empower('ember'));
const purchase = q.get().saveHistory.events.find(e => e.title.includes('Empower'));
assert(purchase && purchase.detail.includes('Wisp Power') && purchase.detail.includes('Party base DPS') && purchase.detail.includes('Lumen'));
assert(q.buy('arcanecal', 1));
assert(q.get().saveHistory.events.some(e => e.title.includes('Forge') && e.detail.includes('→')));
assert(q.endless.start('guardmastery'));
assert(q.endless.queue('guardmastery'));
assert(q.get().saveHistory.events.some(e => e.title.includes('Lab queue') && e.detail==='OFF'));
assert(q.endless.boost('guardmastery',2,12,true));
assert(q.get().saveHistory.events.some(e => e.title.includes('boost settings') && e.detail.includes('2× for 12h')));
assert(q.endless.clearSlot(0));
assert(q.get().saveHistory.events.some(e => e.title==='Research paused' && e.detail.includes('paid work')));
assert(q.endless.start('guardmastery'));
assert(q.get().saveHistory.events.some(e => e.title==='Lab 1 resumed'));
const saved = clone(q.get().saveHistory);
const afterPurchase = q.get().spirits.ember;
game.fail(true, false);
assert.equal(q.empower('ember'), false);
assert.equal(q.get().spirits.ember, afterPurchase);
assert.deepEqual(q.get().saveHistory, saved);
game.fail(false, false);
q.load();
assert.deepEqual(q.get().saveHistory, saved);
assert.deepEqual(q.decode(q.export()).saveHistory, saved);

// Use a single paid project and no combat power for a long absence. This runs
// the normal catch-up transaction, including time beyond the combat cap.
const legacy = q.fresh();
legacy.lastSeen = CLOCK - 15*3600000;
legacy.totalOfflineSeconds = 3600;
legacy.spirits.ember = 0;
legacy.activeParty = [];
legacy.activeStudies = [{id:'guardmastery',slot:0,remainingSec:900,totalDurationSec:900,speedMult:1}];
q.set(legacy);
q.endless.begin(false);
assert.equal(q.get().saveHistory.legacy, true);
assert.equal(q.get().saveHistory.since, legacy.lastSeen);
assert.equal(q.get().saveHistory.priorAwayMs, 3600000);
const offline = q.offline();
assert.equal(offline.effectiveSec, 12*3600);
assert.equal(q.get().saveHistory.awayMs, 15*3600000);
assert.equal(q.get().totalOfflineSeconds, 13*3600);
assert(q.get().saveHistory.events.some(e => e.source==='Away' && e.title.includes('Lab') && e.detail.includes('tap damage')));
const count = q.get().saveHistory.events.length;
q.offline();
assert.equal(q.get().saveHistory.awayMs, 15*3600000);
assert.equal(q.get().saveHistory.events.length, count);
assert(q.save());
q.load();
assert.equal(q.get().saveHistory.activeMs, 0);
assert.equal(q.get().saveHistory.awayMs, 15*3600000);
const start = q.get().saveHistory.points[0].at;
for (let i=1;i<=500;i++) {
  q.endless.point(CLOCK+i*3600000, true);
  q.endless.event('Player','Upgrade '+i,'Measured effect',CLOCK+i*3600000);
}
assert(q.get().saveHistory.points.length<=240);
assert.equal(q.get().saveHistory.points[0].at, start);
assert.equal(q.get().saveHistory.points.at(-1).at, CLOCK+500*3600000);
assert.equal(q.get().saveHistory.events.length, 180);
assert.equal(q.get().saveHistory.events.at(-1).title, 'Upgrade 500');
const damaged = clone(q.get());
damaged.saveHistory.points.push({at:-1});
damaged.saveHistory.events.push({title:{},at:CLOCK});
assert.doesNotThrow(() => q.set(damaged));
console.log('PASS history migration, active/AFK clocks, paid effects, rollback, restore, offline boundaries, rank gates and bounded lifetime graph');
