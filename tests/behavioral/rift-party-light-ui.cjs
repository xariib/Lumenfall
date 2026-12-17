'use strict';
module.exports = async function checkRiftPartyLights({send,ev,ok,colors,marks}) {
  const boss={ember:['Cinder','Neutral'],tide:['Frost','Strong'],stone:['Pearl','Neutral'],void:['Pearl','Neutral'],aurora:['Pearl','Neutral']};
  const leech={ember:['Cinder','Neutral'],tide:['Pearl','Strong'],stone:['Pearl','Strong'],void:['Pearl','Strong'],aurora:['Pearl','Strong']};
  const factors={Strong:'1.4×',Weak:'0.8×',Neutral:'1×'};
  async function checkParty(expected,scenario) {
    const cards=await ev(`Array.from(document.querySelectorAll('[data-rift-wisp]'),card=>{
      const slot=card.querySelector('.rift-wisp-light'),id=card.dataset.riftWisp;
      if(!slot||!slot.firstElementChild)return {id};
      const range=document.createRange();range.selectNodeContents(slot);
      const text=range.getBoundingClientRect(),box=card.getBoundingClientRect(),power=card.querySelector('.rift-wisp-power').getBoundingClientRect();
      return {id,text:slot.textContent,named:slot.querySelector('.rift-light-name').offsetWidth>0,tall:innerHeight>=690,
        spoken:slot.getAttribute('aria-label'),color:getComputedStyle(slot.firstElementChild).color,
        fits:text.width>0&&text.height>0&&text.left>=box.left-.5&&text.right<=box.right+.5&&text.top>=power.bottom-2&&text.bottom<=box.bottom+1};
    })`);
    ok(cards.map(c=>c.id).sort().join()===Object.keys(expected).sort().join(),scenario+' shows exactly the active Wisps');
    for(const card of cards) {
      const [light,matchup]=expected[card.id];
      ok(card.text===marks[light]+' '+factors[matchup]+light&&card.color===colors[light],scenario+' visible light and matchup for '+card.id);
      ok(card.named===card.tall,scenario+' light name on taller phones for '+card.id);
      ok(card.spoken===light+' light, '+matchup.toLowerCase()+' against this enemy, '+factors[matchup]+' damage',scenario+' accessible light and factor for '+card.id);
      ok(card.fits,scenario+' light fits inside the card below DPS for '+card.id);
    }
  }
  for(const [width,height,scale] of [[320,520,200],[390,844,100],[520,320,100]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await ev(`(()=>{
      const s=roleQa.fresh(),ids=['ember','tide','stone','void','aurora'];s.depth=20;s.maxDepthEver=201;
      ids.forEach(id=>s.spirits[id]=2);s.activeParty=s.formationPresets.push=s.formationPresets.farm=ids;
      s.activeFormationPreset='push';s.lightPresets.farm.manual={tide:true};roleQa.set(s);roleQa.render();
      document.documentElement.style.fontSize='${scale}%';document.querySelector('[data-tab=battle]').click();
      window.partyLightCard=document.querySelector('[data-rift-wisp=tide]');
    })()`);
    await checkParty(boss,'Rift 20 boss at '+width);
    ok(await ev("roleQa.evaluate('selectFarmDepth(14)')"),'enter cleared Rift 14');
    await checkParty(leech,'Rift 14 Leech');
    ok(await ev("roleQa.evaluate(\"applyFormationPreset('farm')\")"),'select Farm loadout');
    const farm={...leech,tide:['Frost','Weak']};
    await checkParty(farm,'Farm preset with the same five Wisps');
    ok(await ev("partyLightCard===document.querySelector('[data-rift-wisp=tide]')"),'enemy and light changes retain the combat card');
    ok(await ev(`(()=>{const mark=partyLightCard.querySelector('.light-mark'),bar=partyLightCard.querySelector('.rift-charge'),before=JSON.stringify(roleQa.get());
      roleQa.rift();return mark===partyLightCard.querySelector('.light-mark')&&bar===partyLightCard.querySelector('.rift-charge')&&JSON.stringify(roleQa.get())===before;})()`),'steady observation retains the mark, charge bar and game state');
    await ev(`document.querySelector('[data-tab=spirits]').click();roleQa.open('stone');
      document.querySelector('[data-wisp-light=stone][value=Amber]').click();roleQa.close();document.querySelector('[data-tab=battle]').click();`);
    const changed={...farm,stone:['Amber','Neutral']};
    await checkParty(changed,'new Stone light');
    await ev('roleQa.load()');await checkParty(changed,'saved loadout');
    await ev("roleQa.evaluate(\"toggleActive('stone')\")");
    const benched={...changed};delete benched.stone;
    await checkParty(benched,'Stone benched');
    ok(await ev("roleQa.evaluate('selectFarmDepth(9)')"),'revisit an early Rift');
    const neutral=Object.fromEntries(Object.entries(benched).map(([id,[light]])=>[id,[light,'Neutral']]));
    await checkParty(neutral,'early Rift after unlock');
    await ev('roleQa.evaluate("state.spirits.tide=0");roleQa.rift()');
    ok(await ev(`(()=>{const card=document.querySelector('[data-rift-wisp=tide]'),slot=card.querySelector('.rift-wisp-light');
      return card.querySelector('.rift-wisp-state').textContent==='Lv 0'&&slot.textContent==='✦ —Frost'&&slot.getAttribute('aria-label')==='Frost light, unpowered';})()`),'zero-power Wisp retains its light without claiming damage');
    await ev('roleQa.set(roleQa.fresh());roleQa.render()');
    ok(await ev("!Array.from(document.querySelectorAll('.rift-wisp-light')).some(n=>n.getClientRects().length)"),'fresh game hides party lights');
  }
};
