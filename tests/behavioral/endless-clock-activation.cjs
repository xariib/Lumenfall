'use strict';
// With the original Rift curve, the mature Forge input switches to the exact
// clock during its eighth one-second window. A rounded sum consumed its last fraction.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {app,CLOCK}=require('./forge-expansion-harness.cjs'),fixtures=require('./fixtures.json');
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
let checks=0;
function run(text,name,kind){
 const x=app(text);x.q.set(fixtures[name].save);x.q.restoreEnemy();let clock=CLOCK;
 for(let i=0;i<60;i++){
  const result=x.q.advance(1,{kind,visual:false,clockStartMs:clock,offlineWindowStartMs:kind==='offline'?CLOCK:undefined});
  assert.equal(result.clockEndMs,CLOCK+(i+1)*1000,'every requested endpoint is reached');checks++;
  clock=result.clockEndMs;
 }
 return JSON.parse(JSON.stringify(x.q.get()));
}
for(const name of ['parity-early-simple','mid-game','mature-high-power']){
 const live=run(source,name,'live'),offline=run(source,name,'offline');
 assert(Math.abs(live.enemyHp-offline.enemyHp)<=1e-9*Math.max(1,Math.abs(offline.enemyHp)),'strict remaining HP parity');checks++;
 // Existing offline Lumen/Shard efficiency is intentionally policy dependent.
 for(const field of ['totalKills','ascendCount','prisms','sigils']){assert.deepEqual(live[field],offline[field],field+' live/offline equality');checks++;}
}
const current='    binaryClock.advanceLattice(previousDuration);remaining=binaryClock.remaining();';
assert.equal(source.split(current).length,2,'unique causal mutation');
// Hold the recorded combat inputs fixed for the stall control. The current
// curve still runs through every positive endpoint and parity check above.
let historical=require('./legacy-rift-curve-reference.cjs')(require('./retired-auto-ascend-reference.cjs')(source));
// The captured precision witness also predates the three-second Support rule.
// Keep its original combat timing; all current positive paths above use source.
const supportDuration="durationMs:3000+300*labExpansionLevel('supportduration')";
assert.equal(historical.split(supportDuration).length,2,'one historical Support timing marker');
historical=historical.replace(supportDuration,'durationMs:ultimate ? 1500 : 1000');
// Also pin the recast input from the verified130 witness. Current endpoint
// and parity lanes above keep the unmodified13s source and current clock.
historical=require('./legacy-support-recast-reference.cjs')(historical);
// The rounded-clock witness also uses Ember's Power from before its Bond role.
const emberPowerAdjustment="  if(sp.id==='ember' && level>75)levelPower=Amount.mul(levelPower,Math.sqrt(20/(20+level-75)));";
assert.equal(historical.split(emberPowerAdjustment).length,2,'one Ember adjustment in the historical witness');
historical=historical.replace(emberPowerAdjustment,'');
run(historical,'mature-high-power','offline');
const broken=historical.replace(current,'    binaryClock.advance(previous);');
assert.throws(()=>run(broken,'mature-high-power','offline'),/Authoritative simulation stalled without elapsed-time or state progress/,'rounded activation reproduces the captured stall');checks++;
console.log(JSON.stringify({status:'PASS',checks,sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),negativeControl:'rounded activation reproduces the mature eighth-window stall',limits:'Finite Forge inputs and strict parity; extended campaigns and device acceptance remain separate.'}));
