'use strict';
// Reproduce cold starts without touching a real profile. Only the storage device and presentation are stubbed.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const src=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const marker="if(document.readyState==='loading'){";
assert.equal(src.split(marker).length,2);
const boot=new Function('localStorage','window','document',src.replace(marker,`
  window.testApi={
    fresh:freshState,
    start:function(){state=loadState();return state;},
    save:function(){return saveState();},
    blocked:function(){return persistenceBlocked;}
  };
`+marker)+';return window.testApi;');
const P='lumenfall_save_v2',R='lumenfall_save_recovery_v1',M='lumenfall_reset_pending_v1';
const game=storage=>boot(storage,{addEventListener(){},matchMedia:()=>({matches:true})},{readyState:'loading',addEventListener(){}});
const fresh=game({}).fresh();
function seed(level){
 const s=JSON.parse(JSON.stringify(fresh));
 s.spirits.ember=level;s.lumen=level*100;s.totalKills=887;s.depth=s.maxDepthEver=10;
 s.shards=4321;s.motes=13;s.prisms=33;s.comets=77;s.lastSeen=s.offlineClockHighWaterMs=1700000000000;
 return JSON.stringify(s);
}
const current=seed(21),older=seed(20);
let boots=0;
function test(primary,recovery,errors,expected){
 const store=new Map();
 if(primary!==null)store.set(P,primary);
 if(recovery!==null)store.set(R,recovery);
 const original=[...store],writes=[];
 const g=game({
   getItem(k){if(errors[k]>0){errors[k]--;throw Error('read unavailable');}return store.has(k)?store.get(k):null;},
   setItem(k,v){writes.push(k);store.set(k,v);},removeItem(k){writes.push(k);store.delete(k);}
 });
 const state=g.start();boots++;
 if(expected==='blocked'){
   assert(g.blocked(),'must stop saving if a slot could not be read');
   assert.equal(g.save(),false);
   assert.deepEqual(writes,[]);assert.deepEqual([...store],original);return;
 }
 assert.equal(g.blocked(),false);
 assert.equal(state.spirits.ember,expected);
 if(expected>1){
   assert.deepEqual([state.lumen,state.shards,state.prisms,state.motes,state.comets,state.totalKills,state.offlineClockHighWaterMs],
     [expected*100,4321,33,13,77,887,1700000000000]);
 }
 assert(g.save());assert.equal(store.get(P),store.get(R));assert.equal(JSON.parse(store.get(P)).spirits.ember,expected);
}
test(current,older,{[P]:1},21);
test(current,current,{[P]:1,[R]:1},21);
test(null,null,{},1);
test('bad',older,{},20);
test(null,older,{[R]:1},20);
test(current,older,{[M]:1},21);
test(current,older,{[R]:Infinity},21);
test('',null,{},'blocked');
test(JSON.stringify({...fresh,schemaVersion:999}),older,{},'blocked');
for(const primary of [current,null,'bad',older])for(const recovery of [current,null,older,'bad']){
 for(const key of [M,P,R]){
  if(key===R&&(primary===current||primary===older))continue;
  for(const n of [2,3,10,100,Infinity])test(primary,recovery,{[key]:n},'blocked');
 }
}
module.exports={status:'PASS',boots};
if(require.main===module)console.log(JSON.stringify(module.exports));
