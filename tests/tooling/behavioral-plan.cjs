'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {plan,verify,select,shardMain,mainShardNames}=require('../../scripts/ci/behavioral-plan.cjs');
const {SCENARIOS}=require('../behavioral/scenarios.json');
const groups=plan(SCENARIOS),copy=x=>JSON.parse(JSON.stringify(x));
assert.equal(groups.main.length+groups.offline.length,Object.keys(SCENARIOS).length);
for(const group of Object.keys(groups))for(const [name,fixture]of Object.entries(select(SCENARIOS,group)))assert.equal(fixture,SCENARIOS[name]);
let controls=0;
for(const mutate of [g=>g.main.pop(),g=>g.main.push(g.offline[0]),g=>g.main.push('unknown'),g=>g.offline.pop(),g=>g.offline=['save-backup-ui']]){
 const broken=copy(groups);mutate(broken);assert.throws(()=>verify(SCENARIOS,broken));controls++;
}
assert.throws(()=>select(SCENARIOS,'skip'));controls++;
const added={...SCENARIOS,'future-required-case':'fresh'};
assert(select(added,'main')['future-required-case']==='fresh','new default cases automatically remain required');
const mainShards = shardMain(groups.main);
assert.deepEqual(Object.keys(mainShards), mainShardNames);
assert.deepEqual(Object.values(mainShards).flat().sort(), groups.main.slice().sort(), 'main shards cover every main case exactly once');
for (const name of mainShardNames) {
 assert(mainShards[name].length > 0);
 assert.deepEqual(Object.keys(select(SCENARIOS, name)), mainShards[name]);
}
assert.equal(mainShardNames.filter(name => Object.hasOwn(select(added, name), 'future-required-case')).length, 1);
assert.throws(() => select(SCENARIOS, 'main-5'));controls++;
assert.throws(()=>plan(Object.fromEntries(Object.entries(SCENARIOS).filter(([name])=>name!=='offline-catchup-core'))));controls++;
const workflow=fs.readFileSync('.github/workflows/pre-merge-validation.yml','utf8');
assert.equal(workflow.split('--ci-group offline ').length, 2, 'workflow executes the required offline group exactly once');
assert.equal(workflow.split('--ci-group "$BEHAVIORAL_GROUP" ').length, 2, 'every matrix job executes its assigned shard');
assert(workflow.includes('BEHAVIORAL_GROUP: ${{ matrix.group }}'));
assert.deepEqual(workflow.match(/^        group: \[(.+)\]$/m)[1].split(', '), mainShardNames);
assert(workflow.match(/^    needs: \[.+\]$/m)[0].includes('behavioral, offline_catchup'));
assert(!workflow.includes('--ci-group main '), 'workflow runs the partitioned suite once');
assert(workflow.includes('name: Lumenfall isolated offline catch-up'));
const publisher=fs.readFileSync('scripts/ci/release-ci-gate.cjs','utf8');
assert(publisher.includes('Lumenfall isolated offline catch-up'),'publisher requires isolated job success too');
(async()=>{
 const runner=require('../behavioral/run.cjs');let observedDeadline;
 const passed=await runner.runScenario('unused-browser','http://example.invalid','offline-catchup-core','offline-catchup-device',null,{log(){},execute:async(command,options)=>{observedDeadline=options.timeout;return {stdout:JSON.stringify({status:'pass'}),stderr:'',exitcode:0,timed_out:false};}});
 assert(passed);assert.equal(observedDeadline,300000,'original enforced child deadline');
 await assert.rejects(runner.main(['--ci-group','main','--scenario','offline-catchup-core']),/either one scenario/);controls++;
 console.log(JSON.stringify({status:'PASS',defaultCases:Object.keys(SCENARIOS).length,main:groups.main.length,mainShards:Object.fromEntries(Object.entries(mainShards).map(([name,cases])=>[name,cases.length])),offline:groups.offline.length,negativeControls:controls,completeCoverage:true,originalOfflineDeadlineMs:observedDeadline}));
})().catch(error=>{console.error(error);process.exitCode=1;});
