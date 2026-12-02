'use strict';
// Source-bound captures and native-grid regression checks. Uses the same
// Chromium transport and touch path as visual-audit.cjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');

const sampleMs = Number(process.env.PIXEL_SUSTAIN_MS || 8000);
assert(Number.isInteger(sampleMs) && sampleMs >= 1000 && sampleMs <= 300000, 'Choose a browser sample between 1 second and 5 minutes');
const source = path.resolve(process.argv[2] || 'index.html');
const evidence = path.resolve(process.argv[3] || 'validation-evidence/pixel-art');
let driver = fs.readFileSync(path.join(__dirname, 'prism-acceptance.cjs'), 'utf8');
function replaceOnce(before, after) {
  assert.equal(driver.split(before).length, 2, 'Expected one harness anchor');
  driver = driver.replace(before, () => after);
}

replaceOnce("},30000);pending.set(id", "},Math.max(30000,Number(process.env.PIXEL_SUSTAIN_MS)+10000));pending.set(id");
replaceOnce('window.setInterval=function()', 'window.pixelInterval=setInterval.bind(window);window.pixelFrame=requestAnimationFrame.bind(window);window.pixelNow=performance.now.bind(performance);window.setInterval=function()');
replaceOnce('breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}', String.raw`
 pixelScene:function(depth,tab,budget){
   var s=freshState();s.depth=depth;s.maxDepthEver=Math.max(depth,110);s.spirits.ember=1;
   s.activeParty=['ember'];s.lumen=budget;s.shards=budget;s.motes=50;s.prisms=60;s.comets=5;s.sigils=42;
   s.questDay=todayStr();s.lastSeen=Date.now();s.tutorialDone=true;
   state=acceptPersistedState(s);spawnEnemy(false);renderAll();activateTab(tab);
   document.querySelectorAll('.rift-milestone').forEach(function(e){e.remove();});
 },
 pixelCast:function(){triggerAbility(SPIRITS[0],state.spirits.ember);updateBattleFast();},
 pixelShot:function(){presentPassiveWispAttack();},
 pixelStartup:function(){localStorage.removeItem(STARTUP_INTRO_KEY);playStartupIntro(function(){});},
 pixelStart:function(){
   Object.defineProperty(performance,'now',{configurable:true,value:pixelNow});
   resetLiveClock();
   return pixelInterval(tick,TICK_MS);
 },
 pixelRecap:function(){
   var recap={elapsedSec:3600,earned:1120,shardEarned:172,sigilsEarned:2,motesEarned:4,ascends:0,
     completedStudies:[],closedStudies:[],retreated:false};
   var overlay=document.getElementById('welcome-overlay');
   overlay.style.removeProperty('display');
   showReturnFlow(recap,false);
 },
 breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}`);
replaceOnce("for(const width of [320,390,430])for(const scale of [1,2])for(const motion of ['no-preference','reduce']){",
  "for(const [width,height,scale,motion] of [[390,844,1,'no-preference'],[320,600,2,'reduce'],[430,932,1,'reduce']]){");
