'use strict';
module.exports = async function checkLightControls({send,ev,ok}) {
  for(const width of [320,390]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
    const result=await ev(`(()=>{
      const q=roleQa,s=q.fresh();s.depth=s.maxDepthEver=14;s.spirits.tide=2;
      s.formationPresets.push=s.formationPresets.farm=s.activeParty=['tide'];
      q.set(s);q.render();document.querySelector('[data-tab=battle]').click();
      const info=document.getElementById('enemy-matchup'),art=document.querySelector('.enemy-visuals');
      const fits=info.getBoundingClientRect().bottom<=art.getBoundingClientRect().top+1 &&
        info.scrollWidth<=info.clientWidth+1;
      document.querySelector('[data-tab=spirits]').click();q.open('tide');
      const el=document.querySelector('[data-wisp-light="tide"]');
      el.focus();return {text:info.textContent,options:[...el.options].map(o=>o.textContent),value:el.value,
        fits,hit:el.getBoundingClientRect().height,focus:document.activeElement===el};
    })()`);
    ok(result.text.includes('Weak to ● Pearl')&&result.text.includes('Resists ✦ Frost')&&result.text.includes('Mend +10% HP in 12s'),'readable matchup and timer');
    ok(result.fits&&result.hit>=44&&result.focus&&result.value==='Frost','readout and focusable selector fit at '+width);
    ok(result.options.length===2&&result.options[0].includes('20,000 K')&&result.options[1].includes('10,000 K'),'two named colour temperatures');
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'End',code:'End',windowsVirtualKeyCode:35});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'End',code:'End',windowsVirtualKeyCode:35});
    ok(await ev("roleQa.get().lightPresets.push.tide==='Pearl'"),'native keyboard selects Pearl');
    ok(await ev(`(()=>{roleQa.load();document.querySelector('[data-tab=spirits]').click();roleQa.open('tide');
      return document.querySelector('[data-wisp-light="tide"]').value==='Pearl';})()`),'saved choice displayed after reload');
    await ev('roleQa.close()');
  }
};
