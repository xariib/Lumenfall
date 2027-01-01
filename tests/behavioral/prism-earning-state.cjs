#!/usr/bin/env node
'use strict';
// Full production IIFE. Only DOM presentation is stubbed; gameplay, purchases,
// persistence, offline transactions and authoritative scheduling are real.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../index.html'),'utf8');
const clone=v=>JSON.parse(JSON.stringify(v)),P='lumenfall_save_v2',R='lumenfall_save_recovery_v1';
let checks=0;const records=[];
function eq(a,b,label){checks++;assert.deepEqual(a,b,label);}
function app(saved){
 let now=2000000000000,sequence=0,failPrimary=false,failRecovery=false,reloaded=0;
 const timers=[],storage=new Map(saved||[]),area={value:''};
 const localStorage={getItem:k=>storage.get(k)||null,removeItem:k=>storage.delete(k),setItem(k,v){if(failPrimary&&k===P||failRecovery&&k===R)throw Error('injected write failure');storage.set(k,v);}};
 const window={addEventListener(){},matchMedia:()=>({matches:true})};
 const document={readyState:'loading',hidden:false,addEventListener(){},getElementById:id=>id==='save-backup-code'?area:null,body:{classList:{add(){}}}};
 const hooks=`
 renderAll=renderHud=renderAchievements=renderShop=renderSpirits=renderSideStats=renderDaily=updateBattleFast=renderCosmetics=renderNodes=renderAscendSummary=renderResearch=renderLongStudies=showAscendFlash=function(){};
 showToast=spawnFloatNum=emitCombatVfx=function(){};
 window.qa={fresh:freshState,get:()=>state,set:s=>state=acceptPersistedState(s),load:()=>state=loadState(),accept:acceptPersistedState,
 preview:ascendPrismBreakdown,manual:()=>doAscend(false),restart:()=>commitManualRun(true),goal:nextAscensionGoal,offer:nextPrismPurchase,start:nextRunStart,auto:checkAutoAscend,advance:advanceAuthoritativeTime,
 save:saveState,export:currentSaveBackup,decode:decodeSaveBackup,restore:restoreSaveBackup,offline:applyOfflineProgress,
 buy:()=>buyNode(NODES.find(n=>n.id==='swift')),cost:()=>nodeCost(NODES.find(n=>n.id==='swift')),
 blocked:()=>persistenceBlocked,flags:()=>({busy:!!offlineCatchup,pending:offlinePending,reload:reloadInProgress})};
 `;
 const script=source.match(/<script>\s*([\s\S]*?)<\/script>/)[1],marker="if(document.readyState==='loading'){";
 eq(script.split(marker).length,2,'single observation hook');
 new Function('window','document','localStorage','Date','setTimeout','clearTimeout','performance','BigInt','location',script.replace(marker,hooks+marker))(
 window,document,localStorage,class extends Date{static now(){return now;}},fn=>{timers.push({id:++sequence,fn});return sequence;},id=>{const i=timers.findIndex(t=>t.id===id);if(i>=0)timers.splice(i,1);},{now:()=>0},undefined,{reload:()=>reloaded++});
 const b=window.qa;b.set(saved?b.load():b.fresh());
 return {b,storage,area,clock:v=>now=v,fail:(p,r)=>{failPrimary=p;failRecovery=r;},reloads:()=>reloaded,drain(){let n=0;while(timers.length){timers.shift().fn();assert(++n<100000,'bounded timer drain');}}};
}
const {reward:expected}=require('./prism-earning-reference.cjs');
function seed(x,c,b,t,l){let s=x.b.fresh();s.lastSeen=2000000000000;s.questDay='2033-05-18';s.loginStreak=1;s.maxDepthEver=Math.max(250,c+1,b+1);s.depth=c+1;s.ascendRewardedDepth=b;s.nodes.swift=t;s.longStudyLevels.prismstudy=l;s.prisms=1000;s.owned.autoascend=true;s.autoAscendEnabled=false;s.autoAscendTargetDepth=c+1;s.activeParty=['ember'];s.spirits.ember=1;s.enemyDepth=c+1;s.enemyHp=s.enemyMaxHp=1e20;for(const id of Object.keys(s.empowerQueue))s.empowerQueue[id]=false;return s;}
for(const c of [14,15,16,19,20,25,50,119,250])for(const benchmark of [0,15,c,500])for(const [tree,lab] of [[0,0],[0.5,1],[1,0],[7.5,0],[10,10],[17,18]]){
 const want=expected(c,benchmark,tree,lab);const x=app(),s=seed(x,c,benchmark,tree,lab);x.b.set(s);
 const before=clone(x.b.get());eq(x.b.preview().gain,want,'preview oracle');eq(x.b.get(),before,'preview purity');
 x.b.manual();eq(x.b.get().prisms,1000+want,'actual manual wallet credit');eq(x.b.get().nodes.swift,tree,'paid Tree retained');eq(x.b.get().longStudyLevels.prismstudy,lab,'completed Lab retained');eq(x.b.get().ascendRewardedDepth,c<15?benchmark:Math.max(c,benchmark),'reward benchmark');
 x.b.save();eq(x.storage.get(P),x.storage.get(R),'two saved slots identical');const restart=app(x.storage);eq(restart.b.get().prisms,1000+want,'cold load preserves payout');eq(restart.b.get().nodes.swift,tree,'cold load preserves Tree');
 for(const kind of ['live','offline']){const y=app();s.autoAscendEnabled=true;y.b.set(s);const result=y.b.advance(.001,{kind,clockStartMs:2000000000000});eq(y.b.get().autoAscendEnabled,false,kind+' imported automation is retired');eq(result.ascends,0,kind+' never auto Ascends');eq(y.b.get().prisms,1000,kind+' creates no automatic Prism payout');eq(result.ascendGains,[],kind+' no automatic credit receipt');}
 records.push({c,benchmark,tree,lab,want});
}
// Real purchase, repeat cap boundaries and no accidental refund/migration.
{
 const x=app();x.b.set(seed(x,20,19,7,0));const cost=x.b.cost(),old=clone(x.b.get());x.b.buy();eq(x.b.get().nodes.swift,7.5,'real Swift handler purchases one rank');eq(x.b.get().prisms,old.prisms-cost,'exact split price debit');eq(x.b.preview().gain,expected(20,19,7.5,0),'new rank affects canonical reward');
 const backup=x.b.export(),exported=x.b.decode(backup);eq(exported.nodes.swift,7.5,'backup contains paid rank');
 const y=app();y.area.value=backup;y.b.restore();y.drain();eq(y.reloads(),1,'actual restore requests one reload');eq(y.storage.get(P),y.storage.get(R),'restore writes both slots');const z=app(y.storage);eq(z.b.get().prisms,old.prisms-cost,'restore preserves wallet without duplicate compensation');eq(z.b.get().nodes.swift,7.5,'restore preserves purchase');
 z.area.value=backup;z.b.restore();z.drain();const zz=app(z.storage);eq(zz.b.get().prisms,old.prisms-cost,'repeated original backup remains replacement, not a refund');
}
// Recovery after corruption and exact retry after a failed write.
{
 const x=app();x.b.set(seed(x,25,0,10,10));x.b.save();x.b.manual();const expectedWallet=x.b.get().prisms;
 x.storage.set(P,'broken');const recovered=app(x.storage);eq(recovered.b.get().prisms,expectedWallet,'recovery uses already-credited payout');eq(recovered.storage.get(P),recovered.storage.get(R),'primary repaired from recovery');
 const before=clone(recovered.b.get());recovered.fail(true,false);eq(recovered.b.save(),false,'failed write returns false');recovered.fail(false,false);eq(recovered.b.save(),true,'retry succeeds');eq(recovered.b.get().prisms,before.prisms,'save retry does not award again');
 recovered.fail(false,true);eq(recovered.b.save(),false,'recovery write failure reported');recovered.fail(false,false);recovered.b.save();eq(recovered.b.get().prisms,before.prisms,'recovery retry does not award again');
}
// First actual clear 100 pays 30 with ten completed Clarity levels. Later
// clears share that receipt across early resets, Farm, reload and save failure.
{
 const x=app(),b=x.b;
 b.set(seed(x,100,0,0,10));eq(b.preview().gain,30,'existing first reward');
 eq(b.manual(),true,'commit record');eq(b.get().ascendRecordPrisms,30,'persist actual payout');
 for(const clear of [0,14,15,20,30,100,20]){
   const s=clone(b.get()),wallet=s.prisms,count=s.ascendCount;
   s.depth=s.enemyDepth=clear+1;s.maxDepthEver=Math.max(s.maxDepthEver,s.depth);
   if(clear===30){s.riftMode='farm';s.farmDepth=s.depth=s.enemyDepth=1;s.farmReturnDepth=31;}
   b.set(s);const want=clear>=15?3:0;eq(b.preview().gain,want,'flat repeat '+clear);
   eq(b.manual(),want>0,'paid route at '+clear);if(!want)eq(b.restart(),true,'separate restart at '+clear);eq(b.get().prisms,wallet+want,'actual repeat wallet');
   eq(b.get().ascendCount,count+(clear>=15?1:0),'empty resets cannot advance milestones');
   eq(b.get().ascendRewardedDepth,100,'repeat preserves record');
   eq(app(x.storage).b.get().ascendRecordPrisms,30,'cold load preserves receipt');
 }
 const deeper=clone(b.get());deeper.depth=deeper.enemyDepth=deeper.maxDepthEver=102;b.set(deeper);
 const want=expected(101,100,0,10);eq(b.preview().gain,want,'original new-record policy');
 const before=clone(b.get());x.fail(true,false);eq(b.manual(),false,'failed record write');eq(b.get(),before,'receipt and wallet roll back together');
 x.fail(false,false);eq(b.manual(),true,'retry record');eq(b.get().ascendRecordPrisms,want,'higher record replaces repeat basis');
 const saved=b.decode(b.export());eq(saved.ascendRecordPrisms,want,'backup carries actual payout');
 const tooLarge=clone(b.get());tooLarge.depth=tooLarge.enemyDepth=16;tooLarge.ascendRecordPrisms=1e200;b.set(tooLarge);
 eq(b.preview().gain,3,'inconsistent receipt cannot exceed physically possible record reward');
}
// Actual yielded offline transaction: private work, rollback, recovery failure,
// retry and repeated return. Compare the real credited Prism wallet, not previews.
for(const [c,benchmark,tree,lab] of [[20,100,7,0],[25,0,10,10],[50,20,9,5],[119,89,17,18]]){
 for(const failure of ['none','primary','recovery']){
  const x=app(),s=seed(x,c,benchmark,tree,lab);s.autoAscendEnabled=true;
  x.b.set(s);x.b.save();const before=clone(x.b.get()),want=expected(c,benchmark,tree,lab);
  x.clock(s.lastSeen+60000);x.fail(failure==='primary',failure==='recovery');
  let result,error;x.b.offline((r,e)=>{result=r;error=e;});x.drain();
  if(failure==='primary'){
   checks++;assert(error,'failed primary must report offline failure');
   eq(x.b.get(),before,'failed transaction preserves complete original state');
   x.fail(false,false);x.b.offline((r,e)=>{result=r;error=e;});x.drain();
  }
  checks++;assert.ifError(error);eq(x.b.get().prisms,1000,'offline commits without automatic Prism payout');
  eq(result.ascends,0,'offline transaction never Ascends');
  const accepted=clone(x.b.get());eq(x.b.offline(),null,'same return window is not replayed');
  eq(x.b.get(),accepted,'repeated return is a no-op');
  x.fail(false,false);x.b.save();const restarted=app(x.storage);
  eq(restarted.b.get().prisms,1000,'offline cold restart keeps wallet');
  restarted.b.manual();eq(restarted.b.get().prisms,1000+want,'manual choice after return credits exact eligible reward');
 }
}
// A reset without a reward always requires the separate confirmation path.
{
 const x=app(),b=x.b;
 for(let c=0;c<15;c++){
  const s=seed(x,c,15,0,0);s.ascendRecordPrisms=7;b.set(s);
  eq(b.goal(b.preview()),{clear:15,gain:1},'minimum only after clear 15');
  eq(b.manual(),false,'no early paid action');
  eq(b.restart(),true,'confirmed early restart');
  eq([b.get().depth,b.get().prisms,b.get().ascendCount,b.get().ascendRecordPrisms],[1,1000,0,7],'no short restart farming');
 }
 for(const receipt of [undefined,0,1,7,9,10,19,20,30]){
  const s=seed(x,15,1000,0,0);s.ascendRecordPrisms=receipt;b.set(s);
  const gain=receipt?Math.max(1,Math.floor(receipt/10)):0;
  eq(b.preview().gain,gain,'repeat against saved reward '+receipt);
  eq(b.manual(),!!gain,'receipt gate');
  if(!gain)eq(b.restart(),true,'explicit older save restart');
  eq([b.get().prisms,b.get().ascendRewardedDepth,b.get().ascendRecordPrisms,b.get().ascendCount],[1000+gain,1000,receipt,1],'receipt and milestone');
 }
 const s=seed(x,15,0,0,0);s.prisms=0;s.nodes.riftstep=.5;s.nodes.veteranrecruits=.5;s.nodes.lumenmemory=1;s.lumen=200;b.set(s);
 const before=clone(b.get()),offer=b.offer(7);
 eq(b.preview().gain,7,'first clear');eq(b.goal(b.preview()),{clear:16,gain:8},'first next goal');
 eq([offer.node.name,offer.cost],['Echoing Rest',1],'cheapest newly affordable Tree rank');
 eq(b.get(),before,'forecast never mutates wallet or ranks');
 eq(b.restart(),false,'stale restart rejected');eq(b.get().depth,16,'preserve newly earned reward');
 const start=b.start(15);eq(b.manual(),true,'first Ascension');eq(b.manual(),false,'duplicate activation');
 eq([b.get().depth,b.get().spirits.ember,b.get().lumen],[start.rift,start.level,start.lumen],'preview matches odd-run bonuses');
 eq([start.rift,start.level,start.lumen],[2,2,10],'actual carry and half ranks');
 for(let i=1;i<=50;i++){
  const repeat=clone(b.get());repeat.depth=repeat.enemyDepth=16;b.set(repeat);
  eq(b.goal(b.preview()),{clear:16,gain:2},'new record incentive');
  eq(b.manual(),true,'earned repeat');eq(b.manual(),false,'no instant second reward');
  eq([b.get().prisms,b.get().ascendRecordPrisms,b.get().ascendRewardedDepth],[7+i,7,15],'minimum never compounds');
 }
 for(const k of [P,R])eq(JSON.parse(x.storage.get(k)).prisms,57,'both wallets after 50 qualifying runs');
}
console.log(JSON.stringify({status:'pass',source_sha256:crypto.createHash('sha256').update(source).digest('hex'),checks,payoutCases:records.length,routes:['actual manual handler','live/offline authoritative auto','cold load','actual backup restore','primary corruption/recovery','failed write/retry','real Swift purchase','atomic offline failure/rollback/retry'],scope:'full game logic with DOM presentation stubbed; not browser layout or Android acceptance'}));
