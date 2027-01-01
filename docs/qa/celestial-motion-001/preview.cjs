'use strict';
// Developer-only checks against a Sites adventures directory. Use isolated profiles.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),sharp=require('sharp');
const [root,tag,out]=process.argv.slice(2);
const file=path.resolve(root,'index.html'),read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');
assert.equal(read(file),read('index.html'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.LUMENFALL_QA_CDP_CHROME,args:['--disable-gpu']});
const report={browser:browser.version(),sha256:require('node:crypto').createHash('sha256').update(read(file)).digest('hex'),profiles:[]};
try{
await Promise.all([320,390,430].map(async width=>{
const page=await browser.newPage({viewport:{width,height:width===320?568:width===390?844:932},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:width===320?'reduce':'no-preference',timezoneId:'UTC',offline:true});
const r={width,errors:[],screens:[]};report.profiles.push(r);
page.on('pageerror',e=>r.errors.push(e.message));
const tap=s=>page.locator(s).first().tap({timeout:5000});
async function shot(name){
 const png=await page.screenshot({path:path.join(out,tag+width+name+'.png')});
 const meta=await sharp(png).metadata();
 r.screens.push([name,meta.width,meta.height]);assert.equal(meta.width,width);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
}
try{
await page.clock.install({time:new Date((20815+[2,0,1][[320,390,430].indexOf(width)]+.5)*864e5)});
await page.goto(require('node:url').pathToFileURL(file).href);
await page.waitForTimeout(4100);
for(let id of ['tut-skip','welcome-claim','daily-claim'])if(await page.locator('#'+id).isVisible())await tap('#'+id);
await page.waitForTimeout(500);await shot('rift');
await tap('#enemy-stage');await tap('#adventure-btn');
await tap('[data-adv=visit][data-id=daily]');
await tap('[data-adv=fight-start]');
await page.waitForTimeout(900);await shot('boss');
r.boss=await page.locator('#af-head').innerText();
console.log(width,r.boss);
await tap('[data-adv=fight-cast]:enabled');
await page.waitForTimeout(280);await shot('cast');
await page.locator('#aw-field:not([data-stance=idle])[data-stance]').waitFor({timeout:26000});
await page.waitForTimeout(660);await shot('phase');
r.stance=await page.locator('#aw-field').getAttribute('data-stance');
assert.equal(r.stance,({320:'open',390:'shield',430:'heal'})[width]);
r.motion=await page.locator('#aw-field').getAttribute('data-art-motion');
assert.equal(r.motion,width===320?'off':'on');
assert.equal(await page.locator('#aw-field .sky-boss').count(),1);
if(width===320)assert.equal(await page.locator('#aw-field .sky-wings').evaluate(el=>getComputedStyle(el).transform),'none');
await tap('[data-adv=fight-pause]');
assert.equal(await page.locator('#aw-field').getAttribute('data-art-motion'),'off');
await tap('[data-adv=fight-resume]');
console.log(width,r.stance);
assert.deepEqual(r.errors,[]);
}catch(e){console.error(width,String(e).slice(0,320),r.errors);await shot('error');process.exitCode=1}
finally{await page.close()}
}));
}finally{await browser.close();fs.writeFileSync(path.join(out,tag+'.json'),JSON.stringify(report,null,2)+'\n')}
})().catch(e=>{console.error(e);process.exitCode=1});
