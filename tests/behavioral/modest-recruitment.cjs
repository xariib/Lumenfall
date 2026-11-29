'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const F=require('./forge-expansion-harness.cjs');
const original=fs.readFileSync(process.argv[2]||'index.html','utf8');
const marker="if(document.readyState==='loading'){";
const source=original.replace(marker,'window.endlessQa={openingAction:openingWispAction,unlocked:wispRecruitmentUnlocked,requirement:wispRecruitmentRequirementText,rules:function(){return ENDLESS_PROGRESSION;}};'+marker);
let checks=0;const eq=(a,b,label)=>{checks++;assert.deepEqual(a,b,label);};
const rows=[['gale',15,17,2361183],['thorn',35,23,39614081],['void',55,29,664613998],['aurora',75,34,6968982875],['titan',100,47,3138550867693]];
for(const [id,depth,lab,price]of rows){
 const x=F.app(source,undefined,{clockDate:true}),q=x.q;
 function seed(d,l){const s=q.fresh();s.maxDepthEver=d;s.longStudyLevels.wispascend=l;s.lumen=price;s.shards=0;return s;}
 eq(q.endless.rules().recruit[id],{depth,lab},'exact modest gate '+id);
 for(const [d,l,ready]of [[depth,lab-1,false],[depth-1,lab,false],[depth,lab,true]]){
  q.set(seed(d,l));eq(q.endless.unlocked(q.sp(id)),ready,'independent gates '+id+'/'+d+'/'+l);
  const before=F.clone(q.get());eq(q.empower(id),ready,'real recruitment respects both gates '+id);
  if(!ready)eq(q.get(),before,'rejected recruitment is inert '+id);
  else {eq(q.get().lumen,0,'original exact price debited '+id);eq(q.get().spirits[id],1,'one paid recruit '+id);}
 }
 q.set(seed(depth,lab));eq(q.endless.requirement(q.sp(id)),'Rift '+depth+' · Wisp Ascendancy Lv. '+lab,'visible gate '+id);
 eq(q.get().recruitmentEntitlements[id],true,'newly eligible save earns entitlement '+id);
 q.save();const cold=F.app(source,x.storage, {clockDate:true}).q;
 eq(cold.get().recruitmentEntitlements[id],true,'cold reload keeps earned access '+id);
 const old=seed(1,0);old.recruitmentEntitlements[id]=true;q.set(old);
 eq(q.endless.unlocked(q.sp(id)),true,'existing access survives below new gate '+id);
 eq(q.empowerCost(id),price,'recruitment price retained '+id);
}
const q=F.app(source).q;
eq(q.endless.rules().recruit.ember,{depth:1,lab:0},'early Ember unchanged');
eq(q.endless.rules().recruit.tide,{depth:5,lab:0,kills:25},'early Tide unchanged');
eq(q.endless.rules().recruit.stone,{depth:10,lab:1,kills:100},'early Stone unchanged');
for(const [depth,kills,lumen,cue] of [
  [1,0,10,''], [1,0,11,'Empower'], [4,25,60,'Empower'],
  [5,24,60,'Empower'], [5,25,59,'Empower'], [5,25,60,'Recruit']
]){
  const fresh=q.fresh();
  Object.assign(fresh,{maxDepthEver:depth,totalKills:kills,lumen});
  q.set(fresh);
  const before=F.clone(q.get());
  eq(q.endless.openingAction(),cue,'opening cue at Rift '+depth+', '+kills+' defeats, '+lumen+' Lumen');
  eq(q.get(),before,'viewing the cue preserves the save');
  eq(q.empower('tide'),cue==='Recruit','manual recruitment uses the same gates as the cue');
}
eq(q.get().lumen,0,'Tide still costs all 60 Lumen');
eq(q.endless.openingAction(),'','cue clears after buying Tide');
const returning=q.fresh();
Object.assign(returning,{ascendCount:1,maxDepthEver:25,totalKills:100,lumen:60});
returning.achieved.endless_roster_2=true;q.set(returning);
eq(q.endless.openingAction(),'','the first-recruit cue stays retired when an experienced player rebuilds after Ascend');
const first=q.fresh();first.lumen=11;q.set(first);
eq(q.empower('ember'),true,'buy the first Ember Empower');
eq(q.get().lumen,0,'first Ember Empower costs 11 Lumen');
q.get().lumen=100;
eq(q.endless.openingAction(),'','subsequent Ember ranks do not repeat the opening cue');
console.log(JSON.stringify({status:'PASS',checks,sourceSha256:crypto.createHash('sha256').update(original).digest('hex'),scope:'later Wisp Ascendancy gates, paid recruitment and first-action cues'}));
