'use strict';
// Run the production save, battle, expedition and purchase paths with a fixed clock.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.goals={
    init:ensureAdventureDate,day:adventureDay,week:adventureWeek,finish:finishAdventureBattle,
    write:adventureWrite,claim:journeyCollect,record:recordJourney,plan:journeyObjectives,
    pin:toggleGoal,lead:adventureLead,home:adventureHome,page:journeyPage,craft:adventureForgeAction,quest:claimQuest,
    trip:claimAdventure,end:adventureTripEnd,prepare:adventurePrepare,crew:function(){return adventureParty;},
    launch:function(i,ids){adventureRoute=i;adventureParty=ids;launchAdventure();},
    prizes:starRewards,collect:starClaim,score:starProgress,report:teamReport,
    group:function(total,day,week,joined){
      adventureOnline={total:total,day:adventureISO(day),week:adventureISO(week)};
      adventureBridge={joined:function(){return joined;}};
    },
    clocks:journeyClock,dates:reminderDates,open:routeOpen,recap:goalRecap,
    setup:function(plugin){
      var change;
      window.Capacitor={isPluginAvailable:function(name){return name==='JourneyReminders';},Plugins:{JourneyReminders:plugin}};
      document.addEventListener=function(name,fn){if(name==='visibilitychange')change=fn;};
      setupReminders();
      return change && function(hidden){document.hidden=hidden;change();};
    },
    toggle:changeReminder,settings:reminderSettings,
    compare:function(id){return lightComparison(SPIRITS.find(function(sp){return sp.id===id;}),1);}
  };`));
const q=engine.q,g=q.goals,day=86400000,hr=3600000;
const monday=(g.week()+7)*day+hr;
const data=()=>q.get().adventure;
const tripKey=t=>t.start+'-'+t.route;
const wallet=()=>[data().sparks,data().fragments];
function fresh(){
  engine.clock(monday);
  const s=q.fresh();s.lastSeen=monday;s.questDay=q.day();
  s.depth=s.maxDepthEver=s.enemyDepth=14;
  for(const sp of q.spiritDefs())s.spirits[sp.id]=2;
  s.activeParty=s.formationPresets.push=['tide','ember'];
  s.questIds=['q_kill_small','q_kill_big','q_luminous'];s.dailyStats.kills=120;
  q.set(s);g.init();
}

fresh();
assert.equal(g.day(),g.week());
assert.equal(g.clocks('week'),'6d 23h 0m');
assert.equal(g.clocks('day'),'23h 0m');
assert.match(g.clocks('local'),/m$/);
assert.match(g.report(),/Support ×/);
assert.match(g.report(),/with next Empower/);
const lights=clone(q.get().lightPresets);
assert.match(g.compare('tide'),/Frost .*Pearl/);
assert.deepEqual(q.get().lightPresets,lights);
assert.equal(data().pin,'');
g.pin('form-ember');q.load();
assert.equal(data().pin,'form-ember');
assert.equal(g.lead()[0],'daily');
assert.match(g.page(),/3 left/);
const today='d'+g.day(),week='w'+g.week();
g.claim(today);assert.deepEqual(wallet(),[0,0]);
g.finish('daily',1100,true);g.finish('daily',1300,true);
assert.equal(data().week.boss,1);
assert.deepEqual(wallet(),[3,2]);
assert.equal(g.lead()[0],'evolve');
g.craft('craft-evolve','ember.0');assert.equal(data().pin,'');
g.pin('item-anvil');assert.match(g.page(),/Iron Anchor/);
assert(g.quest('q_kill_small',q.day()));
assert(!g.quest('q_kill_small',q.day()));
assert.equal(data().week.quest,1);
assert(g.plan(data(),false).ready);
engine.fail(true,false);g.claim(today);engine.fail(false,false);
assert(!data().today.paid);assert.deepEqual(wallet(),[0,2]);
g.claim(today);g.claim(today);q.load();
assert(data().today.paid);assert.deepEqual(wallet(),[1,2]);
g.finish('weekly',100,true);g.craft('craft-make','anvil');
assert(data().artifacts.includes('anvil'));assert.equal(data().pin,'');
g.pin('item-anvil');assert.equal(data().pin,'');
g.write(()=>{for(let n=0;n<4;n++){g.record('work');g.record('trip');g.record('quest');}});
assert(g.plan(data(),true).ready);
g.claim(week);g.claim(week);assert.deepEqual(wallet(),[5,2]);
const backup=q.accept(q.decode(q.export())).adventure;
assert(backup.today.paid && backup.week.paid);
engine.clock(monday+day);g.init();assert(!data().today.paid && data().week.paid);
g.write(()=>{g.record('quest');g.record('work');});
g.claim(today);assert(!data().today.paid,'Stale day cannot collect a new day');
engine.clock(monday+7*day);g.init();assert(!data().week.paid);assert.equal(data().week.trip,0);
engine.clock(monday);g.init();g.claim(week);assert.deepEqual(wallet(),[5,2]);

fresh();
g.finish('world',400,false);g.finish('world',350,false);
assert.equal(data().personal,400);
const share=total=>g.group(total,g.day(),g.week(),true);
const prize=n=>g.collect(g.week()+'-'+n);
g.group(3500,g.day()-1,g.week(),true);assert.equal(g.score(data()),400);
g.group(3500,g.day(),g.week(),false);assert.equal(g.score(data()),400);
share(3500);assert.equal(g.score(data()),3500);
engine.fail(true,false);prize(500);engine.fail(false,false);assert.deepEqual(data().prizes,[]);
for(const n of [500,1750,3500]){prize(n);prize(n);}
q.load();assert.deepEqual(wallet(),[4,4]);
assert.equal(data().prizes.length,3);
engine.clock(monday+7*day);g.init();
assert.equal(data().personal,0);assert.equal(data().prizes.length,0);
share(3500);prize(3500);assert.equal(data().prizes.length,0,'Must participate personally');
g.group(0,g.day(),g.week(),false);
for(let n=0;n<4;n++){
  engine.clock(monday+(7+n)*day);g.init();g.finish('world',1000,false);
}
assert.equal(data().personal,4000);prize(3500);assert.deepEqual(data().prizes,[3500]);

fresh();
g.pin('form-ember');g.launch(3,['ember','tide']);
assert.match(g.lead()[2],/Enough in/);
const first=clone(data().trips[0]),end=g.end(first);
assert.equal(g.dates(monday).trip,end);assert.equal(g.dates(monday).boss,monday+day-hr);
engine.clock(end-6*hr+5000);
assert.match(g.home(),/Enough in 6h 0m[\s\S]*1 away · 6h 0m left/);
engine.clock(end-8000);assert.match(g.home(),/Enough in 8s[\s\S]*1 away · 8s left/);
engine.clock(end);assert.match(g.recap(),/crew has returned/);
engine.fail(true,false);g.trip(tripKey(first),true);engine.fail(false,false);
assert.equal(data().voyages,0);assert.equal(data().trips[0].start,first.start);
g.trip(tripKey(first),true);g.trip(tripKey(first),true);q.load();
assert.equal(data().voyages,1);assert.equal(data().sparks,first.reward);
assert.deepEqual(data().trips[0].party,first.party);
assert.equal(data().trips[0].start,end);
const repeat=data().trips[0];engine.clock(g.end(repeat));g.trip(tripKey(repeat));g.prepare(3);
assert.deepEqual(g.crew(),first.party);
assert(!g.open(4));g.launch(4,['tide']);assert.equal(data().trips.length,0);
engine.clock(monday+6*day+22*hr);assert(g.open(4));g.launch(4,['tide']);
const special=data().trips[0];assert(special.reward>=2);
engine.clock(g.end(special));g.trip(tripKey(special),true);assert.equal(data().trips.length,1);
g.trip(tripKey(special));assert.equal(data().fragments,special.reward);
const dirty=clone(q.get());dirty.adventure.pin='form-<script>';dirty.adventure.crews={0:['ember','ember']};
dirty.adventure.prizes=[1,500,500];dirty.adventure.personal=-1;
q.set(dirty);assert.equal(data().pin,'');assert.deepEqual(data().crews,{});
assert.deepEqual(data().prizes,[500]);assert.equal(data().personal,0);

async function reminders(){
  fresh();
  assert.match(g.settings(),/Android app/);
  assert.equal(g.setup(undefined),undefined,'An updater-only bridge still starts the game');
  assert.equal(g.setup({}),undefined,'Ignore a partially installed optional plugin');
  g.launch(0,['ember']);g.launch(1,['tide']);
  const prefs={},calls=[];
  let blocked=true;
  const visible=g.setup({
    resume:async()=>{calls.push('cancel');return {...prefs};},
    choose:async({key,enabled})=>{prefs[key]=enabled&&!blocked;return {...prefs,blocked};},
    schedule:async dates=>{calls.push(dates);}
  });
  const settled=()=>new Promise(resolve=>setImmediate(resolve));
  await settled();
  visible(true);assert.deepEqual(calls,['cancel'],'No opt-in, no scheduling');
  visible(false);await settled();
  g.toggle('trip');await settled();assert.match(g.settings(),/Allow notifications/);
  visible(true);assert.equal(calls.length,2,'Denial must leave alarms off');
  visible(false);await settled();
  blocked=false;
  g.toggle('trip');await settled();assert.match(g.settings(),/Expedition returns · On/);
  visible(true);await settled();
  assert.equal(calls.at(-1).trip,monday+2*hr,'Only the next crew is scheduled');
  visible(false);await settled();assert.equal(calls.at(-1),'cancel');
  g.toggle('trip');await settled();assert.match(g.settings(),/Expedition returns · Off/);
  visible(true);assert.equal(calls.at(-1),'cancel');
}
reminders().then(()=>console.log('PASS Goals, claims, resets, backups, previews, reminders, World Boss, weekend route and atomic redispatch'));
