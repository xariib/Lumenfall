'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { app, clone, CLOCK, P } = require('./forge-expansion-harness.cjs');
const html = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');
const marker = "if(document.readyState==='loading'){";
assert.equal(html.split(marker).length, 2);
const source = html.replace(marker, `window.endlessQa={
  setLight:setWispLight,selected:selectedWispLight,match:wispMatchup,weak:lightWeakness,species:enemySpecies,
  preset:applyFormationPreset,phase:currentEnemyPhase,idle:idleDps,recap:offlineReturnMessage,roles:wispRoleSnapshot
};` + marker);
const rosters = {
  ember:['Cinder','Amber'], tide:['Frost','Pearl'], stone:['Amber','Pearl'], gale:['Frost','Cinder'],
  thorn:['Cinder','Frost'], void:['Pearl','Cinder'], aurora:['Pearl','Amber'], titan:['Amber','Frost']
};
const families = {
  Cinder:['Pearl','Carapace Warden Effigy Scorpion Gargoyle Behemoth'],
  Amber:['Cinder','Shade Wisp Wraith Revenant Watcher'],
  Pearl:['Frost','Leech Serpent Husk Hydra Basilisk Crawler'],
  Frost:['Amber','Stalker Prowler Arachnid Mantis Wyvern Harrier']
};
let checks = 0;
const eq = (a,b,msg) => { checks++; assert.deepEqual(a,b,msg); };
const near = (a,b,msg) => { checks++; assert(Math.abs(a-b) <= Math.max(1,Math.abs(b))*1e-9, msg+' '+a+' / '+b); };
function game(depth,id='tide',level=2,mode='push') {
  const world = app(source,null,{clockDate:true,retainWrites:false}), q=world.q;
  const s=q.fresh();
  s.depth=s.maxDepthEver=depth;
  s.spirits[id]=level;
  s.formationPresets.push=s.activeParty=[id];
  s.formationPresets.farm=s.formationPresets.boss=[id];
  s.lastSeen=CLOCK; s.questDay=q.day();
  if(mode==='farm'){
    s.riftMode=mode; s.farmDepth=depth; s.farmReturnDepth=s.maxDepthEver=depth+1;
  }
  q.set(s); q.spawn(false);
  return world;
}
function advance(q,seconds,kind='live',offset=0) {
  return q.advance(seconds,{kind,clockStartMs:CLOCK+offset*1000,offlineWindowStartMs:CLOCK});
}
function cold(world) {
  eq(world.q.save(),true,'primary and recovery save');
  return app(source,world.storage,{clockDate:true,retainWrites:false});
}
// Each species recurs across both ordinary and boss encounters. Exercise both
// legal choices of every Wisp against the independently specified table.
{
  const {q}=game(241); const l=q.endless,defaults=game(241).q.endless;
  const seen=new Set(), bosses=new Set();
  for(let d=11;d<=240;d++){
    const species=l.species(d), weak=Object.keys(families).find(k=>families[k][1].split(' ').includes(species));
    seen.add(species);
    if(d%10===0)bosses.add(species);
    eq(l.weak(d),weak,'species weakness '+d);
    for(const [id,pair] of Object.entries(rosters)){
      const factor=light=>light===weak ? 1.4 : light===families[weak][0] ? .8 : 1;
      eq(defaults.selected(id,weak),pair[0],'default light fixed across targets '+d+'/'+id);
      eq(defaults.match(id,weak),factor(pair[0]),'predicted damage '+d+'/'+id);
      for(const light of pair){
        q.get().spirits[id]=1;
        eq(l.setLight(id,light),true,'legal selection '+id);
        eq(l.match(id,weak),light===weak ? 1.4 : light===families[weak][0] ? .8 : 1,'match '+d+'/'+id+'/'+light);
      }
    }
  }
  eq(seen.size,23,'all ordinary species'); eq(bosses.size,23,'all boss species');
  eq(l.weak(10),'','neutral tutorial boss');
  eq(l.species(Number.MAX_SAFE_INTEGER),l.species(Number.MAX_SAFE_INTEGER%23),'endless species rotation');
}
{
  const {q}=game(10); eq(q.endless.setLight('tide','Pearl'),false,'locked before clearing first boss');
  q.kill('live'); eq(q.endless.setLight('tide','Pearl'),true,'unlocks on first boss victory');
  eq(q.endless.setLight('tide','Cinder'),false,'reject incompatible light');
  eq(q.endless.setLight('titan','Frost'),false,'recruit before equipping');
  q.endless.preset('farm'); eq(q.endless.selected('tide'),'Frost','Farm starts independently');
  q.endless.preset('boss'); q.endless.setLight('tide','Pearl');
  q.endless.preset('push'); eq(q.endless.selected('tide'),'Pearl','Push retained');
  const presets=clone(q.get().lightPresets); q.ascend();
  eq(q.get().lightPresets,presets,'Ascension retains all preset choices'); eq(q.endless.weak(1),'','early Rifts neutral on later runs');
}
{
  const w=game(14),q=w.q,l=q.endless;
  const existing=clone(q.get());existing.lightPresets.push.tide='Pearl';q.set(existing);
  eq(l.selected('tide','Amber'),'Pearl','retained alternate');
  eq(l.selected('tide','Frost'),'Pearl','no automatic matching');
  eq(l.selected('tide','Cinder'),'Pearl','no automatic resistance avoidance');
  eq(q.get().lightPresets,existing.lightPresets,'forecasts preserve old choices');
  existing.lightPresets.push.manual={tide:true};existing.lightPresets.farm.manual={tide:true};
  q.set(existing);
  eq(l.setLight('tide','auto'),false,'retired command rejected');
  const restored=cold(w).q;
  eq(restored.endless.selected('tide'),'Pearl','saved manual alternate survives upgrade');
  restored.endless.preset('farm');
  eq(restored.endless.selected('tide'),'Frost','saved manual signature survives upgrade');
  restored.endless.preset('push');
  eq(restored.endless.selected('tide'),'Pearl','manual choice scoped to preset');
  eq(restored.endless.setLight('tide','Frost'),true,'switch to signature');
  eq(restored.endless.selected('tide'),'Frost','switch applies immediately');
}
for(const kind of ['live','offline']){
  const {q}=game(13),presets=clone(q.get().lightPresets);
  eq(q.endless.selected('tide'),'Frost','starts on Frost');
  q.get().enemyHp=.01;
  advance(q,.1,kind);
  eq(q.get().depth,14,'new Leech encounter '+kind);
  eq(q.endless.selected('tide'),'Frost','stays fixed on defeat '+kind);
  eq(q.get().lightPresets,presets,'encounter transition preserves saved choices');
}
const matchup=[];
for(const kind of ['live','offline']){
  const frost=game(14), pearl=game(14);
  const q=frost.q, p=pearl.q;
  eq(q.endless.setLight('tide','Frost'),true,'pin resisted manual control');
  const before=clone(p.get()),tap=p.tap(),support=clone(p.supportProfile('tide'));
  eq(p.endless.setLight('tide','Pearl'),true,'manually exploit Leech weakness');
  eq([p.get().enemyHp,p.get().enemyMove,p.get().heroResource,p.get().lumen],[before.enemyHp,before.enemyMove,before.heroResource,before.lumen],'retune preserves encounter, resources and wallet');
  near(p.passive(14)/q.passive(14),1.4/.8,'same Tide with alternate');
  near(p.tap(),tap,'Guardian neutral'); eq(p.supportProfile('tide'),support,'Support strength and duration independent');
  const bad=advance(q,299,kind),good=advance(p,700,kind);
  eq(bad.kills,0,'Frost healer wall before retreat'); eq(q.get().depth,14,'holds through grace');
  eq(q.get().enemyMove.fullHeals,2,'repeated actual heals observed');
  eq(good.kills,1,'same level on Pearl clears'); eq(p.get().depth,15,'Pearl reaches Rift 15');
  if(kind==='offline'){
    eq(advance(q,2,kind,299).retreats,1,'retreat at grace boundary');
    eq([q.get().riftMode,q.get().depth,q.get().farmReturnDepth],['farm',13,14],'safe Farm and Push target');
    const z=cold(frost).q;eq(z.get().farmAutoResume,true,'retry intent persisted');
    z.endless.setLight('tide','Pearl');
    const retry=advance(z,700,kind,301);eq(retry.retries,1,'retry uses saved formation');eq(z.get().depth,15,'retry wins');
    const receipt={elapsedSec:1001,retreated:true,endDepth:retry.endDepth,pushDepth:retry.pushDepth,
      earned:retry.lumenGained,shardEarned:retry.shardGained,motesEarned:retry.motesGained,sigilsEarned:retry.sigilsGained,
      ascends:retry.ascends,completedStudies:retry.completedStudies,closedStudies:retry.closedStudies};
    eq(z.endless.recap(receipt).includes('resumed Push and reached Rift 15'),true,'recap of a retreat followed by a clear');
  }
  matchup.push({kind,level:2,frostKills:bad.kills,pearlKills:good.kills,pearlDepth:p.get().depth});
}
{
  const {q}=game(20,'titan');const sp=q.sp('titan'),raw=q.burst('titan');
  eq(q.endless.selected('titan'),'Amber','boss keeps signature');eq(q.endless.setLight('titan','Frost'),true,'manual boss switch');near(q.abilityDamage('titan'),raw*1.75*1.4,'Fractured Core multiplies Frost');
  const hp=q.get().enemyHp;q.cast(sp.id);near(hp-q.get().enemyHp,raw*2.45,'real boss cast');
  eq(q.get().enemyMove,null,'boss retains existing trait');
}
for(const kind of ['live','offline']){
  // Make a single passive hit lethal exactly when the Leech would heal.
  const q=game(14,'tide',1,'farm').q;
  const dps=q.endless.idle(1);
  q.get().enemyHp=dps;
  q.get().enemyMove.left=1;
  const killed=advance(q,1,kind);
  eq(killed.kills,1,'passive lethal resolves before a simultaneous heal');
  eq(q.get().enemyMove,{depth:14,phase:0,left:12,fullHeals:0},'new Farm Leech owns a fresh full cooldown');
  near(q.get().enemyHp,q.get().enemyMaxHp,'preceding heal cannot affect the new spawn');
}
for(const mode of ['push','farm']){
  const w=game(29,'tide',1,mode),q=w.q;
  q.get().enemyHp=q.get().enemyMaxHp/2;
  advance(q,16);
  eq(q.endless.phase().immune,true,'shell closes on time in '+mode);
  const hp=q.get().enemyHp, maximum=q.get().enemyMaxHp;
  near(q.endless.idle(1),0,'passive shielded'); q.manualTap(); near(q.get().enemyHp,hp,'manual tap shielded');
  q.get().spirits.stone=1; q.manualCast('stone'); q.cast('stone'); near(q.get().enemyHp,hp,'manual and scheduled hits shielded');
  advance(q,.5,'live',16);
  const z=cold(w).q;eq(z.get().enemyMove,q.get().enemyMove,'exact reload during shield');
  z.endless.setLight('tide','Pearl');near(z.get().enemyMove.left,.5,'retuning never restarts shell');
  z.get().achieved.autotap=true; z.get()._autoTapAccum=750;
  near(z.endless.roles(29,CLOCK+16500).totalDps,0,'live damage breakdown includes shielded Guardian taps');
  advance(z,.5,'offline',16.5); near(z.get().enemyHp,hp+maximum*.06,'midpoint heal once with Auto-Tap blocked');
  const after=z.get().enemyHp;advance(z,1,'offline',17);
  eq(!!z.endless.phase().immune,false,'shell opens at second 18');
  assert(z.get().enemyHp<=after);
  const opened=z.get().enemyHp;z.manualTap();assert(z.get().enemyHp<opened,'Guardian can hit again');
}
{
  const {q}=game(27,'ember',1),tap=q.tap(),unbuffed=q.endless.idle(1);
  advance(q,12);near(q.endless.idle(1),unbuffed*.7,'Shade dims passive');near(q.tap(),tap,'Dim leaves taps neutral');
  const hp=q.get().enemyHp; q.cast('ember');near(hp-q.get().enemyHp,q.abilityDamage('ember')*.7,'Dim affects real cast');
  advance(q,4,'live',12);near(q.endless.idle(1),unbuffed,'Dim expires');
  advance(q,8,'live',16);near(q.endless.idle(1),unbuffed*.7,'second Dim starts 12 seconds after first');
}
{
  const w=game(14),q=w.q;
  const old=clone(q.get());delete old.lightPresets;delete old.enemyMove;
  old.enemyHp=old.enemyMaxHp*.37;q.set(old);
  eq(q.endless.weak(14),'','old absence retains old combat');q.offline();
  eq(q.endless.weak(14),'Pearl','return activates lights');near(q.get().enemyHp,old.enemyHp,'old in-progress HP');
  eq(q.get().enemyMove.left,12,'first skill starts at return');
  q.endless.setLight('tide','Pearl');advance(q,3.75);
  const backed=q.accept(q.decode(q.export()));eq(backed.enemyMove,q.get().enemyMove,'backup phase');eq(backed.lightPresets,q.get().lightPresets,'backup lights');
  const recovered=cold(w);recovered.storage.set(P,'broken');recovered.q.load();
  eq(recovered.q.get().enemyMove,q.get().enemyMove,'recovery slot phase');eq(recovered.q.endless.selected('tide'),'Pearl','recovery slot light');
}
{
  const w=game(14);w.q.save();
  w.fail(true,true);
  eq(w.q.endless.setLight('tide','Pearl'),false,'failed save rejects light edit');
  eq(w.q.endless.setLight('tide','auto'),false,'automatic mode stays unavailable');
  eq(w.q.endless.selected('tide'),'Frost','failed edit restores the preceding light');
}
for(const kind of ['live','offline']){
  const q=game(14,'stone',25,'farm').q;
  const payout=q.motes(14);
  for(const [offset,expected] of [[0,payout],[30,payout],[60,2*payout]]){
    const s=q.get();s.enemyIsLuminous=true;s.enemyHp=.1;
    const before=[s.lumen,s.shards];advance(q,.01,kind,offset);
    eq(s.motes,expected,'Luminous kill observes shared minute deadline '+kind+'/'+offset);
    assert(s.lumen>before[0] && s.shards>before[1],'all Luminous kills pay ordinary rewards');
  }
}
for(const depth of [14,27,29]){
  for(const mode of ['push','farm']){
    const a=game(depth,'tide',1,mode).q,b=game(depth,'tide',1,mode).q;
    advance(a,67,'offline');for(let i=0;i<268;i++)advance(b,.25,'live',i*.25);
    eq([a.get().depth,a.get().totalKills],[b.get().depth,b.get().totalKills],'chunked live and bulk offline decisions');
    near(a.get().enemyHp,b.get().enemyHp,'chunked HP '+depth);eq(a.get().enemyMove.phase,b.get().enemyMove.phase,'same phase');
    near(a.get().enemyMove.left,b.get().enemyMove.left,'same timer');near(a.get().heroResource.tide,b.get().heroResource.tide,'same charge');
  }
}
console.log(JSON.stringify({status:'PASS',checks,matchup}));
