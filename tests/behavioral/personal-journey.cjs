'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.j={
    init:ensureAdventureDate, realm:worldWrite, edit:wakeEdit, select:id=>{trailScout=id;},
    act:trailChange, page:trailPage, sky:trailSky, read:trailRead, parse:trailSave, district:trailDistrict,
    ready:trailReady, record:trailRecord, day:adventureDay, active:trailChallenge, week:adventureWeek, wardrobe:trailWardrobe,
    dates:reminderDates, schedule:trailSchedule, home:adventureHome, portrait:adventurePortrait, return:worldReturn,
    roster:trailBefore, changes:trailReturn,
    target:trailTarget, forecast:trailForecast, priority:trailPriority, report:teamReport, evolve:adventureEvolutionPanel,
    trial:advPreparation, deploy:advDeploy, finish:advFinishFight, cast:advCast, tick:advAdvance, prep:wakePracticePanel,
    current:advSamePeriod, timeline:worldTimeline, action:wakeAction, race:trailPace, result:trailResult, art:rrAtlas,
    portraitFrame:rrFrame, region:trailRegion, change:adventureForgeAction, original:wispPortrait,
    vault:i=>{rrPass=i;wakeRematch=rrWaypoints[4+i][0];return advPreparation('replay');},
    ordinary:l=>{rrPass=-1;wakeMod=0;wakeRematch=l;return advPreparation('replay');}
  };`));
const q=engine.q,j=q.j,D=86400000;
let now=CLOCK;
function jump(n){now+=n;engine.clock(now);j.init();}
const f=q.fresh();f.lastSeen=now;f.questDay=q.day();f.depth=f.enemyDepth=f.maxDepthEver=90;
for(const s of q.spiritDefs())f.spirits[s.id]=5;
f.activeParty=['ember','tide','stone'];
q.set(f);j.init();
const data=()=>q.get().adventure,t=()=>j.read(data()),realm=()=>j.realm(data()),profile=()=>j.edit(data());
const reload=()=>{q.set(clone(q.get()));j.init();};
const act=(key,i=0)=>j.act(key,String(i));
assert(!data().trail);
assert.match(j.home(),/My journey/);
assert.match(j.evolve(q.spiritDefs()[0]),/Cooldown/);
assert.match(j.report(),/Empower/);
const recap={journeyRoster:j.roster()};
assert.equal(j.changes(recap),'');
recap.journeyRoster.ember.open=false;
assert.match(j.changes(recap),/New Wisps available.*Ember/);
assert.doesNotMatch(j.changes(recap),/Tide|Stone/);
assert.match(j.forecast(data(),{cost:8,have:6,unit:'Sparks'}),/One Daily Boss win/);
const regions=new Set();
for(let d=1;d<=126;d+=25){q.get().depth=d;regions.add(j.region());}
assert.equal(regions.size,6);
q.get().depth=90;
const old=clone(q.get());
const bad=j.parse({trip:{id:'evil',at:10,path:0,fork:2},owned:32768,worn:5,challenge:{id:'evil',goal:6}});
assert(!bad.trip && !bad.worn && !bad.challenge);
assert(!act('wear',1));assert(!act('medal',0));assert(!act('fork',1));
j.select('tide');
for(let route=0;route<4;route++){
  assert(act('start',Math.floor(route/2)));
  assert.equal(t().trip.id,'tide');
  assert.equal(j.dates(now).scout,now+D);
  assert(!act('start',1));assert(!act('fork',1));assert(!act('finish'));
  jump(D-1);assert(!act('fork',1));jump(1);
  reload();
  assert(j.ready(data()));
  assert(act('fork',route%2));assert(!act('fork',0));assert(!act('finish'));
  jump(D*2);
  assert.equal(j.priority(data())[0],'trail');
  engine.fail(true,true);assert(!act('finish'));engine.fail(false,false);
  assert(t().trip);assert(act('finish'));assert(!act('finish'));
  assert(act('wear',route+5));
  reload();
  assert.equal(t().worn,route+5);
  assert(j.portrait('ember').includes('rotate('));
}
assert.equal(t().owned,240);
assert.equal(data().trips.length,0);
assert(!data().voyages);
assert.equal(data().sparks,0);assert.equal(data().fragments,0);
assert.match(j.wardrobe(data()),/4 \/ 15/);
assert(act('wear',0));
for(const [i,n] of [6,12,18,18,18,18].entries()){
  realm().floor=[5,25,100,150,175,200][i];
  assert.equal(j.target(data()).goal,n);
  assert(act('accept'));assert(!act('accept'));assert(!act('week'));
  const id=t().challenge.id;
  j.record(data(),{practice:true,log:{[id]:{casts:n}}},true);
  assert.equal(t().challenge.count,0);
  const a=j.trial('daily');a.teams[0]=[id,...['tide','stone','gale'].filter(k=>k!==id).slice(0,2)];
  j.deploy(a);j.cast(a,id);j.finish(a);
  assert.equal(t().challenge.count,1);
  j.record(data(),{log:{[id]:{casts:n}}},false);
  assert.equal(t().challenge.count,n);
  jump(7*D);reload();
  assert(!act('accept'),'uncollected complete week survives rollover');
  assert(act('week'));assert(!act('week'));
  assert.equal(t().wins,i+1);
}
assert.equal(t().owned>>12,7);
assert(act('accept'));jump(7*D);assert(!act('week'));assert(!j.active(data()));
assert(act('accept'));
const sky=j.sky(j.day()),first=sky.next;
assert.equal(j.dates(now).moon,first*D);
for(let i=0;i<4;i++){
  const day=first+28*i;const m=j.sky(day);
  assert(m.active && j.sky(day+1).active && !j.sky(day+2).active);
  assert.equal(new Date(day*D).getUTCDay(),5);
  jump(day*D-now+10);
  const fight=j.trial('daily');j.deploy(fight);fight.hp=0;fight.elapsed=3;j.finish(fight);
  assert(t().moons & (1<<m.season));
  jump(2*D);reload();
  assert(act('moon',m.season));assert(!act('moon',m.season));
}
assert.equal(t().owned&3840,3840);assert.equal(j.dates(now).moon,undefined);
assert(!j.district(data()));
data().mystery=true;data().voyages=10;
assert.match(j.district(data()),/The city above/);
q.set(old);j.init();
data().artifacts=['star','hourglass','lens'];
data().equipped={ember:'star',tide:'hourglass',stone:'lens'};
realm().paths={stone:2,ember:3,tide:3};
for(const id in data().forms)data().forms[id]=4;
for(const id of data().artifacts)realm().levels[id]=10;
assert(act('medal',0));assert(!act('medal',0));
const times=[];
for(let i=4;i<8;i++){
  const floor=125+25*i;
  realm().floor=floor-1;assert(!j.current(j.vault(i)));
  realm().floor=floor;reload();
  const a=j.vault(i),b=j.vault(i);
  assert(j.current(a));assert.deepEqual(a.stances.length,4);
  j.deploy(a);j.deploy(b);j.tick(a,35);
  for(let x=0;x<35;x++)j.tick(b,1);
  assert(Math.abs(a.hp-b.hp)<.01);assert.equal(a.windows,3);assert.equal(a.boss,b.boss);
  assert.match(j.timeline(a),/46/);
  const race=j.vault(i);
  race.teams[0]=['stone','tide','ember'];j.deploy(race);
  for(let step=0;step<300 && race.hp && race.elapsed<race.limit;step++){
    for(const id of race.teams[0])j.cast(race,id);
    j.tick(race,.2);
  }
  assert.equal(race.hp,0,'guardian '+i+' remaining HP '+race.hp);
  j.finish(race);reload();
  const best=profile().vaults[i];times.push(best);
  assert(best>0);
  const next=j.vault(i);assert.equal(next.rival,best);
  assert.match(j.prep(next),/Race your best/);
  assert.match(j.race(next),/Rival pace/);
  next.hp=0;next.elapsed=best/1000-.1;assert.match(j.result(next),/faster/);
  assert.equal(j.ordinary(floor).rival,0);
  j.action('frame',String(i+2));reload();
  assert.equal(profile().frame,i+2);assert(j.portraitFrame(profile()));
  assert.equal(realm().floor,floor);
  assert.equal(data().sparks,0);assert.equal(data().fragments,0);
}
assert.match(j.art(data()),/4 of 8/);
console.log('PASS personal journey, forecasts, routes, weekly casts, calendar, keepsakes and four guardian times in ms',times);
