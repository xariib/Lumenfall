'use strict';

module.exports = async function checkEnemyAbilityArt({send,ev,ok}) {
  await ev(`document.querySelector('[data-tab=battle]').click();
    window.seedEnemyFx=function(depth){
      const s=roleQa.fresh();s.depth=s.maxDepthEver=depth;
      roleQa.set(s);roleQa.render();window.fxClock=Date.now();
      roleQa.evaluate('state.enemyHp=state.enemyMaxHp/2');
    };
    window.stepEnemyFx=function(seconds,kind='live'){
      roleQa.evaluate('advanceAuthoritativeTime('+seconds+', '+JSON.stringify({kind,visual:kind==='live',clockStartMs:fxClock})+')');
      fxClock+=seconds*1000;
      roleQa.evaluate('renderEnemyMatchup('+fxClock+')');
    };
    window.readEnemyFx=function(){
      const art=document.getElementById('enemy-ability-art');
      const visible=Array.from(art.children).filter(el=>getComputedStyle(el).display!=='none');
      return {marks:visible.map(el=>el.getAttribute('class')).join(' '),
        animations:visible.map(el=>getComputedStyle(el).animationName),
        skill:document.getElementById('enemy-skill').textContent,
        fits:art.getBoundingClientRect().width>0 && art.closest('button')===document.getElementById('enemy-stage') &&
          getComputedStyle(art).pointerEvents==='none' && art.getAttribute('aria-hidden')==='true'};
    };`);
  for(const motion of ['no-preference','reduce']){
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:motion}]});
    async function check(action,marks,label){
      const view=await ev(action+';readEnemyFx()');
      ok(view.marks===marks && view.fits,label+' on '+motion);
      if(marks)ok(view.animations.every(name=>(name==='none')===(motion==='reduce')),label+' motion preference');
      return view.skill;
    }
    await check('seedEnemyFx(14);stepEnemyFx(11.9)','','Leech before Mend');
    ok((await check('stepEnemyFx(.1)','ability-heal','Mend resolves')).includes('Mend cast'),'Mend has a text equivalent');
    await check('stepEnemyFx(1)','','heal cue expires');
    await check('stepEnemyFx(11)','ability-heal','Mend repeats');
    await check("roleQa.evaluate('spawnEnemy(false)');stepEnemyFx(0)",'','same-Rift replacement has no stale Mend');
    await check("stepEnemyFx(12,'offline')",'','away Mend is silent');
    await check('seedEnemyFx(27);stepEnemyFx(12)','ability-dim','Dim begins');
    await check('stepEnemyFx(3.9)','ability-dim','Wisps still dimmed');
    await check('stepEnemyFx(.1)','','Dim ends');
    await check('seedEnemyFx(29);stepEnemyFx(16)','ability-shell','Shell closes');
    await check('roleQa.set(roleQa.get());roleQa.render()','ability-shell','restored active shield');
    ok((await check('stepEnemyFx(1)','ability-shell ability-heal','Carapace heals inside its shield')).includes('Immune'),'shielded heal has a text equivalent');
    await check('stepEnemyFx(1)','','shell opens');
    for(const depth of [6,11,20])await check('seedEnemyFx('+depth+');stepEnemyFx(0)','','no timed move at Rift '+depth);
  }
};
