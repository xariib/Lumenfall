import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../../services/leaderboard/worker.mjs';

const sqlite=new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys=ON');
function migrate(name) {
  sqlite.exec(readFileSync(new URL('../../services/leaderboard/drizzle/'+name,import.meta.url),'utf8'));
}
migrate('0000_players.sql');

// Model D1's atomic ordered batches, including a failure between write and read.
function statement(sql,values=[]) {
  const stmt=sqlite.prepare(sql);
  return {
    bind:(...args)=>statement(sql,args),
    first:()=>stmt.get(...values),
    run:()=>stmt.run(...values),
    execute:()=>stmt.columns().length ? {results:stmt.all(...values)} : {meta:stmt.run(...values)}
  };
}
let failRead=false;
let beforeBatch;
const DB={
  prepare:statement,
  batch(queries) {
    if (beforeBatch) beforeBatch();
    sqlite.exec('BEGIN');
    try {
      const results=queries.map((q,i)=>{
        if (failRead && i===1) throw Error('Injected summary failure');
        return q.execute();
      });
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  }
};

const a='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64);
const testOrigin='https://lumenfall-gameplay-test.xarib.chatgpt.site';
const build={preset:'boss',party:[],forge:[],tree:[],lab:[]};
async function call(token,method,path,body,realm='test',origin=testOrigin) {
  const request=new Request('https://board.invalid/v1/'+realm+'/'+path,{
    method,headers:{Authorization:'Bearer '+token,Origin:origin},
    body:typeof body==='string' ? body : JSON.stringify(body)
  });
  const response=await worker.fetch(request,{DB});
  const data=response.status===204 ? null : await response.json();
  return {status:response.status,data,headers:response.headers};
}
async function join(token,realm='test',origin=testOrigin) {
  const result=await call(token,'PUT','me',{revision:0,score:10,build},realm,origin);
  assert.equal(result.status,200);
  return result.data.id;
}
const get=token=>call(token,'GET','world');
const put=(token,damage,extra={})=>call(token,'PUT','world',{day,week,damage,...extra});
function check(response,damage,total,players) {
  assert.equal(response.status,200);
  assert.equal(response.headers.get('Cache-Control'),'no-store');
  // Responses expose only the aggregate and the caller's daily best.
  assert.deepEqual(response.data,{week,day,damage,total,players,goal:3500});
}

const realNow=Date.now;
let week='2026-12-28',day='2027-01-03';
Date.now=()=>Date.parse(day+'T23:59:59.999Z');
try {
  // Upgrade a populated leaderboard. No need for existing players to rejoin.
  const aid=await join(a);
  await join(b);
  migrate('0001_world_boss.sql');
  assert.equal((await get('')).status,401);
  assert.equal((await put(c,200)).status,404);
  assert.equal((await get(c)).status,404);
  assert.equal((await call(a,'DELETE','world')).status,404);
  assert.equal((await call(b,'GET','world/'+aid)).status,404);
  assert.equal((await call(a,'GET','world',undefined,'live',testOrigin)).status,403);
  const preflight=await call(a,'OPTIONS','world');
  assert.equal(preflight.status,204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),testOrigin);
  check(await get(a),0,0,0);
  for (const bad of [0,-5,1.1,1001,null,true,'1',undefined]) assert.equal((await put(a,bad)).status,400);
  assert.equal((await put(a,100,{day:null})).status,400);
  assert.equal((await put(a,100,{week:undefined})).status,400);
  assert.equal((await put(a,100,{week:'2026-12-21'})).status,409);
  assert.equal((await put(a,100,{day:'2027-01-04'})).status,409);
  assert.equal((await call(a,'PUT','world','{')).status,400);
  assert.equal((await call(a,'PUT','world')).status,400);
  assert.equal((await call(a,'PUT','world','x'.repeat(513))).status,413);
  check(await get(a),0,0,0);
  check(await put(a,400),400,400,1);
  check(await put(a,400),400,400,1);
  check(await put(a,1),400,400,1);
  check(await put(a,500),500,500,1);
  check(await get(b),0,500,1);
  check(await put(b,250,{player:aid,realm:'live'}),250,750,2);
  check(await get(a),500,750,2);

  const liveOrigin='https://localhost';
  assert.equal((await call(a,'GET','world',undefined,'live',liveOrigin)).status,404);
  const liveId=await join(a,'live',liveOrigin);
  assert.notEqual(liveId,aid);
  check(await call(a,'PUT','world',{day,week,damage:1000},'live',liveOrigin),1000,1000,1);
  check(await get(a),500,750,2);
  const stale={day,week,damage:999};
  week=day='2027-01-04';
  Date.now=()=>Date.parse(day+'T00:00:00Z');
  check(await get(a),0,0,0);
  assert.equal((await call(a,'PUT','world',stale)).status,409);
  failRead=true;
  assert.equal((await put(a,450)).status,503);
  failRead=false;
  check(await get(a),0,0,0);
  check(await put(a,450),450,450,1);
  const results=await Promise.all([put(a,900),put(a,1000),put(b,120),put(a,700),put(b,300)]);
  assert(results.every(r=>r.status===200));
  check(await get(a),1000,1300,2);
  check(await get(b),300,1300,2);
  day='2027-01-05';
  check(await get(a),0,1300,2);
  assert.equal((await put(a,500,{day:'2027-01-04'})).status,409);
  check(await put(a,1000),1000,2300,2);
  check(await put(b,1000),1000,3300,2);
  day='2027-01-06';
  check(await put(a,200),200,3500,2);
  check(await put(b,200),200,3700,2);
  assert.equal((await call(a,'DELETE','me')).status,200);
  assert.equal((await get(a)).status,404);
  assert.equal((await put(a,1000)).status,404);
  check(await get(b),200,1500,1);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM world_boss_damage WHERE player=?').get(aid).n,0);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM world_boss_damage WHERE player=?').get(liveId).n,1);
  await join(a);
  check(await get(a),0,1500,1);
  beforeBatch=()=>sqlite.prepare('DELETE FROM players WHERE id=?').run(aid);
  assert.equal((await put(a,1000)).status,404);
  beforeBatch=null;
  check(await get(b),200,1500,1);
  console.log('PASS World Boss migration, consent, daily best, UTC rollover, privacy, realm isolation, atomic retries and revocation');
} finally {
  Date.now=realNow;
  sqlite.close();
}
