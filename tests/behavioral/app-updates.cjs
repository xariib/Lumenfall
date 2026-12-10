'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let html=fs.readFileSync('index.html','utf8');
if(process.argv.includes('--mutate-late-cancel')){
  const guard="    if(appUpdate.cancelRequested)return 'Update cancelled. The verified download is ready to install later.';";
  assert(html.includes(guard),'Late-cancel mutation anchor');html=html.replace(guard,'/* late cancellation ignored */');
}
const controller=html.slice(html.indexOf('var appUpdate = {'),html.indexOf('\nfunction closeSettings(){'));
assert(controller.includes('function initAppUpdater()'),'Production controller found');
const elements=new Map(),listeners={},calls=[];
function element(id){
  if(!elements.has(id))elements.set(id,{
    style:{},value:0,attributes:{},handlers:{},
    addEventListener(type,fn){this.handlers[type]=fn;},click(){this.handlers.click();},
    setAttribute(k,v){this.attributes[k]=v;},appendChild(child){child.parentElement=this;},
    focus(){},showModal(){this.open=true;},close(){this.open=false;}
  });
  return elements.get(id);
}
let info={currentVersion:'0.2.69',available:false,ready:false},saveResult=true,installResult={status:'cancelled'},checkError=null,downloadError=null,downloadWait=null;
const plugin={
  getState:async()=>({...info}),
  check:async options=>{calls.push(['check',options]);if(checkError)throw Error(checkError);return {...info};},
  addListener:async(event,fn)=>{listeners[event]=fn;},
  cancel:async()=>{calls.push(['cancel']);},
  download:async()=>{calls.push(['download']);if(downloadWait)await downloadWait;if(downloadError)throw Error(downloadError);info.ready=true;return {...info};},
  install:async()=>{calls.push(['install']);if(installResult instanceof Error)throw installResult;return installResult;}
};
let loading=false;
const document={hidden:false,documentElement:{classList:{contains:()=>loading}},getElementById:element,addEventListener(type,fn){listeners[type]=fn;}};
const context=vm.createContext({document,window:{},Promise,Error,Math,resetInProgress:false,reloadInProgress:false,flushLiveProgress:()=>{calls.push(['flush']);return true;},saveState:()=>{calls.push(['save']);return saveResult;}});
vm.runInContext(controller,context);
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
const checks=()=>calls.filter(c=>c[0]==='check').length;
async function main(){
  context.initAppUpdater();assert.equal(context.appUpdate.plugin,null,'Browser makes no native/network calls');
  context.window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{AppUpdater:plugin}};
  context.initAppUpdater();
  const gate=element('app-update-dialog');
  assert(!gate.open,'The pending check does not open a dialog');
  await settle();assert.equal(element('app-update-section').style.display,'block');
  assert(calls.some(c=>c[0]==='check'&&c[1].force===true),'Cold launch checks the release feed even during the throttle window');
  assert(!gate.open && checks()===1,'The current version stays silent after one check');
  context.initAppUpdater();listeners.visibilitychange();await settle();
  assert.equal(checks(),1,'Startup completion and foreground events cannot repeat the check');
  info={...info,available:true,version:'0.2.70',bytes:10485760};
  loading=true;
  await context.checkAppUpdate();assert.equal(element('app-update-action').textContent,'Download & install');
  assert(!gate.open,'A result received during return loading waits for the cover to end');
  loading=false;context.initAppUpdater();
  assert(gate.open && checks()===2,'A newer release requires installation after return loading');
  assert(element('app-update-status').textContent.includes('10.0 MB'));
  context.startAppUpdate();await settle();
  const actions=calls.map(c=>c[0]);assert(actions.indexOf('download')<actions.indexOf('flush'));assert(actions.indexOf('flush')<actions.indexOf('save'));assert(actions.indexOf('save')<actions.indexOf('install'));
  assert.equal(element('app-update-action').textContent,'Install update');assert(element('app-update-status').textContent.includes('cancelled'),'Installer cancellation retains retry');
  saveResult=false;const installs=calls.filter(c=>c[0]==='install').length;
  context.startAppUpdate();await settle();assert.equal(calls.filter(c=>c[0]==='install').length,installs,'Save failure prevents installer');
  assert(element('app-update-status').textContent.includes('could not be saved'));
  saveResult=true;checkError='Offline';await context.checkAppUpdate();assert.equal(element('app-update-status').textContent,'Offline');assert.equal(context.appUpdate.info.ready,true,'Offline check retains verified download');checkError=null;
  info.ready=false;context.appUpdate.info={...info};downloadError='Download cancelled.';
  context.startAppUpdate();await settle();assert.equal(element('app-update-status').textContent,'Download cancelled.');assert.equal(element('app-update-action').disabled,false,'Download failure allows retry');downloadError=null;
  let finish;downloadWait=new Promise(resolve=>{finish=resolve;});context.startAppUpdate();await settle();
  listeners.progress({received:25,total:100});assert.equal(element('app-update-progress').value,25);
  element('app-update-cancel').click();await settle();assert(calls.some(c=>c[0]==='cancel'));
  const downloadCount=calls.filter(c=>c[0]==='download').length;context.startAppUpdate();assert.equal(calls.filter(c=>c[0]==='download').length,downloadCount,'No double download');
  finish();await settle();assert.equal(calls.filter(c=>c[0]==='install').length,installs,'Cancel prevents installer even if native download completes successfully');
  assert(element('app-update-status').textContent.includes('cancelled'),'Late cancellation is acknowledged');
  assert.equal(element('app-update-action').textContent,'Install update','Already verified download remains available for a deliberate retry');
  installResult=Error('Update incomplete. You are still on version 0.2.69.');
  context.startAppUpdate();await settle();assert.equal(calls.filter(c=>c[0]==='install').length,installs+1,'Explicit Install retry clears the prior cancel intent');
  assert.equal(element('app-update-status').textContent,installResult.message,'Explain an incomplete Android install without inferring the cause');
  assert.equal(element('app-update-action').textContent,'Install update','Incomplete Android install retains the verified retry');
  info.ready=false;context.appUpdate.info={...info};
  downloadWait=new Promise(resolve=>{finish=resolve;});context.startAppUpdate();await settle();
  document.hidden=true;finish();await settle();assert.equal(calls.filter(c=>c[0]==='install').length,installs+1,'Background completion does not launch installer');
  assert.equal(element('app-update-action').textContent,'Install update');
  document.hidden=false;listeners.visibilitychange();await settle();assert.equal(context.appUpdate.busy,false);
  assert(gate.open,'Cancelled installation and background completion keep gameplay blocked');
  checkError='Offline';info.ready=true;
  gate.close();
  const cold=vm.createContext({...context});
  vm.runInContext(controller,cold);cold.initAppUpdater();await settle();
  assert(gate.open && cold.appUpdate.info.ready,'Verified cached update remains installable offline');
  const coldCalls=calls.length;downloadWait=null;installResult={status:'cancelled'};
  cold.startAppUpdate();await settle();
  assert.deepEqual(calls.slice(coldCalls).map(c=>c[0]),['flush','save','install'],'Post-load retries save progress before opening the installer');
  assert(gate.open,'Installer cancellation keeps the startup gate');
  let reopened=0;cold.window.location={reload(){reopened++;}};
  installResult={status:'installed'};cold.startAppUpdate();await settle();
  assert.equal(reopened,1,'Confirmed installation reopens the updated app');
  info={currentVersion:'0.2.70',available:false,ready:false};
  gate.close();
  const offline=vm.createContext({...context});
  vm.runInContext(controller,offline);offline.initAppUpdater();await settle();
  assert(!gate.open,'Offline launch without a known update can play');
  console.log('PASS production updater controller: browser fallback, automatic/manual checks, download/progress/cancel/retry, save-before-install, denied save, offline retention, background completion');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
