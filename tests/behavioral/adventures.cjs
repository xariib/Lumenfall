'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {app, CLOCK, clone} = require('./comet-expansion-harness.cjs');
const source = fs.readFileSync(require.resolve('../../index.html'), 'utf8');
const marker = "if(document.readyState==='loading'){";
const engine = app(source.replace(marker, marker + `
  window.qa.adventures={
    init:ensureAdventureDate, lead:adventureLead, quote:adventureYield, free:adventureFree,
    send:function(i,ids){adventureRoute=i;adventureParty=ids;launchAdventure();},
    end:adventureTripEnd, claim:claimAdventure, finish:finishAdventureBattle,
    week:adventureWeek, day:adventureDay, ready:adventureReady,
    page:adventureExpeditions, home:adventureHome, plan:adventurePlanRoute,
    suggest:adventureSuggestion, toggle:toggleCrewSuggestion, prepare:adventurePrepare,
    crew:function(){return adventureParty.slice();}, edit:worldWrite, collect:claimReadyCrews,
    batch:function(){return readyCrews(state.adventure).map(tripKey).join(',');}
  };`));
const q = engine.q, api = q.adventures;
const data = () => q.get().adventure;
const key = trip => trip.start + '-' + trip.route;
const hr = 3600000;
const original = q.fresh();
original.questDay = q.day();
original.depth = original.enemyDepth = original.maxDepthEver = 21;
for (const sp of q.spiritDefs()) original.spirits[sp.id] = 2;
q.set(original);
assert.ok(!data(), 'Pre-Adventures save loads unchanged');
assert.equal(api.lead()[0], 'daily');
api.init();
assert.equal(api.free().length, 8);
assert.ok(api.quote(0,['ember']).reward > api.quote(0,['thorn']).reward);
assert.ok(api.quote(1,['stone','tide']).reward > api.quote(1,['tide']).reward);
assert.match(api.home(), /Expeditions/);
const activeParty = clone(q.get().activeParty);
engine.fail(true,false);
api.send(0,['ember']);
assert.equal(data().trips.length, 0, 'Primary write failure rolls dispatch back');
engine.fail(false,false);
api.send(0,['ember']);
const t = clone(data().trips[0]);
assert.equal(api.end(t),CLOCK+2*hr);
for(const [route,crew] of [[0,['stone']],[1,['ember']],[1,['stone','stone']],[1,[]],[2,['fake']],[2,['stone','gale','tide','thorn']]]){
  api.send(route,crew);
  assert.deepEqual(data().trips,[t], 'No route, duplicate, unavailable or oversized crew');
}
api.send(1,['stone','tide']);
api.send(2,['void']);
api.send(3,['aurora']);
assert.equal(data().trips.length,3,'Only three simultaneous expeditions');
assert.deepEqual(q.get().activeParty,activeParty,'Expeditions leave the Rift formation intact');
const [ruins,cave,abyss] = clone(data().trips);
assert.equal(api.end(cave),CLOCK+6*hr);
assert.equal(api.end(abyss),CLOCK+12*hr);
const save = q.export();
q.load();
assert.deepEqual(data().trips,[ruins,cave,abyss]);
assert.deepEqual(q.accept(q.decode(save)).adventure.trips,data().trips);
engine.clock(api.end(t)-1);
api.claim(key(t));
assert.equal(data().trips.length,3);
engine.clock(api.end(t));
assert.equal(api.lead()[0],'voyages');
assert.match(api.page(), /Collect reward/);
const shards = q.get().shards;
engine.fail(true,false);
api.claim(key(t));
assert.equal(q.get().shards,shards);
assert.equal(data().trips.length,3);
engine.fail(false,false);
api.claim(key(t));
api.claim(key(t));
assert.equal(q.get().shards,shards+t.reward);
assert.equal(data().voyages,1);
api.send(3,['aurora','titan']);
const sanctuary = clone(data().trips[2]);
assert.equal(api.end(sanctuary),CLOCK+26*hr);
engine.clock(CLOCK+96*hr);
q.load();
assert.equal(api.ready(data()).length,3,'Ready trips never expire at the offline combat cap');
const motes = q.get().motes;
for(const trip of [cave,abyss,sanctuary]) api.claim(key(trip));
assert.equal(q.get().motes,motes+cave.reward);
assert.equal(data().fragments,abyss.reward);
assert.equal(data().sparks,sanctuary.reward);
assert.equal(data().voyages,4);
assert.equal(data().trips.length,0);
assert.equal(api.lead()[0],'evolve');

