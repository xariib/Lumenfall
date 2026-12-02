'use strict';
// Additional visual walkthrough. Fixture seeds use the same rendered game as
// the benchmark. Asset captures are written outside the product staging tree.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');

const source = path.resolve(process.argv[2] || 'index.html');
const evidence = path.resolve(process.argv[3] || 'validation-evidence/pixel-roster');
let driver = fs.readFileSync(path.join(__dirname, 'prism-acceptance.cjs'), 'utf8');
function replaceOnce(before, after) {
  assert.equal(driver.split(before).length, 2, 'Expected one harness anchor');
  driver = driver.replace(before, () => after);
}
replaceOnce('breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}', String.raw`
 artRoster:function(){return SPIRITS.map(function(sp){return {id:sp.id,ability:sp.abilityName};});},
 artSpecies:function(){return ENEMY_NOUN.map(function(name){return name.toLowerCase();});},
 artState:function(depth,tab,id,luminous){
   var s=freshState();s.depth=depth;s.maxDepthEver=Math.max(depth,250);
   s.lumen=1e12;s.shards=1e10;s.motes=500;s.prisms=60;s.comets=5;s.sigils=42;
   s.ascendCount=6;s.tutorialDone=true;s.questDay=todayStr();s.lastSeen=Date.now();
   SPIRITS.forEach(function(sp){s.spirits[sp.id]=50;s.empowerQueue[sp.id]=false;});
   s.activeParty=[id||'ember'];
   if(tab==='comets')s.cometClaims.retired.comettrials='settled';
   RIFT_THEMES.forEach(function(t){if(t.unlockAchievement)s.achieved[t.unlockAchievement]=true;});
   state=acceptPersistedState(s);spawnEnemy(false);state.enemyIsLuminous=!!luminous;
   renderAll();activateTab(tab);
   document.querySelectorAll('.rift-milestone').forEach(function(e){e.remove();});
 },
 artCast:function(id){
   var sp=SPIRITS.find(function(wisp){return wisp.id===id;});
   triggerAbility(sp,state.spirits[id]);updateBattleFast();
 },
 artDefeat:function(){dealDamage(state.enemyHp);updateBattleFast();},
 breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}`);
replaceOnce("for(const width of [320,390,430])for(const scale of [1,2])for(const motion of ['no-preference','reduce']){",
  "for(const width of [390])for(const scale of [1])for(const motion of ['no-preference']){");
const start = driver.indexOf('  const samples=[];');
const end = driver.indexOf("  await send('Target.disposeBrowserContext'", start);
assert(start > 0 && end > start);
driver = driver.slice(0, start) + String.raw`
  const roster=await ev('prismQa.artRoster()');
  const species=await ev('prismQa.artSpecies()');
  const state=(depth,tab,id='ember',luminous=false)=>ev('prismQa.artState('+[depth,JSON.stringify(tab),JSON.stringify(id),luminous].join(',')+')');
  const clear=()=>ev('document.querySelectorAll(".combat-vfx,.floating,.rift-milestone").forEach(e=>e.remove())');
  const paused=(selector,time)=>ev('document.querySelectorAll('+JSON.stringify(selector)+').forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime='+time+'}))');
  const bossSpecies=[];
  await state(10,'battle');await pause(550);
  for(let i=1;i<=species.length;i++){
   await state(i*10,'battle');await paused('.creature-art > use',350);
   const id=await ev('document.querySelector("#enemy-glyph.boss").dataset.creature');
   bossSpecies.push(id);await shot('boss-'+id);
  }
  ok(new Set(bossSpecies).size===species.length,'each shipped boss species frame captured');
  for(const wisp of roster){
   await state(84,'spirits',wisp.id);
   await ev('document.querySelector("[data-wisp-card='+wisp.id+']").scrollIntoView({block:"start"})');
   await pause(530);await shot('card-'+wisp.id);
   for(const time of [130,260,470]){
    await state(80,'battle',wisp.id);await pause(530);await clear();
    const found=await ev('(()=>{prismQa.artCast('+JSON.stringify(wisp.id)+');const e=document.querySelector(".cast-'+wisp.id+'");if(!e)return false;e.getAnimations().forEach(a=>{a.pause();a.currentTime='+time+'});return true;})()');
    ok(found,'live cast rendered '+wisp.id);
    await shot('cast-'+wisp.id+'-'+time);
   }
   await clear();
  }
  for(const [name,depth,luminous] of [['regular',81,false],['luminous',81,true],['boss',80,false]]){
   await state(depth,'battle','ember',luminous);await clear();await ev('prismQa.artDefeat()');
   const selector='.vfx-'+(name==='regular'?'':name+'-')+'death';
   ok(await ev('!!document.querySelector('+JSON.stringify(selector)+')'),'real defeat renders '+name);
   await paused(selector,195);await shot('defeat-'+name);await clear();
  }
  await state(81,'battle');await tap('#enemy-stage');await paused('.vfx-tap',90);await shot('guardian-tap');
  await state(100,'comets');await pause(550);
  ok(await ev('!document.querySelector("#comet-journal").hidden&&!!document.querySelector("[data-comet-trial-card]")'),'eligible restored save opens legacy Journal');
  await ev('document.querySelector("#comet-journal-heading").scrollIntoView({block:"start"})');
  await shot('legacy-journal');
  ok((await ev('window.__prismErrors')).length===0,'no runtime errors');
  records.push({width,scale,motion,roster,bossSpecies,sequenceTimesMs:[130,260,470]});
` + driver.slice(end);
const temporary = path.join(__dirname, '.pixel-art-roster-' + process.pid + '.cjs');
try {
  fs.writeFileSync(temporary,driver);
  const result=spawnSync(process.execPath,[temporary,source,evidence],{stdio:'inherit',timeout:120000});
  if(result.error)throw result.error;
  process.exitCode=result.status;
} finally {
  fs.rmSync(temporary,{force:true});
}
