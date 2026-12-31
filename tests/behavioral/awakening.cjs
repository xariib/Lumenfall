'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.aw={
    init:ensureAdventureDate, prep:advPreparation, deploy:advDeploy, finish:advFinishFight,
    cast:advCast, tick:advAdvance, ready:advTeamsReady, action:wakeAction, report:wakeReport,
    picture:wakeFigure, portrait:adventurePortrait, original:wispPortrait, settings:gameMediaSettings,
    option:setGameOption, landing:wakeLanding, badge:wakeBadge, roster:wakeIds, zone:wakeZone, map:wakeMap,
    realm:worldWrite, card:wakeProfileCard, book:wakeBookPage, town:worldBuild, normalize:wakeNormalize,
    replay:l=>{wakeRematch=l;return advPreparation('replay');}
  };`));
const q=engine.q,w=q.aw,fixture=q.fresh();
fixture.lastSeen=CLOCK;
fixture.questDay=q.day();
fixture.depth=fixture.enemyDepth=fixture.maxDepthEver=16;
for(const sp of q.spiritDefs())fixture.spirits[sp.id]=1;
q.set(fixture);
w.init();
const data=()=>q.get().adventure;
const realm=()=>w.realm(data());
function deploy(f){
  assert(w.ready(f));
  w.deploy(f);
  return f;
}
function win(f,seconds=12){
  deploy(f);
  f.hp=0;f.elapsed=seconds;
  w.finish(f);
}
assert(!data().awake);
assert.equal(w.town(data()),0);
assert(!w.ready(w.prep('trial')));
assert(!w.ready(w.replay(1)));
const pictures=new Set(),badges=new Set();
for(const id of w.roster){
  const sp=q.spiritDefs().find(s=>s.id===id);
  for(let rank=0;rank<5;rank++){
    const form=w.picture(id,rank);
    pictures.add(form);
    assert(form.includes(w.original(sp,rank)));
    assert(form.includes('<use href="#wisp-'+id+'"'));
    data().forms[id]=rank;
    for(const quality of [0,1,2]){
      data().awake={quality};
      assert.equal(w.portrait(id),form,'same portrait at every detail level');
    }
    delete data().awake;
  }
  delete data().forms[id];
  for(let i=1;i<=3;i++)badges.add(w.badge(id,i));
}
assert.equal(pictures.size,40);
assert.equal(badges.size,24);
assert.doesNotMatch(w.landing(),/options|Sound|FX/);
assert.match(w.settings(null),/data-media="music" value="2" aria-pressed="true"/);
assert.doesNotMatch(source,/Sound &(?:amp;)? FX|data-adv="wake-set"|Reduce Adventure motion/);
for(const [key,value] of [['fps',59],['quality',3],['still',2],['effects',-1],['music',5],['ambience',2.4],['stars',1]]){
  assert.equal(w.option(key,value),false);
}
assert.deepEqual([1,11,26,51,76,100,101].map(w.zone),[0,1,2,3,4,5,6]);
const normalized=w.normalize({music:9,fps:90,quality:7,pins:['pair1','pair1','xyz'],notes:[{route:9,wisp:'ember',day:2}],
  records:{1:55},stars:['tide','tide',4,'evil']},data());
assert.deepEqual([normalized.music,normalized.fps,normalized.quality],[0,60,1]);
assert.deepEqual(clone(normalized.records),{});
assert.deepEqual(clone(normalized.pins),['pair1']);
assert.deepEqual(clone(normalized.stars),['tide']);
assert.equal(normalized.notes.length,0);
for(const id of ['floor','tower','path','pair0'])w.action('pin',id);
for(const id of ['ember','tide','stone','gale'])w.action('star',id);
w.option('fps',30);
w.option('music',2);
q.set(clone(q.get()));
assert.deepEqual(clone(data().awake.pins),['floor','tower','path']);
assert.equal(w.card(data()).stars.length,3);
assert.equal(data().awake.fps,30);
assert.equal(data().awake.music,2);
assert.equal(data().awake.effects,2);
const levels=w=>[w.music,w.effects,w.ambience];
assert.deepEqual(levels(w.normalize({},data())),[2,2,1]);
assert.deepEqual(levels(w.normalize({music:0,effects:0,ambience:0},data())),[2,2,1]);
assert.deepEqual(levels(w.normalize({music:0,effects:3,ambience:0},data())),[0,3,0]);
for(const key of ['music','effects','ambience'])w.option(key,0);
q.set(clone(q.get()));
assert.deepEqual(levels(data().awake),[0,0,0],'explicit silence survives a reload');
const before=clone(data());
let f=deploy(w.prep('dummy'));
w.cast(f,'tide');w.cast(f,'stone');
w.tick(f,30);
assert.equal(f.elapsed,30);
assert(f.linkPower>0 && f.log.tide.passive>0);
w.finish(f);
assert.match(w.report(f),/DPS/);
assert.deepEqual(clone(data()),before);
realm().bonds[1]=9;
f=deploy(w.prep('abyss'));
w.cast(f,'tide');w.cast(f,'stone');
w.tick(f,10);f.hp=0;w.finish(f);
assert.equal(data().fragments,3);
assert.equal(data().awake.records[1],10000);
assert.equal(data().awake.links,2);
f=deploy(w.prep('abyss'));
w.cast(f,'tide');w.cast(f,'stone');
f.hp=0;w.finish(f);
assert.equal(data().fragments,4);
realm().floor=101;
w.action('range','81');
assert.match(w.map(data()),/data-id="81"/);
const max=w.replay(10).max;
for(const m of [1,2,3]){
  w.action('rule',String(m));
  f=w.replay(10);
  if(m===1)assert.equal(f.max,Math.ceil(max*1.2));
  if(m===2)assert.equal(f.regen,4);
  if(m===3)assert.equal(f.limit,40);
  const old=clone(data());win(f);
  assert.deepEqual(clone(data()),old);
}
w.action('rule','0');
win(w.replay(1),5);
win(w.replay(1),8);
assert.equal(data().awake.records[1],5000);
const sparks=data().sparks;
engine.fail(true,true);
win(w.prep('trial'));
engine.fail(false,false);
assert.equal(data().sparks,sparks);
win(w.prep('trial'));
q.set(clone(q.get()));
win(w.prep('trial'),7);
assert.equal(data().sparks,sparks+2);
assert.equal(data().awake.trialTime,7000);
assert.equal(data().fragments,4);
assert.equal(realm().floor,101);
f=w.prep('trial');f.period-=7;
assert(!w.ready(f));
// Exercise the real Settings switch and mixer against a silent player and the
// same device storage over separate boots, without browser autoplay policy.
function audioBoot(storage){
  return app(source.replace(marker,marker+`
    var clips=[],button={setAttribute:function(k,v){this[k]=v;}},label={};
    var Audio=function(src){
      this.src=src;this.paused=true;clips.push(this);
      this.pause=function(){this.paused=true;};
      this.play=function(){this.paused=false;};
    };
    var get=document.getElementById;
    document.getElementById=function(id){
      return id==='sound-switch'?button:id==='sound-state'?label:get(id);
    };
    window.qa.audio={setup:setupGameSound,button:button,clips:clips,option:setGameOption,
      welcome:function(){wakeSound('homecoming',true);},
      start:function(){rrStarted=true;wakeMix();},
      run:function(hidden){
        document.hidden=hidden;adventurePage='home';wakeMix();wakeSound(1);
      }};
  `),storage);
}
const fresh=audioBoot(),media=fresh.q.audio;
media.setup();
media.start();
const rift=media.clips.find(c=>c.src.endsWith('rift.mp3'));
assert(rift && !rift.paused);
const originalVolume=rift.volume;
assert(media.option('music',1));
assert.equal(rift.volume,originalVolume/2);
assert(media.option('ambience',0));
assert(media.clips.find(c=>c.src.endsWith('grove.mp3')).paused);
assert(media.option('effects',3));
assert(media.clips.some(c=>c.src.endsWith('cast9.mp3')&&!c.paused));
media.welcome();
assert(media.clips.some(c=>c.src.endsWith('homecoming.mp3')&&!c.paused&&c.volume===.052*3));
media.button.onclick();
media.welcome();
assert(media.option('effects',4));
assert(media.clips.every(c=>c.paused));
assert(media.option('still',1));
assert(media.option('quality',0));
fresh.fail(true,true);
assert.equal(media.option('quality',2),false);
fresh.fail(false,false);
const saved=audioBoot(fresh.storage).q.get().adventure;
assert.equal(saved.realm.still,true);
assert.equal(saved.awake.quality,0);
assert.deepEqual(levels(saved.awake),[1,4,0]);
const first=audioBoot(),sound=first.q.audio;
first.q.set(clone(q.get()));
sound.option('music',3);
sound.option('effects',2);
sound.option('ambience',1);
const savedMix=clone(first.q.get().adventure.awake);
sound.setup();
assert.equal(sound.button['aria-checked'],'true');
sound.run(false);
assert.equal(sound.clips.length,3);
sound.run(true);
assert(sound.clips.every(c=>c.paused));
sound.run(false);
assert(sound.clips.slice(0,2).every(c=>!c.paused));
sound.button.onclick();
assert(sound.clips.every(c=>c.paused));
assert.deepEqual(clone(first.q.get().adventure.awake),savedMix);
const boot=audioBoot(first.storage),restarted=boot.q.audio;
restarted.setup();
assert.equal(restarted.button['aria-checked'],'false');
assert.deepEqual(clone(boot.q.get().adventure.awake),savedMix);
restarted.run(false);
assert.equal(restarted.clips.length,0);
restarted.button.onclick();
assert.equal(restarted.clips.length,2);
assert(restarted.clips.every(c=>!c.paused));
console.log('PASS Awakening portraits, saves, goals, practice, mastery, rematches, trial limits, sound migration and device mute');
