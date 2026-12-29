'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.sky={
    pick:pickDailyQuests,claim:claimQuest,init:ensureAdventureDate,change:skyChange,
    parse:skyParse,read:skyRead,bank:skyPending,page:skyPage,home:adventureHome,
    receipt:worldReturn,focus:a=>skyFocus(a,adventureLead()),voice:skyVoice,
    setup:advPreparation,deploy:advDeploy,advance:advAdvance,cast:advCast,
    cue:skyCue,status:advFightStatus,retry:rrRetry,edit:lkEdit
  };`));
const q=engine.q,j=q.sky,day=86400000;
const a=()=>q.get().adventure;
for(const depth of [1,5,8,10,16,300]){
  for(let n=0;n<366;n++){
    const date=new Date(Date.UTC(2026,11,28+n)).toISOString().slice(0,10);
    const player={maxDepthEver:depth};
    const ids=j.pick(date,player);
    assert.deepEqual(ids,j.pick(date,player));
    const metrics=ids.map(id=>{
      const quest=q.questDefs().find(v=>v.id===id);
      assert(q.questEligible(quest,player));
      return quest.metric;
    });
    assert.equal(new Set(metrics).size,3);
  }
}
function seed(){
  const f=q.fresh();f.questDay=q.day();f.lastSeen=q.now();
  f.questIds=['q_kill_small','q_kill_big','q_tap_small'];f.dailyStats.kills=120;
  f.depth=f.maxDepthEver=f.enemyDepth=12;
  f.spirits.ember=f.spirits.tide=5;
  q.set(f);j.init();
}
seed();
assert.equal(j.focus(a())[0],'deeds');
assert.match(j.page(a()),/Login rewards.*Day 7.*3 Prisms.*Next unlocks/);
assert.match(j.home(),/Daily focus/);
assert.equal(j.bank(a()),0);
assert(!j.change('light','0'));
const original=clone(q.get().questIds);
engine.fail(true,false);
assert(!j.claim('q_kill_small',q.day()));
engine.fail(false,false);
assert.equal(j.bank(a()),0);
assert(j.claim('q_kill_small',q.day()));
assert(j.claim('q_kill_big',q.day()));
assert(!j.claim('q_kill_big',q.day()));
assert.equal(j.bank(a()),1);
assert.deepEqual(clone(q.get().questIds),original);
assert.match(j.receipt({elapsedSec:86400}),/Star journal/);
const wallet=()=>[q.get().comets,q.get().prisms,a().sparks,a().fragments];
const paid=wallet();
engine.fail(true,false);assert(!j.change('light','0'));engine.fail(false,false);
assert.equal(j.bank(a()),1);
assert(j.change('light','0'));
assert(!j.change('light','0'));assert(!j.change('wear','1'));
assert.deepEqual(wallet(),paid);
q.load();assert.equal(a().sky.lit,1);
for(let n=1;n<7;n++){
  engine.clock(CLOCK+(n+1)*day);q.get().lastSeen=q.now();
  q.ensureDaily();j.init();
  const id=q.get().questIds[0],def=q.questDefs().find(v=>v.id===id);
  q.get().dailyStats[def.metric]=def.goal;
  assert(j.claim(id,q.day()));
}
assert.equal(j.bank(a()),6);
for(let n=1;n<=6;n++)assert(j.change('light',String(n)));
assert.equal(a().sky.lit,7);assert.equal(j.bank(a()),0);
assert(j.change('wear','1'));assert(!j.change('wear','2'));
assert.match(j.page(a()),/7 \/ 7/);
const earned=clone(a().sky);q.load();
assert.deepEqual(clone(a().sky),earned);
assert.deepEqual(clone(q.accept(q.decode(q.export())).adventure.sky),earned);
q.ascend(false);assert.deepEqual(clone(a().sky),earned);
engine.clock(CLOCK+5*day);q.ensureDaily();
assert.equal(j.bank(a()),0);
engine.clock(CLOCK+8*day);q.get().lastSeen=q.now();q.ensureDaily();j.init();
assert.match(j.page(a()),/The Riverboat/);
assert.equal(j.parse({day:q.day(),earned:1,lit:200,wear:8}).wear,0);
assert.equal(j.parse({day:'bad',earned:50,lit:50}).lit,0);
// A quest already claimed on the installation day is redeemable once.
seed();q.get().questClaimed.q_kill_big=true;
assert.equal(j.bank(a()),1);assert(j.change('light','0'));assert(!j.change('light','1'));
j.edit(a()).favorite='tide';
assert.match(j.voice(a(),86400),/Tide.*water/);
a().pin='form-ember';assert.match(j.home(),/Pinned goal/);
for(let boss=0;boss<3;boss++){
  const f=j.setup('daily');f.boss=boss;j.deploy(f);
  assert.equal(j.cue(f),'calm');
  j.advance(f,12);assert.equal(j.cue(f),'warn');
  const snapshot=JSON.stringify(f);
  assert.match(j.status(f),/Hold /);assert.equal(JSON.stringify(f),snapshot);
  j.advance(f,3);assert.equal(j.cue(f),boss===2?'hit':'stop');
  assert.match(j.status(f),/Cast .* now/);
  if(boss===1){
    const lost=clone(f);j.advance(lost,3.1);assert.match(j.retry(lost),/Missed 1 heal/);
  }
  j.cast(f,f.units[0].id);assert.equal(j.cue(f),'hit');
}
console.log('PASS 2,196 daily draws, manual claims, rollback, migration, seven stars, clock, saves, Wisp, boss cues');
