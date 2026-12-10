'use strict';
// Real foreground timers and CPU counters. Visibility is injected to exercise
// the production lifecycle deterministically; this is not a phone power meter.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {spawn,spawnSync}=require('node:child_process'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {findChrome}=require('../../scripts/lib/browser.cjs');
const file=path.resolve(process.argv[2]||'index.html'),out=path.resolve(process.argv[3]||'validation-evidence/mobile-power');
const baseline=process.argv.includes('--baseline'),mutant=process.argv.includes('--mutate-hidden-loop'),autosaveMutant=process.argv.includes('--mutate-autosave-simulation');
let source=fs.readFileSync(file,'utf8');
if(mutant){const stop='if(liveTickTimer!==null)clearInterval(liveTickTimer);';assert.equal(source.split(stop).length,2);source=source.replace(stop,'/* injected missing suspension */');}
if(autosaveMutant){const save='function(){autosaveDue=true;}';assert.equal(source.split(save).length,2);source=source.replace(save,'function(){if(flushLiveProgress()===true)saveState();}');}
const bridge=String.raw`
window.powerQa={
 evaluate:function(code){return eval(code);},
 seed:function(tab,level){
  if(startupIntroFinish)startupIntroFinish();
  document.querySelectorAll('.overlay,#startup-intro').forEach(function(el){el.style.display='none';});
  overlayFocus=null;setOverlayInert(null);isNewGame=false;pendingDailyReward=null;pendingDailyRewardQueue=[];
  state=freshState();state.questDay=todayStr();state.tutorialDone=true;
  state.depth=21;state.farmDepth=21;state.maxDepthEver=250;state.riftMode='farm';state.farmReturnDepth=251;state.farmAutoResume=false;
  state.activeParty=['ember','void','tide'];state.lumen=0;
  SPIRITS.forEach(function(sp){state.spirits[sp.id]=level || 25;state.empowerQueue[sp.id]=false;});
  synchronizeRecruitmentEntitlements(state);
  state.activeStudies=[{id:'guardmastery',slot:0,remainingSec:1000,totalDurationSec:1000,speedMult:1}];
  state.lastSeen=Date.now();spawnEnemy(false);renderAll();activateTab(tab);resetLiveClock();
 },
 watch:function(){
  window.powerCalls={};
  ['tick','updateBattleFast','renderSpirits','renderResearch','renderLongStudies','renderDaily','renderAscendSummary','checkAffordability'].forEach(function(name){
   var original=eval(name);eval(name+'=function(){window.powerCalls["'+name+'"]=(window.powerCalls["'+name+'"]||0)+1;return original.apply(this,arguments);};');
  });
  window.powerMutations=0;new MutationObserver(function(records){window.powerMutations+=records.length;}).observe(document.querySelector('.shell'),{childList:true,subtree:true,attributes:true,characterData:true});
 },
 reset:function(){
  window.powerCalls={};window.powerMutations=0;window.powerStarDraws=0;window.powerTimerWakes=0;
  this.cards=Array.from(els['spirit-list'].querySelectorAll('[data-wisp-card]'));
 },
 sample:function(){
  var replacedCards=this.cards.filter(function(card){return !card.isConnected;}).length;
  return {calls:window.powerCalls,mutations:window.powerMutations,replacedCards:replacedCards,starDraws:window.powerStarDraws,timerWakes:window.powerTimerWakes,overlay:overlayFocus&&overlayFocus.el.id,depth:state.depth,kills:state.totalKills,remaining:state.activeStudies[0].remainingSec,errors:window.powerErrors};
 },
 rosterTransitions:function(){
  var qa=this,ember=SPIRITS.find(function(sp){return sp.id==='ember';});
  var tide=SPIRITS.find(function(sp){return sp.id==='tide';});
  var result={};
  function prepare(depth,mode){
   qa.seed('spirits');
   state.depth=depth;state.farmDepth=depth;state.riftMode=mode;
   state.activeParty=['ember'];
   spawnEnemy(false);
  }
  function defeat(){
   state.enemyHp=1;
   lastLiveSpiritsAt=0;lastAffordabilityAt=0;
   resetLiveClock();liveClockMemo.monoMs-=100;
   tick();
  }
  function select(selector){return els['spirit-list'].querySelector(selector);}
  prepare(21,'farm');
  state.spirits.tide=0;state.lumen=spiritCost(tide)-1;
  renderSpirits();
  var card=select('[data-wisp-card=tide]'),button=select('[data-empower=tide]');
  var waiting=button.disabled && button.querySelector('strong').textContent==='Recruit';
  var missing=button.disabled && button.querySelector('[data-price-currency=lumen]').style.color==='var(--danger)';
  defeat();
  result.wallet=missing && state.totalKills===1 && !button.disabled &&
    button.querySelector('[data-price-currency=lumen]').style.color==='var(--ink)';
  result.identity=card===select('[data-wisp-card=tide]') && button===select('[data-empower=tide]');
  result.recruitAction=waiting && !button.disabled && button.querySelector('strong').textContent==='Recruit';

  prepare(21,'farm');
  state.spirits.tide=0;delete state.recruitmentEntitlements.tide;
  state.totalKills=ENDLESS_PROGRESSION.recruit.tide.kills-1;
  renderSpirits();
  var lockedTide=select('[data-wisp-card=tide]').classList.contains('locked');
  defeat();
  result.recruit=lockedTide && wispRecruitmentUnlocked(tide) &&
    !select('[data-wisp-card=tide]').classList.contains('locked') && !!select('[data-empower=tide]');

  prepare(251,'push');
  state.maxDepthEver=251;
  renderSpirits();
  card=select('[data-wisp-card=ember]');
  defeat();
  result.pushIdentity=state.maxDepthEver===252 && card===select('[data-wisp-card=ember]');

  prepare(4,'push');
  state.maxDepthEver=4;
  renderSpirits();
  var rarityBefore=select('#wisp-rarity-requirement-ember').textContent;
  defeat();
  result.rarityGate=state.maxDepthEver===5 && rarityBefore==='Requires Rift 5' &&
    select('#wisp-rarity-requirement-ember').textContent.indexOf('Wisp Lv.')!==-1;

  prepare(ENDLESS_PROGRESSION.ultimate.depth-1,'push');
  state.maxDepthEver=state.depth;
  renderSpirits();
  var ultimateBefore=!!select('[data-ultimate-current]');
  defeat();
  result.ultimateGate=!ultimateBefore && state.maxDepthEver===ENDLESS_PROGRESSION.ultimate.depth &&
    !!select('[data-wisp-card=ember] [data-ultimate-current]');

  prepare(349,'push');
  state.maxDepthEver=349;
  RESEARCH.filter(function(node){return !node.retiredTo && (node.unlockDepth||0)<=349;}).forEach(function(node){
   state.research[node.id]=Math.min(25,node.levelCap||25,200-legacyResearchLevels(state));
  });
  LONG_STUDIES.filter(function(node){return !node.retiredTo;}).slice(0,10).forEach(function(node){
   state.longStudyLevels[node.id]=10;
  });
  renderSpirits();
  var beforeAutomation=!!select('[data-empower-queue=ember]');
  defeat();
  result.autoEmpowerUnlock=!beforeAutomation && state.maxDepthEver>=350 && state.achieved.labmaster &&
    !!select('[data-empower-queue=ember]') && !!document.querySelector('[data-empower-all]');
  if(!result.autoEmpowerUnlock)result.automation={before:beforeAutomation,depth:state.maxDepthEver,
    requirements:automationDeedRequirements('labmaster',state),unlocked:!!state.achieved.labmaster,
    card:!!select('[data-empower-queue=ember]'),formation:!!document.querySelector('[data-empower-all]')};

  prepare(21,'farm');
  state.achieved.labmaster=true;state.empowerQueue.ember=true;
  state._autoEmpowerAccum=950;
  state.lumen=spiritCost(ember)-1;
  renderSpirits();
  defeat();
  result.autoEmpower=state.spirits.ember>25 &&
    select('[data-wisp-card=ember] .wisp-level').textContent==='Lv. '+state.spirits.ember;

  prepare(20,'push');
  state.research.resonancereclaim=1;
  state.wispUltimate.ember=true;state.sigilResonanceUses=1;
  state.heroResource.ember=100;
  renderSpirits();
  var help=select('#sigil-resonance-help-ember'),helpBefore=help.textContent;
  defeat();
  result.resonance=state.sigilResonanceUses===0 && help===select('#sigil-resonance-help-ember') &&
    help.textContent!==helpBefore && help.textContent.indexOf(sigilResonanceLimit()+' of '+sigilResonanceLimit()+' uses left')!==-1;
  if(!result.resonance)result.reclaim={kills:state.totalKills,depth:state.depth,uses:state.sigilResonanceUses,helpBefore:helpBefore,helpAfter:select('#sigil-resonance-help-ember').textContent};
  return result;
 },
 hidden:function(value){Object.defineProperty(document,'hidden',{configurable:true,value:value});document.dispatchEvent(new Event('visibilitychange'));}
};`;
const prelude=String.raw`<script>
window.powerErrors=[];window.powerStarDraws=0;
window.powerTimerWakes=0;window.powerIntervals=[];var nativeInterval=window.setInterval,nativeClearInterval=window.clearInterval;
window.setInterval=function(callback,ms){var record={callback:callback,ms:ms,active:true};record.id=nativeInterval(function(){powerTimerWakes++;callback();},ms);powerIntervals.push(record);return record.id;};
window.clearInterval=function(id){powerIntervals.forEach(function(r){if(r.id===id)r.active=false;});nativeClearInterval(id);};
addEventListener('error',function(e){powerErrors.push(e.message);});addEventListener('unhandledrejection',function(e){powerErrors.push(String(e.reason));});
var oldClear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(){if(this.canvas.id==='stars')powerStarDraws++;return oldClear.apply(this,arguments);};
localStorage.setItem('lumenfall_startup_intro_last',String(Date.now()));
</script>`;
const marker="if(document.readyState==='loading'){";assert.equal(source.split(marker).length,2);
const html=source.replace('<head>','<head>'+prelude).replace(marker,bridge+marker);
let browser,session,seq=0,buffer='',closed=false,completion;const pending=new Map(),records=[];
let checks=0;function ok(value,message){checks++;assert(value,message);}
function send(method,params={},sid=session){return new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},30000);pending.set(id,{resolve,reject,timer});browser.stdio[3].write(JSON.stringify({id,method,params,...(sid?{sessionId:sid}:{})})+'\0');});}
async function ev(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function metrics(){const r=await send('Performance.getMetrics');return Object.fromEntries(r.metrics.map(m=>[m.name,m.value]));}
const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname;if(name==='/'||name==='/index.html'){res.setHeader('Content-Type','text/html');res.end(html);return;}const target=path.resolve(path.dirname(file),'.'+name);if(!target.startsWith(path.dirname(file)+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',target.endsWith('.css')?'text/css':target.endsWith('.woff2')?'font/woff2':'image/svg+xml');fs.createReadStream(target).pipe(res);});
async function main(){
 fs.mkdirSync(out,{recursive:true});const profile=fs.mkdtempSync(path.join(out,'owned-browser-'));
 fs.writeFileSync(path.join(profile,'task-owner.json'),JSON.stringify({task:'MOBILE_POWER_001',disposable:true,profile}));
 let report;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=spawn(findChrome(),['--headless=new','--enable-automation','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']});
  completion=new Promise(resolve=>{browser.once('error',e=>resolve({error:e.message}));browser.once('close',()=>{closed=true;resolve();});});browser.stderr.resume();
  browser.stdio[4].on('data',b=>{buffer+=b;let i;while((i=buffer.indexOf('\0'))>=0){const raw=buffer.slice(0,i);buffer=buffer.slice(i+1);if(!raw)continue;const m=JSON.parse(raw),p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}});
  const tab=await send('Target.createTarget',{url:'about:blank'},null);session=(await send('Target.attachToTarget',{targetId:tab.targetId,flatten:true},null)).sessionId;
  await send('Page.enable');await send('Performance.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  const deadline=Date.now()+20000;while(!(await ev('!!window.powerQa && powerQa.evaluate("!!els.toast && !startupIntroPlaying && !resumeFlowBusy")'))){assert(Date.now()<deadline,'startup timeout');await pause(100);}
  await ev('powerQa.seed("battle");powerQa.watch()');
  if(!baseline)ok(await ev('powerQa.evaluate('+JSON.stringify(`(function(){var values=[0,-0,1,1234,1.23456,-123456.789,Number.MAX_SAFE_INTEGER,1e300,Infinity,NaN,'1e400','1234'];return values.every(function(n){return formatGroupedNumber(n)===n.toLocaleString('en-US');});})()`)+')'),'cached number formatting preserves numbers and large Amount strings exactly');
  for(const tabName of (process.argv.includes('--quick')?[]:['battle','spirits','research','deeds'])){
   await ev('powerQa.seed('+JSON.stringify(tabName)+',100)');await pause(500);await ev('powerQa.reset()');const before=await metrics();
   await pause(5000);const after=await metrics(),sample=await ev('powerQa.sample()');
   records.push({tab:tabName,...sample,taskMs:(after.TaskDuration-before.TaskDuration)*1000,scriptMs:(after.ScriptDuration-before.ScriptDuration)*1000,layoutCount:after.LayoutCount-before.LayoutCount,layoutMs:(after.LayoutDuration-before.LayoutDuration)*1000,measuredMs:(after.Timestamp-before.Timestamp)*1000});
   ok(sample.errors.length===0,'no runtime errors '+tabName);ok(sample.remaining<995,'real timed study advances '+tabName);ok(!sample.overlay,'benchmark is unobstructed gameplay '+tabName);
   if(tabName==='battle')ok(sample.calls.updateBattleFast>=40,'visible combat is rendered throughout measurement');
   if(!baseline){ok(sample.starDraws===0,'ambient stars do not repaint continuously');if(tabName!=='battle')ok(!sample.calls.updateBattleFast,'hidden Rift receives no recurring full renders '+tabName);if(tabName!=='spirits')ok(!sample.calls.renderSpirits,'hidden roster receives no recurring rebuilds '+tabName);}
   if(!baseline && tabName==='spirits'){
    ok(sample.kills>=2,'steady Farm combat was active in the roster benchmark');
    ok(!sample.calls.renderSpirits && sample.replacedCards===0,'ordinary kills keep all roster cards in place');
   }
  }
  if(!baseline && !mutant && !autosaveMutant){
   const roster=await ev('powerQa.rosterTransitions()');
   ok(roster.identity,'kill income keeps the same Wisp card and purchase button '+JSON.stringify(roster));
   ok(roster.wallet,'kill income updates the existing button and missing-resource color');
   ok(roster.recruitAction,'Recruit action reflects affordability without rebuilding cards');
   ok(roster.recruit,'recruit defeat threshold opens the locked Wisp card');
   ok(roster.pushIdentity,'a new depth without an unlock keeps the existing card');
   ok(roster.rarityGate,'Rarity depth gate updates full requirement details');
   ok(roster.ultimateGate,'Ultimate depth gate reveals the current and next effects');
   ok(roster.autoEmpowerUnlock,'earning Auto-Empower exposes roster and Formation controls '+JSON.stringify(roster.automation));
   ok(roster.autoEmpower,'Auto-Empower still refreshes the displayed Wisp level');
   ok(roster.resonance,'boss reclaimed Resonate uses update in place '+JSON.stringify(roster.reclaim));
  }
  // Visible prices and state must be fresh when entering every panel.
  for(const tabName of ['battle','spirits','forge','research','ascend','deeds']){
   await ev('powerQa.evaluate("activateTab(\\"'+tabName+'\\")")');
   ok(await ev('document.querySelector("#tab-'+tabName+'").classList.contains("active")'),'navigation '+tabName);
   if(!baseline){
    const prices=await ev('powerQa.evaluate('+JSON.stringify(`(function(){activateTab('${tabName}');var panel=document.getElementById('tab-${tabName}');function prices(){return Array.from(panel.querySelectorAll('button,[data-price-currency]')).map(function(el){return [el.getAttribute('data-price-currency'),el.getAttribute('data-price-amount'),el.style.color,el.disabled,el.getAttribute('data-state'),el.getAttribute('aria-disabled'),el.className];});}var before=prices();renderAll();var after=prices();return {same:JSON.stringify(before)===JSON.stringify(after),differences:before.map(function(row,i){return JSON.stringify(row)===JSON.stringify(after[i])?null:{before:row,after:after[i]};}).filter(Boolean)};})()`)+')');
    ok(prices.same,'navigation has current prices and purchase states '+tabName+' '+JSON.stringify(prices.differences));
   }
  }
  if(!baseline){
   await ev('powerQa.seed("research")');
   ok(await ev('powerQa.evaluate('+JSON.stringify(`(function(){state.activeStudies[0].remainingSec=.01;resetLiveClock();liveClockMemo.monoMs-=30;var save=powerIntervals.filter(function(r){return r.active&&r.ms===5000;}).pop(),loop=powerIntervals.filter(function(r){return r.active&&r.ms===TICK_MS;}).pop();save.callback();loop.callback();return !state.activeStudies.length&&state.longStudyLevels.guardmastery===1&&!document.querySelector('[data-running-study="guardmastery"]')&&JSON.parse(localStorage.getItem(SAVE_KEY)).longStudyLevels.guardmastery===1&&els.toast.textContent.indexOf('Study complete:')===0;})()`)+')'),'autosave boundary preserves Study completion presentation and committed save');
   await ev('powerQa.seed("battle")');
   await ev('powerQa.evaluate("activateTab(\\"battle\\");openSettings();");powerQa.reset()');await pause(500);
   ok(!(await ev('powerQa.sample()')).calls.updateBattleFast,'covered Rift has no recurring renders');
   ok(await ev('getComputedStyle(document.querySelector(".creature-art")).animationPlayState')==='paused','covered battle animation paused');
   await ev('powerQa.evaluate("closeSettings();")');
   await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   await ev('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
   // renderAll can start a new .001ms reduced-motion transition. Finish that
   // actual transition before the atomic geometry/state comparison; waiting
   // before renderAll sampled its starting frame intermittently on CI.
   const hpGeometry=await ev('powerQa.evaluate('+JSON.stringify(`(function(){renderAll();var hp=document.getElementById('hp-fill'),hpRatio=Amount.ratio(state.enemyHp,state.enemyMaxHp),bar=hp.parentElement,style=getComputedStyle(hp),before=hp.getBoundingClientRect().width/bar.clientWidth;hp.getAnimations().forEach(function(animation){animation.finish();});return {before:before,visual:hp.getBoundingClientRect().width/bar.clientWidth,expected:hpRatio,transition:style.transitionProperty,duration:style.transitionDuration};})()`)+')');
   ok(Math.abs(hpGeometry.visual-hpGeometry.expected)<.01 && hpGeometry.transition.indexOf('width')===-1,'HP visual fraction matches authoritative HP without layout animation '+JSON.stringify(hpGeometry));
  }
  await ev('powerQa.seed("battle");powerQa.hidden(true);powerQa.reset()');const hiddenBefore=await ev('powerQa.sample()');await pause(1300);const hiddenAfter=await ev('powerQa.sample()');
  ok(hiddenAfter.remaining===hiddenBefore.remaining,'hidden time is reserved for offline catch-up');
  if(!baseline){ok(hiddenAfter.timerWakes===0,'no hidden timer wakes');ok(hiddenAfter.starDraws===0,'no hidden canvas paints');}
  await ev('powerQa.hidden(false)');await pause(1600);
  ok(await ev('powerQa.evaluate("!offlinePending && !offlineCatchup && !resumeFlowBusy")'),'return transaction finishes');
  ok(await ev('powerQa.sample().remaining')<hiddenAfter.remaining-1,'offline interval recovered');
  for(let i=0;i<3;i++){await ev('powerQa.hidden(true)');await pause(40);await ev('powerQa.hidden(false)');}
  await ev('powerQa.reset()');await pause(1100);const resumed=await ev('powerQa.sample()');
  if(!baseline)ok(resumed.timerWakes>=8&&resumed.timerWakes<=14,'one tick loop after repeated resumes');
  ok(resumed.errors.length===0,'lifecycle has no runtime errors');
  const screenshot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'rift.png'),Buffer.from(screenshot.data,'base64'));
  report={status:'pass',baseline,mutant,autosaveMutant,checks,sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),browser:await send('Browser.getVersion',{},null),records,hidden:hiddenAfter,resumed};
 }catch(error){report={status:'fail',baseline,mutant,autosaveMutant,checks,sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),error:error.stack,records};process.exitCode=1;}
 finally{
  if(browser&&!closed){try{await send('Browser.close',{},null);}catch{}await Promise.race([completion,pause(15000)]);}
  await new Promise(resolve=>server.close(resolve));
  // Exact owned profile only; inspect provenance, resolved containment and links
  // before native Windows cleanup. Never recursively remove the evidence root.
  if(closed){
   const owner=JSON.parse(fs.readFileSync(path.join(profile,'task-owner.json')));assert.equal(owner.profile,profile);assert.equal(owner.task,'MOBILE_POWER_001');assert(profile.startsWith(out+path.sep));
   if(process.platform==='win32'){
    const quote=s=>"'"+s.replace(/'/g,"''")+"'";
    const cleanup=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"$p="+quote(profile)+"; if ((Resolve-Path -LiteralPath $p).Path -ne $p) { throw 'Path mismatch' }; if (Get-ChildItem -LiteralPath $p -Recurse -Force | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) { throw 'Link in owned profile' }; if (Test-Path -LiteralPath (Join-Path $p '.git')) { throw 'Worktree in profile' }; Remove-Item -LiteralPath $p -Recurse -Force"],{encoding:'utf8'});
    if(cleanup.status!==0){report.cleanup={remaining:profile,error:cleanup.stderr};process.exitCode=1;}
   }else fs.rmSync(profile,{recursive:true});
  }else{report.cleanup={remaining:profile,error:'Browser did not exit; profile kept'};process.exitCode=1;}
 }
 fs.writeFileSync(path.join(out,'receipt.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
