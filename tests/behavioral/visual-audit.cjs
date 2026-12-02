'use strict';
// Reuse the source-bound browser transport. Fixtures never enter shipped code.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const source=path.resolve(process.argv[2]||'index.html'),out=path.resolve(process.argv[3]||'validation-evidence/visual-audit');
let driver=fs.readFileSync(path.join(__dirname,'prism-acceptance.cjs'),'utf8');
function one(a,b){assert.equal(driver.split(a).length,2);driver=driver.replace(a,()=>b);}
if(process.argv.includes('--mutate-lab-heading'))one("source=fs.readFileSync(sourcePath,'utf8');",String.raw`source=(()=>{const html=fs.readFileSync(sourcePath,'utf8');const anchor='  .study-catalogue-heading h3{';assert.equal(html.split(anchor).length,2);return html.replace(anchor,'  #tab-research .study-catalogue-heading{max-height:8px;overflow:hidden;}\n'+anchor);})();`);
if(process.argv.includes('--mutate-currency-labels'))one("source=fs.readFileSync(sourcePath,'utf8');","source=fs.readFileSync(sourcePath,'utf8').replace('.hud .chip .lbl{','.hud .chip .lbl{visibility:hidden;');");
one('breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}',String.raw`
 visualSeed:function(){var s=freshState();s.maxDepthEver=350;s.depth=81;s.lumen=1e12;s.shards=1e10;s.motes=5000;s.prisms=10000;s.comets=20;s.ascendCount=80;s.tutorialDone=true;s.questDay=todayStr();s.lastSeen=Date.now();SPIRITS.forEach(function(sp){s.spirits[sp.id]=50;s.empowerQueue[sp.id]=false;});s.activeParty=SPIRITS.slice(0,3).map(function(sp){return sp.id;});return s;},
 visualCurrencies:function(amount){state.lumen=state.shards=state.motes=state.prisms=state.comets=state.sigils=amount;renderHud();return [state.lumen,shardsAvailable(),state.motes,state.prisms,state.comets,state.sigils].map(formatRiftNumber);},
 visualSet:function(s,tab){state=acceptPersistedState(s);selectedStudySlot=-1;expandedStudySpeedSlot=-1;state.questDay='';ensureDaily();spawnEnemy(false);renderAll();activateTab(tab);document.querySelectorAll('.rift-milestone').forEach(function(e){e.remove();});},
 visualDaily:function(){showDailyOverlay({streak:7,reward:{comets:25,prisms:5}});},
 visualScenes:function(){return RIFT_ZONES.map(function(z,i){return {name:'zone-'+i,depth:i*RIFT_ZONE_SPAN+1,theme:'default'};}).concat(RIFT_THEMES.map(function(t){return {name:'theme-'+t.id,depth:81,theme:t.id};}),[10,20,30].map(function(d){return {name:'boss-'+d,depth:d,theme:'default'};}),[{name:'luminous',depth:81,theme:'default',luminous:true}]);},
 visualScene:function(scene){var s=prismQa.visualSeed();s.depth=scene.depth;s.riftTheme=scene.theme;RIFT_THEMES.forEach(function(t){if(t.unlockAchievement)s.achieved[t.unlockAchievement]=true;});prismQa.visualSet(s,'battle');state.enemyIsLuminous=!!scene.luminous;updateBattleFast();},
 breakdown:ascendPrismBreakdown,keys:function(){return [SAVE_KEY,RECOVERY_SAVE_KEY];}`);
