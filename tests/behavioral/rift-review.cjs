'use strict';
// Exercise the production battle, save and recovery paths using disposable state.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.review={
    init:ensureAdventureDate, prep:advPreparation, deploy:advDeploy, finish:advFinishFight, cast:advCast,
    tick:advAdvance, score:advFightScore, valid:advTeamsReady, saveTeam:(f,id)=>{advFight=f;worldAction('realm-team',id);advFight=null;},
    realm:worldWrite, setup:advFightSetup, kit:worldCanLoad, page:adventureHome,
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
console.log(JSON.stringify({passed:checks.length,checks}));