replaceOnce('{width,height:844,deviceScaleFactor:1,mobile:true}', '{width,height,deviceScaleFactor:1,mobile:true}');
const start = driver.indexOf('  const samples=[];');
const end = driver.indexOf("  await send('Target.disposeBrowserContext'", start);
assert(start > 0 && end > start);
driver = driver.slice(0, start) + String.raw`
  const baseline=process.env.PIXEL_BASELINE==='1';
  const reset=async(depth,tab,budget=123456)=>{
   await ev('prismQa.ready();prismQa.pixelScene('+[depth,JSON.stringify(tab),budget].join(',')+');document.querySelector("main").scrollTop=0;');
   await pause(530);
  };
  const display=selector=>ev('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');return e&&getComputedStyle(e).backgroundImage;})()');
  const assets=await ev('('+async function(baseline){
   const files=baseline?[]:[
    ['ember',32,32],['prowler',64,64],['serpent-boss',64,64],['verge',192,144],['ember-habitat',144,72],
    ['ember-nova',128,32],['ember-shot',12,16],['tap-conduit',24,24],['lumen',16,16]
   ];
   return Promise.all(files.map(async ([name,w,h])=>{
    const url='/branding/art/pixel/'+name+'.png', image=new Image(), start=pixelNow();image.src=url;
    await image.decode();
    const decodeMs=pixelNow()-start;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');ctx.drawImage(image,0,0);
    const data=ctx.getImageData(0,0,w,h).data, palette=new Set();
    let partial=0,ink=0,maxRadius=0;
    for(let i=0;i<data.length;i+=4){
     if(data[i+3]!==0&&data[i+3]!==255)partial++;
     if(data[i+3]===255){
      ink++;palette.add(data.slice(i,i+3).join(','));
      const x=(i/4)%w+.5-w/2,y=Math.floor(i/4/w)+.5-h/2;
      maxRadius=Math.max(maxRadius,Math.hypot(x,y));
     }
    }
    const bytes=(await (await fetch(url)).arrayBuffer()).byteLength;
    return {name,w:image.naturalWidth,h:image.naturalHeight,expected:[w,h],partial,ink,colors:palette.size,maxRadius,bytes,decodeMs};
   }));
  }.toString()+')('+baseline+')');
  ok(assets.every(a=>a.w===a.expected[0]&&a.h===a.expected[1]&&!a.partial&&a.ink>0&&a.colors>=3),'native dimensions, solid pixel clusters and hard alpha');
  ok(assets.filter(a=>['prowler','serpent-boss'].includes(a.name)).every(a=>a.maxRadius<34),'encounter ink remains inside the conservative seal clearance');
  await reset(1,'battle');
  await shot('rift-1-'+width);
  ok(await ev('document.querySelector("#enemy-glyph").dataset.creature==="prowler"'),'first enemy selection');
  if(!baseline){
   ok((await display('.rift-backdrop')).includes('/pixel/verge.png'),'regional artwork through live scene');
   ok((await display('.creature-art')).includes('/pixel/prowler.png'),'regular portrait through live encounter');
   ok((await display('.hud .glyph-icon')).includes('/pixel/lumen.png'),'Lumen silhouette in the native wallet slot');
   ok((await display('[data-rift-wisp=ember] .wisp-portrait')).includes('/pixel/ember.png'),'Ember native portrait in the Rift party');
  }
  const interactionPoint=await point('#enemy-stage');
  await reset(10,'battle');
  ok(await ev('document.querySelector("#enemy-glyph").matches(".boss[data-creature=serpent]")'),'boss encounter remains authoritative');
  if(!baseline)ok((await display('.creature-art')).includes('/pixel/serpent-boss.png'),'boss silhouette is distinct');
  await shot('rift-10-'+width);
  await ev('prismQa.pixelShot();document.querySelector(".shot-ember")?.getAnimations().forEach(a=>{a.pause();a.currentTime=245;})');
  if(motion==='no-preference')await shot('ember-shot-'+width);
  const oldHp=await ev('prismQa.get().enemyHp');
  await ev('prismQa.pixelCast()');
  const hp=await ev('prismQa.get().enemyHp');
  ok(oldHp!==hp,'real ability path changes HP independently of presentation');
  ok(await ev('!!document.querySelector(".cast-ember")')===(motion==='no-preference'),'reduced-motion cast decoration');
  if(motion==='no-preference'){
   if(!baseline)ok((await display('.cast-ember')).includes('/pixel/ember-nova.png'),'native cast frames through the existing effect');
   await ev('document.querySelector(".cast-ember").getAnimations().forEach(a=>{a.pause();a.currentTime=165;})');
   await shot('ember-cast-'+width);
   await ev('document.querySelector(".cast-ember")?.remove()');
  }
  await reset(11,'spirits');
  if(!baseline){
   ok((await display('[data-wisp-card=ember]')).includes('/pixel/ember-habitat.png'),'individual Ember habitat through the card');
   ok((await display('[data-wisp-card=ember] .wisp-portrait')).includes('/pixel/ember.png'),'Ember native portrait through the card');
  }
  await shot('ember-card-'+width);
  await reset(100,'forge');
  await ev('document.querySelector("[data-forge-card=tapconduit]").scrollIntoView({block:"start"})');
  if(!baseline)ok((await display('[data-forge-card=tapconduit] .upgrade-emblem')).includes('/pixel/tap-conduit.png'),'progression icon through the Forge card');
  await shot('tap-conduit-'+width);
  await reset(1,'battle');
  const beforeTap=await ev('prismQa.get().enemyHp');
  await tap('#enemy-stage');
  ok(await ev('prismQa.get().enemyHp')!==beforeTap,'trusted tap reaches gameplay through the painted stage');
  if(width===390){
   await reset(10,'formation');
   if(!baseline)ok((await display('.formation-member[aria-label="Ember Wisp"] .wisp-portrait')).includes('/pixel/ember.png'),'Ember native portrait in Formation');
   await shot('formation');
   await reset(100,'workshop');await shot('workshop');
   await reset(1,'battle');
   await ev('prismQa.pixelRecap()');await pause(300);await shot('offline-return');
   await reset(10,'battle');
   await ev('prismQa.pixelStartup()');await pause(930);await shot('startup');
   await reset(10,'battle');await pause(450);await reset(10,'battle');
   const interval=await ev('prismQa.pixelStart()');
   const startMetrics=await send('Performance.enable').then(()=>send('Performance.getMetrics'));
   const frames=await ev('('+function(sampleMs){
    return new Promise(resolve=>{
     const gaps=[];
     const start=pixelNow();
     let last=start, effectsPeak=0;
     function tick(now){
      gaps.push(now-last);last=now;
      effectsPeak=Math.max(effectsPeak,document.querySelectorAll('.combat-vfx').length);
      if(now-start<sampleMs){pixelFrame(tick);return;}
      gaps.shift();gaps.sort((a,b)=>a-b);
      resolve({elapsedMs:now-start,frames:gaps.length,p95Ms:gaps[Math.floor(gaps.length*.95)],maxMs:gaps[gaps.length-1],effectsPeak});
     }
     pixelFrame(tick);
    });
   }.toString()+')('+process.env.PIXEL_SUSTAIN_MS+')');
   ok(frames.effectsPeak<=12,'sustained combat keeps the existing effect bound');
   const stopMetrics=await send('Performance.getMetrics');
   await ev('clearInterval('+interval+');');
   const metrics=['TaskDuration','ScriptDuration','JSHeapUsedSize'].map(name=>{
    const begin=startMetrics.metrics.find(x=>x.name===name).value;
    const end=stopMetrics.metrics.find(x=>x.name===name).value;
    return [name,name==='JSHeapUsedSize'?end:end-begin];
   });
   records.push({width,height,scale,motion,assets,frames,metrics,interactionPoint,oldHp,hp});
  }else records.push({width,height,scale,motion,interactionPoint,oldHp,hp});
  ok((await ev('window.__prismErrors')).length===0,'no runtime errors');
` + driver.slice(end);
const temporary = path.join(__dirname, '.pixel-art-benchmark-' + process.pid + '.cjs');
try {
  fs.writeFileSync(temporary, driver);
  process.env.PIXEL_SUSTAIN_MS=String(sampleMs);
  const result = spawnSync(process.execPath, [temporary, source, evidence], {
    stdio:'inherit',
    timeout:120000+sampleMs
  });
  if (result.error) throw result.error;
  process.exitCode = result.status;
} finally {
  fs.rmSync(temporary, {force:true});
}
