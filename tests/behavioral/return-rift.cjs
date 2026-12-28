'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.rr={
    init:ensureAdventureDate, realm:worldWrite, edit:wakeEdit, receipt:worldReturn, pins:rrPins,
    stories:rrStories, build:rrBuild, atlas:rrAtlas, frame:rrFrame, portrait:adventurePortrait,
    compare:rrCompare, item:adventureArtifact, roster:adventurers, week:adventureWeek, race:rrTrialFloor,
    prep:advPreparation, deploy:advDeploy, finish:advFinishFight, cast:advCast, tick:advAdvance,
    current:advSamePeriod, timeline:worldTimeline, retry:rrRetry, action:wakeAction, tips:wakePracticePanel,
    vault:i=>{rrPass=i;wakeRematch=rrWaypoints[4+i][0];return advPreparation('replay');},
    ordinary:l=>{rrPass=-1;wakeRematch=l;return advPreparation('replay');}
  };`));
const q=engine.q,w=q.rr,fixture=q.fresh();
fixture.lastSeen=CLOCK;fixture.questDay=q.day();
fixture.depth=fixture.enemyDepth=fixture.maxDepthEver=90;
for(const sp of q.spiritDefs())fixture.spirits[sp.id]=5;
q.set(fixture);w.init();
const data=()=>q.get().adventure;
const realm=()=>w.realm(data()),profile=()=>w.edit(data());
const reload=()=>q.set(clone(q.get()));
assert.match(w.stories(data()),/Chapter II/);
assert.match(w.build(data()),/Forge/);
assert(!w.current(w.vault(0)));
assert.match(w.atlas(data()),/Clear 125 more floors/);
assert(!w.current(w.prep('trial')));
data().pin='item-anvil';
data().artifacts=['star','hourglass','lens'];
data().equipped={ember:'star',tide:'hourglass',stone:'lens'};
data().fragments=41;
profile().pins=['floor','gear-star','evo-tide'];
const before=clone(data());
const receipt=w.receipt({elapsedSec:86400});
assert.equal((receipt.match(/data-return=/g)||[]).length,5);
assert.match(receipt,/Iron Anchor/);assert.match(receipt,/Night Fang/);
assert.equal(w.pins(data())[2].lead[0],'artifacts');
assert.deepEqual(clone(data()),before,'recap is read-only');
realm().floor=100;realm().bonds=[12,10,10,10];
for(const id in data().forms)data().forms[id]=4;
for(const id of data().artifacts)realm().levels[id]=10;
realm().paths={stone:2,ember:3,tide:3};
assert.equal((w.stories(data()).match(/Story complete/g)||[]).length,8);
assert.match(w.portrait('ember'),/Falling Star/);
assert.match(w.compare(data(),w.roster()[0],w.item('anvil'),w.item('star')),/8% → 24%/);
assert.deepEqual(new Set(Array.from({length:5},(_,i)=>w.race(data(),w.week()+7*i))),new Set([10,20,30,50,100]));
function play(f){
  f.teams[0]=['stone','tide','ember'];
  w.deploy(f);
  for(let n=0;n<600&&f.elapsed<f.limit&&f.hp>0;n++){
    for(const id of f.teams[0])w.cast(f,id);
    w.tick(f,.2);
  }
  assert.equal(f.hp,0,JSON.stringify([f.mode,f.level,f.limit,f.hp,f.max]));
  w.finish(f);
}
const sparks=data().sparks,fragments=data().fragments;
const t=w.prep('trial');
play(t);reload();
assert.equal(data().sparks,sparks+2);
assert.equal(profile().trialFloor,t.level);
assert.equal(profile().times[t.race],profile().trialTime);
assert.equal(profile().weeks,1);
play(w.prep('trial'));
assert.equal(data().sparks,sparks+2);
assert.equal(profile().weeks,1);
const old=clone(q.get());
delete old.adventure.awake.trialFloor;
delete old.adventure.awake.weeks;
q.set(old);
assert.equal(w.prep('trial').level,10,'legacy weekly win keeps its original race');
play(w.prep('trial'));assert.equal(data().sparks,sparks+2);
engine.clock(CLOCK+7*86400000);
assert(!w.current(t),'expired trial cannot pay again');
w.init();
play(w.prep('trial'));assert.equal(data().sparks,sparks+4);
assert.equal(profile().weeks,2);
assert.equal(realm().floor,100);
engine.clock(CLOCK+7*86400000);
const times=[];
for(let i=0;i<4;i++){
  const floor=125+25*i;
  realm().floor=floor-1;
  assert(!w.current(w.vault(i)));
  realm().floor=floor;
  const f=w.vault(i);
  assert(w.current(f));
  assert.equal(f.level,floor);
  assert(w.timeline(f).endsWith(f.limit+'s</div>'));
  assert.match(w.retry(f),/Next attempt/);
  const old=clone(data());
  if(!i){
    engine.fail(true,true);play(w.vault(i));engine.fail(false,false);
    assert.deepEqual(clone(data()),old,'failed write restores previous profile');
  }
  play(f);
  const record=profile().vaults[i];
  assert(record>0);times.push(record);
  const replay=w.vault(i);w.deploy(replay);replay.hp=0;replay.elapsed=replay.limit;w.finish(replay);
  assert.equal(profile().vaults[i],record);
  w.action('frame',String(i+1));
  reload();
  assert.equal(profile().frame,i+1);
  assert(w.frame(profile()));
  assert.equal(realm().floor,floor);
  assert.equal(data().sparks,sparks+4);
  assert.equal(data().fragments,fragments);
  assert.equal(w.ordinary(floor).vault,undefined);
}
const malformed=clone(q.get());
malformed.adventure.awake.vaults=[-5,0,'x',61000];
malformed.adventure.awake.frame=1;
malformed.adventure.awake.times={'100-2':-4,untrusted:5};
q.set(malformed);
assert.deepEqual(clone(profile().vaults),[0,0,0,0]);
assert.deepEqual(clone(profile().times),{});
assert.equal(profile().frame,0);
console.log('PASS return, eight stories, equipment, five weekly guardians, migration, rollback, four vaults (ms)',times);
