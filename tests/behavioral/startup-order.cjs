'use strict';
// Execute the actual init return-flow functions with controllable I/O boundaries.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
const start=source.indexOf('  var appHiddenAt = 0;'),end=source.indexOf('  // Cooperative simulation releases',start);
assert(start>0&&end>start);const code=source.slice(start,end);let checks=0;
function eq(a,b,message){checks++;assert.deepEqual(a,b,message);}
function app(throwOffline,hidden=false){
 const events=[],classes=new Set(['startup-pending']),ctx={events,classes,returnFlowGeneration:0,resumeFlowBusy:false,offlinePending:false,persistenceBlocked:false};
 ctx.document={hidden,documentElement:{classList:{add:n=>classes.add(n),remove:n=>classes.delete(n),contains:n=>classes.has(n)}},body:{classList:{toggle(){}}},getElementById:()=>null,querySelectorAll:()=>[],querySelector:()=>({classList:{remove(){}}}),addEventListener:(type,fn)=>{ctx.visibility=fn;}};
 ctx.clock=10000;ctx.Date={now:()=>ctx.clock};ctx.isNewGame=false;ctx.cancelOfflineCatchup=()=>{};ctx.ensureDaily=()=>false;
 ctx.away=[];ctx.creditHistoryAway=(start,end)=>ctx.away.push([start,end]);
 ctx.Amount={add:(a,b)=>a+b};
 ctx.feedbackClears=0;ctx.clearAscendFeedback=()=>ctx.feedbackClears++;
 ctx.resetLiveClock=()=>events.push('clock-reset');ctx.flushLiveProgress=allowHidden=>{ctx.allowHidden=allowHidden;events.push('live-flush');return true;};
 ctx.updateStarts=[];
 ctx.initAppUpdater=()=>ctx.updateStarts.push({cover:classes.has('startup-pending'),intro:!!ctx.startupIntroFinish});
 Object.assign(ctx,{playStartupIntro:()=>{events.push('intro');ctx.startupIntroFinish=()=>{events.push('intro-closed');ctx.startupIntroFinish=null;};},applyOfflineProgress:done=>{events.push('offline');ctx.offlineDone=done;if(throwOffline)throw Error('offline failed');},saveState:()=>events.push('save'),renderAll:()=>events.push('render'),showReturnFlow:(result,daily)=>events.push(['return',result,daily]),announcePersistenceStatus:()=>events.push('persistence'),showToast:()=>events.push('error')});
 vm.createContext(ctx);vm.runInContext(code,ctx);return ctx;
}
for(const skipped of [false,true]){
 const a=app();a.beginReturn(true);eq(a.events,['intro','offline'],'intro starts before offline');
 if(skipped)a.startupIntroFinish();
 eq(a.classes.has('startup-pending'),true,'cover remains while catch-up is busy');eq(a.resumeFlowBusy,true,'return remains busy');
 eq(a.updateStarts,[],'catch-up keeps the updater idle even when the intro is skipped');
 a.offlineDone({earned:42},null);
 eq(a.startupIntroFinish,null,'settled catch-up closes any active intro immediately');
 eq(a.classes.has('startup-pending'),false,'cover removed as soon as catch-up settles');eq(a.events.filter(e=>Array.isArray(e)),[['return',{earned:42},true]],'exactly one unchanged reward object');eq(a.resumeFlowBusy,false,'return complete');
 eq(a.updateStarts,[{cover:false,intro:false}],'update setup follows cover and intro dismissal');
 eq(a.events.filter(e=>e==='intro-closed').length,1,'intro only closes once');
 eq(a.events.filter(e=>e==='clock-reset').length,1,'new live clock starts after successful return exactly once');
}
for(const thrown of [false,true]){
 const a=app(thrown);a.beginReturn(false);if(!thrown)a.offlineDone(null,Error('offline failed'));eq(a.classes.has('startup-pending'),false,'error exposes recovery immediately');eq(a.events.includes('error'),true,'error explained');eq(a.events.some(Array.isArray),false,'failure never shows rewards');
}
{
 const a=app();a.beginReturn(false);const oldOffline=a.offlineDone;
 a.returnFlowGeneration++;a.beginReturn(false);
 oldOffline(null,Error('cancelled'));eq(a.classes.has('startup-pending'),true,'cancelled generation cannot uncover startup');
 eq(a.events.includes('intro-closed'),false,'cancelled generation cannot close the replacement intro');
 a.offlineDone(null,null);eq(a.events.filter(e=>Array.isArray(e)).length,1,'resume completes once');eq(a.events.filter(e=>e==='save').length,1,'zero-offline path retains save');
}
{
 const a=app();a.beginReturn(false);const oldOffline=a.offlineDone;
 a.document.hidden=true;a.visibility();a.clock+=500;a.document.hidden=false;a.visibility();
 eq(a.feedbackClears,1,'background discards live Ascend feedback exactly once');
 eq(a.events.filter(e=>e==='live-flush').length,1,'background flushes live work before saving its endpoint');
 eq(a.allowHidden,true,'hide transition alone authorizes final foreground settlement');
 eq(a.events.filter(e=>e==='intro').length,2,'500ms interruption restarts invalidated startup');
 oldOffline(null,Error('cancelled'));eq(a.classes.has('startup-pending'),true,'stale catch-up cannot uncover replacement flow');
 a.offlineDone({earned:42},null);eq(a.classes.has('startup-pending'),false,'short resume cannot leave loading cover stuck');
 eq(a.events.filter(Array.isArray),[['return',{earned:42},false]],'retried catch-up presents its recap exactly once');
 a.beginReturn(false);a.offlineDone(null,null);
 eq(a.events.filter(Array.isArray),[['return',{earned:42},false],['return',null,false]],'shown recap does not repeat');
}
{
 const a=app(false,true);
 const result={elapsedSec:60,earned:42,shardEarned:3,sigilsEarned:0,motesEarned:2,ascends:0,completedStudies:['A'],closedStudies:[]};
 a.beginReturn(false);a.offlineDone(result,null);
 eq(a.events.filter(Array.isArray),[],'hidden startup retains the committed recap without presenting it');
 eq(a.classes.has('startup-pending'),true,'hidden startup keeps the cover until it can render');
 a.clock+=10000;a.document.hidden=false;a.visibility();
 eq(a.classes.has('startup-pending'),true,'warm resume covers the Rift while catch-up runs');
 a.offlineDone({...result,earned:8,completedStudies:['B'],retreated:true,endDepth:19,pushDepth:20},null);
 eq(a.events.filter(Array.isArray),[['return',{elapsedSec:120,earned:50,shardEarned:6,sigilsEarned:0,motesEarned:4,ascends:0,completedStudies:['A','B'],closedStudies:[],retreated:true,endDepth:19,pushDepth:20},false]],'return shows both committed windows once');
}
{
 const a=app(false,true);
 const part={elapsedSec:60,effectiveSec:60,kills:5,bossKills:1,studyMotesSpent:4,retreated:true,endDepth:9,pushDepth:10,completedStudies:[],closedStudies:[]};
 a.beginReturn(false);a.offlineDone({...part},null);
 a.clock+=10000;a.document.hidden=false;a.visibility();
 a.offlineDone({...part,retreated:false,endDepth:11,pushDepth:11},null);
 eq(a.events.filter(Array.isArray),[['return',{...part,elapsedSec:120,effectiveSec:120,kills:10,bossKills:2,studyMotesSpent:8,endDepth:11,pushDepth:11},false]],'retained recap sums combat and Lab spend and follows resumed Push');
}
{
 const a=app(false,true);a.beginReturn(false);a.offlineDone(null,null);
 eq(a.events.includes('render'),false,'hidden recent start defers the initial render');
 a.clock+=500;a.document.hidden=false;a.visibility();
 eq(a.events.filter(e=>e==='offline').length,2,'short resume settles the unpainted startup');
 a.offlineDone(null,null);
 eq(a.events.includes('render'),true,'short resume paints the saved Rift');
 eq(a.classes.has('startup-pending'),false,'short resume uncovers only the rendered game');
}
{
 const a=app();a.classes.delete('startup-pending');a.document.hidden=true;a.visibility();a.clock+=500;a.document.hidden=false;a.visibility();
 eq(a.away,[[10000,10500]],'short background interval is credited once to AFK time');
 eq(a.events.filter(e=>e==='clock-reset').length,1,'settled short resume restarts foreground clock');eq(a.events.includes('offline'),false,'sub-second return retains original no-offline path');
}
const pumpStart=source.indexOf('function cancelOfflineCatchup(){');
const pumpEnd=source.indexOf('function fmtDuration(',pumpStart);
assert(pumpStart>0&&pumpEnd>pumpStart);
for(const outcome of ['commit','error','cancel']){
 const queue=new Map(),callbackResults=[],base={lastSeen:1000};
 let nextTimer=0,saves=0,closed=0;
 const ctx=vm.createContext({
  state:base,offlineCatchup:null,offlinePending:false,resumeFlowBusy:true,
  Date:{now:()=>61000},offlineCapHours:()=>12,clonePersistedValue:structuredClone,offlineProcessingClock:()=>0,
  setTimeout(fn){const id=++nextTimer;queue.set(id,fn);return id;},clearTimeout:id=>queue.delete(id),
  saveState(){saves++;eq(queue.size,0,'pending timer cleared before commit');return true;},
  offlineProgressSteps:function*(){
   try{
    eq(queue.size,1,'the next timer overlaps the current slice');
    yield;
    eq(queue.size,1,'only one timer waits during each slice');
    if(outcome==='error')throw Error('offline slice failed');
    return 'result';
   }finally{closed++;}
  }
 });
 vm.runInContext(source.slice(pumpStart,pumpEnd),ctx);
 ctx.applyOfflineProgress((result,error)=>callbackResults.push(error?error.message:result));
 eq(ctx.state===base,true,'yield keeps the authoritative state detached');
 if(outcome==='cancel')ctx.cancelOfflineCatchup();
 else {
  const [id,run]=queue.entries().next().value;
  queue.delete(id);
  run();
 }
 eq(queue.size,0,'settling removes the scheduled slice');
 eq(closed,1,'cursor closes exactly once');
 eq(saves,outcome==='commit'?1:0,'only successful completion saves');
 eq(callbackResults,[{commit:'result',error:'offline slice failed',cancel:'Offline catch-up cancelled'}[outcome]],'settlement callback fires once');
}
const recovery=require('./save-read-recovery.cjs');
console.log(JSON.stringify({status:'PASS',checks,saveReadBoots:recovery.boots,sourceSha256:crypto.createHash('sha256').update(source).digest('hex')}));
