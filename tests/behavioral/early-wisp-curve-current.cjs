'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {app,clone,CLOCK}=require('./forge-expansion-harness.cjs');
const {run,expectedPower}=require('./team-progression.cjs');
let html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const baseline=fs.readFileSync(require('node:path').join(__dirname,'../../docs/qa/finish-development-release-001/early-wisps/baseline-support.html'),'utf8');
assert.equal(crypto.createHash('sha256').update(baseline).digest('hex'),'d81ae87e388b52a0cd575fe45534ac85236dbab9374adb91bbde9be6878bd735');
if(process.env.EARLY_WISP_MUTANT){
 const changes={missing:['return level*(level+99)/80*weight;','return level*weight;'],boundary:['level*(level+99)','level*(level+100)'],titan:['titan:1.14','titan:11.4'],
  spike:['return level*(level+99)/80*weight;','return level*(level+99)/80*weight*(level>=70?2:1);'],
  'late-spike':['return level*(level+99)/80*weight;','return level*(level+99)/80*weight*(level>=95?2:1);'],
  'ember-carry':['.8*Math.pow(200/(level+199),.75)','.8'],
  'forge-cap':['unlockDepth:12, levelCap:20, effectPerLevel:0.03','unlockDepth:12, levelCap:10, effectPerLevel:0.03'],
  'forge-price':['lumenBase:15000, lumenGrowth:1.60, shardBase:120','lumenBase:15001, lumenGrowth:1.60, shardBase:120']};
 const p=changes[process.env.EARLY_WISP_MUTANT];assert(p);assert.equal(html.split(p[0]).length,2);html=html.replace(p[0],p[1]);
}
// Observe unchanged pre-curve pricing directly from the frozen whole game.
const previous=app(baseline);
const current=app(html),q=current.q,p=previous.q;
let checks=0;const eq=(a,b,m)=>{checks++;assert.deepEqual(a,b,m);};
const ok=(condition,message)=>{checks++;assert(condition,message);};
const ids=['ember','tide','stone','gale','thorn','void','aurora','titan'];
function oldState(s){const old=clone(s);old.schemaVersion=4;return old;}
const levels=[0,1,25,50,51,69,70,71,72,79,80,83,84,94,95,96,100,123,124,170,250,500];
const rarity=[1,1.5,2.25,3.5,5.5,9];
const prices=[];
for(const id of ids)for(const level of levels)for(let tier=0;tier<6;tier++){
 const s=q.fresh();s.maxDepthEver=250;s.spirits[id]=level;s.heroRarity[id]=tier;
 s.activeParty=[id];q.set(s);p.set(oldState(s));
 const before=clone(q.get());
 const expected=expectedPower(q.sp(id),level)*rarity[tier];
 const message='independent approved power '+id+'/'+level+'/'+tier;
 ok(Math.abs(q.power(id,level)-expected)<=expected*1e-12,message);
 eq(q.get(),before,'power lookup does not alter any saved field');
 // Compare real cost paths including Tree discounts and Gentle Growth.
 for(const rank of [0,5]){
  const state=q.get();state.nodes.gentlegrowth=rank;state.nodes.bonds=20;q.set(state);p.set(oldState(state));
  eq(q.empowerCost(id),require('./wisp-gameplay-reference.cjs').empower(id,q.get().spirits[id],rank,20),'independent unlock-economy Empower price '+id+'/'+level+'/'+rank);
 }
 if(tier===0)prices.push({id,level,power:q.power(id),cost:q.empowerCost(id)});
}
const transition=[];
for(const id of ids){
 const s=q.fresh();s.lastSeen=CLOCK;s.questDay=q.day();s.maxDepthEver=250;
 s.activeParty=[id];s.spirits[id]=70;s.recruitmentEntitlements[id]=true;
 s.heroRarity[id]=5;s.wispModules[id]=20;s.wispUltimate[id]=true;s.wispMastery[id]=5;
 s.heroRarity.ember=5;s.wispModules.ember=20;s.wispUltimate.ember=true;s.wispMastery.ember=5;
 s.research.masterwork=5;s.research.formation=5;s.longStudyLevels.wispdamage=5;
 q.set(s);
 const sp=q.sp(id);
 const paidFactor=q.power(id,50)/expectedPower(sp,50);
 let priorPower=q.power(id,50);
 for(let level=51;level<=10000;level++){
  const power=q.power(id,level),gain=power/priorPower;
  const maxGain=level>=95?1.04:level<=83?1.25:1.23-(level-85)*.019;
  ok(gain>1 && gain<=maxGain+1e-12,'smooth single-level gain '+id+'/'+level);
  if(id==='ember' && level>75){
   ok(Math.abs(power-paidFactor*expectedPower(sp,level))<=power*1e-12,'gradual Ember role scaling '+level);
  }else{
   const releasedPower=expectedPower(sp,level);
   ok(Math.abs(power-paidFactor*releasedPower)<=power*1e-12,'preserved shared Power '+id+'/'+level);
  }
  if(id==='stone')ok(power>q.power('ember',level),'Stone leads equal-development Ember '+level);
  priorPower=power;
 }
 for(const [level,cap] of [[70,1.25],[95,1.04]]){
  s.spirits[id]=level;q.set(s);
  const power=q.power(id),passive=q.passive(s.depth),hit=q.abilityDamage(id);
  const resourcePower=q.resourcePower(id),cost=q.empowerCost(id);
  q.get().lumen=cost;
  ok(q.empower(id),'real paid Empower '+id+'/'+level);
  eq(q.get().spirits[id],level+1,'paid exactly one level '+id);
  eq(q.get().lumen,0,'paid exact original price '+id);
  const gain=q.power(id)/power;
  const expectedGain=expectedPower(sp,level+1)/expectedPower(sp,level);
  ok(Math.abs(gain-expectedGain)<1e-12,'purchase hits expected Empower gain '+id+'/'+level);
  ok(Math.abs(q.passive(s.depth)/passive-gain)<1e-12,'combat inherits same passive gain '+id);
  if(hit>0)ok(Math.abs(q.abilityDamage(id)/hit-gain)<1e-12,'ability inherits same hit gain '+id);
  if(id==='gale'||id==='thorn'){
   const resourceGain=((level+1)*(1+.01*level))/(level*(1+.01*(level-1)));
   ok(Math.abs(q.resourcePower(id)/resourcePower-resourceGain)<1e-12,'utility reward keeps the original level growth '+id);
  }
  const paid=clone(q.get());q.load();eq(q.get(),paid,'paid level and modifiers survive a cold reload '+id);
  transition.push({id,level,gain});
 }
}
eq(q.sp('titan'),p.sp('titan'),'Titan definition unchanged');
// Compare the full historical catalog with the approved caps and the current
// text of the three early Forge cards.
const expectedForge=clone(p.defs());
const revisedDescriptions=require('./fixtures/forge-player-descriptions.json');
for(const node of expectedForge)if(Object.hasOwn(revisedDescriptions,node.id))node.desc=revisedDescriptions[node.id];
for(const node of expectedForge)if(node.levelCap===undefined){node.levelCap=250;node.grandfatheredCap=true;}
for(const id of ['arcanecal','conduction']){
 const node=expectedForge.find(n=>n.id===id);
 eq(node.levelCap,10,'frozen Forge cap before the approved increase: '+id);
 node.levelCap=20;
}
const enhancements=['battletempering','arcanetempering','harvesttempering'];
eq(q.defs().filter(n=>enhancements.includes(n.id)).map(n=>[n.id,n.unlockDepth,n.levelCap,n.endless,n.effectPerLevel,n.lumenBase,n.shardBase,n.lumenGrowth,n.shardGrowth]),[
 ['battletempering',100,375,undefined,.01,10000000,250000,1.1,1.1],
 ['arcanetempering',150,325,undefined,.01,25000000,625000,1.1,1.1],
 ['harvesttempering',200,315,undefined,.01,40000000,1000000,1.1,1.1]
],'three explicitly specified finite workshop enhancements');
eq(q.defs().filter(n=>n.id!=='masterwork'&&!enhancements.includes(n.id)),expectedForge,'Forge definitions preserved except approved cap20 and finite cap250 values');
eq(q.defs().filter(n=>n.id==='masterwork').length,1,'one new Masterwork track; no duplicate legacy entries');
const controls=[];
if(process.argv.includes('--negative'))for(const id of ['missing','boundary','titan','spike','late-spike','ember-carry','forge-cap','forge-price']){
 const r=require('node:child_process').spawnSync(process.execPath,[__filename,process.argv[2]||'index.html'],{encoding:'utf8',env:{...process.env,EARLY_WISP_MUTANT:id}});
 assert(!r.error);assert.equal(r.status,1);assert(r.stderr.includes('AssertionError'));
 assert(r.stderr.includes(id.startsWith('forge-')?'Forge definitions preserved except approved cap20 and finite cap250 values':'independent approved power'),'expected causal assertion: '+id);
 controls.push(id);
}
const teamProgression=run(html,process.argv.includes('--negative'));
// Exercise actual saved fights and earned Farm purchases alongside the formula checks.
const replayReports={};
for(const name of ['whole-game-damage-schema','progression-balance','rift-enemy-light-types']){
 const script=require('node:path').join(__dirname,name+'.cjs');
 const output=require('node:child_process').execFileSync(process.execPath,[script,process.argv[2]||'index.html'],{encoding:'utf8'});
 replayReports[name]=JSON.parse(output);
}
console.log(JSON.stringify({status:'PASS',checks,controls,prices,transition,teamProgression,replayReports,sourceSha256:crypto.createHash('sha256').update(html).digest('hex')}));
