'use strict';
// Run the production battle and report against a disposable save and clock.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  var sounds=[],clips=[],playCue=wakeSound;
  var Audio=function(path){
    this.play=function(){clips.push({path:path,volume:this.volume});};
    this.pause=function(){};
  };
  wakeSound=function(i){sounds.push(i);playCue(i);};
  refreshAdventures=function(){};
  adventurePage='daily';
  window.qa.tactics={
    init:ensureAdventureDate, realm:worldWrite, prep:advPreparation, deploy:advDeploy, finish:advFinishFight,
    tick:advAdvance, cast:advCast, valid:advTeamsReady, screen:function(f){advFight=f;return adventureBattlePage(f.mode);},
    warning:advWarning, status:advFightStatus, meter:advMeter, sounds:sounds, clips:clips,
    mute:function(value){gameMuted=value;},effects:function(value){wakeEdit(state.adventure).effects=value;},
    change:function(id){lkAction('drill',String(id));return advFight;},
    drill:function(i){lkDrill=i;return advPreparation('range');},
    atlas:function(i){rrPass=i;wakeRematch=rrWaypoints[i+4][0];return advPreparation('replay');}
  };
`));
const q=engine.q,game=q.tactics;
function seed(full){
  const s=q.fresh();s.lastSeen=CLOCK;s.questDay=q.day();
  s.depth=s.enemyDepth=s.maxDepthEver=full?90:1;
  for(const sp of q.spiritDefs())s.spirits[sp.id]=full||sp.id==='ember'?2:0;
  q.set(s);game.init();
  if(full)game.realm(q.get().adventure).floor=300;
}
function start(f,ids){
  if(ids)f.teams[0]=ids;
  assert(game.valid(f));
  game.deploy(f);f.phase='running';
  return f;
}
function at(f,time){game.tick(f,time-f.elapsed);}
function finish(f){
  at(f,f.limit);game.finish(f);
  assert.match(f.reward,/No rewards spent or earned/);
  const result=game.screen(f);
  assert.doesNotMatch(result,/aw-loss|NaN|undefined|Next attempt|Time up/);
  return result;
}
const patterns=[[0,2,1,2],[1,0,1,2],[2,1,0,2],[0,1,2,0]];
seed(true);
patterns.forEach((pattern,i)=>assert.deepEqual(game.atlas(i+4).stances,pattern));
const choices=game.screen(game.prep('dummy'));
assert.equal((choices.match(/data-adv="lk-drill"/g)||[]).length,7);
assert.match(choices,/Prism Regent.*shield → expose → heal → expose/);
assert.match(choices,/King of Hours.*shield → heal → expose → shield/);

// Each drill is achievable with only Ember. No Atlas or evolution unlock required.
for(const full of [false,true]){
  seed(full);
  const saved=clone(q.get().adventure);
  for(let i=0;i<7;i++){
    const f=game.drill(i);
    assert.deepEqual(f.stances,i<3?[i,i,i,i]:patterns[i-3]);
    assert.match(game.screen(f),/Answer all four/);
    start(f);
    assert.match(game.screen(f),/id="af-warning"[^>]*role="status"/);
    for(const [index,time] of [10,22,34,46].entries()){
      at(f,time-4);
      const notice=game.warning(f);
      assert.match(notice,[/Shield incoming/,/Heal incoming/,/Opening soon/][f.stances[index]]);
      at(f,time-1);assert.equal(game.warning(f),notice);
      f.phase='paused';assert.equal(game.warning(f),'');f.phase='running';
      at(f,time+.5);assert.equal(game.warning(f),'');
      const before=f.casts;
      game.cast(f,'ember');game.cast(f,'ember');
      assert.equal(f.responses[index],'Perfect');
      assert.equal(f.casts,before+1);
      if(full)game.cast(f,'tide');
      assert.equal(f.responses.filter(Boolean).length,index+1);
      assert.match(game.status(f),new RegExp((index+1)+'/4 answered'));
    }
    const result=finish(f);
    assert.equal(f.perfect,4);
    assert.match(result,/aw-win.*4\/4 answered.*All four casts/);
    assert.equal(game.sounds.at(-1),9);
    assert.equal(game.meter(f),'0%');
  }
  assert.deepEqual(q.get().adventure,saved);
}

// Late frame and boundary casts cannot double count or recover a missed phase.
seed(true);
const f=start(game.drill(3),['ember','stone','gale']);
at(f,12);game.cast(f,'stone');
assert.equal(f.responses[0],'Interrupted');assert.match(f.event,/Shield broken/);
at(f,27);game.cast(f,'gale'); // opening ended
at(f,37);game.cast(f,'ember'); // heal completed
at(f,47);game.cast(f,'stone'); // inclusive perfect boundary
const result=finish(f);
assert.equal(f.missed,1);assert.equal(f.perfect,1);
assert.match(result,/2\/4 answered.*22s · Expose.*Missed.*34s · Heal.*Missed.*Practice openings/);
assert.equal(game.sounds.at(-1),8);
assert.equal(game.change(7),f,'invalid drill stays on report');
const next=game.change(2);
assert.deepEqual(next.stances,[2,2,2,2]);assert.equal(next.phase,'prep');
assert.deepEqual(next.teams,f.teams);assert.deepEqual(next.responses,[]);
const heal=start(game.drill(1));
at(heal,12.9);game.cast(heal,heal.units[0].id);
assert.match(heal.event,/Heal stopped/);
assert.equal(heal.responses[0],'Interrupted');
assert.doesNotMatch(finish(heal),/aw-win/);
const dummy=start(game.prep('dummy'),['tide','thorn','aurora']);
game.cast(dummy,'tide');game.cast(dummy,'thorn');game.cast(dummy,'aurora');
assert.match(game.status(dummy),/Blessing \+50% · 5s.*Bloom ×2 passive · 6s/);
assert.match(dummy.event,/Ally cooldowns −3s/);
at(dummy,15);assert.equal(game.meter(dummy),'50%');
assert.doesNotMatch(game.status(dummy),/Blessing|Bloom/);
assert.doesNotMatch(finish(dummy),/Perfect timing/);
assert.equal(game.sounds.at(-1),8);
assert(!game.sounds.includes('victory'),'training never plays a saved victory');

const wins=()=>game.clips.filter(c=>c.path==='branding/audio/victory.mp3');
function defeat(){
  const boss=start(game.prep('daily'));
  boss.elapsed=20;boss.hp=0;game.finish(boss);return boss;
}
engine.fail(true,true);const failed=defeat();assert.equal(wins().length,0);
engine.fail(false,false);game.finish(failed);game.finish(failed);
assert.match(game.screen(failed),/lk-finish.*aw-win.*Victory!/);
assert.equal(wins().length,1,'one saved receipt per victory');
const volume=wins()[0].volume;
game.mute(true);defeat();game.mute(false);game.effects(0);defeat();
assert.equal(wins().length,1);
game.effects(1);defeat();assert.equal(wins().length,2);
assert.equal(wins()[1].volume,volume/2);
console.log('PASS 7 drills × 2 rosters, Atlas parity, no progression, status, response timing, retries, saved victories and mixer');