const wallet=()=>[data().sparks,data().fragments,data().victories,data().stage];
const before=wallet();
engine.fail(true,false);
api.finish('daily',1300,true);
assert.deepEqual(wallet(),before,'Failed boss write cannot consume the daily reward');
engine.fail(false,false);
api.finish('daily',400,false);
api.finish('daily',1100,true);
api.finish('daily',1190,true);
api.finish('daily',500,false);
assert.equal(data().dailyBest,1190);
assert.deepEqual(wallet(),[before[0]+3,before[1]+2,1,0]);
api.finish('world',249,false);
api.finish('world',250,false);
api.finish('world',550,false);
api.finish('world',340,false);
assert.equal(data().worldBest,550);
assert.deepEqual(wallet(),[before[0]+4,before[1]+2,1,0]);
api.finish('weekly',720,false);
for(let i=0;i<21;i++)api.finish('weekly',1000,true);
assert.deepEqual(wallet(),[before[0]+24,before[1]+22,1,20]);
const monday = (api.week()+7)*24*hr;
engine.clock(monday-1);
api.init();
api.finish('daily',1150,true);
assert.equal(data().stage,20);
assert.equal(data().dailyWin,true);
engine.clock(monday);
api.init();
assert.equal(data().stage,0);
assert.equal(data().dailyWin,false);
assert.equal(data().worldBest,0);
assert.equal(data().dailyBest,0);
api.finish('daily',1200,true);
const mondayWallet=wallet();
engine.clock(monday-1);
api.init();
api.finish('daily',1200,true);
assert.deepEqual(wallet(),mondayWallet,'Clock rollback does not reopen a paid day');
q.load();
assert.deepEqual(wallet(),mondayWallet);
const dirty=clone(q.get());
dirty.adventure.trips=[t,t,{route:3,party:['bad'],start:42,reward:7}];
dirty.adventure.forms.ember=29;
dirty.adventure.artifacts=['anvil','anvil','bad'];
dirty.adventure.equipped={ember:'anvil',stone:'anvil',tide:'bad'};
q.set(dirty);
assert.deepEqual(data().trips,[t]);
assert.equal(data().forms.ember,4);
assert.deepEqual(data().artifacts,['anvil']);
assert.deepEqual(data().equipped,{ember:'anvil'});
// Compare all legal combinations. The suggested crew must leave as many Wisps free as possible.
engine.clock(monday+5*24*hr);
q.set(clone(original));api.init();
data().pin='form-ember';data().dailyWin=true;data().worldBest=250;data().stage=20;
assert.match(api.lead()[2],/Ancient Sanctuary/);
assert.equal(api.plan(data()),3);
data().pin='item-anvil';
assert.equal(api.plan(data()),2);
data().forms.ember=2;data().artifacts=['star','hourglass'];
data().equipped={ember:'hourglass',stone:'star'};
api.edit(data()).levels.star=7;
function compareCrews(route){
  const pool=api.free().map(w=>w.id),picks=[];
  function add(ids,start){
    if(ids.length)picks.push({ids,reward:api.quote(route,ids).reward});
    if(ids.length<3)for(let i=start;i<pool.length;i++)add(ids.concat(pool[i]),i+1);
  }
  add([],0);
  const best=api.suggest(route,[]);
  assert(picks.some(p=>p.ids.length===best.ids.length && p.reward===best.reward));
  assert(best.ids.every(id=>pool.includes(id)));
  assert.equal(new Set(best.ids).size,best.ids.length);
  assert.equal(api.quote(route,best.ids).reward,best.reward);
  assert(picks.every(p=>p.reward<best.reward || p.reward===best.reward && p.ids.length>=best.ids.length));
}
for(let route=0;route<5;route++)compareCrews(route);
data().pin='form-ember';data().crews[3]=['tide'];
const pending=clone(q.get());
api.prepare(3);assert.deepEqual(api.crew(),['tide']);
api.toggle();assert.equal(api.crew().length,2);
assert.match(api.page(),/Undo crew change/);
api.toggle();assert.deepEqual(api.crew(),['tide']);
assert.deepEqual(clone(q.get()),pending);
api.send(3,['aurora','titan']);
for(const route of [0,1,2,4])compareCrews(route);
api.send(2,['void']);api.send(4,['tide']);
const [long,medium,short]=clone(data().trips);
engine.clock(api.end(short));assert.doesNotMatch(api.page(),/data-adv="collect-ready"/);
engine.clock(api.end(medium));const pairKey=api.batch();
assert.match(api.page(),/Collect all · 2 crews/);
const pairSave=clone(q.get());
engine.fail(true,false);assert.equal(api.collect(pairKey),false);
assert.deepEqual(data(),pairSave.adventure);
engine.fail(false,false);assert(api.collect(pairKey));
assert.deepEqual(data().trips,[long]);
assert.equal(data().fragments,medium.reward+short.reward);
assert.equal(data().week.trip,2);
assert.equal(api.collect(pairKey),false);
assert.equal(data().voyages,2);
q.load();assert.deepEqual(data().trips,[long]);

