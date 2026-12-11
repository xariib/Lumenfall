'use strict';
module.exports = async function({ev, check, send, records}) {
  for (const [width, scale] of [[390, 1], [320, 2]]) {
    await send('Emulation.setDeviceMetricsOverride', {width, height:844, deviceScaleFactor:1, mobile:true});
    await ev(`document.documentElement.style.fontSize='${scale*100}%';`);
    const observed = await ev('(' + function() {
      const el = s => document.querySelector(s);
      const visible = e => !!e && e.getBoundingClientRect().height>0 && getComputedStyle(e).visibility!=='hidden';
      const s=uiRegression.fresh();
      s.depth=s.maxDepthEver=201;s.lumen=s.shards=1e9;s.spirits.ember=95;
      s.research.resonancereclaim=1;s.activeStudies=[{id:'guardmastery',slot:0,remainingSec:300,totalDurationSec:600,speedMult:1}];
      uiRegression.set(s);window.workshopHistoryStart(false);
      el('[data-tab=forge]').click();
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
      el('[data-tab=research]').click();el('[data-study-slot="0"]').click();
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
      const speedBack=window.lumenfallHandleBack() && !visible(el('.study-speed-editor'));
      const help=el('.study-help');if(help.open)help.querySelector('summary').click();help.querySelector('summary').click();
      const marked=help.open && getComputedStyle(help.querySelector('summary'),'::after').content.includes('−');
      el('[data-tab=spirits]').click();el('[data-wisp-details=ember]').click();
      const wispBack=el('[data-wisp-back]').getBoundingClientRect().right;
      el('[data-empower=ember]').click();window.lumenfallHandleBack();
      const roster=el('[data-wisp-details=ember]');
      el('#settings-btn').click();const times=el('.save-times').innerText;
      const settingsScroll=el('.settings-scroll');settingsScroll.scrollTop=settingsScroll.scrollHeight;
      el('#save-history-btn').click();el('#history-metric').value='dps';el('#history-metric').dispatchEvent(new Event('change'));
      const graphFirst=settingsScroll.scrollTop===0 && el('#history-chart').getBoundingClientRect().top>=settingsScroll.getBoundingClientRect().top;
      const plot=el('#history-line').getAttribute('points'),entry=el('#history-events').textContent;
      const historyFits=el('#settings-history').scrollWidth<=el('#settings-history').clientWidth+1;
      const backToSettings=window.lumenfallHandleBack() && visible(el('#save-history-btn'));
      window.lumenfallHandleBack();
      return {forgeCloses,retained,forgeQueue,labCloses,gaps,gate,canCancel,modalBack,pickerBack,speedBack,marked,
        arrowDelta:Math.abs(labBack-wispBack),roster:roster.textContent,times,plot,entry,historyFits,graphFirst,backToSettings};
    }.toString() + ')()');
    for (const key of ['forgeCloses','retained','forgeQueue','labCloses','canCancel','modalBack','pickerBack','speedBack','marked','historyFits','graphFirst','backToSettings'])
      check(observed[key], key+' at '+width+'px '+JSON.stringify(observed));
    check(observed.gaps.length>1 && observed.gaps.every(x=>x===10),'even research spacing '+JSON.stringify(observed.gaps));
    check(observed.gate==='Continues at Rift 350','single accurate rank requirement');
    check(observed.arrowDelta<=1 && observed.roster==='Upgrades','matching right-hand arrows and Upgrades action');
    check(/Active play/.test(observed.times) && /AFK time/.test(observed.times) && /Save age/.test(observed.times),'three time measures');
    check(observed.plot && /Party base DPS/.test(observed.entry) && /Empower/.test(observed.entry),'real purchase in graph and log');
    records.push({width,scale,gaps:observed.gaps,arrowDelta:observed.arrowDelta});
  }
};
