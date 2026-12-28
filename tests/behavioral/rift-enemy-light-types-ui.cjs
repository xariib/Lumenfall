'use strict';
module.exports = async function checkLightControls({send,ev,ok}) {
  const colors={Cinder:'rgb(255, 136, 128)',Amber:'rgb(255, 182, 104)',Pearl:'rgb(255, 250, 243)',Frost:'rgb(163, 216, 255)'};
  const marks={Cinder:'▲',Amber:'◆',Pearl:'●',Frost:'✦'};
  const checked='document.querySelector(\'[data-wisp-light="tide"]:checked\').value';
  for(const width of [320,390]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:700,deviceScaleFactor:1,mobile:true});
    for(const [depth,weak,resist] of [[11,'Cinder','Pearl'],[19,'Amber','Cinder'],[20,'Frost','Amber'],[14,'Pearl','Frost']]) {
      const readout=await ev(`(()=>{
        const q=roleQa,s=q.fresh();s.questDay=q.evaluate('todayStr()');s.depth=s.maxDepthEver=${depth};s.spirits.tide=2;s.spirits.stone=s.spirits.ember=1;
        s.formationPresets.push=s.formationPresets.farm=s.activeParty=['tide'];
        q.set(s);q.render();document.querySelector('[data-tab=battle]').click();
        const info=document.getElementById('enemy-matchup'),art=document.querySelector('.enemy-visuals');
        return {parts:[...info.querySelectorAll('.light-relation')].map(el=>{
          const light=el.querySelector('.damage-light'),mark=light.querySelector('.light-mark');
          return [el.textContent,getComputedStyle(light).color,getComputedStyle(mark).color];
        }),skill:document.getElementById('enemy-skill').innerText,visible:!info.hidden,
          fits:info.getBoundingClientRect().bottom<=art.getBoundingClientRect().top+1 && info.scrollWidth<=info.clientWidth+1};
      })()`);
      ok(readout.visible&&readout.fits,'matchup fits above enemy at Rift '+depth+' on '+width);
      const expected=['Weak to '+marks[weak]+' '+weak+' 1.4×','Resists '+marks[resist]+' '+resist+' 0.8×'];
      ok(readout.parts.map(p=>p[0]).join('|')===expected.join('|'),'two damage factors at Rift '+depth);
      ok(readout.parts.every((p,i)=>p[1]===colors[[weak,resist][i]]&&p[2]===p[1]),'colored Rift names and marks at '+depth);
      if(depth===14)ok(readout.skill==='Mend +10% HP in 12s','Leech countdown remains visible');
    }

    await ev("document.querySelector('[data-tab=spirits]').click()");
    for(const [id,names] of [['ember',['Cinder','Amber']],['stone',['Amber','Pearl']],['tide',['Frost','Pearl']]]) {
      const result=await ev(`(()=>{
        roleQa.open('${id}');
        const inputs=[...document.querySelectorAll('[data-wisp-light="${id}"]')];
        return inputs.map(radio=>{
          const label=radio.labels[0],mark=label.querySelector('.light-mark'),rect=label.getBoundingClientRect();
          return {name:label.textContent,markColor:getComputedStyle(mark).color,decorative:mark.getAttribute('aria-hidden'),
            checked:radio.checked,selected:label.classList.contains('selected'),border:getComputedStyle(label).borderColor,
            fit:rect.height>=44&&rect.left>=0&&rect.right<=innerWidth};
        });
      })()`);
      ok(result.length===2&&result.every((r,i)=>r.name===marks[names[i]]+' '+names[i]),id+' shows just the two symbols and names');
      ok(result.every((r,i)=>r.markColor===colors[names[i]]&&r.decorative==='true'&&r.fit),id+' colored symbols and touch targets fit');
      const active=names[0];
      ok(result.every((r,i)=>r.checked===(names[i]===active)&&r.selected===r.checked),id+' correct manual choice highlighted');
      ok(result.find(r=>r.checked).border===colors[active],id+' active outline matches light');
      ok(await ev("!document.querySelector('[data-light-auto]')"),id+' offers no automatic match');
      if(id!=='tide')await ev('roleQa.close()');
    }
    const legend="document.querySelector('[data-light-for=tide] legend').textContent";
    ok(await ev(legend)==='Damage light · Frost 0.8×','names the active light and multiplier');
    await ev("roleQa.evaluate('state.depth=20');roleQa.readout()");
    ok(await ev(checked)==='Frost'&&await ev(legend)==='Damage light · Frost 1.4×','open panel updates with the target');
    await ev("roleQa.evaluate('state.depth=14');roleQa.readout();document.querySelector('[data-wisp-light=tide]:checked').focus()");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    ok(await ev("roleQa.get().lightPresets.push.tide==='Pearl'"),'native keyboard selects Pearl');
    await ev('roleQa.render()');
    ok(await ev("document.activeElement.matches('[data-wisp-light=tide][value=Pearl]:checked')"),'exact focused radio survives a redraw');
    await ev("roleQa.load();document.querySelector('[data-tab=spirits]').click();roleQa.open('tide')");
    ok(await ev(checked)==='Pearl'&&await ev("!document.querySelector('[data-light-auto=tide]')"),'saved manual choice displayed after reload');
    await ev("roleQa.evaluate('resetLiveClock()');window.roleRunIntervals=true");
    const point=await ev(`(()=>{const label=document.querySelector('[data-wisp-light=tide][value=Frost]').labels[0];
      label.scrollIntoView({block:'center'});const r=label.getBoundingClientRect();return {x:r.right-8,y:r.top+r.height/2};})()`);
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    ok(await ev(checked)==='Frost'&&await ev("!roleQa.get().lightPresets.push.tide"),'tapping the label during live combat restores the signature light');
    await ev("window.roleRunIntervals=false;roleQa.evaluate('state.depth=14');roleQa.readout()");
    ok(await ev(checked)==='Frost'&&await ev(legend)==='Damage light · Frost 0.8×','live manual light stays fixed at a resisted target');
    await ev(`roleQa.evaluate("persistenceBlocked=true");
      try{document.querySelector('[data-wisp-light=tide][value=Pearl]').click();}
      finally{roleQa.evaluate("persistenceBlocked=false");}`);
    ok(await ev(checked)==='Frost','rejected selection restores the saved radio');
    await ev("document.querySelector('[data-wisp-light=tide][value=Pearl]').click()");
    ok(await ev(checked)==='Pearl'&&await ev(legend)==='Damage light · Pearl 1.4×','manual change restores weakness immediately');
    await ev('roleQa.close()');
    ok(await ev(`(()=>{const s=roleQa.fresh();s.depth=s.maxDepthEver=10;s.spirits.tide=2;roleQa.set(s);roleQa.render();
      const info=document.getElementById('enemy-matchup');
      return info.hidden&&info.textContent===''&&!document.querySelector('[data-wisp-light]');})()`),'no light controls or stale attack description before unlock');
  }
  await require('./rift-party-light-ui.cjs')({send,ev,ok,colors,marks});
  await require('./rift-enemy-ability-fx-ui.cjs')({send,ev,ok});
};
