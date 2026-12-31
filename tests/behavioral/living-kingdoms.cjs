'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.lk={
    init:ensureAdventureDate, realm:worldWrite, edit:wakeEdit, week:adventureWeek, day:adventureDay,
    read:lkRead, parse:lkParse, act:lkChange, menu:lkMenu, start:advPreparation, deploy:advDeploy, finish:advFinishFight,
    cast:advCast, tick:advAdvance, prep:advFightSetup, valid:advSamePeriod, schedule:lkSchedule,
    race:trailPace, bond:lkBond, profile:lkFriendsPage, team:lkGroup, level:lkLevel, mark:lkMark,
    settings:setGameOption, vault:i=>{rrPass=i;wakeRematch=rrWaypoints[4+i][0];return advPreparation('replay');},
    replay:l=>{rrPass=-1;wakeMod=0;wakeRematch=l;return advPreparation('replay');},
    drill:i=>{lkDrill=i;return advPreparation('range');}
  };`));
const q=engine.q,j=q.lk,D=86400000;
let now=CLOCK;
function jump(days){now+=days*D;engine.clock(now);j.init();}
const f=q.fresh();f.lastSeen=now;f.questDay=q.day();f.depth=f.enemyDepth=f.maxDepthEver=90;
for(const s of q.spiritDefs())f.spirits[s.id]=5;
f.activeParty=['ember','tide','stone'];
q.set(f);j.init();
const data=()=>q.get().adventure,k=()=>j.read(data());
const reload=()=>{q.set(clone(q.get()));j.init();};
const act=(key,id)=>j.act(key,String(id));
const old=clone(q.get());
assert(!data().kingdom);
for(const page of ['companions','library','kingdoms','discovery']){
  const html=j.menu(page,data());assert(html.length>250);assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
}
assert(!data().kingdom);
const bad=j.parse({step:99,route:72,secrets:-1,favorite:'<x>',bonds:{ember:{done:true,wear:true,quest:99}},traces:[{key:'a4',ms:30,points:[200]},null]});
assert(!bad.step&&!bad.route&&!bad.secrets&&!bad.favorite&&!bad.bonds.ember.done&&!bad.traces.length);
function run(b){
  b.teams[0]=['stone','tide','ember'];j.deploy(b);
  assert.match(j.team(b),/Tidal Fortress/);
  for(let n=0;n<460&&b.hp&&b.elapsed<b.limit;n++){
    for(const id of b.teams[0])j.cast(b,id);
    j.tick(b,.2);
  }
  assert.equal(b.hp,0,b.title+' · HP '+b.hp);
  return b;
}
const ms=[];
for(let branch=0;branch<2;branch++){
  q.set(clone(old));j.init();
  for(let i=0;i<5;i++){
    assert(!act('seek',i+1));assert(act('seek',i));assert(!act('seek',i));
    const b=run(j.start('crown'));assert(j.valid(b));
    if(!i){engine.fail(true,true);j.finish(b);engine.fail(false,false);assert.equal(k().step,0);}
    j.finish(b);assert.equal(k().step,3*i+1);assert(!j.valid(b));
    assert(!j.valid(j.start('crown')));
    assert(!act('path',''+(i+1)+branch));assert(act('path',''+i+branch));assert(!act('path',''+i+branch));
    reload();const boss=j.start('crown');
    assert.equal(boss.stances[0],[[2,1],[2,0],[1,2],[2,0],[0,1]][i][branch]);
    run(boss);ms.push(Math.round(1000*boss.elapsed));j.finish(boss);reload();
    assert.equal(k().step,(i+1)*3);
    assert.equal(data().sparks+data().fragments,0);
    assert.equal(j.realm(data()).floor,0);
  }
  assert.equal(k().route,branch?31:0);assert.equal(k().secrets,31);assert(!j.valid(j.start('crown')));
}
assert.equal(k().bonds.ember.wins,10);assert.equal(j.level(k().bonds.ember),3);
assert(act('gift','ember'));assert(!act('gift','ember'));assert(j.mark(data(),'ember'));
assert(act('wear','ember'));assert(!j.mark(data(),'ember'));
assert(act('favorite','ember'));reload();assert.equal(k().favorite,'ember');
assert(!act('favorite','bogus'));assert(!act('path','0'));
const bonds=clone(k().bonds);
for(let i=0;i<3;i++){
  const drill=j.drill(i);j.deploy(drill);j.tick(drill,10.5);j.cast(drill,'ember');assert.equal(drill.perfect,1);
  j.cast(drill,'stone');assert.equal(drill.perfect,1);j.finish(drill);
}
assert.deepEqual(k().bonds,bonds);
const fake={log:{}};
for(const sp of q.spiritDefs())fake.log[sp.id]={casts:2,stops:1};
const copy=j.parse({});
for(let i=0;i<6;i++)j.bond(copy,fake,true);
for(const [id,p] of Object.entries(copy.bonds)){
  p.done=true;p.wear=true;assert(j.mark({kingdom:j.parse(copy)},id));
}
while(j.week()!==j.day())jump(1);
assert(!j.valid(j.start('chorus')));
engine.fail(true,true);assert(!act('find',0));engine.fail(false,false);
assert.equal(k().glass,0);
assert(act('find',0));assert(!act('find',1));jump(1);assert(act('find',0));jump(1);assert(act('find',1));reload();
assert.equal(k().glass,37);
const ticket=k().ticket;assert.equal(ticket,j.week());jump(7);assert.equal(k().ticket,ticket);
const finale=run(j.start('chorus'));assert.equal(finale.stances[0],1);j.finish(finale);
assert.equal(k().finals,1);assert(!k().ticket);assert(!j.valid(finale));
assert(j.settings('saver',1));assert(!j.settings('saver',2));reload();assert(k().saver);
const date=new Date(2026,1,1,20,25).getTime();
const clock=j.schedule({trip:date},[22,7,9,-1,-1,-1,-1]);
assert.equal(clock.quietStart,22);assert.equal(clock.quietEnd,7);
assert.equal(new Date(clock.trip).getHours(),9);assert.equal(new Date(clock.trip).getDate(),2);
j.realm(data()).floor=50;
let attempt=run(j.replay(1));j.finish(attempt);reload();
let rival=j.replay(1);assert(rival.ghost);assert.match(j.race(rival),/HP at 0s/);
assert.equal(rival.ghost.points[0],100);assert(rival.ghost.points[1]<100);
assert(!j.replay(2).ghost);
for(let i=2;i<=22;i++){attempt=run(j.replay(i));j.finish(attempt);}
assert.equal(k().traces.length,20);
assert(!j.replay(1).ghost);assert(j.replay(1).rival);
const earned=clone(k());q.load();assert.deepEqual(k(),earned);
assert.deepEqual(q.accept(q.decode(q.export())).adventure.kingdom,earned);
const before=q.get().ascendCount;q.ascend(false);assert.equal(q.get().ascendCount,before+1);
assert.deepEqual(k(),earned);
// Capture the original Rift presenter before the simulation harness stubs it.
// Only DOM, motion query and audio playback are fakes.
function motionBoot(mode){
  const {q}=app(source.replace(marker,'var combatView=emitCombatVfx;'+marker+`
    var clips=[], enemy={moves:0,animate:function(){this.moves++;}};
    var Audio=function(path){this.play=function(){clips.push(path);};this.pause=function(){};};
    var card={setAttribute:function(key,value){this[key]=value;}};
    document.getElementById=function(){return {classList:{contains:function(){return true;}}};};
    document.querySelector=function(){return card;};
    els['enemy-stage']={closest:function(){throw Error('Unexpected combat layout read');}};
    window.matchMedia=function(){return {matches:${mode==='os'}};};
    window.qa.feedback={clips:clips,enemy:enemy,card:card,paint:lkPaint,motion:lkMotion,
      cast:function(){rrStarted=true;combatView('support','#fff','tide');},
      setup:function(){ensureAdventureDate();adventurePage='range';},
      option:setGameOption,mute:function(){gameMuted=true;}};
  `));
  const ui=q.feedback;
  assert.equal(!!ui.motion(),mode!=='os','fresh Rift before Adventures');
  ui.setup();
  if(mode==='low')assert(ui.option('quality',0));
  if(mode==='still'||mode==='saver')assert(ui.option(mode,1));
  return ui;
}
for(const mode of ['os','low','still','saver','normal']){
  const ui=motionBoot(mode),silentMotion=mode!=='normal';
  assert.equal(!!ui.motion(),!silentMotion);
  if(silentMotion){
    ui.cast();
    assert(+ui.card['data-cast-until']>0);
    assert.equal(ui.clips.length,1,'Rift support still audible');
  }
  const field=()=>({querySelector:()=>ui.enemy,getAttribute(key){return this[key];},setAttribute(key,v){this[key]=v;}});
  const node=field(),fight=Object.seal({windows:0,next:10,elapsed:6,limit:60,boss:1});
  ui.paint(node,fight);
  assert.equal(node['data-warn'],'yes','four-second warning with '+mode);
  fight.windows=1;fight.elapsed=10;fight.next=22;
  ui.paint(node,fight);ui.paint(node,fight);ui.paint(field(),fight);
  assert.equal(node['data-warn'],'no');
  assert.equal(node['data-round'],'1');
  assert.equal(ui.clips.filter(c=>c.endsWith('cast6.mp3')).length,1,'one phase cue across resume');
  assert.equal(ui.enemy.moves,silentMotion?0:1);
  ui.mute();fight.windows++;ui.paint(node,fight);
  assert.equal(ui.clips.filter(c=>c.endsWith('cast6.mp3')).length,1,'device mute wins');
}
console.log('PASS five kingdoms, both branches, weekly finale, companions, drills, records, reminders and saves · guardian times ms',ms);
