'use strict';
// Complete production IIFE. Hooks expose entry points, never replace gameplay.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const F=require('./forge-expansion-harness.cjs'),A=require('../../scripts/lib/game-amount.cjs');
const file=process.argv[2]||'index.html',raw=fs.readFileSync(file,'utf8');
let product=raw;
if(process.env.FULL_GAME_AUDIT_MUTANT){
  const changes={
    recruitment:["eligible:eligible,affordable:eligible&&funded,reason:!recruited?'recruit':!eligible?'requirements':funded?'available':'funds'","eligible:eligible,affordable:funded,reason:!recruited?'recruit':!eligible?'requirements':funded?'available':'funds'"],
    canonical:["if(SPIRITS.indexOf(sp)===-1)return {affordable:false,reason:'invalid'};\n  var level=moduleLevel(sp.id);","if(!sp)return {affordable:false,reason:'invalid'};\n  var level=moduleLevel(sp.id);"],
    quest:["    state.questClaimed[id]=true;","    /* missing receipt */"]
  };
  const patch=changes[process.env.FULL_GAME_AUDIT_MUTANT];assert(patch);assert.equal(product.split(patch[0]).length,2);product=product.replace(...patch);
}
const marker="if(document.readyState==='loading'){";
assert.equal(raw.split(marker).length,2);
const source=product.replace(marker,`window.endlessQa={module:buyModule,moduleCost:moduleCost,
  modulePlan:typeof getWispModulePlan==='function'?getWispModulePlan:null,
  settle:awardDailyQuests,ensure:ensureDaily,track:trackDaily,quests:QUEST_POOL,pattern:lightPuzzlePattern,tiles:puzzleTiles,rarity:buyRarity,ultimate:buyUltimate,
  nodes:function(){return NODES;},buyNode:buyNode,nodePlan:getNodeBuyPlan,
  studyCost:studyCost,studyDuration:studyDuration,studyPlan:getStudyStartPlan,
  toggle:toggleActive,preset:applyFormationPreset};`+marker);
const records=[];let checks=0;
const eq=(a,b,m)=>{checks++;assert.deepEqual(a,b,m);},ok=(v,m)=>{checks++;assert(v,m);};
function game(){const x=F.app(source,undefined,{clockDate:true,retainWrites:false});return {...x,b:x.q.endless};}
function seed(q){const s=q.fresh();s.maxDepthEver=5000;s.questDay=q.day();s.lastSeen=F.CLOCK;
  s.lumen=s.shards=s.sigils=s.prisms=s.comets=1e12;
  for(const key of ['empowerQueue','researchQueue','studyQueue'])for(const id of Object.keys(s[key]))s[key][id]=false;
  return s;}
