'use strict';
// Productive-time forecast and independent Adventure calendar. Never load a player's save.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const F=require('./forge-expansion-harness.cjs'),A=require('../../scripts/lib/game-amount.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
assert.equal(source.split(marker).length,2);
const game=source.replace(marker,`
 window.endlessQa={
   cap:offlineCapHours,push:enterPushMode,day:ensureAdventureDate,prep:advPreparation,deploy:advDeploy,
   advance:advAdvance,cast:advCast,finish:advFinishFight,roster:wakeIds,costs:adventureFormCosts,
   plan:journeyObjectives,claim:journeyCollect,collect:claimAdventure,
   send:function(route,party){adventureRoute=route;adventureParty=party;launchAdventure();},
   evolve:function(id,rank){adventureForgeWisp=id;adventureForgeAction('craft-evolve',id+'.'+rank);}
 };`+marker);
const app=()=>F.app(game,null,{clockDate:true,retainWrites:false});
const days=[7,14,30,90,180,365,730,1095],hour=3600000;
const schedules=[
  {name:'twiceWeekly',visits:d=>[1,4].includes(d%7)?1:0,crew:true},
  {name:'bossDaily',visits:()=>1},
  {name:'dailyWithCrew',visits:()=>1,crew:true},
  {name:'threeDaily',visits:()=>3,crew:true,extra:true},
  {name:'ninetyDayBreak',visits:d=>d>14&&d<=104?0:3,crew:true,extra:true}
];
function firstReturn(){
  const x=app(),q=x.q,s=q.fresh();
  s.lastSeen=F.CLOCK;s.questDay=q.day();q.set(s);q.restoreEnemy();
  x.clock(F.CLOCK+24*hour);
  let r;
  q.offline((v,err)=>{assert.ifError(err);r=v;});x.drain();
  const after={elapsed:r.elapsedSec,credited:r.effectiveSec,kills:r.kills,farm:q.get().farmDepth,
    push:q.get().farmReturnDepth,lumen:Math.round(r.earned),shards:Math.round(r.shardEarned*10)/10,motes:r.motesEarned};
  assert.equal(after.credited,43200);
  assert.equal(after.push,10);
  assert.equal(after.farm,9);
  for(let i=0;i<100&&q.spiritPlan('ember').affordable;i++)assert(q.empower('ember'));
  const level=q.get().spirits.ember;
  assert(q.endless.push());
  const run=q.advance(120,{kind:'live',clockStartMs:F.CLOCK+24*hour});
  const cleared=q.prismPreview().cleared,prisms=q.prismPreview().gain;
  assert(cleared>=15&&prisms>0);
  const before=q.get().prisms;
  q.ascend();assert.equal(q.get().prisms,before+prisms);
  return {after,level,liveKills:run.kills,cleared,prisms};
}
function labWall(){
  const {q}=app(),s=F.seed(q),wall=[];
  s.maxDepthEver=10000;
  s.depth=s.enemyDepth=490;s.enemyHp=s.enemyMaxHp=q.enemyHp(490);
  s.activeParty=['stone'];s.spirits.stone=1000;s.spirits.ember=1000;
  for(const n of q.defs())s.research[n.id]=n.levelCap;
  for(const level of [0,100]){
    Object.assign(s.longStudyLevels,{lumenstudy:100,shardstudy:100,
      wispdamage:level,wispcritchance:level,wispcritdamage:level});
    const records=['live','offline'].map(kind=>{
      q.set(s);
      const verdict=q.assessment(490).verdict;
      const {kills}=q.advance(120,{kind,clockStartMs:F.CLOCK});
      return {level,verdict,kills,depth:q.get().depth};
    });
    assert.deepEqual(records[0],records[1]);
    wall.push(records[0]);
  }
  assert.equal(wall[0].kills,0);assert(wall[1].kills>0);
  return wall;
}
function farm(){
  // Match the mature calibration in scripts/qa/finite-forge-reinvestment.cjs.
  const {q}=app(),s=F.seed(q),depth=1001;
  s.lumen=s.shards=0;s.maxDepthEver=10000;
  s.depth=s.enemyDepth=s.farmDepth=depth;s.farmReturnDepth=depth+9;s.riftMode='farm';s.nodes.echo=6;
  s.activeParty=['ember','gale','thorn'];
  for(const id of s.activeParty)s.spirits[id]=10000;
  Object.assign(s.research,{formation:250,focus:250,sense:250});
  Object.assign(s.longStudyLevels,{wispascend:500,lumenstudy:500,shardstudy:500});
  s.enemyHp=s.enemyMaxHp=q.enemyHp(depth);
  q.set(s);q.restoreEnemy();
  const active=q.defs().filter(n=>!n.retiredTo),total=active.length;
  assert.equal(q.endless.cap(),12);
  assert(active.every(n=>n.levelCap>0&&Number.isInteger(n.levelCap)));
  const curve=[{complete:0,ranks:0}];
  for(let day=1;day<=1095;day++){
    const {lumen,shards}=q.get();
    const income=q.advance(60,{kind:'offline',clockStartMs:F.CLOCK+(day-1)*60000});
    q.get().lumen=A.exactAdd(lumen,A.mul(income.lumenGained,1440));
    q.get().shards=A.exactAdd(shards,A.mul(income.shardGained,1440));
    const offset=day%total;
    for(const node of [...active.slice(offset),...active.slice(0,offset)]){
      if(q.get().research[node.id]===node.levelCap)continue;
      if(q.plan(node.id,'max').affordable)assert(q.buy(node.id,'max'));
    }
    let ranks=0,complete=0;
    for(const n of active){
      const rank=q.get().research[n.id];
      assert(rank<=n.levelCap);
      ranks+=rank;
      if(rank===n.levelCap)complete++;
    }
    assert(ranks>=curve[day-1].ranks);
    curve.push({complete,ranks});
    if(complete===total)break;
  }
  const blocks=curve.length-1;
  assert(curve[14].complete<total);
  assert(curve[blocks].complete===total&&blocks>=730&&blocks<=1095);
  const calendar={};
  for(const policy of schedules){
    let productive=0,last=0;
    const checkpoints=[];let completionDay=null;
    for(let d=1;!completionDay||d<=days.at(-1);d++){
      assert(d<10000);
      const n=policy.visits(d);
      for(let i=1;i<=n;i++){
        const now=(d-1)*24+24*i/n;
        productive+=Math.min(now-last,q.endless.cap());
        last=now;
      }
      if(!completionDay&&productive>=blocks*24)completionDay=d;
      const progress=curve[Math.min(blocks,Math.floor(productive/24))];
      if(days.includes(d))checkpoints.push([d,productive,progress.complete,progress.ranks]);
    }
    calendar[policy.name]={completionDay,checkpoints};
  }
  assert.equal(calendar.bossDaily.completionDay,blocks*2);
  assert.equal(calendar.threeDaily.completionDay,blocks);
  return {paths:total,productiveDays:blocks,columns:['calendarDay','combatHours','pathsCapped','ranksOwned'],calendar};
}
function adventures(policy){
  const x=app(),q=x.q,j=q.endless,s=q.fresh();
  for(const id of j.roster)s.spirits[id]=2;
  s.lastSeen=F.CLOCK;s.maxDepthEver=100;q.set(s);
  const data=()=>q.get().adventure;
  const changes=[],won={daily:0,world:0,weekly:0},lost={daily:0,world:0,weekly:0};
  let visits=0,spent=0,claims=0,firstMax=null,firstForm=null,staleTrip=null,worldThresholds=0;
  const fullCost=j.roster.length*j.costs.reduce((sum,n)=>sum+n,0);
  function fight(mode){
    const f=j.prep(mode);
    j.deploy(f);
    while(f.hp>0 && f.elapsed<f.limit){
      for(const u of f.units)if(u.ready<=f.elapsed)j.cast(f,u.id);
      if(f.hp>0)j.advance(f,.5);
    }
    const win=f.hp===0;
    j.finish(f);
    assert(f.settled,f.reward);
    if(mode==='world'&&data().worldBest>=250)worldThresholds++;
    (win?won:lost)[mode]++;
    if(mode==='daily'&&visits===1){
      const paid=F.clone(data());
      j.finish(f);
      assert.deepEqual(data(),paid,'settling the same battle twice must never mint rewards');
    }
  }
  for(let d=1;d<=730;d++){
    const n=policy.visits(d);
    for(let i=0;i<n;i++){
      visits++;
      x.clock(Date.UTC(2034,0,2)+((d-1)*24+24*i/n)*hour);
      j.day();
      if(i===0){
        if(policy.crew){
          const trip=data().trips[0];
          if(trip){
            const before=data().sparks;
            j.collect(trip.start+'-'+trip.route,false);
            assert.equal(data().sparks,before+trip.reward);
            if(staleTrip){
              assert.equal(staleTrip.start,trip.start);
              assert.equal(staleTrip.reward,trip.reward);
              staleTrip=null;
            }
          }
          j.send(3,['ember']);
          assert.equal(data().trips.length,1);
          if(d===1)assert.equal(data().trips[0].reward,6);
          if(policy.name==='ninetyDayBreak'&&d===14)staleTrip=F.clone(data().trips[0]);
        }
        fight('daily');
      }else if(policy.extra)fight(i===1?'world':'weekly');
      for(const weekly of [false,true]){
        const plan=j.plan(data(),weekly);
        if(!plan.ready)continue;
        j.claim(plan.key);claims++;
        assert(j.plan(data(),weekly).paid);
      }
      for(const id of j.roster){
        let rank=data().forms[id]||0;
        while(rank<4&&data().sparks>=j.costs[rank]){
          const before=data().sparks;
          j.evolve(id,rank);spent+=j.costs[rank];
          assert.equal(data().sparks,before-j.costs[rank]);
          assert.equal(data().forms[id],++rank);
          if(!firstForm)firstForm=d;
          if(rank===4&&!firstMax)firstMax=d;
        }
        if(rank<4)break;
      }
    }
    const maxed=j.roster.filter(id=>data().forms[id]===4).length;
    if(days.includes(d)||maxed===j.roster.length)changes.push([d,visits,spent+data().sparks,maxed]);
    if(maxed===j.roster.length){
      assert.equal(spent,fullCost);assert(!staleTrip);
      const earned=F.clone(data().forms);
      q.save();q.load();assert.deepEqual(data().forms,earned);
      return {firstForm,firstMax,allMax:d,spent,claims,won,lost,worldThresholds,changes};
    }
  }
  assert.fail('No completion under '+policy.name);
}
if(require.main===module){
  const rows=Object.fromEntries(schedules.map(p=>[p.name,adventures(p)]));
  assert.equal(rows.bossDaily.firstForm,1);
  assert.equal(rows.bossDaily.firstMax,20);
  assert.equal(rows.bossDaily.allMax,158);
  assert(rows.dailyWithCrew.allMax<rows.bossDaily.allMax);
  assert(rows.threeDaily.allMax<rows.dailyWithCrew.allMax);
  assert.equal(rows.ninetyDayBreak.allMax,rows.threeDaily.allMax+90);
  const report={adventures:{columns:['day','visits','grossSparks','finalForms'],rows}};
  if(!process.argv.includes('--adventures')){
    report.firstReturn=firstReturn();
    report.labWall=labWall();
    report.forge=farm();
    const file=path.resolve(__dirname,'../../docs/qa/quality-pass-002/economy.json');
    if(process.argv.includes('--write')){
      fs.mkdirSync(path.dirname(file),{recursive:true});
      const text=JSON.stringify(report,null,2).replace(/\[[\d,\s]+\]/g,row=>row.replace(/\s/g,''));
      fs.writeFileSync(file,text+'\n');
    }else if(process.argv.includes('--verify')){
      assert.deepEqual(report,JSON.parse(fs.readFileSync(file,'utf8')));
    }
  }
  console.log(JSON.stringify(report));
}
