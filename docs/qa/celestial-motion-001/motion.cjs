'use strict';
// Developer tool only. Run with gsap@3.15.1 available to Node. No runtime ticker.
const {gsap}=require('gsap');
const fs=require('node:fs');
const motions={
 // seconds, peak [x, y, angle, scaleX, scaleY], easing
 ember:[1.55,[-.6,-2,-5,.93,1.08],'sine.inOut'],
 tide:[2.35,[1.4,-1,9,1.04,.98],'sine.inOut'],
 stone:[3.4,[0,.8,-2,1.045,.94],'power2.inOut'],
 gale:[1.7,[1.5,-1.7,-10,1.05,1],'power1.out'],
 thorn:[2.7,[-1.2,-1,-7,1,1.05],'sine.inOut'],
 void:[3.1,[0,-1.3,15,.93,.93],'power1.inOut'],
 aurora:[2.5,[1,-2.1,5,1.06,1.04],'sine.out'],
 titan:[3.9,[0,-1.6,0,1.06,1.06],'power3.inOut']
};
const fmt=v=>Math.round(v*1000)/1000;
const rules=[];
for(const [id,[seconds,[x,y,r,sx,sy],ease]] of Object.entries(motions)){
 const pose={x:0,y:0,r:0,sx:1,sy:1};
 const tween=gsap.to(pose,{x,y,r,sx,sy,ease,duration:1,paused:true});
 rules.push('@keyframes sky-'+id+'{');
 for(const time of [.25,.5,.75,1]){
  tween.progress(time);
  rules.push('  '+time*100+'%{transform:translate('+fmt(pose.x)+'px,'+fmt(pose.y)+'px) rotate('+fmt(pose.r)+'deg) scale('+fmt(pose.sx)+','+fmt(pose.sy)+')}');
 }
 tween.kill();rules.push('}');
 rules.push('.stage[data-motion=on] .rift-wisp[data-rift-wisp='+id+']:not(.is-attacking) .wisp-portrait{animation:sky-'+id+' '+seconds+'s linear infinite alternate}');
}
gsap.ticker.sleep();
const output=rules.join('\n');
if(process.argv.includes('--check')){
 if(!fs.readFileSync('index.html','utf8').replace(/\r/g,'').includes(output))throw Error('Motion samples differ');
}else console.log(output);
