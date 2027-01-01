'use strict';
// Exercise the real Adventures clock, receipts, journal and recommendation markup.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {app,clone}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.goals={open:ensureAdventureDate,day:adventureDay,week:adventureWeek,finish:finishAdventureBattle,
    page:journeyPage,home:adventureHome,claim:journeyCollect,record:recordJourney,world:worldWrite,
    tip:openingRiftTip,cue:openingWispAction,guide:TUTORIAL_STEPS,empower:()=>buySpirit(SPIRITS[0]),
    season:()=>seasonIndex(worldSeason()),cycle:worldSeason,awake:wakeEdit,kingdom:lkEdit,star:starClaim,
    startWeek:()=>{state.adventure.trail=trailSave(null);state.adventure.trail.challenge=trailTarget(state.adventure);}};
`));
const q=engine.q,g=q.goals,day=86400000,monday=(g.week()+7)*day+3600000;
const a=()=>q.get().adventure;
function fresh(){
  engine.clock(monday);
  const s=q.fresh();s.lastSeen=monday;s.questDay=q.day();
  s.depth=s.enemyDepth=s.maxDepthEver=40;
  for(const sp of q.spiritDefs())s.spirits[sp.id]=2;
  q.set(s);g.open();
}
function inspect(){
  const before=clone(q.get()),html=g.page();
  g.home();assert.deepEqual(clone(q.get()),before,'viewing goals must never change a save');
  return html;
}
const first=q.fresh();first.lastSeen=monday;engine.clock(monday);first.questDay=q.day();q.set(first);
assert.match(g.tip(),/Tap the enemy to attack/);
q.get().totalTaps=1;q.get().lumen=10;
assert.match(g.tip(),/Save 11 Lumen to Empower Ember/);
assert.equal(g.cue(),'');
q.get().lumen=11;
const before=clone(q.get());
assert.match(g.tip(),/Wisps · Empower Ember · 11 Lumen/);
assert.equal(g.cue(),'Empower');assert.deepEqual(clone(q.get()),before);
g.empower();assert.equal(q.get().spirits.ember,2);assert.equal(q.get().lumen,0);
assert.match(g.tip(),/Tide · Rift 1\/5 · 0\/25/);
q.get().maxDepthEver=5;q.get().totalKills=25;q.get().lumen=60;
assert.match(g.tip(),/Recruit Tide in Wisps · 60 Lumen/);
assert.match(g.guide[0].body,/Empower Ember.*Rift 5.*25 enemies.*Recruit/);

fresh();
const today='d'+g.day(),week='w'+g.week();
const start=inspect();
for(const id of ['daily','deeds','voyages','research','weekly']){
  assert.equal(start.split('data-adv="activity" data-id="'+id+'"').length,2,'one route for '+id);
}
assert.match(start,/Today · 0 \/ 2/);assert.match(start,/This week · 0 \/ 3/);
g.finish('daily',500,true);g.finish('daily',750,true);
assert.match(inspect(),/Win the Daily Boss.*?Today 1 \/ 1.*?Week 1 \/ 3/);
assert.match(g.home(),/Today 1\/2 · Week 0\/3/);
g.record('quest');
assert.match(inspect(),/Claim 1 Spark/);
g.claim(today);g.claim(today);
assert.equal(a().sparks,4);
assert.match(inspect(),/Stage 1.*?1 Spark \+ 1 Fragment/);
for(let i=0;i<5;i++)g.finish('weekly',700,true);
assert.match(inspect(),/This week · 1 \/ 3/);
g.record('quest');g.record('quest');g.record('work');g.record('work');
assert.match(inspect(),/Claim 3 Sparks \+ 2 Fragments/);
g.claim(week);g.claim(week);
assert.deepEqual([a().sparks,a().fragments],[12,9]);
assert.match(inspect(),/Both rewards claimed/);
q.load();assert(a().today.paid&&a().week.paid);
engine.clock(monday+day);g.open();
assert.match(inspect(),/Today · 0 \/ 2/);assert(a().week.paid);
engine.clock(monday+7*day);g.open();
assert(!a().week.paid);assert.match(inspect(),/This week · 0 \/ 3/);
g.claim(week);assert.deepEqual([a().sparks,a().fragments],[12,9]);

fresh();
g.finish('world',500,false);
assert.match(inspect(),/Star Eater.*View 1 Fragment/);
g.star(a().weeklyWeek+'-500');
assert.doesNotMatch(inspect(),/View 1 Fragment/);
assert.equal(a().fragments,1);
a().today.paid=a().week.paid=true;
const i=g.season();
g.world(a()).events[i]=5;
assert.match(inspect(),/Battle 6 \/ 6.*2 Sparks \+ 3 Fragments/);
// With permanent story progress and a weekly companion selected, the old default
// was always "Send a Wisp". A ready prize or an explicit player pin still wins.
a().dailyWin=true;g.kingdom(a()).step=15;g.startWeek();q.get().questIds=[];
assert.match(g.home(),/Battle 6 \/ 6.*data-adv="activity" data-id="event"/);
a().pin='form-ember';
assert.match(g.home(),/Pinned goal/);
a().pin='';a().personal=1750;
assert.match(g.home(),/Star Eater.*View 1 Spark \+ 1 Fragment/);
g.star(a().weeklyWeek+'-1750');
const r=g.world(a());
r.events[i]=6;r.cycles[i]=g.cycle()+1;r.floor=124;
assert.match(inspect(),/The Sunken Archive.*124 \/ 125.*Floor 125/);
r.floor=125;
assert.match(inspect(),/Pearl frame.*data-id="beyond"/);
g.awake(a()).vaults[0]=42000;
assert.match(inspect(),/Orchard of Glass.*125 \/ 150/);
r.floor=300;g.awake(a()).vaults=Array(8).fill(42000);
assert.match(inspect(),/Keeper of the Deep.*300 \/ 310.*Floor 301/);
console.log('PASS first purchase, shared activities, daily and weekly claims, calendar resets, Star Eater, chapters, atlas and endless targets');
