'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {app,clone,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const engine=app(source.replace(marker,marker+`
  window.qa.tale={
    init:ensureAdventureDate, realm:worldWrite, stories:rrStories, banner:goalBanner, forecast:trailForecast,
    crew:adventureCrew, preview:adventureYield, prep:advPreparation, pair:rrPreparePair, ready:advTeamsReady,
    evolution:adventureEvolutionPanel, stack:trailStack, deploy:advDeploy, finish:advFinishFight, cast:advCast,
    audio:[], listen:function(){wakeSound=function(id){window.qa.tale.audio.push(id);};}
  };`));
const q=engine.q,t=q.tale,s=q.fresh();
s.lastSeen=CLOCK;s.questDay=q.day();
q.set(s);t.init();
const a=()=>q.get().adventure;
assert.match(t.stories(a()),/Unlock Gale · Rift/);
assert.doesNotMatch(t.stories(a()),/data-adv="pair"/);
assert.equal(t.pair(t.prep('abyss'),0),false);
s.depth=s.enemyDepth=s.maxDepthEver=300;
for(const sp of q.spiritDefs())s.spirits[sp.id]=5;
q.set(s);t.init();
const r=t.realm(a());
const pairs=[['ember','gale'],['tide','stone'],['void','aurora'],['thorn','titan']];
r.teams.abyss0A=['tide','ember','thorn'];
const original=clone(a()),active=clone(q.get().activeParty);
for(const [i,pair] of pairs.entries()){
  const f=t.prep('abyss');
  assert.deepEqual(clone(f.teams[0]),['tide','ember','thorn']);
  assert(t.pair(f,i));
  assert(t.ready(f));
  assert.deepEqual(clone(f.teams[0].slice(0,2)),pair);
  assert.equal(new Set(f.teams[0]).size,3);
  assert.equal(f.phase,'prep');
  assert.equal(t.pair(t.prep('daily'),i),false);
  const image='branding/art/tale-'+i+'.webp';
  assert(t.stories(a()).includes(image));
  assert.equal(fs.readFileSync(require.resolve('../../'+image)).toString('ascii',8,12),'WEBP');
  t.stack.push({page:'evolve',wisp:pair[1]});
  assert.equal(t.stories(a()).match(/tale-(\d)/)[1],String(i));
  t.stack.pop();
}
assert.deepEqual(clone(a()),original);
assert.deepEqual(clone(q.get().activeParty),active);
assert.match(t.evolution(q.spiritDefs()[0]),/Read Ember’s story/);
r.bonds[0]=10;a().forms.ember=2;
assert.doesNotMatch(t.stories(a()),/Afterword/);
a().forms.gale=2;
assert.match(t.stories(a()),/Afterword · Firestorm/);
a().pin='form-ember';a().sparks=0;
a().crews[3]=['tide','ember'];
const planned=clone(a()),yieldValue=t.preview(3,t.crew(3)).reward;
assert(t.banner(a()).includes('Preview crew · +'+yieldValue+' Sparks'));
assert.deepEqual(clone(a()),planned);
a().trips.push({route:3,start:CLOCK,party:['tide','ember'],reward:7});
assert.doesNotMatch(t.banner(a()),/Preview crew/);
assert.match(t.banner(a()),/3 Daily Boss wins.*collect 7 from crews/);
assert.match(t.forecast(a(),{cost:8,have:0,unit:'Sparks'}),/One Daily Boss win today.*last crew in/);
a().dailyWin=true;
assert.match(t.forecast(a(),{cost:8,have:0,unit:'Sparks'}),/1 Daily Boss win · .*UTC.*collect 7/);
assert.match(t.forecast(a(),{cost:7,have:0,unit:'Sparks'}),/Covered in/);
a().trips=[];
t.listen();
function win(){
  const f=t.prep('abyss');
  t.pair(f,0);t.deploy(f);t.cast(f,'ember');t.cast(f,'gale');f.hp=0;f.elapsed=2;
  t.audio.length=0;t.finish(f);return f;
}
engine.fail(true,true);
assert.equal(win().cleared,false);assert(!t.audio.includes('victory'));
engine.fail(false,false);
const victory=win();assert(victory.cleared);t.finish(victory);
assert.deepEqual(clone(t.audio),['victory']);
assert.equal(t.realm(a()).bonds[0],11);
console.log('PASS stories, link setup, afterword, crew forecasts and once-only victory audio');
