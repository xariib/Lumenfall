'use strict';
// Use the full game so the picker, saved comparisons and combat share real gear.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {app,CLOCK}=require('./comet-expansion-harness.cjs');
const source=fs.readFileSync(process.argv[2]||require.resolve('../../index.html'),'utf8');
const marker="if(document.readyState==='loading'){";
const {q}=app(source.replace(marker,marker+`
  window.qa.preview={init:ensureAdventureDate,realm:worldWrite,prep:advPreparation,unit:advUnit,
    deploy:advDeploy,setup:advFightSetup,compare:worldTeams,pick:advTeamPicker,
    tactic:skyTactic,advance:advAdvance,cast:advCast,power:advCastPower,ceremony:wakeCeremony,field:wakeField,icon:wakeBossIcon,rite:skyRite};`));
const j=q.preview,s=q.fresh();
s.lastSeen=CLOCK;s.questDay=q.day();s.depth=s.enemyDepth=s.maxDepthEver=40;
for(const sp of q.spiritDefs())s.spirits[sp.id]=2;
q.set(s);j.init();
const a=q.get().adventure,r=j.realm(a),team=['ember','stone','gale'];
function prepare(){
  const f=j.prep('daily');f.teams[0]=team.slice();return f;
}
for(const [one,two,name,passive,cast] of [
  ['star','hourglass','Orbit',1,1.12],['anvil','bell','Dawn',1.12,1],['fang','lens','Deep',1.08,1.08]
]){
  a.artifacts=[one,two];a.equipped={ember:one,stone:two};
  const f=prepare();
  r.teams[f.key+'A']=team.slice();
  const raw=team.map(id=>j.unit(f,id));
  const expected=raw.reduce((n,u)=>n+u.dps*passive,0).toFixed(1)+' passive DPS · '+
    Math.round(raw.reduce((n,u)=>n+u.hit*cast,0))+' base cast total · '+name;
  const before=JSON.stringify([q.get(),f]);
  assert(j.pick(f,team,0).includes(expected),name+' picker');
  assert.equal(j.compare(f).split('Ember · Stone · Gale<br>'+expected).length,3,name+' selected and saved squad');
  assert.equal(JSON.stringify([q.get(),f]),before,'previews leave save and encounter untouched');
  j.deploy(f);
  raw.forEach((unit,i)=>{
    assert.equal(f.units[i].dps,unit.dps*passive);
    assert.equal(f.units[i].hit,unit.hit*cast);
  });
}
a.artifacts=[];a.equipped={};
const f=prepare();
assert.match(j.setup(f),/Full squads swap the last pick/);
const solo=prepare();
solo.roster=solo.roster.slice(0,1);solo.teams=[[solo.roster[0].id]];solo.size=1;
assert.doesNotMatch(j.setup(solo),/Full squads swap the last pick/);
assert.match(source,/\.af-head svg,\.aw-enemy\{--creature-color:/,'field and header share the creature palette');
// Paused encounters rebuild the art without running a frame or another combat tick.
for(const mode of ['daily','weekly']){
  for(const [boss,part,stance] of [[0,'sky-shield','shield'],[1,'sky-briar','heal'],[2,'sky-wings','open']]){
    const fight=j.prep(mode);
    fight.boss=boss;j.deploy(fight);
    fight[stance]=stance==='open'?fight.elapsed+5:true;
    const before=JSON.stringify([q.get(),fight]);
    const art=j.field(fight);
    assert.ok(art.includes('data-stance="'+stance+'"') && art.includes(part),mode+' '+part);
    assert.ok(art.includes('data-art-motion="off"') && j.icon(fight).includes(part));
    assert.equal(JSON.stringify([q.get(),fight]),before,'art must not change combat or saves');
  }
}
assert.doesNotMatch(j.icon({mode:'event',index:1}),/sky-wings/);
assert.match(j.rite(true),/sky-prism/);
assert.doesNotMatch(j.rite(false),/sky-prism/);
for(const sp of q.spiritDefs())assert.ok(source.includes('@keyframes sky-'+sp.id+'{'),sp.id);
r.teams[f.key+'B']=['ember','stone','titan'];
assert.match(j.compare(f),/127 base cast total \(\+30\)/);
f.teams[0]=r.teams[f.key+'B'].slice();
assert.match(j.compare(f),/97 base cast total \(-30\)/);
f.teams[0]=team.slice();
f.teams[0].pop();
assert.match(j.compare(f),/Fill every slot to compare/);
assert.doesNotMatch(j.pick(f,f.teams[0],0),/base cast total/);
f.teams[0]=team.slice();f.rule=2;
assert.match(j.setup(f),/0\.0 passive DPS/);
f.rule=3;f.teams.push(r.teams[f.key+'B']);
assert.match(j.setup(f),/Squad A[\s\S]*97 base cast total[\s\S]*Squad B[\s\S]*127 base cast total/);
const battle=prepare();battle.boss=2;j.deploy(battle);j.advance(battle,12);
const warning=JSON.stringify(battle);
assert.equal(j.tactic(battle),'Hold Ember');
assert.equal(JSON.stringify(battle),warning);
j.advance(battle,3);
assert.equal(j.power(battle,battle.units[0]),105);
assert.equal(j.power(battle,battle.units[1]),80);
assert.equal(j.tactic(battle),'Cast Ember now');
j.cast(battle,'ember');
assert.equal(j.tactic(battle),'Cast Stone now','cooling casts excluded');
const heal=prepare();heal.boss=1;j.deploy(heal);j.advance(heal,15);
assert.equal(j.tactic(heal),'Cast Gale now','prefer a fast interrupt');
a.forms.ember=1;
assert.match(j.ceremony('ember'),/Form 2 · Evolved/);
a.forms.ember=2;
assert.match(j.ceremony('ember'),/Form 3 · Awakened/);
console.log('PASS artifact sets, saved comparison, partial and split squads, active and upcoming openings, interrupts');