function test(name,fn){const start=checks;try{fn();records.push({name,status:'pass',checks:checks-start});}catch(e){records.push({name,status:'fail',checks:checks-start,error:e.message});}}
test('module-recruitment-and-canonical-price',()=>{
  const {q,b}=game(),s=seed(q);s.spirits.tide=0;q.set(s);
  const before=F.clone(q.get());eq(b.module(q.sp('tide')),false,'unrecruited Wisp cannot buy ability upgrades');eq(q.get(),before,'rejected upgrade preserves all state');
  q.get().spirits.tide=1;const funded=F.clone(q.get());
  eq(b.module({...q.sp('tide'),baseCost:0}),false,'forged Wisp cannot substitute a free price');eq(q.get(),funded,'noncanonical Wisp changes nothing');
  eq(b.module(null),false,'unknown Wisp safely rejects');
});
test('module-payment-cap-and-storage-failures',()=>{
  for(const wallet of [1e12,'1e400'])for(const fault of ['none','primary','recovery']){
    const x=game(),{q,b}=x,s=seed(q);s.spirits.tide=1;s.lumen=s.shards=wallet;q.set(s);ok(q.save(),'seed persists');
    const before=F.clone(q.get()),cost=b.moduleCost(q.sp('tide'),0);x.fail(fault==='primary',fault==='recovery');
    const purchased=b.module(q.sp('tide'));
    if(fault==='primary'){eq(purchased,false,'primary failure rejects upgrade');eq(q.get(),before,'primary failure rolls back complete state');x.fail(false,false);ok(b.module(q.sp('tide')),'retry pays once');}
    else ok(purchased,'accepted primary owns upgrade');
    eq(q.get().wispModules.tide,1,'one ability level');eq(A.exactAdd(q.get().lumen,cost.lumen),wallet,'exact Lumen debit');eq(A.exactAdd(q.get().shards,cost.shard),wallet,'exact Shard debit');
    const cold=F.app(source,x.storage,{clockDate:true}).q;eq(cold.get().wispModules.tide,1,'primary cold reload retains level');
    q.get().wispModules.tide=20;const capped=F.clone(q.get());eq(b.module(q.sp('tide')),false,'ability cap cannot be bypassed');eq(q.get(),capped,'cap changes nothing');
  }
});
test('quest-claim-durable-and-once',()=>{
  for(const fault of ['none','primary','recovery']){
    const x=game(),{q,b}=x,s=seed(q),quest=b.quests.find(a=>a.id==='q_empower');
    s.questIds=[quest.id];s.dailyStats.empowers=quest.goal-1;s.questClaimed={};q.set(s);q.achievements();ok(q.save(),'quest seed persists');
    const before=F.clone(q.get());x.fail(fault==='primary',fault==='recovery');
    const result=q.empower('ember');
    if(fault==='primary'){
      eq(result,false,'failed primary must reject purchase and claim');eq(q.get(),before,'failed claim rolls back');
      x.fail(false,false);ok(q.empower('ember'),'claim retry succeeds');
    }else ok(result,'accepted purchase');
    const paid=F.clone(q.get());eq(paid.comets,before.comets+quest.reward.comets,'exact quest reward');
    const cold=F.app(source,x.storage,{clockDate:true}).q;
    eq(cold.get().questClaimed[quest.id],true,'claim survives immediate cold reload');
    eq(cold.get().comets,paid.comets,'reward survives immediate cold reload');
    b.settle();eq(q.get(),paid,'repeat awards nothing');
  }
});
test('all daily goals, shared metrics and unpaid old saves',()=>{
  const {q,b}=game();
  for(const quest of b.quests){
    const s=seed(q);s.questIds=[quest.id];q.set(s);
    b.track(quest.metric,quest.goal-1||0.5);
    eq(q.get().comets,s.comets,'incomplete quest');
    b.track(quest.metric,1000);b.track(quest.metric,1000);b.ensure();
    eq(q.get().comets,s.comets+quest.reward.comets,'once per earned goal '+quest.id);
    eq(q.get().questClaimed,{[quest.id]:true},'no other claims');
  }
  const s=seed(q);s.questIds=['q_kill_small','q_kill_big','q_luminous'];s.dailyStats.kills=120;
  s.questClaimed.q_kill_small=true;s.questDay='2020-01-01';q.set(s);
  b.ensure();b.ensure();eq(q.get().comets,s.comets+18+5,'finish old day before new day login');
  eq(q.get().questClaimed,{},'fresh day has no inherited receipts');
  for(const kind of ['live','offline']){
    const s=seed(q);s.questIds=['q_kill_small','q_kill_big','q_luminous'];s.dailyStats.kills=119;
    s.dailyStats.luminousKills=0;q.set(s);q.spawn(false);q.get().enemyIsLuminous=true;q.achievements();
    const wallet=q.get().comets;q.kill(kind);eq(q.get().comets,wallet+10+18+15,kind+' pays all matching quests exactly once');
  }
});
test('solvable daily light puzzles',()=>{
  const {q,b}=game();
  const boards=new Set();
  for(let p=0;p<512;p++)boards.add(b.tiles(p));
  eq(boards.size,512,'all flip patterns have distinct boards');
  for(let level=0;level<3;level++){
    const layouts=new Set();
    for(let i=1;i<=31;i++){
      const day='2026-12-'+i,pattern=b.pattern(day,level);layouts.add(pattern);
      eq(pattern,b.pattern(day,level),'deterministic puzzle');
      eq(pattern.toString(2).split('1').length-1,2+level,'minimum moves');
      ok(b.tiles(pattern)!==0,'board starts unsolved');
    }
    ok(layouts.size>10,'varied daily layouts');
  }
  const s=seed(q);s.dailyStats={lightBest0:2,lightBest1:-1,lightBest2:'4'};q.set(s);
  ok(q.save(),'best persists');q.load();eq(q.get().dailyStats.lightBest0,2,'best restored');
  eq(q.get().dailyStats.lightBest1,undefined,'bad score dropped');eq(q.get().dailyStats.lightBest2,undefined,'type checked');
  q.get().questDay='2020-01-01';b.ensure();eq(q.get().dailyStats.lightBest0,undefined,'new day clears records');
});
test('workshop-catalogue-and-cap-boundaries',()=>{
  const {q,b}=game(),s=seed(q);s.lumen=s.shards='1e400';q.set(s);
  const ids=new Set();
  for(const node of q.defs()){
    ok(!ids.has(node.id),'unique Forge ID '+node.id);ids.add(node.id);
    if(['battletempering','arcanetempering','harvesttempering'].includes(node.id)){
      eq(node.levelCap,{battletempering:375,arcanetempering:325,harvesttempering:315}[node.id],'specified finite Forge cap '+node.id);eq(node.endless,undefined,'no endless Forge investment '+node.id);
      q.get().research[node.id]=300;eq(q.plan(node.id,1).affordable,true,'old Forge cap permits purchase '+node.id);
      eq(q.buy(node.id,1),true,'real post300 purchase '+node.id);eq(q.get().research[node.id],301,'paid post300 level '+node.id);
    }
    ok(Number.isInteger(node.levelCap)&&node.levelCap>0,'finite utility Forge cap '+node.id);
    const cap=node.levelCap;q.get().research[node.id]=cap;eq(q.plan(node.id,1).reason,node.retiredTo?'retired':'maxed','Forge cap rejects purchase '+node.id);
    const before=F.clone(q.get());eq(q.buy(node.id,1),false,'capped buy rejects '+node.id);eq(q.get(),before,'capped buy preserves complete state '+node.id);
  }
  const labIds=new Set();for(const node of q.projects()){
    ok(!labIds.has(node.id),'unique Lab ID '+node.id);labIds.add(node.id);ok(Number.isInteger(node.levelCap)&&node.levelCap>0,'finite Lab cap '+node.id);
    q.get().longStudyLevels[node.id]=node.levelCap;eq(b.studyPlan(node).reason,node.retiredTo?'retired':'maxed','Lab cap rejects start '+node.id);
  }
});
const failures=records.filter(r=>r.status==='fail'),controls=[];
if(process.argv.includes('--negative')&&!failures.length){
  const {spawnSync}=require('node:child_process');
  for(const id of ['recruitment','canonical','quest']){
    const r=spawnSync(process.execPath,[__filename,file],{encoding:'utf8',env:{...process.env,FULL_GAME_AUDIT_MUTANT:id}});
    assert.equal(r.status,1,'causal defect rejected '+id);const result=JSON.parse(r.stdout);
    const failed=result.records.filter(r=>r.status==='fail');assert(failed.length,'actual behavior fails '+id);
    controls.push({id,status:'killed',failures:failed.map(r=>({name:r.name,error:r.error}))});
  }
}
console.log(JSON.stringify({status:failures.length?'fail':'pass',checks,sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),records,controls},null,2));
if(failures.length)process.exitCode=1;
