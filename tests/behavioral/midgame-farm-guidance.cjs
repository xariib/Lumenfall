'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {app,CLOCK}=require('./forge-expansion-harness.cjs');

const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
const marker="if(document.readyState==='loading'){";
const injected='window.endlessQa={objective:nextRiftObjective,option:midgameFarmPowerOption,advice:latePowerAdvice};';
function open(src){
  assert.equal(src.split(marker).length,2,'unique production startup marker');
  return app(src.replace(marker,injected+marker),undefined,{clockDate:true});
}
const x=open(source),q=x.q;
let checks=0;
function equal(actual,expected,label){checks++;assert.deepEqual(actual,expected,label);}
function okay(value,label){checks++;assert(value,label);}
function setup(){
  const state=q.fresh();
  state.ascendCount=1;state.maxDepthEver=30;state.depth=26;state.enemyDepth=26;
  state.riftMode='farm';state.farmDepth=20;state.farmReturnDepth=26;
  state.lumen=800;state.shards=80;
  q.set(state);return state;
}

const early=q.fresh();early.riftMode='farm';early.farmDepth=1;early.farmReturnDepth=2;
q.set(early);equal(q.endless.objective().kind,'FARM','unascended Farm retains original milestone guidance');
let state=setup(),goal=q.endless.objective(),lab=q.projects().find(node=>node.id==='wispascend');
okay(lab&&!lab.retiredTo,'suggested Lab project is active');
okay(q.node('formation').retiredTo,'old Forge Formation Training is retired');
equal(goal.kind,'POWER OPTION','a developing Farm state has a named power option');
equal(goal.title,'Power option: Wisp Ascendancy 1','title identifies exact next level without an optimality claim');
equal(goal.detail,'+15% passive Wisp damage after study · 800 Lumen + 80 Shards','exactly funded quote and completed effect');
equal(goal.tab,'research','the actual destination is Lab');
okay(goal.selector.includes('[data-study-card="wispascend"]'),'destination resolves the active Lab card');
okay(!goal.unfunded,'exactly funded quote is available');

const before=JSON.stringify(q.get()),storage=JSON.stringify([...x.storage]);
for(let i=0;i<50;i++)q.endless.objective();
equal(JSON.stringify(q.get()),before,'reading guidance does not change the accepted game state');
equal(JSON.stringify([...x.storage]),storage,'reading guidance does not touch either saved slot');

state.lumen=799;state.shards=79;q.set(state);goal=q.endless.objective();
equal(goal.detail,'Missing 1 Lumen + 1 Shards for Lab','both exact resource shortfalls');
equal(goal.unfunded,true,'shortfalls marked for red text');
state.lumen=800;q.set(state);equal(q.endless.objective().detail,'Missing 1 Shards for Lab','funded Lumen is not falsely missing');
state.shards=80;q.set(state);equal(q.endless.objective().progress,100,'resource refresh makes the existing plan available');

state.activeStudies=[{id:'wispascend',remainingSec:100,totalDurationSec:100,speedMult:1}];q.set(state);
goal=q.endless.objective();equal(goal.title,'Wisp Ascendancy in progress','paid running work is not offered twice');
okay(!goal.detail.includes('800 Lumen'),'running work is not given a second purchase quote');
state.activeStudies=['guardmastery','shardstudy'].map(id=>({id,remainingSec:100,totalDurationSec:100,speedMult:1}));q.set(state);
goal=q.endless.objective();equal(goal.detail,'All '+q.slots()+' Lab slots occupied','occupied slot prerequisite shown');

state.activeStudies=[];state.riftMode='push';q.set(state);
okay(q.endless.objective().kind!=='POWER OPTION','Push objectives stay authoritative');
state.riftMode='farm';state.ascendCount=0;q.set(state);
equal(q.endless.objective().kind,'FARM','first run keeps existing Farm text');

okay(!source.includes('id="rift-guidance-slot"'),'Rift hint strip is removed');
okay(!source.includes('id="late-power-guide"'),'Wisps omits the Next power card');

function atBoss(){
  const s=q.fresh();
  s.depth=s.maxDepthEver=190;s.enemyDepth=0;s.ascendCount=4;
  s.spirits.ember=30;s.activeParty=['ember'];s.lastSeen=CLOCK;s.questDay=q.day();
  return s;
}
function bossAdvice(s){q.set(s);q.restoreEnemy();return q.endless.advice();}
state=atBoss();state.lumen=36000;state.shards=2500;goal=bossAdvice(state);
okay(goal&&goal.kind==='BOSS POWER','a developing roster blocked at record boss 190 sees a power option');
equal(goal.selector,'[data-research="cauterize"]','funded anti-regeneration rank resolves to its real purchase');
equal(goal.detail,'Boss regeneration ×0.98 (2% less) for 36,000 Lumen and 2,500 Shards.','both costs and the effect match a single paid rank');
const regen=q.regen(190);okay(q.buy('cauterize',1),'quoted rank can be bought with the exact funds');
okay(q.regen(190)<regen&&q.get().lumen===0&&q.get().shards===0,'quoted purchase spends both currencies and reduces boss regeneration');

