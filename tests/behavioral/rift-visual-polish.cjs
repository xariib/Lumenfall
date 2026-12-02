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
  if(!baseline){
   const outline=await ev('('+async function(){
    const image=new Image();image.src='/branding/art/hollow-serpent.svg';await image.decode();
    if(image.naturalWidth!==160||image.naturalHeight!==160)throw Error('Incorrect boss canvas');
    const canvas=document.createElement('canvas');canvas.width=canvas.height=160;
    const context=canvas.getContext('2d');context.drawImage(image,0,0);
    const pixels=context.getImageData(0,0,160,160).data,outline=[];
    for(let y=0;y<160;y++){
     let left=160,right=-1;
     for(let x=0;x<160;x++)if(pixels[(y*160+x)*4+3]>16){left=Math.min(left,x);right=x;}
     if(right>=0)outline.push([left,y],[right+1,y],[left,y+1],[right+1,y+1]);
    }
    window.riftPolishOutline=outline;
    return outline.length;
   }.toString()+')()');
   ok(outline>200,'local SVG renders real ink');
  }
  for(const depth of [10,240,470]){
   for(const seal of seals){
    await set(depth,seal);
    const result=await ev('('+function(seal){
     const stage=document.querySelector('#enemy-stage'),glyph=document.querySelector('#enemy-glyph');
     const art=glyph.querySelector('.creature-art'),rect=art.getBoundingClientRect();
     const hit=stage.getBoundingClientRect(),at=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
     const aura=stage.querySelector('.rift-cosmetic-aura').getBoundingClientRect();
     const rim=[...document.querySelectorAll('#rift-ring-'+seal+' circle[cx="160"][cy="160"]')].sort((a,b)=>a.r.baseVal.value-b.r.baseVal.value)[0];
     const radius=(rim.r.baseVal.value-Number(rim.getAttribute('stroke-width'))/2)*Math.min(aura.width,aura.height)/320;
     const x=rect.x+rect.width/2,y=rect.y+rect.height/2,scale=Math.min(rect.width,rect.height)/160;
     const ink=(window.riftPolishOutline||[]).map(([ix,iy])=>Math.hypot(x+(ix-80)*scale-aura.x-aura.width/2,y+(iy-80)*scale-aura.y-aura.height/2));
     const regalia=[...glyph.querySelectorAll('.boss-crest')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getAttribute('class'));
     return {boss:glyph.matches('.boss[data-creature="serpent"]'),theme:stage.dataset.riftTheme,
      pointer:!!at&&stage.contains(at)&&hit.width>=44&&hit.height>=44,
      art:getComputedStyle(art).backgroundImage,outline:getComputedStyle(art).filter,
      regalia,clearance:ink.length?radius-Math.max(...ink):null};
    }.toString()+')('+JSON.stringify(seal)+')');
    ok(result.boss&&result.theme===seal,'correct boss and existing selectable seal');
    ok(result.pointer&&result.regalia.length===1&&result.outline!=='none','Guardian target and boss trait stay visible');
    if(!baseline){
     ok(result.art.includes('/branding/art/hollow-serpent.svg'),'new portrait appears on Serpent bosses');
     ok(result.clearance>=4,'replacement ink and inherited rim have room inside the seal: '+JSON.stringify(result));
    }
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
  const clearance=receipt.profiles.flatMap(p=>p.samples.map(s=>s.clearance).filter(Number.isFinite));
  console.log(JSON.stringify({status:receipt.status,checks:receipt.checks,profiles,
    minimumClearance:clearance.length?Math.min(...clearance):null,error:receipt.error}));
  process.exitCode=result.status;
} finally {
  fs.rmSync(temporary,{force:true});
}
