/* R3: actual production navigation, controls, tick and persistence. */
window.seedR3 = function(b,ctx){
  var s=b.freshStateSnapshot();
  s.maxDepthEver=101;s.lumen=1e9;s.shards=1e9;s.motes=1e6;
  s.questDay=ctx.currentDay();s.loginStreak=1;
  return s;
};
window.runR3DestinationsQa = function(b,ctx,assert){
  b.resetFeedback();
  var q=function(s){return document.querySelector(s);},checks=0;
  function ok(v,m){checks++;assert(v,m);}
  function same(a,c,m){ok(JSON.stringify(a)===JSON.stringify(c),m);}
  function go(name){q('[data-tab="'+name+'"]').click();}
  var catalogue=b.r3.catalogues(),seed=window.seedR3(b,ctx);
  ok(!b.getFlags().reloadInProgress,'timer-only test pause leaves production persistence enabled');
  b.setState(seed);b.renderLayout();
  var addedForge=['cauterize','fracturekey','guardianseal','spillway','sustainedchannel','tapconduit','guardiancadence','relay','resonantedge','victorycharge','amplifiertrim','dualchannel','overflowconduit','resonancecells','resonancecascade','resonancereclaim'];
  same(catalogue.upgrades.filter(function(id){return id!=='masterwork';}),['focus','sense','formation','resolve','charge','arcanecal','conduction','luminoustracking'].concat(addedForge,['battletempering','arcanetempering','harvesttempering']),'eight retained direct upgrades, sixteen Forge additions and three long-term enhancements');
  ok(catalogue.upgrades.filter(function(id){return id==='masterwork';}).length===1,'one additive Masterwork path');
  same(catalogue.projects,['wispascend','guardmastery','riftattune','shardstudy','lumenstudy','formationstudy','motestudy','prismstudy','measuredinquiry','wispdamage','wispcritchance','wispcritdamage','supportduration','labcapacity','procurement','catalysis','focusprotocol','fieldnotes','curriculum','bossledger','luminousdistill','sigilcartography','rarityappraisal','modulefabrication','ultimateanalysis','resonantefficiency','adaptivegrowth'],'nine retained IDs, three original Wisp fundamentals and fifteen timed expansion projects');
  var nav=Array.from(document.querySelectorAll('nav.tabbar .tab-btn'));
  same(nav.map(function(n){return n.dataset.tab;}),['spirits','workshop','battle','ascend','deeds'],'five ordered main destinations');
  ok(!q('[data-lab-view],.lab-tabs,[id^="lab-panel-"]'),'obsolete subnavigation removed entirely');
  ok(q('#research-list').closest('.tab-panel').id==='tab-forge','direct upgrades belong only to Forge');
  ok(q('#study-list').closest('.tab-panel').id==='tab-research','projects belong only to Lab');
  ok(document.querySelectorAll('#research-list').length===1 && document.querySelectorAll('#study-list').length===1,'unique live containers');
  ok(q('#nav-wisp-roster').textContent.trim()==='Wisps','Wisps subtab label');
  ok(!q('#tab-spirits .chapter-head,#tab-forge .chapter-head,#tab-research .chapter-head'),'marked banners removed');
  ok(!q('#roster-journey') && !!q('#spirit-list [data-wisp-card]'),'roster strip removed and Wisp cards retained');
  ok(!q('.formation-best-now,[id^=formation-best-now]'),'marked recommendation block removed');
  ok(!q('#tab-ascend .chapter-head,#tab-deeds .chapter-head') && q('#tab-ascend h2') && q('#tab-deeds h2'),'Ascend and Deeds retain accessible headings without decorative banners');
  ok(q('#tab-research .section-sub').textContent==='Select a Lab to choose research.','visible content explains direct Lab selection');
  ok(q('#node-list').closest('.tab-panel').id==='tab-ascend','Ascension Tree remains under Ascend');
  nav.forEach(function(btn){
    btn.focus();btn.click();
    var panel=q('.tab-panel.active');
    var controlIds=btn.getAttribute('aria-controls').split(' ');
    var labelId=btn.id;
    if(btn.dataset.tab==='workshop')labelId='nav-'+panel.id.slice(4);
    if(btn.dataset.tab==='spirits')labelId='nav-wisp-roster';
    if(btn.dataset.tab==='deeds')labelId='nav-deeds-milestones';
    ok(controlIds.indexOf(panel.id)!==-1 && panel.getAttribute('aria-labelledby')===labelId,'navigation aria relation '+btn.dataset.tab);
    ok(document.activeElement===btn && btn.getAttribute('aria-current')==='page','selected destination retains focus');
    ok(document.querySelectorAll('nav.tabbar [aria-current="page"]').length===1,'one selected destination');
  });
  go('spirits');q('#nav-formation').click();
  ok(nav[0].getAttribute('aria-controls').split(' ').includes('tab-formation')&&q('#tab-formation').classList.contains('active')&&q('#tab-formation').getAttribute('aria-labelledby')==='nav-formation','main Wisps destination owns the labelled Formation subtab');
  ok(q('#bond-card .bond-row') && q('[data-formation-preset=push]'),'Bond list and existing presets retained');
  go('deeds');q('#nav-deeds-comets').click();
  ok(nav[4].getAttribute('aria-controls').split(' ').includes('tab-comets')&&q('#tab-comets').classList.contains('active')&&q('#tab-comets').getAttribute('aria-labelledby')==='nav-deeds-comets','main Deeds destination owns the labelled Comets subtab');
  go('research');go('battle');go('workshop');
  ok(q('#tab-research').classList.contains('active'),'Workshop remembers Lab in this session');
  go('forge');ok(q('#tab-forge').classList.contains('active'),'direct Forge overrides remembered Lab');
  go('forge');var forge=q('[data-tab="forge"]');forge.focus();
  forge.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  ok(document.activeElement===q('[data-tab="research"]') && q('#tab-research').classList.contains('active'),'keyboard moves Forge to Lab');
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));
  ok(document.activeElement===forge && q('#tab-forge').classList.contains('active'),'Workshop Home opens Forge');
  nav[2].focus();nav[2].dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));
  ok(document.activeElement===nav[0] && q('#tab-spirits').classList.contains('active'),'main Home opens Wisps');
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));
  ok(document.activeElement===nav[4] && q('#tab-deeds').classList.contains('active'),'End opens Deeds');
  function shortcut(){
    go('battle');go('workshop');q('[data-tab="research"]').focus();q('[data-tab="research"]').click();
    ok(q('#tab-research').classList.contains('active') && !q('#tab-forge').classList.contains('active'),'R3 Lab navigation must open Lab, never Forge');
    ok(document.activeElement===q('[data-tab="research"]'),'Lab button focuses Lab navigation');
    ok(!!q('[data-study-slot]'),'free slots retain Choose Study access');
  }
  shortcut();
  var before=b.getState();
  [1,2,3].forEach(function(){nav.forEach(function(btn){btn.click();});});
  same(b.getState(),before,'navigation alone leaves exact gameplay state unchanged');
  // Compare equal real-tick sequences, with and without interleaved navigation.
  function ticks(navigate){
    b.setState(before);b.renderLayout();
    for(var i=0;i<20;i++){if(navigate) go(i%2?'forge':'research');b.feedbackTick(false);}
    return b.getState();
  }
  same(ticks(true),ticks(false),'navigation leaves exact state unchanged over equal live ticks');
  ok(!b.getFlags().reloadInProgress,'explicit feedback ticks restore the prior save-enabled flag');
  b.setState(seed);b.renderLayout();go('forge');
  catalogue.upgrades.forEach(function(id){ok(!b.getState().researchQueue[id],'upgrade Queue defaults OFF '+id);});
  catalogue.projects.forEach(function(id){ok(!b.getState().studyQueue[id],'project Queue defaults OFF '+id);});
  ok(!q('#tab-forge [data-mult]')&&b.getState().savedLabMultiplier===1,'Forge has one purchase quantity');
  [1,5,10,25,50,100,'max'].forEach(function(mult){
    b.setState(seed);b.renderLayout();go('forge');var plan=b.forge.plan('charge',mult),prior=b.getState();b.forge.buy('charge',mult);var after=b.getState();
    ok(after.research.charge===prior.research.charge+plan.buyCount,'internal batch exact levels '+mult);
    if(plan.affordable)ok(after.lumen===prior.lumen-plan.cost.lumen&&after.shards===prior.shards-plan.cost.shard,'internal batch exact debit '+mult);else same(after,prior,'unaffordable internal batch retains whole state');
    same(after.activeStudies,prior.activeStudies,'Forge purchase never creates a timed project');
  });
  [50,100].forEach(function(mult){
    var funded=JSON.parse(JSON.stringify(seed)),remaining=Math.max(0,10-funded.research.charge),exact=b.forge.cost('charge',funded.research.charge,remaining);funded.maxDepthEver=140;funded.lumen=exact.lumen;funded.shards=exact.shard;
    b.setState(funded);var plan=b.forge.plan('charge',mult),prior=b.getState();ok(!plan.affordable&&plan.buyCount===0&&plan.reason==='quantity','internal oversized quantity refuses');b.forge.buy('charge',mult);same(b.getState(),prior,'oversized quantity retains all balances');
    plan=b.forge.plan('charge','max');ok(plan.affordable&&plan.buyCount===remaining,'internal Max quotes cap remainder');b.forge.buy('charge','max');var after=b.getState();ok(after.research.charge===10&&after.lumen===0&&after.shards===0,'internal Max exact debit');
  });
  b.setState(seed);b.renderLayout();go('forge');
  ['charge','arcanecal','conduction','luminoustracking'].concat(addedForge).forEach(function(id){
    q('[data-queue="'+id+'"]').click();ok(b.getState().researchQueue[id]===true,'individual Forge queue ON');
    q('[data-queue="'+id+'"]').click();ok(b.getState().researchQueue[id]===false,'individual Forge queue OFF');
  });
  go('research');
  ['wispascend','guardmastery','shardstudy','lumenstudy','motestudy','measuredinquiry'].forEach(function(id){
    if(id==='measuredinquiry'){
      var ready=b.getState();ready.maxDepthEver=Math.max(150,ready.maxDepthEver);ready.longStudyLevels.wispascend=25;
      b.setState(ready);b.renderLayout();
    }
    var occupied=b.getState().activeStudies.some(function(a){return a.slot===0;}),beforeChoice=b.getState();
    q('[data-study-slot="0"]').click();q('[data-study="'+id+'"]').click();
    if(occupied){
      ok(q('[data-study-confirm-start]'),'occupied Lab asks before replacing research');
      same(b.getState(),beforeChoice,'replacement prompt retains paid work and wallets');
      q('[data-study-confirm-start]').click();
    }else ok(!q('[data-study-confirm-start]'),'empty Lab starts without a prompt');
    var beforeToggle=b.getState(),paid=beforeToggle.activeStudies.find(function(a){return a.id===id;});
    ok(b.getState().studyQueue[id]===true&&paid,'selecting research enables its individual queue');
    q('[data-study-queue="'+id+'"]').click();var toggled=b.getState();
    ok(toggled.studyQueue[id]===false,'individual Lab Queue OFF disables only future repeats');
    same(toggled.activeStudies.find(function(a){return a.id===id;}),paid,'Queue OFF retains exact active paid work');
    same(toggled.pausedStudies,beforeToggle.pausedStudies,'Queue OFF never pauses research');
    same(toggled.studyBoosts,beforeToggle.studyBoosts,'Queue OFF preserves paid slot boosts');
    ['lumen','shards','motes'].forEach(function(key){same(toggled[key],beforeToggle[key],'Queue OFF never spends '+key);});
  });
  b.setState(seed);b.renderLayout();go('research');q('[data-study-slot]').click();
  var project=b.r3.project('guardmastery'),prior=b.getState();q('[data-study="guardmastery"]').click();var active=b.getState();
  ok(active.lumen===prior.lumen-project.cost.lumen && active.shards===prior.shards-project.cost.shard,'project uses exact original start price');
  ok(active.activeStudies[0].remainingSec===project.duration,'project uses original duration');
  same(active.research,prior.research,'project start never buys Forge levels');
  q('[data-study-speed-open]').click();window.selectLabSpeed('guardmastery',2);q('[data-speed-study="guardmastery"][data-speed="2"]').click();
  go('forge');go('research');
  ok(q('[data-study-text="guardmastery"]').textContent==='01:15 · 2x','speed and countdown survive destination changes');
  b.feedbackTick(false);go('forge');go('research');
  ok(b.getState().activeStudies[0].remainingSec<150,'live tick still progresses active project');
  if(ctx.scenario==='self-test-r3-shortcut'){b.r3.wrongShortcut();shortcut();}
  else {
    var restore=b.r3.wrongShortcut(),caught=false;
    try{shortcut();}catch(e){caught=/R3 Lab navigation must open Lab/.test(e.message);}finally{restore();}
    ok(caught,'causal negative control catches wrong Lab destination');shortcut();
  }
  return {checks:checks,mainDestinations:5,workshopSections:2,bulkOptions:0,internalQuantities:7,exactState:true,liveTickEquality:true,negativeControl:true};
};
window.prepareR3Reload = function(b,ctx,assert){
  var s=window.seedR3(b,ctx);s.owned.rememberbulk=true;
  b.setState(s);b.renderLayout();
  document.querySelector('[data-tab="forge"]').click();assert(!document.querySelector('#tab-forge [data-mult]'),'Forge quantity selector removed');
  document.querySelector('[data-research="charge"]').click();
  document.querySelector('[data-tab="research"]').click();document.querySelector('[data-study-slot]').click();document.querySelector('[data-study="guardmastery"]').click();
  document.querySelector('[data-study-speed-open]').click();window.selectLabSpeed('guardmastery',2);document.querySelector('[data-speed-study="guardmastery"][data-speed="2"]').click();
  b.feedbackTick(false);
  assert(b.getState().studyBoosts.slot0.mult===2&&b.getState().activeStudies[0].speedMult===1,'paid timer before real reload');
};
window.checkR3Reload = function(b,ctx,assert,expected){
  var s=b.getState();
  ['research','researchQueue','studyQueue','activeStudies','studyBoosts','studyBoostHours','moteNextAtMs','longStudyLevels','savedLabMultiplier','lumen','shards','motes','activeParty','formationRebuild','schemaVersion'].forEach(function(key){
    assert(JSON.stringify(s[key])===JSON.stringify(expected[key]),'real reload preserves '+key+' '+JSON.stringify({actual:s[key],expected:expected[key]}));
  });
  document.querySelector('[data-tab="forge"]').click();
  assert(!document.querySelector('#tab-forge [data-mult]')&&s.savedLabMultiplier===1,'removed quantity stays atone after real reload');
  document.querySelector('[data-tab="research"]').click();
  var badge=document.querySelector('#lab-capacity-badge'),free=b.riftStatus.slots()-s.activeStudies.length;
  assert(badge.hidden===!b.riftStatus.canStartStudy()&&badge.textContent===String(free),'affordable capacity badge restores from actual loaded Study state');
  assert(document.querySelector('[data-study-text="guardmastery"]').textContent==='01:15 · 2x','active project countdown after reload');
  var count=0;
  while(b.getState().longStudyLevels.guardmastery<1 && count++<750){ctx.advanceTime(100);b.feedbackTick(false);}
  var completed=b.getState();
  assert(completed.longStudyLevels.guardmastery===1,'original live tick authoritatively completes exactly one level');
  assert(completed.studyQueue.guardmastery&&completed.activeStudies.length===1&&completed.activeStudies[0].id==='guardmastery','research selection retains Queue ON and starts the next paid level');
  assert(!!document.querySelector('[data-study-text="guardmastery"]'),'next paid level remains visible in its Lab slot');
  document.querySelector('[data-tab="forge"]').click();document.querySelector('[data-tab="research"]').click();
  assert(b.getState().longStudyLevels.guardmastery===1&&JSON.stringify(b.getState().activeStudies)===JSON.stringify(completed.activeStudies),'navigation cannot duplicate completion or paid queued work');
  return {reload:true,originalSaveIds:true,speed:2,completion:1,liveTicks:count};
};