one('for(const width of [320,390,430])for(const scale of [1,2])for(const motion of [\'no-preference\',\'reduce\']){',process.env.VISUAL_QUICK?'for(const width of [390])for(const scale of [1])for(const motion of [\'reduce\']){':'for(const width of [320,390,430,768])for(const scale of [1,2])for(const motion of [\'no-preference\',\'reduce\']){');
const start=driver.indexOf('  const samples=[];'),end=driver.indexOf("  await send('Target.disposeBrowserContext'",start);
assert(start>0&&end>start);
driver=driver.slice(0,start)+String.raw`
  const samples=[];
  if(width===390&&scale===1&&motion==='reduce'){
   const art=await ev('('+async function(){
    const sheet=Array.from(document.styleSheets).find(s=>s.href&&s.href.endsWith('/branding/art/gallery.css'));
    if(!sheet)throw Error('Missing packaged card artwork stylesheet');
    const urls=new Set([document.querySelector('.rift-painting').src]);
    Array.from(sheet.cssRules).forEach(rule=>{
     for(const m of rule.cssText.matchAll(/url\(["']?([^)"']+)["']?\)/g))urls.add(new URL(m[1],sheet.href).href);
    });
    const files=await Promise.all(Array.from(urls,async url=>{
     if(new URL(url).origin!==location.origin)throw Error('Artwork requires external delivery '+url);
     const img=new Image();img.src=url;await img.decode();
     return {name:new URL(url).pathname,width:img.naturalWidth,height:img.naturalHeight};
    }));
    return files.sort((a,b)=>a.name.localeCompare(b.name));
   }.toString()+')()');
   ok(art.length>=21&&art.every(f=>f.width>0&&f.height>0),'local art decodes at its shipped URL');
   samples.push({screen:'packaged-art',files:art,bad:[]});
  }
  // Every destination shares the same six readable wallets, including at 2× text.
  for(const height of [844,600]){
   await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   let rift;
   for(const screen of ['battle','spirits','forge','research','ascend','deeds','comets']){
    await ev('prismQa.visualSet(prismQa.visualSeed(),'+JSON.stringify(screen)+');prismQa.ready();prismQa.tab('+JSON.stringify(screen)+')');
    const hud=await ev('('+function(){
     return Array.from(document.querySelectorAll('.hud .chip')).map(e=>{
      const icon=e.querySelector('.glyph-icon'),label=e.querySelector('.lbl'),value=e.querySelector('.val');
      const c=getComputedStyle(e),l=getComputedStyle(label),v=getComputedStyle(value);
      const r=e.getBoundingClientRect(),i=icon.getBoundingClientRect(),n=value.getBoundingClientRect(),t=label.getBoundingClientRect();
      return {name:label.textContent,text:value.textContent,display:c.display,height:r.height,width:r.width,
       background:c.background,border:c.border,borderRadius:c.borderRadius,shadow:c.boxShadow,padding:c.padding,
       fontSize:v.fontSize,fontFamily:v.fontFamily,fontWeight:v.fontWeight,lineHeight:v.lineHeight,iconWidth:i.width,iconHeight:i.height,
       laidOut:i.right<=t.left+1&&(t.right<=n.left+1||t.bottom<=n.top+1),
       fits:n.left>=r.left-1&&n.right<=r.right+1&&n.top>=r.top-1&&n.bottom<=r.bottom+1&&value.scrollWidth<=value.clientWidth+1,
       accessible:l.display!=='none'&&l.visibility!=='hidden'&&label.getAttribute('aria-hidden')!=='true',
       nameVisible:t.width>1&&t.height>1&&l.position!=='absolute'&&l.clip==='auto'&&l.clipPath==='none'&&Number(l.opacity)>0,
       nameFits:t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1&&label.scrollWidth<=label.clientWidth+1,
       nameFont:l.fontSize};
     });
    }.toString()+')()');
    ok(hud.length===6,'all six currency wallets '+screen);
    ok(hud.every(c=>parseFloat(c.nameFont)>=12*scale&&parseFloat(c.fontSize)>=13*scale&&c.iconWidth>=11&&c.iconHeight>=11),'wallet labels and balances respect text size '+JSON.stringify({width,scale,height,screen}));
    ok(hud.every(c=>c.laidOut&&c.fits&&c.accessible&&c.nameVisible&&c.nameFits),'visible currency names and nonoverlapping, unclipped amounts '+JSON.stringify({width,scale,height,screen,hud}));
    const style=hud.map(({text,name,laidOut,fits,accessible,nameVisible,nameFits,...c})=>c);
    if(screen==='battle')rift=style;
    ok(JSON.stringify(style)===JSON.stringify(rift),'same Rift currency size/style '+screen);
    for(const amount of [0,987654321,1e300,'1234e12345']){
     const expected=await ev('prismQa.visualCurrencies('+JSON.stringify(amount)+')');
     const amounts=await ev('Array.from(document.querySelectorAll(".hud .val")).map(e=>{const box=e.getBoundingClientRect(),chip=e.parentNode.getBoundingClientRect();return {text:e.textContent,fits:e.scrollWidth<=e.clientWidth+1&&box.right<=chip.right+1&&box.bottom<=chip.bottom+1};})');
     ok(amounts.every((a,i)=>a.text===expected[i]&&a.fits),'live currency refresh fits '+screen+' '+amount);
    }
    await send('Accessibility.enable');await pause(100);
    const ax=await send('Accessibility.getFullAXTree');
    ok(hud.every(c=>ax.nodes.some(n=>!n.ignored&&n.name&&n.name.value.trim().toLowerCase()===c.name.toLowerCase())),'currency names exposed to accessibility tree '+screen);
    samples.push({screen:'currency-'+screen,height,hud,bad:[]});
   }
  }
  await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
  for(const screen of ['battle','spirits','forge','research','ascend','deeds','comets']){
   await ev('prismQa.visualSet(prismQa.visualSeed(),'+JSON.stringify(screen)+');document.querySelector("main").scrollTop=0');await pause(300);
   const measured=await ev('('+function(screen){
    const root=document.getElementById('tab-'+screen),bad=[];
    if(screen==='comets'){
     const notice=root.querySelector('[data-offline-policy]'),style=getComputedStyle(notice);
     const artHeight=parseFloat(style.getPropertyValue('--notice-art-height'));
     const textTop=notice.querySelector('.info').getBoundingClientRect().top-notice.getBoundingClientRect().top;
     if(!style.backgroundImage.includes('comets.webp')||!(artHeight>0&&textTop>=artHeight))bad.push({id:'offline-policy',artHeight,textTop});
    }
    if(screen==='spirits'){
     root.querySelectorAll('[data-wisp-card]').forEach(card=>{
      const id=card.dataset.wispCard;
      const habitat=getComputedStyle(card).backgroundImage;
      if(!habitat.includes('/'+id+'.webp') && !(id==='ember'&&habitat.includes('/pixel/ember-habitat.png')))bad.push({id,missing:'individual Wisp habitat'});
      const action=card.querySelector('.wisp-empower-action');
      if(!action||!action.getClientRects().length)return;
      const label=action.querySelector('strong'),price=action.querySelector('[data-price-currency]');
      if(!label||!price)return;
      const range=document.createRange();range.selectNodeContents(label);
      const l=range.getBoundingClientRect(),p=price.getBoundingClientRect();
      if(Math.min(l.bottom,p.bottom)<=Math.max(l.top,p.top))bad.push({id,layout:'action and price on separate rows'});
      if(Math.min(l.right,p.right)-Math.max(l.left,p.left)>1&&Math.min(l.bottom,p.bottom)-Math.max(l.top,p.top)>1)bad.push({id,overlap:'action and price'});
     });
    }
    root.querySelectorAll('button,select,.name,.desc,h2,h3,.effect-note,.earned-effect,.ab-col,.chapter-copy').forEach(e=>{if(!e.getClientRects().length)return;const r=e.getBoundingClientRect(),banner=e.closest('.chapter-head'),b=banner&&banner.getBoundingClientRect();if(r.width>0&&(r.left<-.5||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2||b&&(r.top<b.top||r.bottom>b.bottom)))bad.push({tag:e.tagName,cls:e.className,text:e.textContent.slice(0,80),left:r.left,right:r.right,scroll:e.scrollWidth,client:e.clientWidth});});
    return {bad,bodyWidth:document.body.scrollWidth,inner:innerWidth};
   }.toString()+')('+JSON.stringify(screen)+')');
   ok(measured.bodyWidth<=measured.inner+1,'page fits viewport '+screen);
   ok(measured.bad.length===0,'unclipped content '+JSON.stringify({width,scale,screen,bad:measured.bad}));
   samples.push({screen,...measured});
   if(width===390&&scale===1||width===320&&scale===2){
    await shot(screen+'-'+width+'-'+scale+'-'+motion);
    if(screen!=='battle'){await ev('document.querySelector("main").scrollTop=600');await shot(screen+'-middle-'+width+'-'+scale+'-'+motion);}
   }
  }
  await ev('prismQa.visualSet(prismQa.visualSeed(),"research")');await pause(300);await tap('[data-study-slot]');
  const catalogue=await ev('('+function(){const head=document.querySelector('.study-catalogue-heading'),title=document.getElementById('study-choices'),group=document.querySelector('[data-study-group]'),h=head.getBoundingClientRect(),t=title.getBoundingClientRect(),g=group.getBoundingClientRect();return {head:h.toJSON(),title:t.toJSON(),group:g.toJSON(),width:head.clientWidth,scroll:head.scrollWidth};}.toString()+')()');
  ok(catalogue.title.top>=catalogue.head.top-1&&catalogue.title.bottom<=catalogue.head.bottom+1,'unclipped content in research catalogue heading '+JSON.stringify(catalogue));
  ok(catalogue.group.top>=catalogue.head.bottom-1,'first research group below sticky heading '+JSON.stringify({width,scale,catalogue}));
  ok(catalogue.scroll<=catalogue.width+1&&catalogue.title.right<=catalogue.head.right+1,'catalogue heading fits');
  samples.push({screen:'catalogue',bad:[],catalogue});
  if(width===390&&scale===1&&motion==='reduce'||width===320&&scale===2&&motion==='reduce'){
   await shot('lab-catalogue-'+width+'-'+scale);
   await ev('prismQa.ready()');
   for(const [screen,selector] of [['ascend','#node-list'],['comets','#shop-list'],['comets','#theme-list']]){
    await ev('prismQa.visualSet(prismQa.visualSeed(),'+JSON.stringify(screen)+');document.querySelector('+JSON.stringify(selector)+').scrollIntoView({block:"start"})');await pause(300);await shot(selector.slice(1));
   }
   await ev('prismQa.visualSet(prismQa.visualSeed(),"battle")');await tap('#settings-btn');
   const guideArt=await ev('Array.from(document.querySelectorAll("#settings-home .man-card"),card=>getComputedStyle(card).backgroundImage)');
   ok(guideArt.length>0&&guideArt.every(background=>background.includes('journal.webp')),'Settings guide cards carry journal artwork');
   await shot('settings');await tap('#encyclopedia-btn');await shot('encyclopedia');await tap('#settings-close');
   await tap('#rift-farm-btn');await tap('#rift-back-one');await shot('farm-navigation');await tap('#rift-push-btn');
   await ev('prismQa.visualDaily()');await shot('daily-reward');await tap('#daily-claim');
   await ev('prismQa.visualSet(prismQa.visualSeed(),"research")');await tap('[data-study-slot]');await shot('lab-catalogue');
   await ev('prismQa.ready()');
   if(width===390&&scale===1){for(const scene of await ev('prismQa.visualScenes()')){await ev('prismQa.visualScene('+JSON.stringify(scene)+')');await pause(300);await shot(scene.name);}}
   for(const family of ['creature','wisp']){
    await send('Emulation.setDeviceMetricsOverride',{width:768,height:1400,deviceScaleFactor:1,mobile:true});
    const count=await ev('('+function(family){
     const old=document.getElementById('qa-art-atlas');if(old)old.remove();
     const box=document.createElement('div');box.id='qa-art-atlas';box.style.cssText='position:fixed;inset:0;z-index:9999;background:#101a2e;padding:20px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;align-content:start;overflow:auto;--creature-color:#746282;--creature-rim:#c5b3e6;--creature-eye:#fbe6a1;';
     const symbols=[...document.querySelectorAll('symbol[id^="'+family+'-"]')];
     box.innerHTML=symbols.map(s=>'<div style="text-align:center;border:1px solid #40516e;border-radius:12px;padding:8px;background:linear-gradient(#22314a,#101a2e)"><svg viewBox="'+s.getAttribute('viewBox')+'" style="display:block;width:100%;height:150px"><use href="#'+s.id+'"/></svg><span style="font:12px system-ui;color:#d5ddec">'+s.id+'</span></div>').join('');document.body.append(box);return symbols.length;
    }.toString()+')('+JSON.stringify(family)+')');
    await shot(family+'-atlas');samples.push({screen:family+'-atlas',count,bad:[]});await ev('document.getElementById("qa-art-atlas").remove()');
   }
  }
  ok((await ev('window.__prismErrors')).length===0,'no runtime errors');records.push({width,scale,motion,samples});
`+driver.slice(end);
const temp=path.join(__dirname,'.visual-audit-'+process.pid+'.cjs');
try{fs.writeFileSync(temp,driver);const r=spawnSync(process.execPath,[temp,source,out],{encoding:'utf8',timeout:360000,maxBuffer:8388608});if(r.error)throw r.error;const receipt=JSON.parse(fs.readFileSync(path.join(out,'receipt.json')));console.log(JSON.stringify({status:receipt.status,checks:receipt.checks,profiles:receipt.profiles.length,findings:receipt.profiles.flatMap(p=>p.samples.filter(s=>s.bad.length).map(s=>({width:p.width,scale:p.scale,motion:p.motion,...s}))),error:receipt.error}));process.exitCode=r.status;}finally{fs.rmSync(temp,{force:true});}
