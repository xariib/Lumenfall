'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {app,clone}=require('./forge-expansion-harness.cjs');
let html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const baseline=fs.readFileSync(require('node:path').join(__dirname,'../../docs/qa/finish-development-release-001/early-wisps/baseline-support.html'),'utf8');
assert.equal(crypto.createHash('sha256').update(baseline).digest('hex'),'d81ae87e388b52a0cd575fe45534ac85236dbab9374adb91bbde9be6878bd735');
if(process.env.EARLY_WISP_MUTANT){
 const changes={missing:['Amount.mul(352,Amount.pow(Amount.max(0,Amount.sub(level,70)),2))','0'],boundary:['Amount.sub(level,70)','Amount.sub(level,69)'],titan:['Math.min(26,sp.basePower)','sp.basePower'],
  'forge-cap':['unlockDepth:12, levelCap:20, effectPerLevel:0.03','unlockDepth:12, levelCap:10, effectPerLevel:0.03'],
  'forge-price':['lumenBase:15000, lumenGrowth:1.60, shardBase:120','lumenBase:15001, lumenGrowth:1.60, shardBase:120']};
 const p=changes[process.env.EARLY_WISP_MUTANT];assert(p);assert.equal(html.split(p[0]).length,2);html=html.replace(p[0],p[1]);
}
// Observe unchanged pre-curve pricing directly from the frozen whole game.
const previous=app(baseline);
const current=app(html),q=current.q,p=previous.q;
let checks=0;const eq=(a,b,m)=>{checks++;assert.deepEqual(a,b,m);};
const ids=['ember','tide','stone','gale','thorn','void','aurora','titan'];
function oldState(s){const old=clone(s);old.schemaVersion=4;return old;}
const levels=[0,1,25,69,70,71,72,80,100,170,250,500];
const rarity=[1,1.5,2.25,3.5,5.5,9];
const strengths={ember:1,tide:.8,stone:1.1,gale:.9,thorn:.9,void:1.15,aurora:.9,titan:1.25};
const prices=[];
for(const id of ids)for(const level of levels)for(let tier=0;tier<6;tier++){
 const s=q.fresh();s.maxDepthEver=250;s.spirits[id]=level;s.heroRarity[id]=tier;
 s.activeParty=[id];q.set(s);p.set(oldState(s));
 const before=clone(q.get()),base=q.sp(id).basePower;
 const bonus=level>70?352*(level-70)*(level-70)*strengths[id]:0;
 const expected=level>0?(Math.min(26,base)*level*(1+.01*(level-1))+bonus)*rarity[tier]:0;
 eq(q.power(id,level),expected,'independent approved power '+id+'/'+level+'/'+tier);
 if(['ember','tide','stone'].includes(id)&&level<=70)eq(q.power(id,level),p.power(id,level),'first three early Wisp curves bit-identical');
 eq(q.get(),before,'power lookup does not alter any saved field');
 // Compare real cost paths including Tree discounts and Gentle Growth.
 for(const rank of [0,5]){
  const state=q.get();state.nodes.gentlegrowth=rank;state.nodes.bonds=20;q.set(state);p.set(oldState(state));
  eq(q.empowerCost(id),require('./wisp-gameplay-reference.cjs').empower(id,q.get().spirits[id],rank,20),'independent unlock-economy Empower price '+id+'/'+level+'/'+rank);
 }
 if(tier===0)prices.push({id,level,power:q.power(id),cost:q.empowerCost(id)});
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
if(process.argv.includes('--negative'))for(const id of ['missing','boundary','titan','forge-cap','forge-price']){
 const r=require('node:child_process').spawnSync(process.execPath,[__filename,process.argv[2]||'index.html'],{encoding:'utf8',env:{...process.env,EARLY_WISP_MUTANT:id}});
 assert(!r.error);assert.equal(r.status,1);assert(r.stderr.includes('AssertionError'));
 assert(r.stderr.includes(id.startsWith('forge-')?'Forge definitions preserved except approved cap20 and finite cap250 values':'independent approved power'),'expected causal assertion: '+id);
 controls.push(id);
}
const teamProgression=require('./team-progression.cjs').run(html,process.argv.includes('--negative'));
console.log(JSON.stringify({status:'PASS',checks,controls,prices,teamProgression,sourceSha256:crypto.createHash('sha256').update(html).digest('hex')}));
