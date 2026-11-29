/* P1-04 only. Injected by the existing behavioral harness, never shipped. */
window.runRiftLayoutQa = async function(bridge, ctx, assert){
  var q = function(s){ return document.querySelector(s); };
  var rect = function(s){ return q(s).getBoundingClientRect(); };
  var params = new URLSearchParams(location.search);
  assert(innerWidth===Number(params.get('width')) && innerHeight===Number(params.get('height')), 'exact CSS viewport');
  document.documentElement.style.setProperty('--safe-top',params.get('safeTop')+'px');
  document.documentElement.style.setProperty('--safe-bottom',params.get('safeBottom')+'px');
  // Isolate the settled Rift, not startup/tutorial presentation or cosmetic motion.
  document.querySelectorAll('.overlay,#startup-intro').forEach(function(el){ el.style.display='none'; });
  var style=document.createElement('style');
  style.textContent='*,*::before,*::after{animation:none!important;transition:none!important;}';
  document.head.appendChild(style);
  bridge.renderLayout();
  await document.fonts.ready;
  var initial = bridge.getState(), hudHeight = rect('.hud').height;
  var visible = function(selector){
    var r=rect(selector), el=q(selector);
    assert(r.width>0 && r.height>0 && r.top>=0 && r.bottom<=innerHeight+1 && r.left>=0 && r.right<=innerWidth+1, selector+' within viewport');
    assert(getComputedStyle(el).visibility!=='hidden' && getComputedStyle(el).display!=='none',selector+' visible');
    return r;
  };
  var minimum=Infinity, walletColumns;
  var walletNames=['Lumen','Shards','Motes','Prisms','Comets','Sigils'];
  function checkWallets(rawValue){
    var hud=visible('.hud'),rows=[];
    var chips=Array.from(document.querySelectorAll('.hud .chip'));
    assert(chips.length===walletNames.length,'six currency wallets');
    function contains(outer,inner){
      return inner.width>0 && inner.height>0 && inner.left>=outer.left-1 && inner.right<=outer.right+1 && inner.top>=outer.top-1 && inner.bottom<=outer.bottom+1;
    }
    chips.forEach(function(chip,i){
      var bounds=chip.getBoundingClientRect(),icon=chip.querySelector('.glyph-icon'),name=chip.querySelector('.lbl'),amount=chip.querySelector('.val');
      var glyph=icon.getBoundingClientRect(),label=name.getBoundingClientRect(),value=amount.getBoundingClientRect();
      assert(name.textContent===walletNames[i] && amount.textContent.length>0,'currency name and amount in reading order');
      assert(contains(hud,bounds) && contains(bounds,glyph) && glyph.width>=11 && glyph.height>=11,'currency chip and icon fully visible');
      assert(contains(bounds,label) && contains(bounds,value) && glyph.right<=label.left+1 &&
        (label.right<=value.left+1 || label.bottom<=value.top+1),'currency icon, name and amount fit without overlap');
      [name,amount].forEach(function(el){
        var css=getComputedStyle(el),ink=document.createRange();ink.selectNodeContents(el);
        assert(!el.closest('[hidden],[aria-hidden="true"]') && css.visibility==='visible' && Number(css.opacity)>0 &&
          css.clip==='auto' && css.clipPath==='none','currency text visible to players and assistive technology');
        assert(parseFloat(css.fontSize)>=(el===name?12:13) && el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1 &&
          Array.from(ink.getClientRects()).every(function(r){return contains(bounds,r);}), 'full currency text fits at the readable phone size');
        if(rawValue && el===amount) assert(ink.toString()===rawValue,'complete localized balance preserved');
      });
      var row=rows[rows.length-1];
      if(!row || Math.abs(row[0].top-bounds.top)>1){
        if(row)assert(row.every(function(previous){return previous.bottom<=bounds.top+1;}),'currency rows never overlap');
        row=[];rows.push(row);
      }
      if(row.length)assert(row[row.length-1].right<=bounds.left+1,'currency columns never overlap');
      row.push(bounds);
    });
    var columns=rows[0].length;
    var aligned=rows.every(function(row){
      return row.length===columns && row.every(function(cell,i){
        return Math.abs(cell.left-rows[0][i].left)<1 && Math.abs(cell.right-rows[0][i].right)<1;
      });
    });
    assert((columns===2 || columns===3) && aligned,'six wallets align in complete responsive columns');
    if(walletColumns===undefined)walletColumns=columns;
    assert(columns===walletColumns,'changing balances preserves the wallet grid');
    if(!rawValue)assert(Math.abs(hud.height-hudHeight)<1,'ordinary balances keep a stable HUD height');
  }
  function check(mode,rawValue){
    assert(q('main').classList.contains('rift-scroll-locked'),'Rift scroll lock class');
    assert(getComputedStyle(q('main')).overflowY==='hidden','Rift overflow locked');
    assert(getComputedStyle(q('#tab-battle')).touchAction==='pan-x','Rift touch pan remains locked');
    assert(document.documentElement.scrollHeight<=innerHeight+1 && document.body.scrollHeight<=innerHeight+1,'no document vertical overflow');
    assert(q('main').scrollHeight<=q('main').clientHeight+1,'no clipped/overflowing Rift content');
    checkWallets(rawValue);
    assert(q('#hp-text').scrollWidth<=q('#hp-text').clientWidth,'HP text fits without clipping');
    var enemy=visible('#enemy-stage');
    assert(document.elementFromPoint(enemy.x+enemy.width/2,enemy.y+enemy.height/2).closest('#enemy-stage'),'Guardian Tap is not covered');
    minimum=Math.min(minimum,enemy.height);
    assert(enemy.height>=120,'Guardian Tap region at least 120px; got '+enemy.height);
    ['#hp-text','#enemy-name','#depth-label'].forEach(function(s){
      visible(s);assert(parseFloat(getComputedStyle(q(s)).fontSize)>=10,s+' legible size');
    });
    assert(!q('#rift-guidance-slot,#rift-objective,#rift-hints-toggle,#rift-guidance-toggle,#rift-hint-overlay'),'Rift hint controls removed');
    assert(rect('#rift-farm-btn').left<rect('#rift-push-btn').left,'Farm precedes Push visually');
    ['#rift-push-btn','#rift-farm-btn','#settings-btn'].forEach(function(s){
      var r=visible(s);assert(r.height>=44 && r.width>=44,s+' 44px touch target');
    });
    assert(!q('#rift-details-btn') && !q('#rift-details'),'Rift Details removed');
    assert(!q('#rift-study-status'),'obsolete Rift Study control removed');
    ['#buff-indicator'].forEach(function(s){var r=visible(s);assert(r.bottom<=rect('nav.tabbar').top && q(s).scrollWidth<=q(s).clientWidth,s+' status readable on Rift');});
    var tabs=Array.from(document.querySelectorAll('nav.tabbar button'));
    assert(tabs.length===5,'five visible main destinations');
    tabs.forEach(function(el,index){
      var r=visible('[data-tab="'+el.dataset.tab+'"]');
      assert(r.height>=44 && r.width>=44,'navigation 44px touch target');
      if(index) assert(tabs[index-1].getBoundingClientRect().right<=r.left+1,'navigation does not overlap');
      assert(el.querySelector('.lb').scrollWidth<=el.clientWidth,'navigation text is not clipped');
    });
    var nav=visible('nav.tabbar');
    assert(rect('.stage').bottom<=nav.top+1,'stage clear of navigation');
    q('main').scrollTop=100;window.scrollTo(0,100);
    assert(q('main').scrollTop===0 && scrollY===0,'programmatic vertical drift blocked');
    bridge.toast('First notification');bridge.toast('Save data needs recovery — Reset or restore a valid backup before progress can be saved.');
    var toast=visible('#toast');
    assert(toast.bottom<=nav.top-4,'toast clear of navigation and safe area');
    assert(toast.top>=rect('.hp-wrap').bottom,'toast clear of HP and Guardian Tap');
    assert(document.querySelectorAll('.toast.show').length===1,'notifications coalesce into one toast');
    assert(q('#rift-'+mode+'-btn').classList.contains('active'),mode+' selected');
  }
  if(ctx.scenario==='self-test-layout-collapse') q('#enemy-stage').style.cssText='min-height:0!important;flex:0!important;height:0!important;';
  check('push');
  // Long localized values can wrap inside their chip while the same six positions and combat controls stay usable.
  var localized='123.456.789.012.345.678,90';
  document.querySelectorAll('.hud .val').forEach(function(el){el.textContent=localized;});
  check('push',localized);
  bridge.renderLayout();check('push');
  if(ctx.scenario!=='layout-fresh'){
    assert(initial.activeParty.length===5,'full Active party fixture');
    assert(initial.buffUntil>Date.now(),'active buff fixture');
    var activeBonds=bridge.riftStatus.active();
    assert(activeBonds.length>0 && q('#bond-summary').textContent===activeBonds.map(function(bond){return bond.name.replace(' Bond','');}).join(' · ') && q('#bond-summary').getAttribute('aria-label')==='Active Bonds: '+activeBonds.map(function(bond){return bond.name;}).join(', '),'preserved active Formation Bond metadata');
    assert(!q('#bond-summary').getClientRects().length&&q('#bond-summary').getAttribute('aria-hidden')==='true','Formation names remain absent from Rift and accessibility tree');
    if(ctx.scenario==='layout-boss') assert(q('#enemy-glyph').classList.contains('boss'),'boss fixture');
    // Freeze ambient ticks while allowing actual input/save transactions, as
    // the existing paid Lab input fixtures do.
    bridge.labMotes.input(function(){q('#rift-farm-btn').click();});
    assert(!q('#farm-picker-overlay'),'Farm enters directly without a selection dialog');
    ['#rift-back-one','#rift-forward-one'].forEach(function(selector){
      var r=q(selector).getBoundingClientRect();
      assert(r.width>=44&&r.height>=44,'direct Rift navigation has a 44px touch target: '+selector);
    });
    check('farm');
    bridge.labMotes.input(function(){q('#rift-push-btn').click();});check('push');
    assert(bridge.getState().depth===initial.depth,'Push depth restored after Farm');
  } else assert(q('#rift-farm-btn').disabled,'fresh Farm remains unavailable');
  assert(!q('#rift-details-btn') && !q('#rift-details'),'no obsolete Details controls/dialog');
  // Actual generated purchase markup: shared inline icons stay proportional in both Lab and Ascend.
  ['spirits','ascend'].forEach(function(tab){
    q('[data-tab="'+tab+'"]').click();
    if(tab==='spirits'){
      var progressions=Array.from(document.querySelectorAll('#tab-spirits [data-wisp-progression]'));
      assert(progressions.length>0,'all Wisp upgrades remain reachable');
      var total=0;
      progressions.forEach(function(p){
        var id=p.dataset.wispProgression;bridge.openWisp(id);
        p=q('[data-wisp-progression="'+id+'"]');
        assert(p.tagName==='SECTION'&&p.getClientRects().length&&!p.querySelector('summary'),'flat Wisp upgrades visible for icon/layout inspection');
        Array.from(p.closest('[data-wisp-card]').querySelectorAll('.cost-icon')).forEach(function(el){var r=el.getBoundingClientRect();assert(r.width>0&&r.width<=16&&r.height<=16,'spirits nested icon sizing');total++;});
      });
      assert(total>0,'spirits cost icons exist');bridge.closeWisp();return;
    }else assert(!document.querySelector('#tab-'+tab+' details.wisp-progression'),'Tree has no Wisp progression disclosure');
    var icons=Array.from(document.querySelectorAll('#tab-'+tab+' .cost-icon'));
    assert(icons.length>0,tab+' cost icons exist');
    icons.forEach(function(el){var r=el.getBoundingClientRect();assert(r.width>0 && r.width<=16 && r.height<=16,tab+' nested icon sizing');});
  });
  ['forge','research'].forEach(function(view){
    q('[data-tab="'+view+'"]').click();
    if(view==='research'){
      var slots=visible('[data-lab-slot="0"] .study-slot-number');
      assert(slots.top>=0 && slots.bottom<rect('nav.tabbar').top,'Study slot status is visible on Lab arrival');
      var choose=q('[data-study-slot]');
      if(choose) assert(choose.getBoundingClientRect().height>=44,'Study choice shortcut has a practical target');
      assert(q('#study-list').scrollWidth<=q('#study-list').clientWidth+1,'Lab Study content does not overflow horizontally');
      Array.from(document.querySelectorAll('[data-study-speed-open]')).map(function(el){return el.dataset.studySpeedOpen;}).forEach(function(slot){
        var open=q('[data-study-speed-open="'+slot+'"]');
        var wasOpen=open.getAttribute('aria-expanded')==='true';
        if(!wasOpen)open.click();
        open=q('[data-study-speed-open="'+slot+'"]');
        var panel=q('#'+open.getAttribute('aria-controls'));
        assert(!panel.hidden&&open.getAttribute('aria-expanded')==='true','Speed Up opens its own editor');
        assert(panel.querySelector('[data-study-mult-preset]').getBoundingClientRect().height>=44,'Speed preset has a practical target');
        Array.from(panel.querySelectorAll('.cost-icon')).forEach(function(el){var r=el.getBoundingClientRect();assert(r.width>0&&r.width<=16&&r.height<=16,'speed price icon sizing');});
        if(!wasOpen)open.click();
      });
      if(choose)q('[data-study-slot="'+choose.dataset.studySlot+'"]').click();
    }
    var icons=Array.from(document.querySelectorAll('#tab-'+view+' .cost-icon')).filter(function(el){return el.getClientRects().length;});
    assert(icons.length>0,'research '+view+' cost icons exist');
    icons.forEach(function(el){var r=el.getBoundingClientRect();assert(r.width>0 && r.width<=16 && r.height<=16,'research '+view+' nested icon sizing');});
    assert(!q('main').classList.contains('rift-scroll-locked') && getComputedStyle(q('main')).overflowY==='auto',view+' main scroll enabled');
    var last=Array.from(document.querySelectorAll('#tab-'+view+' button:not(:disabled),#tab-'+view+' summary')).filter(function(el){return el.getClientRects().length>0;}).pop();
    assert(last,view+' final usable control exists');
    last.scrollIntoView({block:'center',behavior:'instant'});
    var end=last.getBoundingClientRect(),main=rect('main');
    assert(end.top>=main.top && end.bottom<=main.bottom,view+' final control scrolls into main viewport');
    assert(last.contains(document.elementFromPoint(end.left+end.width/2,end.top+end.height/2)),view+' final control hit test');
  });
  q('[data-tab="battle"]').click();check('push');
  // P2-06A: exercise real render paths for all regions, three boss traits and
  // deeper echoes at each supported viewport, including fresh and dense saves.
  // RIFT_THEME_REDESIGN_001 intentionally replaces region scenery with one scene.
  // Regional progression and boss identity still have their own visible labels.
  var sceneMarkup=q('.rift-backdrop').innerHTML;
  var regionLabels=new Set(), bossColors=new Set();
  var presentationDepths=[1,26,51,76,101,126,151,326,1229,10,20,30,60,80,110,130];
  presentationDepths.forEach(function(depth){
    var sample=JSON.parse(JSON.stringify(initial));
    sample.depth=depth;sample.enemyDepth=depth;
    sample.enemyMaxHp=bridge.enemyHpFor(depth);sample.enemyHp=sample.enemyMaxHp;
    sample.enemyIsLuminous=false;sample.riftMode='push';
    bridge.setState(sample);
    var before=JSON.stringify(bridge.getState());
    bridge.renderLayout();
    assert(JSON.stringify(bridge.getState())===before,'presentation render must not mutate gameplay at Rift '+depth);
    check('push');
    assert(document.querySelectorAll('.rift-backdrop').length===1 && q('.rift-backdrop').dataset.scene==='rift','one redesigned Rift scene is present');
    assert(q('.rift-backdrop').innerHTML===sceneMarkup,'the same Rift landscape is retained across regions and bosses');
    var backdrop=rect('.rift-backdrop'),stage=rect('#tab-battle .stage');
    assert(backdrop.width>0 && backdrop.height>0 && Math.abs(backdrop.width-stage.width)<=2 && Math.abs(backdrop.height-stage.height)<=2 && getComputedStyle(q('.rift-backdrop')).visibility!=='hidden','single scene visibly covers the Rift');
    assert(q('.rift-landscape').getAttribute('aria-hidden')==='true' && getComputedStyle(q('.rift-landscape')).pointerEvents==='none','scenery stays decorative and cannot intercept input');
    if(depth<=126 && depth%10!==0) regionLabels.add(q('.region-label').textContent);
    var boss=depth%10===0;
    assert((getComputedStyle(q('.boss-regalia')).display!=='none')===boss,'boss regalia appears only during a boss encounter');
    if(boss){
      var trait=['regrowth','fractured','guardian'][(depth/10-1)%3];
      var crests=Array.from(document.querySelectorAll('.boss-crest')).filter(function(el){return getComputedStyle(el).display!=='none';});
      assert(crests.length===1 && crests[0].classList.contains('boss-crest-'+trait),'boss silhouette matches its authoritative trait');
      bossColors.add(getComputedStyle(q('#enemy-glyph')).getPropertyValue('--creature-color').trim());
      assert(q('.boss-regalia').getAttribute('aria-hidden')==='true','boss artwork remains decorative');
    }
  });
  assert(regionLabels.size===6,'six regions retain distinct visible progression labels');
  assert(bossColors.size===3,'boss traits retain distinct palettes');
  bridge.setState(initial);bridge.renderLayout();
  return {viewport:[innerWidth,innerHeight],safeInsets:[params.get('safeTop'),params.get('safeBottom')],minimumEnemyHeight:minimum,hudHeight:hudHeight,party:initial.activeParty.length,presentationStates:presentationDepths.length};
};
