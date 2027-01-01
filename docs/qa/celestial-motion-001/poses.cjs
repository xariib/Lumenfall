'use strict';
// Developer-only fixture. Serve a copy of the Sites entry point with a test bridge.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const source=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\r/g,'');
assert.equal(source,fs.readFileSync('index.html','utf8').replace(/\r/g,''));
const marker="if(document.readyState==='loading'){";
assert.equal(source.split(marker).length,2);
const instrumented=source.replace(marker,marker+`
window.sceneCheck={
  seed:function(){
    ensureAdventureDate();
    SPIRITS.forEach(function(sp){state.spirits[sp.id]=5;});
    return SPIRITS.map(function(s){return s.id;});
  },
  pose:function(id){
    state.activeParty=[id];renderRiftParty(Date.now(),1);
    var card=document.querySelector('[data-rift-wisp="'+id+'"]'),avatar=card.querySelector('.wisp-portrait');
    card.classList.remove('is-attacking');
    var name=getComputedStyle(avatar).animationName;
    emitCombatVfx('shot','#d771ff',id);
    var shot=document.querySelector('.shot-'+id+' .sky-tail');
    return [id,name,!!shot,document.querySelector('.stage').dataset.sky];
  },
  quiet:function(key){
    setGameOption(key,key==='quality'?0:1);
    rrSky(document.querySelector('#tab-battle .stage'),false);
    var quiet=!lkMotion();
    var pose=this.pose('ember');
    setGameOption(key,key==='quality'?2:0);
    return [key,quiet,pose[1],pose[3]];
  },
  ascend:function(){showAscendFlash(7,false,1);},
  evolution:function(){
    clearAscendFeedback();
    state.adventure.forms.ember=1;
    openAdventures();
    document.getElementById('adv-content').innerHTML=wakeCeremony('ember');
  }
};`);
(async()=>{
const browser=await chromium.launch({executablePath:process.env.LUMENFALL_QA_CDP_CHROME,args:['--disable-gpu']});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
try{
 await page.route('**/*',route=>{
   const u=new URL(route.request().url()),rel=decodeURIComponent(u.pathname.slice(1));
   if(u.origin!=='http://127.0.0.1:8390'||rel.includes('..'))return route.abort();
   return rel?route.fulfill({path:path.join(root,rel)}):route.fulfill({body:instrumented,contentType:'text/html;charset=utf-8'});
 });
 await page.goto('http://127.0.0.1:8390/');await page.waitForTimeout(4200);
 for(let id of ['tut-skip','welcome-claim','daily-claim'])if(await page.locator('#'+id).isVisible())await page.locator('#'+id).tap();
 await page.waitForTimeout(600);
 const pose=await page.evaluate(()=>sceneCheck.seed().map(id=>sceneCheck.pose(id)));
 console.log(JSON.stringify(pose));
 await page.waitForTimeout(1100);
 const quiet=await page.evaluate(()=>['quality','still','saver'].map(k=>sceneCheck.quiet(k)));
 console.log(JSON.stringify(quiet));
 await page.evaluate(()=>sceneCheck.ascend());await page.waitForTimeout(800);
 await page.screenshot({path:path.join(out,'ascend.png')});
 await page.evaluate(()=>sceneCheck.evolution());await page.waitForTimeout(950);
 await page.screenshot({path:path.join(out,'evolution.png')});
 assert.equal(pose.length,8);
 for(const [id,name,tail,mode] of pose){assert.equal(name,'sky-'+id);assert.equal(mode,'full');assert.equal(tail,true)}
 for(const [key,off,animation,mode] of quiet){assert(off,key);assert.equal(animation,'none');assert.equal(mode,'still')}
 assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'poses.json'),JSON.stringify({sha256:require('node:crypto').createHash('sha256').update(source).digest('hex'),browser:browser.version(),pose,quiet,errors},null,2)+'\n');
}finally{console.log(errors);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
