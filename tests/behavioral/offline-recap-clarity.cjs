'use strict';
// Full production IIFE: verify presentation against complete offline receipts.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {app,clone,CLOCK}=require('./forge-expansion-harness.cjs');
const file=process.argv[2]||'index.html',source=fs.readFileSync(file,'utf8');
const marker="if(document.readyState==='loading'){";assert.equal(source.split(marker).length,2);
const {q}=app(source.replace(marker,'window.endlessQa={message:offlineReturnMessage,meaningful:hasMeaningfulOfflineProgress};'+marker));
q.set(q.fresh());const before=clone(q.get());let checks=0;
function ok(v,m){checks++;assert(v,m);}
const short={elapsedSec:17,earned:558.6,shardEarned:106.4,sigilsEarned:0,motesEarned:0,ascends:0,completedStudies:[],closedStudies:[]};
const shortHtml=q.endless.message(short);
ok(!shortHtml.includes('homecoming'),'quick visits stay compact');
const stalled={...short,earned:0,shardEarned:0,studyMotesSpent:0};
ok(!q.endless.meaningful(stalled),'no empty recap');
ok(q.endless.meaningful({...stalled,studyMotesSpent:4}),'paid renewal alone opens a receipt');
const longHtml=q.endless.message({...short,elapsedSec:86400,effectiveSec:43200,kills:32,bossKills:1,studyMotesSpent:8});
ok(longHtml.includes('homecoming.webp')&&longHtml.includes('24h 0m · 12h 0m of combat'),'separate combat and wall time');
ok(longHtml.includes('32 enemies defeated · 1 boss<')&&longHtml.includes('Lab speed boosts used 8 Motes'),'total includes boss, gross earnings distinguished from purchases');
ok(shortHtml.includes('Away for 17s'),'actual time away');
ok(shortHtml.includes('<dt>Lumen</dt><dd>+558.6</dd>')&&shortHtml.includes('<dt>Shards</dt><dd>+106.4</dd>'),'separate exact resource rows');
ok(!shortHtml.includes('<details')&&!shortHtml.includes('Sigils')&&!shortHtml.includes('Motes')&&!shortHtml.includes('Auto Ascend'),'omit absent results');
ok(shortHtml.includes('12 hours of combat rewards and automation')&&shortHtml.includes('Lab research continues while resources last'),'combat cap and continuous Lab remain visible');
const receipt={...short,elapsedSec:86400,earned:'1e400',sigilsEarned:32,motesEarned:8,ascends:4114,retreated:true,endDepth:91,pushDepth:101,
 completedStudies:[...Array(120).fill('Measured Inquiry'),...Array(4).fill('Wisp Ascension'),'A < B & C'],closedStudies:['Measured Inquiry','Measured Inquiry']};