state=atBoss();state.research.cauterize=9;
const masterCost=q.cost('masterwork',0,1);
state.lumen=masterCost.lumen;state.shards=masterCost.shard;goal=bossAdvice(state);
equal(goal.title,'Rift 190 · Masterwork Tempering 1','unavailable Cauterize rank leads to an affordable permanent power rank');
okay(goal.detail.includes('×1.05')&&goal.detail.includes(masterCost.lumen.toLocaleString('en-US')+' Lumen'),'next rank uses the actual five percent effect and full price');
equal(goal.labNote,'Cauterize 10 opens at Rift 275.','next unavailable anti-regeneration rank uses its actual development gate');

state.research.masterwork=15;state.lumen=10000000;state.shards=250000;goal=bossAdvice(state);
equal(goal.title,'Rift 190 · Battle Tempering 1','both locked Forge ranks lead to the available passive damage upgrade');
okay(goal.detail.includes('×1.01')&&goal.selector==='[data-research="battletempering"]','passive option has the exact next multiplier and destination');
equal(goal.labNote,'Masterwork Tempering 16 opens at Rift 220.','nearest future gate is shown ahead of the farther Cauterize rank');
q.save();const bossBefore=JSON.stringify(q.get()),bossSlots=JSON.stringify([...x.storage]);
for(let i=0;i<50;i++)q.endless.advice();
equal(JSON.stringify(q.get()),bossBefore,'reading boss advice leaves every gameplay field intact');
equal(JSON.stringify([...x.storage]),bossSlots,'reading boss advice leaves both persisted slots intact');

state=atBoss();state.spirits.ember=1;state.lumen=11;state.shards=0;goal=bossAdvice(state);
equal(goal.selector,'[data-empower="ember"]','an affordable powered active Wisp is available while Forge is unfunded');
equal(goal.detail,'Wisp Power 1 → 2.012 for 11 Lumen.','Wisp option shows before/after power and the actual price');
okay(q.empower('ember')&&Math.abs(q.power('ember')-2.02*Math.pow(200/201,.75))<1e-12&&q.get().lumen===0,'the recommended Wisp purchase realizes its quoted effect');

state=atBoss();state.spirits.ember=140;state.lumen=35999;state.shards=2499;goal=bossAdvice(state);
equal(goal.detail,'Farm a cleared Rift. You still need 1 Lumen and 1 Shard.','saving option shows just the two actual deficits');
okay(goal.unfunded&&goal.selector==='[data-forge-card="cauterize"]','unfunded navigation targets a focusable card, not a disabled purchase');
state.lumen=35999.99;state.shards=2500;goal=bossAdvice(state);
equal(goal.detail,'Farm a cleared Rift. You still need less than 1 Lumen.','positive fraction is not displayed as zero or a funded shortfall');
state.lumen=36000;goal=bossAdvice(state);
equal(goal.selector,'[data-research="cauterize"]','funding the remaining deficit changes the recommendation');
state.riftMode='farm';state.depth=state.farmDepth=189;state.farmReturnDepth=190;
equal(bossAdvice(state).kind,'BOSS POWER','Farm evaluates the saved Push boss');
state.spirits.ember=100000;goal=bossAdvice(state);
equal([goal.kind,goal.selector,q.get().riftMode],['BOSS RETRY','#rift-push-btn','farm'],'beatable saved boss links to Rift without changing mode');
state.riftMode='push';state.depth=190;equal(bossAdvice(state),null,'beatable Push does not claim a boss wall');
state=atBoss();state.depth=189;equal(bossAdvice(state),null,'rebuilding below record does not trigger advice');
state.depth=state.maxDepthEver=189;equal(bossAdvice(state),null,'normal enemy record does not trigger boss advice');
state=atBoss();state.ascendCount=0;equal(bossAdvice(state),null,'first run retains its existing guidance');
state=atBoss();state.depth=state.maxDepthEver=60;equal(bossAdvice(state),null,'early bosses retain existing guidance');
state=atBoss();state.research.cauterize=1;bossAdvice(state);q.get().enemyHp=1;
equal(q.assessment(190).verdict,'uncertain','a nearly dead boss remains burst-winnable even at low sustained damage');
equal(q.endless.advice(),null,'guidance never calls that burst-winnable fight a wall');

// Exact inverse: the old generic Farm branch must fail the new funded contract.
if(process.argv.includes('--negative')){
  const changed=source.replace('    if(powerOption)return powerOption;','    if(false)return powerOption;');
  okay(changed!==source,'causal mutation matched only this feature');
  const bad=open(changed).q;
  const fixture=setup();bad.set(fixture);
  let rejected=false;
  try{assert.equal(bad.endless.objective().kind,'POWER OPTION');}
  catch(error){rejected=error.code==='ERR_ASSERTION'&&bad.endless.objective().kind==='FARM';}
  okay(rejected,'old generic Farm objective is rejected by the same funded contract');
}
console.log(JSON.stringify({status:'PASS',checks,sourceSha256:crypto.createHash('sha256').update(source).digest('hex')}));
