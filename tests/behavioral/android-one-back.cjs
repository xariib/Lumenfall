'use strict';
// Runs against the real DOM in the updater browser's disposable Android session.
module.exports = function checkAndroidBack(){
  const el=selector=>document.querySelector(selector);
  const visible=selector=>!!el(selector)?.getClientRects().length;
  const tap=selector=>el(selector).click();
  const steps=[];
  function back(label,check,handled=true){
    if(window.lumenfallHandleBack()!==handled || !check())throw Error('Android Back failed at '+label);
    steps.push(label);
  }
  const root=id=>back(id,()=>visible('#tab-'+id+'.active'),false);
  for(const id of ['welcome-claim','daily-claim','settings-close']){
    if(visible('#'+id))back(id,()=>!visible('#'+id));
  }
  root('battle');
  tap('#settings-btn');
  tap('#howtoplay-btn');
  const first=el('#tut-title').textContent;
  tap('#tut-next');
  back('tutorial step',()=>visible('#tut-next') && el('#tut-title').textContent===first);
  back('tutorial',()=>visible('#howtoplay-btn'));
  tap('#reset-btn');
  back('cancel deletion',()=>visible('#reset-btn') && !visible('#reset-confirm-row'));
  tap('#save-backup-btn');
  const code=el('#save-backup-code').value;
  tap('#restore-save-backup');
  if(!visible('#save-restore-confirm'))throw Error('Missing restore prompt');
  back('cancel restore',()=>visible('#restore-save-backup') && el('#save-backup-code').value===code);
  back('backup',()=>visible('#save-backup-btn'));
  tap('#sound-visuals-btn');
  back('sound',()=>visible('#sound-visuals-btn'));
  back('settings',()=>!visible('#settings-overlay'));
  root('battle');
  tap('#nav-spirits');
  tap('#nav-formation');
  back('formation',()=>visible('#tab-spirits'));
  root('spirits');
  tap('#nav-workshop');
  tap('#nav-research');
  el('#nav-research').focus();
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  if(document.activeElement!==el('#nav-research') || !visible('#tab-research'))throw Error('Escape left the Lab tab');
  back('lab',()=>visible('#tab-forge'));
  root('forge');
  tap('#nav-ascend');
  root('ascend');
  tap('#nav-deeds');
  tap('#nav-deeds-comets');
  back('comets',()=>visible('#tab-deeds'));
  tap('#leaderboard > summary');
  tap('#board-friends');
  tap('#board-requests');
  back('requests',()=>el('#board-requests').textContent==='Friend requests');
  back('friends',()=>el('#board-requests').hidden);
  back('standings',()=>!el('#leaderboard').open);
  tap('#sky-deeds');
  if(!visible('#adv-window'))throw Error('Missing Star journal');
  back('direct journal',()=>!visible('#adv-window') && visible('#tab-deeds'));
  root('deeds');
  tap('#adventure-btn');
  const home=el('#adv-heading').textContent;
  tap('[data-adv=visit][data-id=trail]');
  back('journey',()=>visible('#adv-window') && el('#adv-heading').textContent===home);
  back('adventures',()=>!visible('#adv-window'));
  root('deeds');
  return steps;
};
