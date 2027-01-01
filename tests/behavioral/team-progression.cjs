'use strict';
// Execute the complete production game. Only presentation, clock and storage
// failures are controlled by the existing harness. All actions are real.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {app,clone,CLOCK,P,R}=require('./forge-expansion-harness.cjs');
const user=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/team-progression-user-save.json')));
const marker="if(document.readyState==='loading'){";
function expectedPower(sp,level){
 const weights={ember:.8/(1+(level-1)/200)**.75,tide:.73,stone:1,gale:.82,thorn:.82,void:1.05,aurora:.82,titan:1.14};
 return (level*(1+(level-1)/100))*1.25*weights[sp.id];
}
function world(html){
 assert.equal(html.split(marker).length,2);
 const w=app(html.replace(marker,`window.endlessQa={
   restart:()=>commitManualRun(true),eligible:ascendEligible,next:nextAscendClearedRift,base:wispBaseDps,
   cycle:supportCycleSeconds,shop:function(){return SHOP;},plan:getCometBuyPlan,
   auto:checkAutoAscend,toggle:toggleAutoAscend,target:setAutoAscendClearedTarget,
   automatic:function(){return doAscend(true);},autoReady:autoAscendReady,
   rawEnable:function(){state.autoAscendEnabled=true;},idle:idleDps,
   field:toggleActive,
   globals:passiveGlobalPowerMult,normalize:normalizeCurrentSave,
   roles:function(depth){return wispRoleComparison(depth,Date.now()).steady;}
 };`+marker));
 w.t=w.q.endless;return w;
}
function verify(html){
 let checks=0;const records=[];
 const ok=(v,m)=>{checks++;assert(v,m);},eq=(a,b,m)=>{checks++;assert.deepEqual(a,b,m);};
 const near=(a,b,m)=>ok(Math.abs(a-b)<=Math.max(1e-6,Math.max(Math.abs(a),Math.abs(b))*1e-11),m+': '+a+' / '+b);
 // Real supplied state, including paid clocks, four concurrent studies and two
 // paused studies. Retiring a paid unlock never consumes any other progression.
 const w=world(html),q=w.q,t=w.t;w.clock(user.lastSeen);q.set(user);
 eq(q.get().comets,120,'supplied save receives exactly100 retired Comets');
 eq(q.get().autoAscendRefund,{policy:'autoascend-retired-v1',total:100,paid:true},'durable owner refund receipt');
 for(const key of ['lumen','shards','prisms','motes','sigils','depth','maxDepthEver','farmDepth','farmReturnDepth','spirits','heroRarity','heroResource','wispModules','wispUltimate','wispMastery','recruitmentEntitlements','empowerQueue','activeParty','formationPresets','nodes','research','researchQueue','activeStudies','pausedStudies','studyBoosts','studyBoostQueue','studySlotProjects','supportBuffs','supportRecastUntil','ascendRewardedDepth','ascendCount','totalKills','totalTaps','dailyStats','questIds','questClaimed','lastSeen','offlineClockHighWaterMs','feedbackMigration','refundCredits','owned'])
   eq(q.get()[key],key==='prisms'?user.prisms+120:user[key],'supplied save preserves '+key+' with original sixth-slot refund');
 for(const key of ['longStudyLevels','studyQueue','studySpeedTargets','studyBoostHours'])for(const id of Object.keys(user[key]))eq(q.get()[key][id],user[key][id],'supplied study preference '+key+'/'+id);
 const accepted=clone(q.get());q.save();q.load();eq(q.get(),accepted,'cold owner reload never refunds twice');
 eq(q.decode(q.export()),accepted,'every migrated field survives backup round trip');
 w.storage.set(P,'broken');q.load();eq(q.get(),accepted,'recovery repairs owner save without duplicate refund');eq(w.storage.get(P),w.storage.get(R),'repaired slots equal');
 for(let i=0;i<5;i++){q.set(q.get());q.save();q.load();eq(q.get(),accepted,'repeated normalization/reload is idempotent '+i);}
 for(const receipt of [null,{policy:'wrong',total:100,paid:true},{policy:'autoascend-retired-v1',total:99,paid:false},{policy:'autoascend-retired-v1',total:100,paid:1}]){
  const bad=clone(accepted);bad.autoAscendRefund=receipt;checks++;assert.throws(()=>q.accept(bad),{code:'invalid-autoascend-refund'},'invalid receipts require recovery');
 }
 const fresh=q.accept(q.fresh());eq(fresh.comets,0,'new save no free Comets');eq(fresh.autoAscendRefund.total,0,'new save no refund entitlement');
 const wide=clone(user);wide.comets='1e400';q.set(wide);eq(q.get().comets,require('../../scripts/lib/game-amount.cjs').exactAdd('1e400',100),'wide owner balance receives exact Comets');q.save();q.load();eq(q.get().autoAscendRefund.paid,true,'wide owner receipt retained');
 q.set(user);eq(t.shop().map(n=>n.id),['astralcore','astralecho','astralconvergence'],'only permanent Astral investments remain');eq(t.plan('autoascend').available,false,'retired purchase unavailable');
 const before=clone(q.get());eq(t.toggle(),false,'retired toggle unavailable');eq(t.target('15'),false,'retired target unavailable');eq(t.automatic(),false,'direct automatic Ascend rejected');eq(q.get(),before,'retired actions are pure');
 // Forward-only eligibility, exact preview, Farm return depth and actual paid
 // reset. Old lifetime Ascend count never imposes an impossible migration gate.
 eq(t.next(),280,'user next rewarded clear is280, not9046 or record reset');eq(t.eligible(),false,'Farm without a record receipt requires the restart path');eq(q.prismPreview().gain,0,'user previously rewarded clear grantszero');
 for(const benchmark of [0,15,279,1000])for(const clear of [0,14,15,16,279,280,1001])for(const farm of [false,true]){
  const s=q.fresh();s.maxDepthEver=Math.max(clear,benchmark)+2;s.ascendRewardedDepth=benchmark;s.ascendCount=benchmark?9045:0;s.prisms=1000;s.lastSeen=CLOCK;s.questDay=q.day();
  s.depth=farm?1:clear+1;s.riftMode=farm?'farm':'push';s.farmDepth=farm?1:0;s.farmReturnDepth=farm?clear+1:0;s.enemyDepth=s.depth;s.enemyHp=s.enemyMaxHp=1e100;
  s.activeStudies=[{id:'wispascend',slot:0,remainingSec:123,totalDurationSec:1000,speedMult:1}];
  q.set(s);const initial=clone(q.get()),gain=q.prismPreview().gain;
  eq(t.eligible(),gain>0,'reward eligibility '+benchmark+'/'+clear+'/'+farm);
  const expected=require('./prism-earning-reference.cjs').reward(clear,benchmark,0,0);
  eq(gain,expected,'independent payout for cleared Rift');eq(q.ascend(),gain>0,'actual Ascend requires a reward');if(!gain){eq(q.get(),initial,'no free reset through Ascend');eq(t.restart(),true,'confirmed restart');}
  eq(q.get().prisms,1000+gain,'quoted manual credit');
  eq(q.get().ascendRewardedDepth,clear>=15?Math.max(clear,benchmark):benchmark,'record only advances');
  eq(q.get().ascendCount,initial.ascendCount+(clear>=15?1:0),'milestone requires clear 15');
  eq(q.get().activeStudies,initial.activeStudies,'reset preserves paid work');
 }
 for(const [record,paid,expected] of [[15,7,1],[25,10,1],[100,20,2]]){
  const s=q.fresh();s.depth=s.enemyDepth=16;s.maxDepthEver=record+1;s.ascendRewardedDepth=record;s.ascendRecordPrisms=paid;q.set(s);
  eq(q.prismPreview().gain,expected,'flat repeat uses a real receipt with a one-Prism floor');
  eq(t.eligible(),true,'paid repeat is available');
  eq(t.restart(),false,'cannot discard a paid reward');
  eq(q.ascend(),true,'paid repeat commits');eq(q.get().prisms,expected,'paid repeat grants the quote once');
 }
 for(const record of [Math.pow(2,53),1e30]){
  const s=q.fresh();s.depth=record+1;s.maxDepthEver=record*2;s.ascendRewardedDepth=record;q.set(s);const initial=clone(q.get());
  ok(t.next()>record,'legacy-wide record shows a strictly higher representable next Rift');eq(t.eligible(),false,'wide repeat without receipt locks Ascend');
  const quote=q.prismPreview().gain;ok(quote<=Math.sqrt(record)/5,'wide repeat stays capped');
  eq(t.restart(),true,'wide zero-reward restart commits');eq(q.get().ascendRewardedDepth,record,'wide record retained');
 }
 // Hostile imported ON state, plus hostile in-memory toggle, cannot create
 // online/offline resets or Prism rewards at a once-farmable tiny target.
 for(const kind of ['live','offline']){
  const x=world(html),s=x.q.fresh();s.lastSeen=CLOCK;s.questDay=x.q.day();s.owned.autoascend=true;s.autoAscendEnabled=true;s.autoAscendTargetDepth=16;s.spirits.ember=290;s.nodes.riftstep=5;
  s.maxDepthEver=280;s.depth=s.enemyDepth=16;s.enemyHp=s.enemyMaxHp=1;s.ascendRewardedDepth=15;
  x.q.set(s);eq(x.q.get().autoAscendEnabled,false,'imported ON is retired '+kind);x.t.rawEnable();eq(x.t.autoReady(),false,'runtime ON cannot revive reset');
  const wallet=x.q.get().prisms,count=x.q.get().ascendCount,result=x.q.advance(20,{kind,visual:false,clockStartMs:CLOCK});
  eq(result.ascends,0,'no scheduled reset '+kind);eq(x.q.get().ascendCount,count,'no lifetime reset increment '+kind);eq(x.q.get().prisms,wallet,'no automatic Prisms '+kind);ok(result.kills>0,'combat still progresses '+kind);
 }
 // Independent shared-growth oracle and useful marginal Empower for all roles.
 const weights={ember:1,tide:.8,stone:1.1,gale:.9,thorn:.9,void:1.15,aurora:.9,titan:1.25};
 const rarity=[1,1.5,2.25,3.5,5.5,9],shares=[],legalPartyShares=[];
 // Compare the paid Wisp roles at equal elemental effectiveness. These are
 // the independently specified signature matchups in these fixture Rifts.
 const signature={ember:'Cinder',tide:'Frost',stone:'Amber',gale:'Frost',thorn:'Cinder',void:'Pearl',aurora:'Pearl',titan:'Amber'};
 const encounters={100:['Frost','Amber'],101:['Pearl','Frost'],51129:['Amber','Cinder'],
   51130:['Frost','Amber'],51140:['Cinder','Pearl'],51150:['Amber','Cinder']};
 function lightFactor(id,depth){
   if(!q.get().lightPresets)return 1;
   const [weak,resist]=encounters[depth];
   return signature[id]===weak ? 1.4 : signature[id]===resist ? .8 : 1;
 }
 function neutralRole(row,depth){
   return (row.passiveDps+row.abilityDps)/lightFactor(row.id,depth)+row.autoTapDps;
 }
 for(const level of [1,25,70,71,100,200,300,1000,9999]){
  const s=q.fresh();s.maxDepthEver=1000;s.depth=s.enemyDepth=101;s.enemyHp=s.enemyMaxHp=1e100;s.nodes.formationseat=1;s.activeParty=Object.keys(weights).slice(0,6);
  for(const id of Object.keys(weights)){s.spirits[id]=level;s.heroRarity[id]=3;}
  q.set(s);
  let total=0;const powers={};for(const id of Object.keys(weights)){
   const expected=expectedPower(q.sp(id),level)*rarity[3];
   near(q.power(id),expected,'independent shared power '+id+'/'+level);ok(q.power(id,level+1)>q.power(id),'every Empower increases own Power '+id+'/'+level);powers[id]=q.power(id);total+=powers[id];
   if(id==='gale'||id==='thorn')near(q.resourcePower(id),q.sp(id).basePower*level*(1+.01*(level-1))*rarity[3],'independent original utility-resource curve '+id+'/'+level);
  }
  ok(powers.stone>powers.ember,'Stone leads Ember at equal development '+level);
  if(level>=100){for(const id of ['tide','gale','aurora'])ok(powers[id]/total>.08,'Support and utility retain material direct damage '+id+'/'+level);ok(powers.titan/total<.2,'Titan cannot dominate equal development');shares.push({level,shares:Object.fromEntries(Object.keys(powers).map(id=>[id,powers[id]/total]))});}
  if(level>=100)for(const ids of [['ember','tide','stone','gale','titan'],['ember','tide','stone','void','titan']]){
   const team=clone(q.get());// Preserve the original paid-node/refund receipt while testing legal five-Wisp teams.
   team.activeParty=ids;q.set(team);eq(q.get().activeParty,ids,'actual legal formation capacity '+ids.length);
   const sum=ids.reduce((n,id)=>n+q.chip(id),0);near(sum,t.idle(),'legal formation DPS equals actual passive combat');
   const chip=id=>q.chip(id)/lightFactor(id,101),equalSum=ids.reduce((n,id)=>n+chip(id),0),titanShare=chip('titan')/equalSum;
   ok(titanShare<.31&&chip('titan')<chip('stone')*1.15,'Titan cannot take over a team with a Bond specialist '+level);
   for(const id of ids.filter(id=>['tide','gale'].includes(id)))ok(chip(id)/equalSum>.1,'Support/utility remain material in legal party '+id+'/'+ids.length+'/'+level);
   legalPartyShares.push({level,members:ids,titanShare});
  }
 }
 const matchup=q.fresh();matchup.maxDepthEver=100;matchup.depth=matchup.enemyDepth=100;
 matchup.activeParty=['ember','stone'];matchup.spirits.ember=100;matchup.spirits.stone=1;
 q.set(matchup);
 ok(q.chip('ember')>q.chip('stone'),'developed Ember leads a freshly recruited Stone');
 matchup.spirits.stone=100;q.set(matchup);
 const level100Ratio=(q.chip('stone')/lightFactor('stone',100))/(q.chip('ember')/lightFactor('ember',100));
 ok(level100Ratio>1.6&&level100Ratio<1.7,'equal level 100 gives Stone a substantial passive lead');
 ok(q.abilityDamage('stone')>q.abilityDamage('ember'),'equal level 100 also gives Stone a stronger damaging ability');

 const late=q.fresh();late.depth=late.maxDepthEver=51130;
 late.activeParty=['ember','stone','titan','void','thorn'];late.achieved.autotap=true;
 for(const id of Object.keys(late.spirits)){
  late.spirits[id]=10000;late.heroRarity[id]=5;late.wispMastery[id]=2000;late.wispModules[id]=20;late.wispUltimate[id]=true;
 }
 for(const node of q.defs())if(Number.isInteger(node.levelCap))late.research[node.id]=node.levelCap;
 q.set(late);
 const role=t.roles(late.depth),emberRole=role.rows.find(row=>row.id==='ember');
 const lateShare=(q.chip('ember')/lightFactor('ember',late.depth))/late.activeParty.reduce((n,id)=>n+q.chip(id)/lightFactor(id,late.depth),0);
 const lateDirectShare=neutralRole(emberRole,late.depth)/role.rows.reduce((n,row)=>n+neutralRole(row,late.depth),0);
 ok(lateShare>.009&&lateShare<.012,'late Ember deals roughly one percent of team passive damage');
 ok(lateDirectShare>.009&&lateDirectShare<.015,'late Ember contributes roughly one percent including abilities');
 const regenWithEmber=q.regen(late.depth),stable=clone(q.get());
 eq(role.bonds.map(bond=>bond.id),['starcaller','duskguard','vanguard'],'Ember retains its late boss formation Bonds');
 late.activeParty=late.activeParty.slice(1);q.set(late);
 near(regenWithEmber,q.regen(late.depth)*.8,'Vanguard still suppresses boss regeneration when Ember is fielded with Stone');
 ok(!t.roles(late.depth).bonds.some(bond=>bond.id==='starcaller'),'Starcaller reward depends on fielding Ember');
 q.set(stable);q.save();q.load();eq(q.get(),stable,'late role keeps all paid progression after reload');
 records.push({level100Ratio,lateShare,lateDirectShare});

 // Put the other Wisps ahead of both damage dealers in Tap Conduit's order.
 // Both tested competitors then receive the same natural and shared charge.
 const equalCharge=clone(late);
 equalCharge.activeParty=['gale','thorn','tide','titan','void'];
 equalCharge.research={...q.fresh().research};
 for(const id of ['arcanecal','arcanetempering','tapconduit','relay','sustainedchannel','fracturekey','charge']){
  equalCharge.research[id]=q.defs().find(node=>node.id===id).levelCap;
 }
 const titanMatchups=[];
 eq(q.coefficient('stone'),4,'Stone keeps its existing hit strength');
 for(const level of [70,100,10000])for(const depth of [51129,51130,51140,51150]){
  equalCharge.depth=equalCharge.enemyDepth=depth;
  for(const id of equalCharge.activeParty)equalCharge.spirits[id]=level;
  q.set(equalCharge);
  const team=t.roles(depth),titan=team.rows.find(row=>row.id==='titan');
  const peers=team.rows.filter(row=>row.active&&row.id!=='titan');
  const titanDps=neutralRole(titan,depth),peerDps=peers.map(row=>neutralRole(row,depth)),equalSum=titanDps+peerDps.reduce((a,b)=>a+b,0);
  ok(peerDps.every(dps=>titanDps>dps),'Titan leads equal-charge damage at '+level+'/'+depth);
  ok(titanDps<equalSum*.42,'the rest of the team supplies most direct DPS at '+level+'/'+depth);
  ok(q.abilityDamage('titan')/lightFactor('titan',depth)>q.abilityDamage('void')/lightFactor('void',depth),'Titan also leads damage per cast at '+level+'/'+depth);
  titanMatchups.push({level,depth,share:titanDps/equalSum,lead:titanDps/Math.max(...peerDps),fieldedShare:titan.rawDps/team.rawDps});
 }
 equalCharge.depth=equalCharge.enemyDepth=100;
 for(const id of equalCharge.activeParty)equalCharge.spirits[id]=100;
 q.set(equalCharge);
 const titanHit=q.abilityDamage('titan');
 equalCharge.enemyHp=equalCharge.enemyMaxHp=titanHit*10;
 for(const kind of ['live','offline']){
  q.set(equalCharge);
  q.cast('titan',kind,CLOCK);
  near(equalCharge.enemyHp-q.get().enemyHp,titanHit,'Titanic Slam preview settles the actual '+kind+' hit');
 }
 records.push({titanMatchups});

 const recruitWorld=world(html),future=clone(user);future.longStudyLevels.wispascend=47;future.lumen=1e15;future.activeStudies=[];future.pausedStudies=[];for(const id of Object.keys(future.studyQueue))future.studyQueue[id]=false;
 recruitWorld.q.set(future);const recruitmentBefore=clone(recruitWorld.q.get()),recruitPrice=recruitWorld.q.empowerCost('titan');
 ok(recruitWorld.q.empower('titan'),'actual future Titan recruitment pays its original quote');eq(recruitWorld.q.get().lumen,recruitmentBefore.lumen-recruitPrice,'future recruitment debits Lumen exactly');if(!recruitWorld.q.get().activeParty.includes('titan'))ok(recruitWorld.t.field('titan'),'new recruit fields through actual handler');ok(recruitWorld.q.get().activeParty.includes('titan'),'new recruit is actually active');
 const recruitedTotal=recruitWorld.q.get().activeParty.reduce((n,id)=>n+recruitWorld.q.chip(id),0),recruitShare=recruitWorld.q.chip('titan')/recruitedTotal;
 ok(recruitShare>0&&recruitShare<.01,'active new Titan cannot take over the supplied developed roster');for(const id of user.activeParty)eq(recruitWorld.q.get().spirits[id],user.spirits[id],'recruitment preserves developed investment '+id);
 q.set(user);q.get().lastSeen=user.lastSeen;q.offline();q.get().supportBuffs=null;const rows=user.activeParty.map(id=>({id,power:q.power(id),dps:q.chip(id)}));
 const total=rows.reduce((n,row)=>n+row.dps,0);near(total,t.idle(),'individual displayed DPS adds to actual passive combat');
 ok(rows.find(n=>n.id==='stone').power>rows.find(n=>n.id==='ember').power,'developed Stone passes Ember in the supplied roster');
 ok(rows.find(n=>n.id==='tide').dps/total>.1,'user Tide direct damage exceeds10%');ok(rows.find(n=>n.id==='gale').dps/total>.05,'user Gale direct damage exceeds5%');
 for(const depth of [176,180]){
  q.get().depth=depth;q.get().supportBuffs=null;const base=user.activeParty.map(id=>q.chip(id)),burst=user.activeParty.map(id=>q.abilityDamage(id));
  q.get().supportBuffs={version:1,sources:{tide:{until:user.lastSeen+10000,mult:1.3}}};
  user.activeParty.forEach((id,i)=>{near(q.chip(id),base[i]*1.3,'DPS includes contextual Bonds and current Support '+id+'/'+depth);near(q.chip(id),t.base(q.sp(id))*1.3,'base and current DPS reconcile');eq(q.abilityDamage(id),burst[i],'Support does not secretly multiply ability damage');});
  near(user.activeParty.reduce((sum,id)=>sum+q.chip(id),0),t.idle(),'display sums actual DPS in current Rift '+depth);
 }
 const contextual=q.fresh();contextual.maxDepthEver=1000;contextual.nodes.formationseat=1;contextual.longStudyLevels.wispascend=100;
 contextual.activeParty=['ember','void','stone','titan','gale','thorn'];for(const id of contextual.activeParty)contextual.spirits[id]=200;
 q.set(contextual);for(const depth of [176,180]){q.get().depth=depth;near(q.get().activeParty.reduce((sum,id)=>sum+q.chip(id),0),t.idle(),'all contextual Bond DPS reconciles '+depth);}
 // Actual cast limits with unlimited charge and both Support sources. Work
 // commitment is checked by the existing paid45/90/360-day Endurance regression.
 for(const rank of [0,1,2,7,8,10])for(const charge of [0,1,2,5,10]){
  const x=world(html),s=x.q.fresh();s.depth=s.enemyDepth=99;s.enemyHp=s.enemyMaxHp=1e100;s.maxDepthEver=1000;s.longStudyLevels.supportduration=rank;s.research.charge=charge;s.activeParty=['tide','aurora'];
  s.spirits.tide=s.spirits.aurora=100;s.heroResource.tide=s.heroResource.aurora=100;x.q.set(s);
  const cycle=Math.max(6/(1+.08*charge),[13,13,13,13,13,13,13,13,4.8,4.8,4.8][rank]),duration=3+.3*rank;near(x.t.cycle(),cycle,'independent Support recast floor');
  let now=CLOCK;
  for(let i=0;i<12;i++){
   x.clock(now);x.q.get().heroResource.tide=x.q.get().heroResource.aurora=100;x.q.abilities('offline',now);
   eq(x.q.get().supportRecastUntil.tide,now+cycle*1000,'actual Support deadline');eq(x.q.get().supportBuffs.sources.tide.until,now+duration*1000,'actual Support expiry');
   x.q.get().heroResource.tide=x.q.get().heroResource.aurora=100;const held=clone(x.q.get());x.q.cast('tide','offline',now+cycle*1000-1);eq(x.q.get(),held,'unlimited grants cannot bypass1ms before floor');
   now=x.q.get().supportRecastUntil.tide;
  }
  if(rank===0){eq(cycle,13,'unresearched Support always thirteen seconds');near(duration/cycle,3/13,'unresearched source follows independent3/13 uptime');}
  if(rank<8)ok(cycle-duration>duration,'downtime exceeds active duration before earned sustained milestone');
  if(rank===1)ok(duration<cycle,'one45-day level still cannot sustain');
  if(rank===2)ok(duration<cycle,'90-day investment no longer grants sustained uptime');
  if(rank===8)eq(duration>=cycle,charge>=2,'360-day milestone plus sufficient Charge opens sustained source');
 }
 // Save failure cannot commit a manual reset, resources or the new benchmark.
 q.set(user);q.get().riftMode='push';q.get().depth=281;q.get().enemyDepth=281;q.get().maxDepthEver=281;const initial=clone(q.get());
 w.fail(true,false);eq(q.ascend(),false,'failed primary rejects manual reset');eq(q.get(),initial,'primary failure fully rolls back');w.fail(false,false);
 const quoted=q.prismPreview().gain;
 w.fail(false,true);eq(q.ascend(),true,'primary commit owns reset when recovery write fails');eq(q.get().prisms,initial.prisms+quoted,'committed primary pays once');eq(q.get().ascendRewardedDepth,280,'committed primary owns new benchmark');w.fail(false,false);
 q.save();const committed=clone(q.get());q.load();eq(q.get(),committed,'recovery repair cannot duplicate committed reward');eq(w.storage.get(P),w.storage.get(R),'retry repairs both committed slots');
 records.push({userRoster:rows.map(row=>({...row,share:row.dps/total})),equalDevelopment:shares,legalPartyShares,newRecruit:{level:recruitWorld.q.get().spirits.titan,share:recruitShare}});
 return {checks,records};
}
const mutations=[
 ['early-uptime','return Math.max(abilityCycleSeconds(),rank<8 ? 13 : 4.8);','return abilityCycleSeconds();'],
 ['repeat-reset','return !resetInProgress && !offlineCatchup && !offlinePending && !persistenceBlocked;','return clearedProgressionRift()>=nextAscendClearedRift();'],
 ['repeat-preview','Math.floor(Math.min(recordPayout,recordCeiling)/10)','full'],
 ['auto-reset','return false; // Automatic Ascension is retired, including imported ON states.','return true;'],
 ['duplicate-refund','retired.paid=true;','retired.paid=false;'],
 ['titan-monopoly','aurora:.82,titan:1.14','aurora:.82,titan:114'],
 ['void-overtakes-titan',"if(sp.id==='titan' && !state.legacyDamagePending) return 4.7;",''],
 ['missing-context','var shareMult = Amount.mul(passiveGlobalPowerMult(),formationContextDamageMult(state.depth));','var shareMult = Amount.mul(passiveGlobalPowerMult(),formationGeneralDamageMult());']
];
function run(html,negative){const result={status:'PASS',sourceSha256:crypto.createHash('sha256').update(html).digest('hex'),...verify(html),controls:[]};
 if(negative)for(const [name,a,b] of mutations){assert.equal(html.split(a).length,2,'unique mutation '+name);let caught;try{verify(html.replace(a,b));}catch(e){caught=e.message;}assert(caught,'actual assertion catches '+name);result.controls.push({name,caught});}
 return result;
}
module.exports={run,world,expectedPower};
if(require.main===module)try{console.log(JSON.stringify(run(fs.readFileSync(process.argv[2]||'index.html','utf8'),process.argv.includes('--negative'))));}catch(e){console.error(e);process.exitCode=1;}
