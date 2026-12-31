'use strict';
// Exercise the production battle, save and recovery paths using disposable state.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.review={
    dom:document, guide:TUTORIAL_STEPS, badge:adventureBadge, swap:advSwapSquad,
    init:ensureAdventureDate, prep:advPreparation, deploy:advDeploy, finish:advFinishFight, cast:advCast,
    tick:advAdvance, score:advFightScore, valid:advTeamsReady, saveTeam:(f,id)=>{advFight=f;worldAction('realm-team',id);advFight=null;},
    realm:worldWrite, setup:advFightSetup, kit:worldCanLoad, page:adventureHome, hint:lkGroup, link:advLinkCue, next:advFirstForm,
    atlas:i=>{rrPass=i;wakeRematch=rrWaypoints[i+4][0];return advPreparation('replay');}
  };`));
const q=engine.q,j=q.review,data=()=>q.get().adventure;
function seed(){
  const s=q.fresh();s.lastSeen=CLOCK;s.questDay=q.day();
  s.depth=s.enemyDepth=s.maxDepthEver=40;
  for(const sp of q.spiritDefs())s.spirits[sp.id]=2;
  q.set(s);j.init();j.realm(data()).floor=300;
}
function fight(mode,team){
  const f=j.prep(mode);
  if(team)f.teams[0]=team;
  j.deploy(f);
  return f;
}
const checks=[];
function check(name,run){
  seed();
  try{run();checks.push(name);}
  catch(e){process.exitCode=1;console.error(name,e.message.slice(0,200));}
}
check('intro hides after focus transfer',()=>{
  const src=source.slice(source.indexOf('function playStartupIntro'),source.indexOf('function hasMeaningfulOfflineProgress'));
  assert(src.indexOf('closeOverlay(intro)')>=0 && src.indexOf("intro.setAttribute('aria-hidden','true')")>src.indexOf('closeOverlay(intro)'));
});
check('guide announces steps and connects the first fight and quest to their rewards',()=>{
  const intro=j.guide.slice(0,3).map(s=>s.body).join(' ');
  assert.match(intro,/Adventures.*Daily Boss.*3 Sparks.*evolution/);
  assert.match(intro,/Deeds.*Daily Quest.*Star journal/);
  const modal=source.slice(source.indexOf('id="tutorial-overlay"'),source.indexOf('id="tut-next"'));
  assert.match(modal,/aria-live="polite" aria-atomic="true"[\s\S]*id="tut-step"[\s\S]*id="tut-title"[\s\S]*id="tut-body"/);
});
check('a ready journey does not announce a defeated Daily Boss',()=>{
  const a=data(),lookup=j.dom.getElementById;
  j.realm(a).floor=0;a.dailyWin=true;a.kingdom={found:1,day:a.dailyDay};
  let label,ready;
  const btn={setAttribute(k,v){if(k==='aria-label')label=v;},classList:{toggle(k,v){ready=v;}}};
  try{
    j.dom.getElementById=id=>id==='adventure-btn'?btn:lookup(id);
    j.badge();assert.equal(ready,false);assert.equal(label,'Adventures');
    a.forms.ember=1;
    j.badge();assert.equal(ready,true);assert.equal(label,'Adventures, My journey ready');
    a.forms.ember=0;a.dailyWin=false;
    j.badge();assert.equal(label,'Adventures, daily boss available');
  }finally{j.dom.getElementById=lookup;}
});
check('squad swap keeps the focused cast position without stealing outside focus',()=>{
  const f=fight('weekly',['ember','void','thorn']);
  f.rule=3;f.teams[1]=['tide','stone'];f.team=1;j.deploy(f);
  const old=[{},{},{}],outside={},active=j.dom.activeElement;
  const next=f.units.map(()=>({focus(options){assert(options.preventScroll);j.dom.activeElement=this;}}));
  try{
    for(const [from,to] of [[old[0],next[0]],[old[2],next[1]],[outside,outside]]){
      j.dom.activeElement=from;
      const el={buttons:old,querySelectorAll(){return this.buttons;},setAttribute(){},
        set innerHTML(html){assert.match(html,/fight-cast/);this.buttons=next;}};
      j.swap(el,f);
      assert.equal(j.dom.activeElement,to);
    }
  }finally{j.dom.activeElement=active;}
});
for(const mode of ['dummy','crown','range','daily','world']){
  check(mode+' saves both squads and selects A after reload',()=>{
    const f=j.prep(mode),one=['tide','stone','gale'],two=['thorn','void','titan'];
    f.teams[0]=one;j.saveTeam(f,'A');f.teams[0]=two;j.saveTeam(f,'B');
    q.load();
    assert.deepEqual(clone(j.realm(data()).teams[f.key+'A']),one);
    assert.deepEqual(clone(j.realm(data()).teams[f.key+'B']),two);
    assert.deepEqual(clone(j.prep(mode).teams[0]),one);
  });
}
check('each squad uses distinct recruited Wisps',()=>{
  const f=j.prep('daily');
  for(const ids of [['ember','ember','ember'],['ember','stone','other']]){
    f.teams[0]=ids;assert(!j.valid(f));assert(!j.kit(f,ids));
  }
});
for(const mode of ['daily','world','crown']){
  check(mode+' receipt commits once even if settlement repeats',()=>{
    const f=fight(mode,['tide','stone','ember']);
    j.realm(data()).bonds[1]=8;
    j.cast(f,'tide');j.cast(f,'stone');
    f.hp=mode==='crown'?10:0;f.elapsed=f.hp?f.limit:4;
    engine.fail(true,true);const start=clone(data());j.finish(f);
    assert.deepEqual(clone(data()),start);
    engine.fail(false,false);j.finish(f);
    assert.equal(data().kingdom.bonds.tide.xp,f.hp?1:2);
    const paid=clone(data());j.finish(f);assert.deepEqual(clone(data()),paid);
    q.load();assert.deepEqual(clone(data()),paid);
    const retry=fight(mode,['tide','stone','ember']);j.cast(retry,'tide');j.cast(retry,'stone');
    retry.hp=0;retry.elapsed=5;j.finish(retry);
    assert.equal(data().kingdom.bonds.tide.xp,paid.kingdom.bonds.tide.xp+2);
    if(mode!=='crown'){
      assert.equal(data().sparks,paid.sparks);
      assert.equal(data().fragments,paid.fragments+2,'real second link earns mastery exactly once');
    }
  });
}
check('passive kill time and score independent of frame duration',()=>{
  const a=fight('daily'),b=fight('daily');
  for(const f of [a,b])f.hp=f.dps*1.25;
  j.tick(a,12);for(let i=0;i<120;i++)j.tick(b,.1);
  assert(Math.abs(a.elapsed-1.25)<1e-8,'late frame recorded '+a.elapsed+' instead of 1.25s');
  assert.equal(j.score(a),j.score(b));assert.equal(j.score(a),1887);
});
check('squad B receives the unused portion of a frame',()=>{
  function make(){
    const f=fight('weekly');f.rule=3;f.teams.push(['void','thorn','gale']);f.hp=f.max/2+4.5;
    f.regen=1.5;j.deploy(f);return f;
  }
  const a=make(),b=make();j.tick(a,5);
  for(let i=0;i<50;i++)j.tick(b,.1);
  assert.equal(a.team,1);assert(Math.abs(a.hp-b.hp)<1e-7,a.hp+' vs '+b.hp);
});
check('outer atlas presents only the actual attack schedule',()=>{
  for(let i=4;i<8;i++){
    const html=j.setup(j.atlas(i));assert.match(html,/10, 22, 34 and 46s/);assert(!html.includes('Every 15s'));
  }
});
check('first fight yields to earned quests and links to a manual choice',()=>{
  q.get().questIds=['q_kill_small'];q.get().dailyStats.kills=0;
  assert.match(j.page(),/Your first victory.*3 Sparks.*2 Fragments.*data-id="daily"/);
  q.get().dailyStats.kills=100;
  assert.match(j.page(),/data-id="deeds"[^>]*>View quest reward/);
  const f=fight('daily');assert.equal(j.next(f),'');f.hp=0;f.elapsed=23;j.finish(f);
  assert.match(j.next(f),/data-id="evolve".*3 Sparks/);
  assert.equal(data().sparks,3);assert.equal(data().forms.ember,0);
  assert(!j.page().includes('Your first victory'));
  data().forms.ember=1;assert.equal(j.next(f),'');
});
check('live link prompt follows the correct squad, cooldown and timing',()=>{
  const f=fight('daily',['ember','tide','stone']);
  assert.match(j.hint(f),/Tidal Fortress/);
  assert.equal(j.link(f),'');j.cast(f,'tide');
  const before=clone(f);assert.match(j.link(f),/Tidal Fortress · Cast Stone · 3s left/);
  assert.deepEqual(clone(f),before);f.phase='paused';assert.equal(j.link(f),'');f.phase='running';j.tick(f,2.1);
  assert.match(j.link(f),/1s left/);j.cast(f,'stone');
  assert.equal(f.links[1],1);assert.equal(j.link(f),'');
  const g=fight('daily',['ember','tide','stone']);j.cast(g,'stone');j.tick(g,3.01);
  assert.equal(j.link(g),'');
  const solo=fight('daily',['ember']);solo.roster=solo.roster.filter(sp=>sp.id==='ember');
  assert.match(j.hint(solo),/Tap a Wisp/);assert.doesNotMatch(j.hint(solo),/Gale|Stone/);
});
console.log(JSON.stringify({passed:checks.length,checks}));
