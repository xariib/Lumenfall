import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(process.argv[2]||'index.html','utf8');
const code=html.slice(html.indexOf('function setupLeaderboard(){'),html.indexOf('function init(){',html.indexOf('function setupLeaderboard(){')));
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const old='1'.repeat(64);
function run(saved,{drop=false,failWrite=false,status=200,android=false,deeds=false,offline=false}={}){
  const events=[],nodes={},callbacks={};
  function element(){
    return {children:[],appendChild(c){this.children.push(c);},addEventListener(k,f){this[k]=f;},setAttribute(){},focus(){}};
  }
  const get=id=>nodes[id]??=element();
  const storage={
    getItem(){return saved;},
    setItem(k,v){if(failWrite)throw Error('Storage unavailable');saved=v;}
  };
  class Xhr{
    open(method,url){this.method=method;this.url=url;}
    setRequestHeader(){}
    send(){
      events.push(this.method);
      if(this.method==='GET' && deeds){
        assert(this.url.endsWith('/players/'+old.slice(0,24)));
        if(offline){this.onerror();return;}
      }
      this.status=this.method==='DELETE'?status:200;
      this.responseText=JSON.stringify(this.status===404?{error:'Player unavailable'}:{id:old.slice(0,24),revision:1,rows:[],rank:327});
      if(drop&&this.method==='DELETE')this.onerror();else this.onload();
    }
  }
  const win={crypto:globalThis.crypto,addEventListener(k,f){callbacks[k]=f;},Capacitor:{getPlatform:()=> 'android'}};
  vm.runInNewContext(code+';setupLeaderboard();',{
    window:win,document:{getElementById:get,createElement:element},
    location:android?{hostname:'localhost'}:{origin:'https://lumenfall-gameplay-test.xarib.chatgpt.site'},
    liveTabVisible:name=>deeds&&name==='deeds',localStorage:storage,XMLHttpRequest:Xhr,leaderboardSnapshot:()=>({score:9}),state:{totalKills:9},
    setTimeout(f){callbacks.boot=f;},setInterval(f){callbacks.timer=f;},
    offlineCatchup:false,offlinePending:false,resetInProgress:false,reloadInProgress:false,persistenceBlocked:false
  });
  return {events,read:()=>saved,callbacks,rank:()=>get('board-rank').textContent,
    open(){const el=get('leaderboard');el.open=true;el.toggle();},
    join(){get('board-profile').children.find(e=>e.textContent==='Join leaderboard').click();},
    leave:()=>get('board-leave').onclick()};
}
for(const android of [false,true]){
  for(const initial of [null,'off',old]){
    const a=run(initial,{android});a.callbacks.boot();a.open();
    for(let i=0;i<50;i++){a.callbacks.timer();a.callbacks.online();}
    await flush();assert.deepEqual(a.events,[]);assert.equal(a.read(),initial);
    a.join();await flush();assert.deepEqual(a.events,['PUT','GET']);
    assert.match(a.read(),/^joined:[a-f0-9]{64}$/);if(initial===old)assert.equal(a.read(),'joined:'+old);
    await a.leave();assert.equal(a.read(),'off');a.callbacks.online();await flush();
    assert.deepEqual(a.events,['PUT','GET','DELETE']);
  }
  for(const offline of [false,true]){
    const folded=run('joined:'+old,{android,deeds:true,offline});
    folded.callbacks.boot();await flush();
    assert.deepEqual(folded.events,['PUT','GET']);
    assert.equal(folded.rank(),offline?'Rank unavailable':'Rank #327');
    folded.callbacks.timer();await flush();
    assert.deepEqual(folded.events,['PUT','GET']);
    await folded.leave();assert.equal(folded.rank(),'Unranked');
  }
  const b=run('joined:'+old,{android,drop:true});b.open();await flush();await b.leave();
  assert.equal(b.read(),'removing:'+old);
  for(const status of [500,404,200]){
    const r=run(b.read(),{android,status});r.callbacks.boot();await flush();
    assert.deepEqual(r.events,['DELETE']);assert.equal(r.read(),status===500?b.read():'off');
  }
  const noStorage=run(null,{android,failWrite:true});noStorage.open();noStorage.join();await flush();
  assert.deepEqual(noStorage.events,[]);
  const legacy=run(old,{android});legacy.open();await legacy.leave();
  assert.deepEqual(legacy.events,['DELETE']);assert.equal(legacy.read(),'off');
}
console.log('PASS explicit consent, paused legacy profile, interrupted deletion, retry and storage failure');
