'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.world={
    init:ensureAdventureDate, prepare:advPreparation, deploy:advDeploy, finish:advFinishFight,
    cast:advCast, tick:advAdvance, current:advSamePeriod, act:worldAction,
    state:worldWrite, page:worldPage, setup:advFightSetup, stats:adventureStats,
    forge:adventureForgeAction, pairs:worldPairs, seasons:worldSeasons,
    set:f=>{advFight=f;}, score:advFightScore, art:adventureArtifacts, skin:worldSkinOpen
  };`));
const q=engine.q,w=q.world,fixture=q.fresh();
fixture.lastSeen=CLOCK;
fixture.questDay=q.day();
fixture.depth=fixture.enemyDepth=fixture.maxDepthEver=16;
for(const sp of q.spiritDefs())fixture.spirits[sp.id]=1;
q.set(fixture);
w.init();
const data=()=>q.get().adventure;
const realm=()=>w.state(data());
const act=(key,id)=>w.act('realm-'+key,String(id));
function fight(mode,team){
  const f=w.prepare(mode);
  if(team)f.teams[0]=team;
  w.deploy(f);
  return f;
}
function play(f){
  for(let n=0;n<600 && f.hp>0 && f.elapsed<f.limit;n++){
    for(const id of ['stone','tide','ember'])w.cast(f,id);
    w.tick(f,.2);
  }
  assert.equal(f.hp,0,JSON.stringify([f.mode,f.level,f.hp]));
  w.finish(f);
  assert(f.cleared,f.reward);
}
const power=q.power('ember');
assert(!data().realm);
const first=fight('abyss');
play(first);
assert.equal(data().fragments,1);
assert.equal(realm().floor,1);
w.finish(first);
assert(first.expired);
assert.equal(data().fragments,1);
let f=fight('abyss');
w.tick(f,60);
w.finish(f);
assert(realm().near>0 && realm().floor===1);
const old=clone(data());
engine.fail(true,true);
f=fight('abyss');
f.hp=0;
w.finish(f);
assert.match(f.reward,/not saved/);
assert.deepEqual(data(),old);
engine.fail(false,false);
w.forge('craft-make','fang');
assert(!data().artifacts.includes('fang'));
data().fragments=2000;
data().sparks=25;
for(const id in data().forms)data().forms[id]=4;
act('path','ember.2');
assert(!realm().paths.ember);
for(const id of ['star','hourglass','lens']){
  w.forge('craft-make',id);
  const wallet=data().fragments;
  for(let l=0;l<=10;l++){
    act('temper',id+'.'+l);
    act('temper',id+'.'+l);
  }
  assert.equal(realm().levels[id],10);
  assert.equal(data().fragments,wallet-220);
}
data().equipped={ember:'star',tide:'hourglass',stone:'lens'};
for(let floor=2;floor<=101;floor++){
  f=fight('abyss');
  assert.equal(f.level,floor);
  assert.equal(f.armor,floor%5===0?2:0);
  play(f);
  assert.equal(realm().floor,floor);
  assert.equal(data().artifacts.includes('fang'),floor>=10);
  assert.equal(w.skin(realm(),1),floor>=25);
  assert.equal(w.skin(realm(),2),floor>=100);
  if(floor===50){
    for(const id in data().forms)for(let path=1;path<=3;path++){
      act('path',id+'.'+path);
      assert.equal(realm().paths[id],path);
      const team=[id,...['stone','tide','ember'].filter(x=>x!==id).slice(0,2)];
      const sample=fight('abyss',team);
      w.cast(sample,id);w.tick(sample,15);
      assert(Number.isFinite(sample.hp));
    }
    act('path','stone.2');
  }
}
assert.equal(data().artifacts.filter(x=>x==='fang').length,1);
const openPicker=fight('abyss');
const priorHit=openPicker.units[0].hit;
act('mastery',0);act('mastery',0);
assert.match(w.setup(openPicker),/Abyss power \+1.5%/);
w.deploy(openPicker);
assert(Math.abs(openPicker.units[0].hit/priorHit-1.015/1.005)<1e-10);
assert.equal(realm().mastery,1);
assert.equal(data().sparks,16);
assert.equal(q.power('ember'),power);
for(const [i,pair] of w.pairs.entries()){
  const team=pair.slice(0,2).concat(pair.includes('stone')?'ember':'stone');
  f=fight('abyss',team);
  w.cast(f,pair[0]);w.cast(f,pair[1]);
  assert.equal(f.links[i],1);
  w.finish(f);
  assert(realm().bonds[i]>0);
}
f=fight('world');
w.set(f);act('team','A');
assert.deepEqual(realm().teams.world3A,f.teams[0]);
w.set(null);
play(f);
assert.equal(data().worldBest,1000);
const personal=data().personal;
play(fight('echo'));
assert.equal(data().personal,personal);
assert.equal(realm().echo,1);
const day=86400000;
for(let i=0;i<4;i++){
  const last=fight('event');
  for(let stage=1;stage<=6;stage++){
    f=fight('event');
    assert.equal(f.level,stage);
    play(f);
  }
  assert.match(w.setup(fight('event')),/Complete/);
  act('skin',last.index+3);
  assert.equal(realm().skin,last.index+3);
  engine.clock(engine.clock()+28*day);
  w.init();
  assert.equal(w.current(last),false);
  assert.equal(realm().floor,101);
}
const returning=fight('event');
assert.equal(returning.level,1,'A completed chapter reopens after four rotations');
assert(realm().cycles.every(n=>n>0));
assert(w.skin(realm(),returning.index+3),'Previous appearance stays unlocked');
play(returning);
engine.clock(engine.clock()+112*day);
w.init();
assert.equal(fight('event').level,2,'Unfinished chapter resumes');
for(const page of ['town','journal','collection'])assert(w.page(page).length>300);
assert(q.save());
const earned=clone(data());
q.load();assert.deepEqual(data(),earned);
assert.deepEqual(q.accept(q.decode(q.export())).adventure,earned);
q.ascend(false);assert.deepEqual(data(),earned);
console.log('PASS 101 Abyss floors, 24 paths, links, artifact prices, saves, 4 events, Star Eater and Ascension');