// Old receipt cannot take an extra return, including a weekend route after the weekend ends.
q.set(clone(pairSave));engine.clock(api.end(long)+90*24*hr);api.init();
assert.equal(api.collect(pairKey),false);assert.equal(data().trips.length,3);
const fullKey=api.batch(),fullSave=clone(q.get());
assert(api.collect(fullKey));
assert.equal(data().today.trip,3);assert.equal(data().week.trip,3);
assert.equal(data().sparks,long.reward);assert.equal(data().voyages,3);
assert.deepEqual(data().crews[3],long.party);
const collected=clone(data());
q.load();assert.deepEqual(data(),collected);
assert.deepEqual(q.accept(q.decode(q.export())).adventure,collected);
q.set(clone(fullSave));
for(const trip of [short,medium,long])api.claim(key(trip));
assert.deepEqual(data(),collected,'Batch exactly preserves single claims, including journal order');
for(const currency of ['sparks','fragments','voyages']){
  const extreme=clone(fullSave);
  extreme.adventure[currency]=Number.MAX_SAFE_INTEGER-1;
  q.set(extreme);
  const before=clone(data());
  assert.equal(api.collect(fullKey),false);
  assert.deepEqual(data(),before,'Unsafe '+currency+' rolls back the entire batch');
  if(currency==='sparks'){
    api.claim(key(long));
    assert.deepEqual(data(),before,'Unsafe single collection keeps the reward pending too');
  }
}
q.set(clone(fullSave));
data().trips=[ruins,cave,long];
const mixed=clone(q.get()),mixedKey=api.batch();
engine.fail(true,false);
assert.equal(api.collect(mixedKey),false);
assert.deepEqual(data(),mixed.adventure);
assert.equal(q.get().shards,mixed.shards);assert.equal(q.get().motes,mixed.motes);
engine.fail(false,false);
assert(api.collect(mixedKey));q.load();
assert.equal(q.get().shards,mixed.shards+ruins.reward);
assert.equal(q.get().motes,mixed.motes+cave.reward);
assert.deepEqual(q.get().activeParty,mixed.activeParty);
assert.equal(api.collect(mixedKey),false);
console.log('PASS Expeditions, optimal crews, atomic returns, backups, party locks, goals, storage failure, UTC reset and replay guards');
