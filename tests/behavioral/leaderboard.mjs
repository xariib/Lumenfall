import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import worker from '../../services/leaderboard/worker.mjs';
import harness from './forge-expansion-harness.cjs';

const sqlite=new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys=ON');
sqlite.exec(readFileSync(new URL('../../services/leaderboard/drizzle/0000_players.sql',import.meta.url),'utf8'));
function statement(sql,values=[]){
  const stmt=sqlite.prepare(sql);
  stmt.setReadBigInts(true);
  function row(r){return r && Object.fromEntries(Object.entries(r).map(([k,v])=>[k,typeof v==='bigint'?Number(v):v]));}
  return {bind:(...args)=>statement(sql,args),first:()=>row(stmt.get(...values)),
    all:()=>({results:stmt.all(...values).map(row)}),run:()=>({meta:{changes:Number(stmt.run(...values).changes)}}),
    execute:()=>stmt.columns().length?{results:stmt.all(...values).map(row)}:{meta:{changes:Number(stmt.run(...values).changes)}}};
}
const DB={prepare:statement,batch(queries){
  sqlite.exec('BEGIN');try{const result=queries.map(q=>q.execute());sqlite.exec('COMMIT');return result;}
  catch(e){sqlite.exec('ROLLBACK');throw e;}
}};
const source=readFileSync(process.argv[2] || new URL('../../index.html',import.meta.url),'utf8');
const marker="if(document.readyState==='loading'){";
const {q}=harness.app(source.replace(marker,'window.endlessQa={snapshot:leaderboardSnapshot,farm:selectFarmDepth};'+marker),null,{clockDate:true});
q.set(q.fresh());q.spawn(false);
const opening=q.endless.snapshot();
assert.equal(opening.score,0);
for(let i=0;i<15;i++)q.kill('live');
const cleared=q.endless.snapshot();
assert.equal(cleared.score,15);
assert(q.endless.farm(7));q.kill('live');assert.equal(q.endless.snapshot().score,15);
assert(q.ascend());assert(q.save());q.load();assert.equal(q.endless.snapshot().score,15);
const terminal=q.fresh();terminal.depth=terminal.maxDepthEver=Number.MAX_SAFE_INTEGER+1;
q.set(terminal);q.spawn(false);assert.equal(q.endless.snapshot().score,Number.MAX_SAFE_INTEGER);
q.kill('live');assert.equal(q.endless.snapshot().score,2**53);
const key=()=>randomBytes(32).toString('hex');
const a=key(),b=key(),c=key(),url='https://board.invalid/v1/';
async function call(token,method,path,body,realm='test',origin='https://lumenfall-gameplay-test.xarib.chatgpt.site'){
  const req=new Request(url+realm+'/'+path,{method,headers:{Authorization:'Bearer '+token,Origin:origin},
    body:body===undefined?undefined:JSON.stringify(body)});
  const r=await worker.fetch(req,{DB});
  return {status:r.status,data:r.status===204?null:await r.json(),headers:r.headers};
}
const put=(token,snapshot,revision=0)=>call(token,'PUT','me',{...snapshot,revision});
const first=await put(a,cleared),second=await put(b,cleared),third=await put(c,opening);
for(const p of [first,second,third])assert.equal(p.status,200);
const aid=first.data.id,bid=second.data.id;
assert.equal((await put(a,cleared)).status,409);
const rows=(await call(a,'GET','players')).data.rows;
assert.deepEqual(rows.map(p=>p.rank),[1,1,3]);assert(rows[0].id<rows[1].id);
assert.equal((await call(a,'GET','players/'+bid)).data.relation,'none');
assert.equal((await call(a,'PUT','friends/'+bid)).status,200);
await call(a,'PUT','friends/'+bid);
assert.equal((await call(b,'GET','players?view=requests')).data.rows[0].id,aid);
assert.equal((await call(a,'GET','players?view=friends')).data.rows.length,0);
await call(b,'PUT','friends/'+aid);
assert.equal((await call(a,'GET','players?view=friends')).data.rows[0].id,bid);
assert.equal((await call(b,'GET','players/'+aid)).data.relation,'friends');
const freshBuild={...opening.build,preset:'boss'};
assert.equal((await put(a,{score:0,build:freshBuild},1)).status,200);
let other=(await call(b,'GET','players/'+aid)).data;
assert.equal(other.build.preset,'boss');assert.equal(other.score,15);
assert.equal((await put(a,cleared,1)).status,409);
assert.equal((await call(b,'GET','players/'+aid)).data.build.preset,'boss');
assert.equal((await put(a,{score:2**53,build:freshBuild},2)).status,200);
assert.equal((await call(b,'GET','players/'+aid)).data.score,2**53);
const showcase={title:1,skin:3,floor:45,stars:[['ember',3]]};
assert.equal(other.build.showcase,undefined);
assert.equal((await put(a,{score:15,build:{...freshBuild,showcase:{...showcase,stars:[['unknown',3]]}}},3)).status,400);
assert.equal((await put(a,{score:15,build:{...freshBuild,showcase:{...showcase,extra:'private'}}},3)).status,200);
assert.deepEqual((await call(b,'GET','players/'+aid)).data.build.showcase,showcase);
assert.equal((await put(a,{score:15,build:freshBuild},4)).status,200);
assert.equal((await call(b,'GET','players/'+aid)).data.build.showcase,undefined);
assert.equal((await put(b,{score:-1,build:freshBuild},1)).status,400);
assert.equal((await put(b,{score:15,build:{...freshBuild,party:[{id:'unknown'}]}},1)).status,400);
assert.equal((await call('','GET','players')).status,401);
assert.equal((await call(key(),'GET','players/'+aid)).status,404);
assert.equal((await call(b,'DELETE','friends/'+bid)).status,404);
assert.equal((await call(a,'GET','players',undefined,'live','https://unrelated.invalid')).status,403);
assert.equal((await call(a,'GET','players',undefined,'live','https://localhost')).status,404);
assert.equal((await call(a,'OPTIONS','me',undefined,'live','https://localhost')).headers.get('Access-Control-Allow-Origin'),'https://localhost');
await call(a,'DELETE','friends/'+bid);
assert.equal((await call(b,'GET','players?view=friends')).data.rows.length,0);
await call(a,'PUT','friends/'+bid);await call(b,'DELETE','friends/'+aid);
assert.equal((await call(a,'GET','players/'+bid)).data.relation,'none');
await call(a,'PUT','friends/'+bid);await call(b,'PUT','friends/'+aid);
await call(a,'DELETE','me');
assert.equal((await call(b,'GET','players/'+aid)).status,404);
assert.equal((await call(b,'GET','players?view=friends')).data.rows.length,0);
for(let i=0;i<26;i++)await put(key(),opening);
const p1=(await call(b,'GET','players')).data,p2=(await call(b,'GET','players?offset=25')).data;
assert.equal(p1.rows.length,25);assert.equal(p1.more,true);assert.equal(p2.rows.length,3);assert.equal(p2.more,false);
assert.equal(new Set(p1.rows.concat(p2.rows).map(p=>p.id)).size,28);
sqlite.close();
await import('./leaderboard-consent.mjs');
console.log('PASS leaderboard scoring, build updates, device identities, friendship lifecycle, ranked pages and test isolation');
