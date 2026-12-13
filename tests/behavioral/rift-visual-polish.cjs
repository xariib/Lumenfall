'use strict';
// Matched Rift captures using the established production browser transport.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');

const source = path.resolve(process.argv[2] || 'index.html');
const evidence = path.resolve(process.argv[3] || 'validation-evidence/rift-visual-polish');
let driver = fs.readFileSync(path.join(__dirname, 'prism-acceptance.cjs'), 'utf8');

function replaceOnce(from, to) {
  assert.equal(driver.split(from).length, 2, 'Rift screenshot fixture anchor');
  driver = driver.replace(from, () => to);
}

replaceOnce('breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}', String.raw`
 riftPolishSet:function(depth,theme){
   var fresh=freshState();
   fresh.depth=depth;fresh.maxDepthEver=Math.max(depth,250);
   fresh.tutorialDone=true;fresh.questDay=todayStr();fresh.lastSeen=Date.now();
   fresh.riftTheme=theme;fresh.lumen=7200;fresh.shards=1800;fresh.motes=55;
   fresh.prisms=60;fresh.comets=8;fresh.sigils=20;
   fresh.activeParty=['ember','tide','stone'];
   SPIRITS.forEach(function(w){fresh.spirits[w.id]=12;fresh.empowerQueue[w.id]=false;});
   RIFT_THEMES.forEach(function(t){if(t.unlockAchievement)fresh.achieved[t.unlockAchievement]=true;});
   state=acceptPersistedState(fresh);spawnEnemy(false);renderAll();activateTab('battle');
   document.querySelectorAll('.rift-milestone').forEach(function(e){e.remove();});
 },
 breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}`);
replaceOnce("for(const width of [320,390,430])for(const scale of [1,2])for(const motion of ['no-preference','reduce']){",
  "for(const [width,height,scale,motion] of [[320,600,1,'no-preference'],[320,600,2,'reduce'],[390,844,1,'reduce'],[430,932,1,'no-preference']]){");
replaceOnce('{width,height:844,deviceScaleFactor:1,mobile:true}', '{width,height,deviceScaleFactor:1,mobile:true}');

const start = driver.indexOf('  const samples=[];');
const end = driver.indexOf("  await send('Target.disposeBrowserContext'", start);
assert(start > 0 && end > start);

driver = driver.slice(0, start) + String.raw`
  const baseline=process.env.RIFT_POLISH_BASELINE==='1';
  const seals=['default','ember','void','aurora','solar','radiant'];
  const samples=[];
  const set=(depth,theme)=>ev('prismQa.riftPolishSet('+depth+','+JSON.stringify(theme)+')');
  for(const depth of [10,240,470]){
   for(const seal of seals){
    await set(depth,seal);
    const result=await ev('('+function(){
     const stage=document.querySelector('#enemy-stage'),glyph=document.querySelector('#enemy-glyph');
     const art=glyph.querySelector('.creature-art'),rect=art.getBoundingClientRect();
     const hit=stage.getBoundingClientRect(),at=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
     const portrait=art.querySelector('use');
     const regalia=[...glyph.querySelectorAll('.boss-crest')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getAttribute('class'));
     return {boss:glyph.matches('.boss[data-creature="serpent"]'),theme:stage.dataset.riftTheme,
      pointer:!!at&&stage.contains(at)&&hit.width>=44&&hit.height>=44,
      originalPortrait:portrait.getAttribute('href')==='#creature-serpent'&&
        getComputedStyle(portrait).opacity==='1'&&getComputedStyle(art).backgroundImage==='none',
      outline:getComputedStyle(art).filter,regalia};
    }.toString()+')()');
    ok(result.boss&&result.theme===seal,'correct boss and existing selectable seal');
    ok(result.pointer&&result.regalia.length===1&&result.outline!=='none','Guardian target and boss trait stay visible');
    ok(result.originalPortrait,'Hollow Serpent uses the original portrait');
    samples.push({depth,seal,...result});
   }
  }
  ok(new Set(samples.map(sample=>sample.regalia[0])).size===3,'all three trait crests were exercised');
  await set(33,'default');
  ok(await ev('document.querySelector("#enemy-glyph").matches("[data-creature=serpent]:not(.boss)") && getComputedStyle(document.querySelector(".creature-art")).backgroundImage==="none" && getComputedStyle(document.querySelector(".creature-art use")).opacity==="1"'),'regular Serpent keeps the shipped portrait');
  await pause(450);await shot('regular-serpent-'+width+'-'+scale);
  await set(10,'default');await pause(450);await shot('hollow-serpent-'+width+'-'+scale);
  if(width===390){
   const composites=[];
   for(const [region,depth] of [[0,1],[1,26],[2,51],[3,76],[4,101],[5,126]]){
    await set(depth,'default');await pause(440);
    const art=await ev('(()=>{const e=document.querySelector(".rift-backdrop");return [getComputedStyle(e,"::after").backgroundImage, getComputedStyle(e.querySelector("img")).objectPosition];})()');
    if(!baseline){
      const shape=await ev('Array.from(document.querySelectorAll(".region-landmark")).filter(e=>getComputedStyle(e).display!=="none" && Number(getComputedStyle(e).opacity)>.5).map(e=>e.getAttribute("class"))');
      ok(shape.length===1 && shape[0].includes('region-'+['verge','canopy','glass','observatory','basilica','crown'][region]),'one distinct regional silhouette '+region);
    }
    composites.push({region,depth,art});
    await shot('region-'+region);
   }
   if(!baseline)ok(new Set(composites.map(row=>row.art[0])).size===6,'six visually distinct lighting treatments');
   samples.push({composites});
  }
  ok((await ev('window.__prismErrors')).length===0,'no runtime errors');
  records.push({width,height,scale,motion,samples});
` + driver.slice(end);

const temporary = path.join(__dirname, '.rift-visual-polish-' + process.pid + '.cjs');
try {
  fs.writeFileSync(temporary,driver);
  const result=spawnSync(process.execPath,[temporary,source,evidence],{encoding:'utf8',timeout:150000,maxBuffer:4*1024*1024});
  if(result.error)throw result.error;
  const receipt=JSON.parse(fs.readFileSync(path.join(evidence,'receipt.json')));
  const profiles=receipt.profiles.length;
  console.log(JSON.stringify({status:receipt.status,checks:receipt.checks,profiles,error:receipt.error}));
  process.exitCode=result.status;
} finally {
  fs.rmSync(temporary,{force:true});
}
