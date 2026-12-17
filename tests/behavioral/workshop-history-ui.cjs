'use strict';
const assert = require('node:assert/strict');
const {tapInstalledControl} = require('../../scripts/lib/android-touch.cjs');

module.exports = async function({ev, check, send, records}) {
  for (const [width, scale] of [[390, 1], [320, 2]]) {
    await send('Emulation.setDeviceMetricsOverride', {width, height:844, deviceScaleFactor:1, mobile:true});
    await ev(`document.documentElement.style.fontSize='${scale*100}%';`);
    const observed = await ev('(' + function() {
      const el = s => document.querySelector(s);
      const visible = e => !!e && e.getBoundingClientRect().height>0 && getComputedStyle(e).visibility!=='hidden';
      const left = selector => ['left','start'].includes(getComputedStyle(el(selector)).textAlign);
      function tabIcons(container) {
        return Array.from(el(container).querySelectorAll('[role=tab]')).every(tab=>{
          const icon=tab.querySelector('svg[aria-hidden=true]'), label=tab.querySelector('span');
          return icon && icon.getBoundingClientRect().width===19 && label && label.textContent.trim() &&
            label.scrollWidth<=label.clientWidth+1 && tab.scrollWidth<=tab.clientWidth+1;
        });
      }
      function categoryArt(selector) {
        return Array.from(document.querySelectorAll(selector), group => {
          const id=group.getAttribute('data-card-details');
          const summary=group.querySelector('summary'), title=summary.querySelector('h3,h4');
          const cards=group.querySelector('.workshop-group-cards'), original=group.open;
          group.open=false;
          const closedPaint=getComputedStyle(summary).backgroundImage;
          const closed=closedPaint.includes('/workshop/'+id+'.webp') && !visible(cards) &&
            getComputedStyle(summary,'::after').content.includes('+');
          group.open=true;
          const style=getComputedStyle(summary), mark=getComputedStyle(summary,'::after');
          const titleBox=title.getBoundingClientRect(), header=summary.getBoundingClientRect();
          const markLeft=header.right-parseFloat(style.paddingRight)-parseFloat(mark.width);
          const opened=closedPaint===style.backgroundImage && visible(cards) &&
            getComputedStyle(group).backgroundImage.includes('gradient') && mark.content.includes('−');
          const fits=header.height>=44 && title.scrollWidth<=title.clientWidth+1 &&
            titleBox.right<=markLeft && titleBox.top>=header.top && titleBox.bottom<=header.bottom;
          group.open=original;
          return {id,closed,opened,fits};
        });
      }
      const s=uiRegression.fresh();
      s.depth=s.maxDepthEver=201;s.lumen=s.shards=1e9;s.spirits.ember=95;s.prisms=10;
      s.research.resonancereclaim=1;s.activeStudies=[{id:'guardmastery',slot:0,remainingSec:300,totalDurationSec:600,speedMult:1}];
      uiRegression.set(s);window.workshopHistoryStart(false);
      el('[data-tab=forge]').click();
      const art=categoryArt('#research-list .workshop-group');
      const rechargePaint=getComputedStyle(el('[data-card-details="swift-recharge"] summary')).backgroundImage;
      const group=el('#research-list .workshop-group');
      group.querySelector('summary').click();
      const forgeCloses=!group.open;
      clarityQA.render();
      const refreshed=el('#research-list .workshop-group');
      const retained=!refreshed.open && !visible(refreshed.querySelector('[data-forge-card]'));
      refreshed.querySelector('summary').click();
      const gate=el('[data-research=resonancereclaim]').textContent.trim();
      el('[data-queue=luminoustracking]').click();el('[data-queue=luminoustracking]').click();
      const forgeQueue=uiRegression.get().saveHistory.events.filter(e=>e.title==='Luminous Tracking · Forge queue').map(e=>e.detail).join(',')==='ON,OFF';
      el('[data-tab=research]').click();
      const slot='[data-running-study=guardmastery] ';
      const face=el(slot+'.study-speed-face'), bar=el(slot+'.study-bar-track');
      const f=face.getBoundingClientRect(), b=bar.getBoundingClientRect(), bolt=face.firstElementChild.getBoundingClientRect();
      const speedShape=Math.abs(f.top-b.top)<1 && Math.abs(f.bottom-b.bottom)<1 &&
        getComputedStyle(face).borderRadius===getComputedStyle(bar).borderRadius;
      const speedCentered=Math.abs(bolt.left+bolt.right-f.left-f.right)<1 && Math.abs(bolt.top+bolt.bottom-f.top-f.bottom)<1;
      const speedTarget=face.parentElement.offsetWidth>=44 && face.parentElement.offsetHeight>=44;
      const labText=left(slot+'.study-select strong') && left(slot+'.earned-effect') && left('.study-slot.locked-node .lock-note');
      el('[data-study-slot="0"]').click();
      const catalogueText=left('.study-catalogue .study-title') && left('.study-catalogue .study-meta');
      art.push(...categoryArt('.study-catalogue .workshop-group'));
      const labGroup=el('.study-catalogue .workshop-group');
      labGroup.querySelector('summary').click();
      const labCloses=!labGroup.open;
      labGroup.querySelector('summary').click();
      const cards=labGroup.querySelectorAll('.study-card');
      const gaps=Array.from(cards).slice(1).map((card,i)=>Math.round(card.getBoundingClientRect().top-cards[i].getBoundingClientRect().bottom));
      const labBack=el('[data-study-close]').getBoundingClientRect().right;
      el('[data-study=wispascend]').click();
      const modal=el('#study-start-confirmation');
      const cancel=modal.querySelector('[data-study-confirm-cancel]');
      const canCancel=visible(cancel) && getComputedStyle(cancel).borderTopStyle==='solid' && cancel.getBoundingClientRect().height>=44;
      const modalBack=window.lumenfallHandleBack() && !el('#study-start-confirmation') && !el('.study-catalogue').hidden;
      const pickerBack=window.lumenfallHandleBack() && el('.study-catalogue').hidden && document.activeElement===el('[data-study-slot="0"]');
      el('[data-study-speed-open="0"]').click();
      const speedPaint=getComputedStyle(el('.study-speed-editor .study-slider-controls summary')).backgroundImage;
      const speedBack=window.lumenfallHandleBack() && !visible(el('.study-speed-editor'));
      const help=el('.study-help');if(help.open)help.querySelector('summary').click();help.querySelector('summary').click();
      const marked=help.open && getComputedStyle(help.querySelector('summary'),'::after').content.includes('−');
      const detailArt=rechargePaint.includes('forge-rhythm.webp') && speedPaint.includes('lab-laboratory.webp') &&
        getComputedStyle(help.querySelector('summary')).backgroundImage.includes('journal.webp');
      el('[data-tab=ascend]').click();
      art.push(...categoryArt('#node-list .workshop-group'));
      const treeGroups=Array.from(document.querySelectorAll('#node-list .workshop-group'),group=>[
        group.querySelector('[data-tree-group]').textContent,
        ...Array.from(group.querySelectorAll('[data-tree-node]'),card=>card.dataset.treeNode)
      ]);
      const folded='[data-card-details="tree-recruitment"]';
      el(folded+' summary').click();
      const treeCloses=!el(folded).open && !visible(el('[data-node=bonds]')) && visible(el('[data-node=swift]'));
      el('[data-node=swift]').click();
      const treePurchase=uiRegression.get().nodes.swift===.5 && uiRegression.get().prisms<10 &&
        !el(folded).open && visible(el('[data-node=swift]'));
      el(folded+' summary').click();
      const treeReopens=visible(el('[data-node=bonds]'));
      el('[data-tab=deeds]').click();
      const deedsIcons=tabIcons('#deeds-sections');
      el('[data-tab=spirits]').click();
      const wispIcons=tabIcons('#wisp-sections'), card='[data-wisp-card=ember] ';
      const rosterText=left(card+'.hero-id .name') && left(card+'.hero-stats .mono') &&
        getComputedStyle(el(card+'.hero-stats')).justifyContent!=='center';
      const rosterOrder=el('.wisp-party-damage').nextElementSibling===el('#spirit-list');
      el('[data-wisp-details=ember]').click();
      const upgradeText=left(card+'.hero-id .name') && left(card+'.hero-ability') &&
        getComputedStyle(el(card+'.wisp-effect-pair')).justifyContent!=='center';
      const empowerCentered=getComputedStyle(el(card+'[data-empower]')).justifyContent==='center';
      const wispBack=el('[data-wisp-back]').getBoundingClientRect().right;
      el('[data-empower=ember]').click();window.lumenfallHandleBack();
      const roster=el('[data-wisp-details=ember]');
      el('#settings-btn').click();const times=el('.save-times').innerText;
      const close=el('#settings-close'), gear=el('#settings-btn');
      const closeSize=close.offsetWidth===gear.offsetWidth && close.offsetHeight===gear.offsetHeight &&
        close.querySelector('svg').getBoundingClientRect().width>=Math.min(40,parseFloat(getComputedStyle(gear).fontSize))-.5;
      const settingsScroll=el('.settings-scroll');settingsScroll.scrollTop=settingsScroll.scrollHeight;
      el('#save-history-btn').click();el('#history-metric').value='dps';el('#history-metric').dispatchEvent(new Event('change'));
      const graphFirst=settingsScroll.scrollTop===0 && el('#history-chart').getBoundingClientRect().top>=settingsScroll.getBoundingClientRect().top;
      const plot=el('#history-line').getAttribute('points'),entry=el('#history-events').textContent;
      const historyFits=el('#settings-history').scrollWidth<=el('#settings-history').clientWidth+1;
      const backToSettings=window.lumenfallHandleBack() && visible(el('#save-history-btn'));
      window.lumenfallHandleBack();
      return {forgeCloses,retained,forgeQueue,labCloses,gaps,gate,canCancel,modalBack,pickerBack,speedBack,marked,art,detailArt,
        treeGroups,treeCloses,treePurchase,treeReopens,
        labText,catalogueText,speedShape,speedCentered,speedTarget,deedsIcons,wispIcons,rosterText,rosterOrder,upgradeText,empowerCentered,closeSize,
        arrowDelta:Math.abs(labBack-wispBack),roster:roster.textContent,times,plot,entry,historyFits,graphFirst,backToSettings};
    }.toString() + ')()');
    for (const key of ['forgeCloses','retained','forgeQueue','labCloses','canCancel','modalBack','pickerBack','speedBack','marked','historyFits','graphFirst','backToSettings'])
      check(observed[key], key+' at '+width+'px '+JSON.stringify(observed));
    for (const key of ['labText','catalogueText','speedShape','speedCentered','speedTarget','deedsIcons','wispIcons','rosterText','rosterOrder','upgradeText','empowerCentered','closeSize'])
      check(observed[key],key+' at '+width+'px');
    check(observed.gaps.length>1 && observed.gaps.every(x=>x===10),'even research spacing '+JSON.stringify(observed.gaps));
    check(observed.gate==='Continues at Rift 350','single accurate rank requirement');
    const expected=['forge-core','forge-boss-craft','forge-rhythm','forge-resources','forge-resonance','forge-enhancements',
      'lab-foundations','lab-wisp-fundamentals','lab-laboratory','lab-expedition','lab-refinement',
      'tree-prism-paths','tree-new-beginnings','tree-recruitment','tree-automation'];
    check(observed.art.map(a=>a.id).join()===expected.join(),'all Forge, Lab and Tree categories have artwork coverage');
    assert.deepEqual(observed.treeGroups,[
      ['Prism paths','swift','swiftcharter','frontier','stardust'],
      ['New beginnings','lumenmemory','rosterrecall','chargememory','supportmemory','phasememory','riftstep'],
      ['Recruitment','bonds','veteranrecruits','gentlegrowth','benchmentor','invitations'],
      ['Automation','echo','empowerbatch','wallwisdom','recruitreserve']
    ]);
    check(observed.treeCloses && observed.treeReopens,'fold and reopen Recruitment independently at '+width+'px');
    check(observed.treePurchase,'a Swift purchase preserves folded Recruitment at '+width+'px');
    for (const a of observed.art) check(a.closed && a.opened && a.fits,'category painting and label at '+width+'px '+JSON.stringify(a));
    check(observed.detailArt,'the smaller Forge and Lab disclosures have task-specific art');
    check(observed.arrowDelta<=1 && observed.roster==='Upgrades','matching right-hand arrows and Upgrades action');
    check(/Active play/.test(observed.times) && /AFK time/.test(observed.times) && /Save age/.test(observed.times),'three time measures');
    check(observed.plot && /Party base DPS/.test(observed.entry) && /Empower/.test(observed.entry),'real purchase in graph and log');
    records.push({width,scale,gaps:observed.gaps,arrowDelta:observed.arrowDelta});
  }

  const page={evaluate:ev}, transform={scale:1,x:0,y:0};
  const workshop='nav.tabbar [data-tab="workshop"]', lab='#workshop-head [data-tab="research"]';
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  async function touch({x,y}) {
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  // Return from dispatch before the OS delivers its single native tap.
  let pendingTouch,dispatches=0;
  await tapInstalledControl(page,transform,workshop,point=>{
    dispatches++;
    pendingTouch=new Promise(resolve=>setTimeout(resolve,750)).then(()=>touch(point));
  });
  await pendingTouch;
  await tapInstalledControl(page,transform,lab,touch);
  check(dispatches===1 && await ev("document.querySelector('#tab-research').classList.contains('active')"),
    'one delayed trusted Workshop tap still opens Labs');
  const wrongPoint=await ev(`(()=>{const r=document.querySelector('nav [data-tab="deeds"]').getBoundingClientRect();
    return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
  await assert.rejects(tapInstalledControl(page,transform,workshop,()=>touch(wrongPoint)),/Trusted native pointer/);
  check(await ev("document.querySelector('#tab-deeds').classList.contains('active')"),
    'a trusted tap on a different menu fails the intended Workshop check');
  await tapInstalledControl(page,transform,'nav.tabbar [data-tab="battle"]',touch);
  check(await ev(`getComputedStyle(document.querySelector('nav [data-tab="battle"]'),'::after').height==='4px'`),
    'appearance checks see the settled Rift indicator after native navigation');
};