const original=clone(receipt),html=q.endless.message(receipt);
ok(html.includes('Away for 24h 0m'),'elapsed time is not replaced by the reward cap');
ok(html.includes('<dt>Sigils</dt><dd>+32</dd>')&&html.includes('<dt>Motes</dt><dd>+8</dd>')&&!html.includes('Infinity'),'all resource types and wide amounts');
ok(html.includes('Auto Ascend: 4114 times'),'full Auto Ascend count');
ok(html.includes('Farm at Rift 91')&&html.includes('5 minutes')&&html.includes('Push saved at Rift 101'),'retreat reason and saved Push point');
ok(html.includes('Lab: 125 levels completed')&&html.includes('+120 levels')&&html.includes('+4 levels'),'complete grouped level totals');
ok((html.match(/Measured Inquiry/g)||[]).length===2,'one row per name in each outcome group');
ok(html.includes('Lab: 2 paid studies finished at cap')&&html.includes('2 finished · no levels added'),'cap closure never reported as gained levels');
ok(html.includes('A &lt; B &amp; C')&&!html.includes('A < B'),'names are safe HTML text');
ok(!html.includes('<details open')&&(html.match(/<summary tabindex="0">/g)||[]).length===2,'details initially collapsed and included in existing focus trap');
const single=q.endless.message({...short,ascends:1,completedStudies:['Wisp Ascension'],closedStudies:['Measured Inquiry']});
ok(single.includes('1 time</li>')&&single.includes('1 level completed')&&single.includes('+1 level</span>')&&single.includes('1 paid study finished'),'singular labels');
for(const field of ['completedStudies','closedStudies'])ok(q.endless.meaningful({...short,earned:0,shardEarned:0,[field]:['Only Lab']}),'Lab-only return still opens');
assert.deepEqual(receipt,original,'formatting preserves the complete receipt');assert.deepEqual(q.get(),before,'formatting preserves every gameplay field');checks+=2;
const offlineSource=source.replace(marker,'window.endlessQa={message:offlineReturnMessage,node:NODES.find(function(n){return n.id==="wallwisdom";}),buy:buyNode};'+marker);
function observedRetreat(prisms,ranks,seconds){
 const x=app(offlineSource,undefined,{clockDate:true,retainWrites:false}),engine=x.q,s=engine.fresh();
 s.maxDepthEver=50;s.depth=10;s.lastSeen=CLOCK;s.prisms=prisms;s.questDay=engine.day();engine.set(s);engine.restoreEnemy();
 for(let i=0;i<ranks;i++)ok(engine.endless.buy(engine.endless.node),'Wall Wisdom rank purchased with its actual price');
 x.clock(CLOCK+seconds*1000);
 const returned=engine.offline();
 return {receipt:returned,html:engine.endless.message(returned)};
}
const early=observedRetreat(124,8,59);
ok(!early.receipt.retreated&&!early.html.includes('Switched to Farm'),'no retreat or retreat copy before the paid one-minute delay');
const boundary=observedRetreat(124,8,60);
ok(boundary.receipt.retreated&&boundary.html.includes('Your offline retreat delay is 1 minute.'),'full-price eight-rank Tree takes effect at sixty seconds in the engine and the receipt');
const four=observedRetreat(124,8,240);
ok(four.html.includes('Away for 4m')&&four.html.includes('Farm at Rift 9')&&four.html.includes('Push saved at Rift 10'),'four-minute return preserves real Farm and Push depths');
ok(four.html.includes('1 minute.')&&!four.html.includes('5 minutes'),'receipt no longer claims a five-minute wait during a four-minute absence');
const partial=observedRetreat(5,1,270);
ok(partial.receipt.retreated&&partial.html.includes('Your offline retreat delay is 4.5 minutes.'),'one purchased rank uses the real half-minute step');
const planSource=source.replace(marker,`window.endlessQa={
  message:offlineReturnMessage,markup:farmPlanMarkup,verdict:farmRetryVerdict,dps:sustainedCombatDps,
  preview:function(id,depth){return farmEmpowerPreview(SPIRITS.find(function(sp){return sp.id===id;}),depth,true);},
  retry:function(){return simulationMaybeRetryBoss({allowBossRetreat:true},{retries:0});}
};`+marker);
function farmWorld(goal,ids=['ember'],level=1){
 const x=app(planSource,undefined,{clockDate:true}),e=x.q,s=e.fresh();
 Object.assign(s,{depth:goal-1,farmDepth:goal-1,farmReturnDepth:goal,maxDepthEver:goal,riftMode:'farm',farmAutoResume:true,lumen:4000,lastSeen:CLOCK,questDay:e.day()});
 s.formationPresets.push=s.formationPresets.farm=s.formationPresets.boss=s.activeParty=ids;
 for(const id of ids)s.spirits[id]=level;
 e.set(s);e.restoreEnemy();return e;
}
{
 const e=farmWorld(10),p=e.endless,original=clone(e.get()),plan=p.preview('ember',10);
 ok(p.message(short).includes('id="welcome-farm"'),'a repeat visit can inspect a saved fight without another retreat');
 ok(!p.message(short,true).includes('id="welcome-farm"')&&p.message(short,true).includes('Open Farm'),'queued daily or paused encounter keeps priority');
 ok(p.markup(10).includes('Retry at level 6')&&plan.target.cost===72,'first boss goal has a total price');
 assert.deepEqual(e.get(),original,'comparing levels is read-only');checks++;
 const start=e.get().lumen;
 while(e.get().spirits.ember<plan.target.level){
   ok(!p.retry(),'actual Auto Farm waits below the projected level');
   ok(e.empower('ember'),'real paid Empower');
   if(e.get().spirits.ember===2)ok(p.dps(10)===plan.dps,'next-level forecast matches actual party damage');
 }
 ok(start-e.get().lumen===plan.target.cost,'sum of exact debits matches the estimate');
 ok(p.markup(10).includes('Ready to retry'),'previews the saved boss after buying');
 e.get().farmAutoResume=false;ok(!p.retry(),'Stay ignores a ready verdict');
 e.get().farmAutoResume=true;ok(p.retry()&&e.get().depth===10&&e.get().riftMode==='push','Auto retries at the projected level');
 ok(!p.message(short).includes('welcome-farm'),'Push hides the shortcut');
}
{
 const e=farmWorld(30,['ember','tide','stone'],3),p=e.endless;
 e.get().research.battletempering=1;e.get().spirits.gale=2;e.get().lumen=0;
 const prior=clone(e.get()),html=p.markup(30);
 ok((html.match(/data-farm-wisp/g)||[]).length===3&&!html.includes('View Gale'),'only active upgrades');
 ok(html.includes('var(--danger)')&&!html.includes('Retry at level'),'Forge policy and insufficient funds');
 assert.deepEqual(e.get(),prior,'multi-Wisp preview preserves paid research and wallet');checks++;
 e.get().lumen=4000;
 const estimate=p.preview('tide',30);ok(e.empower('tide')&&p.dps(30)===estimate.dps,'support Wisp forecast with Forge');
 e.get().spirits.ember=10000;
 ok(p.markup(30).includes('farm-max')&&p.markup(30).includes('Maxed'),'cap has gold treatment and no price');
 e.get().riftLimitCleared=true;ok(!p.message(short).includes('welcome-farm'),'final Rift has no retry action');
}
{
 const e=farmWorld(14,['tide'],2),p=e.endless;
 ok(p.markup(14).includes('healing cycle')&&!p.retry(),'a healer wall is distinct from boss regeneration');
 const m=farmWorld(9);
 ok(m.endless.markup(9).includes('Choose Push')&&!m.endless.retry(),'ordinary fights require manual Push');
}
console.log(JSON.stringify({status:'PASS',checks,sourceSha256:crypto.createHash('sha256').update(source).digest('hex')}));
