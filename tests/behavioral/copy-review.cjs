'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.copy={
    init:ensureAdventureDate, realm:worldWrite, edit:wakeEdit, receipt:rrReturn, pins:rrPins,
    banner:goalBanner, goals:wakeMilestones, forecast:trailForecast, report:teamReport,
    town:worldSanctuary, collection:worldCollection, journal:worldJournal, stories:rrStories,
    gear:adventureArtifactPanel, recap:worldRecap, prep:advPreparation, battle:advFightSetup, boss:adventureDailyBoss
  };`));
const q=engine.q,c=q.copy,f=q.fresh();
f.lastSeen=CLOCK;f.questDay=q.day();
f.depth=f.enemyDepth=f.maxDepthEver=300;
f.activeParty=['ember','tide','stone'];
for(const sp of q.spiritDefs())f.spirits[sp.id]=5;
q.set(f);c.init();
const a=q.get().adventure,r=c.realm(a),w=c.edit(a);
const count=(html,s,n=1)=>assert.equal(html.split(s).length-1,n,s);
a.sparks=6;a.forms.ember=1;a.pin='form-ember';
w.pins=['evo-ember','floor','evo-gale'];
const before=clone(a);
count(c.receipt(a),'Infernal Ember');
count(c.banner(a)+c.goals(a,true),'Infernal Ember');
assert.match(c.goals(a,false),/Main goal .*?data-id="evo-ember"[^>]*>Unpin/);
assert.equal(c.pins(a).length,3);
assert.equal(c.pins(a)[2].lead[3],'gale');
assert.deepEqual(clone(a),before);
assert.match(c.banner(a),/2 left.*Win today for 3 Sparks/);
assert.doesNotMatch(c.banner(a),/2 Sparks short|One Daily Boss win today/);
assert.match(c.forecast(a,{cost:3,have:2,unit:'Fragments'}),/1 Fragment short/);
a.sparks=8;
count(c.banner(a),'Ready');
a.pin='';
assert.match(c.goals(a,true),/Infernal Ember/);
count(c.receipt(a),'Infernal Ember');
const stats=c.report();
count(stats,'with next Empower',3);
assert.equal(stats.match(/→ [0-9]/g).length,5); // Three passive damage previews and two burst previews.
assert.match(stats,/Support ×/);
assert.match(stats,/Empower · 18 Lumen/);
q.get().spirits.ember=10000;
assert.match(c.report(),/Max level.*damage per cast/);
q.get().spirits.ember=5;
const book=c.collection(a,r);
count(book,'aria-current="true"',8);
assert.match(book,/aria-label="Form 1 · Ember"/);
assert.match(book,/Blazing Ember · Current/);
assert.doesNotMatch(book,/Unknown Wisp|Relics/);
count(c.journal(a,r),'Collecting history');
count(c.gear(q.spiritDefs()[0]),'Empty slot');
r.bonds=[1,2,0,0];
count(c.stories(a),'Link in battle');
assert.match(c.stories(a),/1 link · Firestorm/);
assert.match(c.stories(a),/1 more link</);
r.bonds=[10,10,10,10];
assert.doesNotMatch(c.stories(a),/Link in battle/);
assert.match(c.stories(a),/View evolution/);
for(const floor of [0,199,200,300]){
  a.mystery=floor>0;a.voyages=floor?13:0;r.floor=floor;
  const town=c.town(a,r);
  count(town,'data-id="tales"');
  count(town,'data-id="beyond"');
  count(town,'2 Fragments once');
}
const recap=c.recap({casts:1,missed:1,interrupts:1,burst:1},true);
assert.match(recap,/1 cast · 1 interrupt · 1 heal missed · 1 hit during openings/);
assert.doesNotMatch(recap,/Hold a cast/);
const daily=c.battle(c.prep('daily'));
count(daily,c.boss());
assert.doesNotMatch(daily,/Daily boss/i);
assert.doesNotMatch(c.battle(c.prep('range')),/shield → shield|Training arena/);
assert.match(c.battle(c.prep('dummy')),/Practice · 30s/);
console.log('PASS distinct pins, previews, collection, Sanctuary, journal and battle copy');
