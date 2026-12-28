const lights = {
  ember:['Cinder','Amber'], tide:['Frost','Pearl'], stone:['Amber','Pearl'], gale:['Frost','Cinder'],
  thorn:['Cinder','Frost'], void:['Pearl','Cinder'], aurora:['Pearl','Amber'], titan:['Amber','Frost']
};
const pageSize = 25;
const scoreLimit = 2 ** 53;
const worldGoal = 3500;
const publicId = /^[a-f0-9]{24}$/;
const json = (body,status=200) => Response.json(body,{status});
const integer = (n,max) => Number.isInteger(n) && n>=0 && n<=max;

function validBuild(b) {
  if (!b || !['push','farm','boss','custom'].includes(b.preset) || !Array.isArray(b.party) || b.party.length>5) return false;
  if (b.showcase !== undefined) {
    const c=b.showcase;
    if (!c || !integer(c.title,4) || !integer(c.floor,100000000) || !integer(c.skin,7) ||
        !Array.isArray(c.stars) || c.stars.length>3 ||
        !c.stars.every(pair=>Array.isArray(pair) && pair.length===2 &&
          typeof pair[0]==='string' && Object.hasOwn(lights,pair[0]) && integer(pair[1],4)) ||
        new Set(c.stars.map(pair=>pair[0])).size!==c.stars.length) return false;
  }
  const seen = new Set();
  for (const w of b.party) {
    if (!w || typeof w.id!=='string' || !Object.hasOwn(lights,w.id) || seen.has(w.id) || !lights[w.id].includes(w.light) ||
        !integer(w.level,Number.MAX_VALUE) || w.level<1 || !integer(w.ability,20) ||
        !integer(w.rarity,5) || !integer(w.mastery,Number.MAX_VALUE) || typeof w.ultimate!=='boolean') return false;
    seen.add(w.id);
  }
  return ['forge','tree','lab'].every(group=>Array.isArray(b[group]) && b[group].length<=128 &&
    b[group].every(row=>Array.isArray(row) && row.length===2 && typeof row[0]==='string' &&
      /^[a-z][a-z0-9_]{0,40}$/.test(row[0]) && integer(row[1],Number.MAX_VALUE)));
}

function publicBuild(b) {
  const c=b.showcase;
  return {...(c?{showcase:{title:c.title,floor:c.floor,skin:c.skin,stars:c.stars}}:{}),
    preset:b.preset,party:b.party.map(({id,light,level,ability,rarity,mastery,ultimate})=>
    ({id,light,level,ability,rarity,mastery,ultimate})),forge:b.forge,tree:b.tree,lab:b.lab};
}

async function playerId(request,realm) {
  const match=/^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') || '');
  if (!match) return null;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(realm+'/'+match[1]));
  return Array.from(new Uint8Array(bytes).slice(0,12),b=>b.toString(16).padStart(2,'0')).join('');
}

async function readJson(request,label,limit) {
  // Read at most the allowed payload, including chunked requests.
  const reader=request.body?.getReader();
  if (!reader) return json({error:'Missing '+label.toLowerCase()},400);
  let bytes=0,raw='',decoder=new TextDecoder();
  for (;;) {
    const {value,done}=await reader.read();
    if (done) break;
    bytes+=value.byteLength;
    if (bytes>limit) {await reader.cancel();return json({error:label+' too large'},413);}
    raw+=decoder.decode(value,{stream:true});
  }
  try {return JSON.parse(raw+decoder.decode());} catch {return json({error:'Invalid JSON'},400);}
}

async function updatePlayer(request,db,id,realm) {
  const data=await readJson(request,'Build',16384);
  if (data instanceof Response) return data;
  if (!data || !integer(data.score,scoreLimit) || !integer(data.revision,Number.MAX_SAFE_INTEGER) || !validBuild(data.build))
    return json({error:'Invalid score or build'},400);
  const build=JSON.stringify(publicBuild(data.build)),now=Date.now();
  const query=data.revision===0
    ? db.prepare('INSERT INTO players(id,realm,score,build,revision,updated) VALUES(?,?,?,?,1,?) ON CONFLICT(id) DO NOTHING')
      .bind(id,realm,data.score,build,now)
    : db.prepare('UPDATE players SET score=max(score,?),build=?,revision=revision+1,updated=? WHERE id=? AND revision=?')
      .bind(data.score,build,now,id,data.revision);
  const [write,read]=await db.batch([query,db.prepare('SELECT revision FROM players WHERE id=?').bind(id)]);
  return json({id,revision:read.results[0]?.revision || 0},write.meta.changes ? 200 : 409);
}

async function worldBoss(request,db,id,realm) {
  const submitting=request.method==='PUT';
  const data=submitting ? await readJson(request,'Contribution',512) : null;
  if (data instanceof Response) return data;
  const date=new Date(Date.now());
  const day=date.toISOString().slice(0,10);
  date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);
  const week=date.toISOString().slice(0,10);
  const summary=db.prepare(`
    SELECT COALESCE(MAX(CASE WHEN w.player=? AND w.day=? THEN w.damage END),0) AS damage,
           COALESCE(SUM(w.damage),0) AS total, COUNT(DISTINCT w.player) AS players
      FROM world_boss_damage w JOIN players p ON p.id=w.player
     WHERE p.realm=? AND w.day BETWEEN ? AND ?
    HAVING EXISTS (SELECT 1 FROM players WHERE id=? AND realm=?)
  `).bind(id,day,realm,week,day,id,realm);
  let result;
  if (submitting) {
    if (!data || !integer(data.damage,1000) || data.damage<1 ||
        typeof data.day!=='string' || typeof data.week!=='string') return json({error:'Invalid contribution'},400);
    if (data.day!==day || data.week!==week) return json({error:'World Boss period changed'},409);
    // Recheck membership in the transaction. A delayed submission cannot
    // recreate a deleted profile or overwrite a better attempt on retry.
    const record=db.prepare(`
      INSERT INTO world_boss_damage(player,day,damage)
      SELECT id,?,? FROM players WHERE id=? AND realm=?
      ON CONFLICT(player,day) DO UPDATE SET damage=excluded.damage
      WHERE excluded.damage>world_boss_damage.damage
    `).bind(day,data.damage,id,realm);
    const [,read]=await db.batch([record,summary]);
    result=read.results[0];
  } else {
    result=await summary.first();
  }
  if (!result) return json({error:'Player unavailable'},404);
  return json({week,day,damage:result.damage,total:result.total,players:result.players,goal:worldGoal});
}

async function listPlayers(url,db,realm,id) {
  const view=url.searchParams.get('view') || 'all';
  const offset=Number(url.searchParams.get('offset') || 0);
  if (!['all','friends','requests'].includes(view) || !integer(offset,Number.MAX_SAFE_INTEGER)) return json({error:'Invalid page'},400);
  const rank='1+(SELECT count(*) FROM players h WHERE h.realm=p.realm AND h.score>p.score) AS rank';
  const select='SELECT p.id,p.score,'+rank+' FROM players p ';
  let query;
  if (view==='all') {
    query=db.prepare(select+'WHERE p.realm=? ORDER BY p.score DESC,p.id LIMIT ? OFFSET ?').bind(realm,pageSize+1,offset);
  } else {
    const condition=view==='friends'?'f.accepted=1':'f.accepted=0 AND f.sender=p.id';
    query=db.prepare(select+'JOIN friendships f ON ((f.first=? AND f.second=p.id) OR (f.second=? AND f.first=p.id)) '+
      'WHERE p.realm=? AND '+condition+' ORDER BY p.score DESC,p.id LIMIT ? OFFSET ?').bind(id,id,realm,pageSize+1,offset);
  }
  const {results}=await query.all();
  return json({rows:results.slice(0,pageSize),more:results.length>pageSize});
}

async function profile(db,realm,id,target) {
  const p=await db.prepare('SELECT id,score,build,updated,1+(SELECT count(*) FROM players h WHERE h.realm=p.realm AND h.score>p.score) AS rank FROM players p WHERE p.realm=? AND p.id=?').bind(realm,target).first();
  if (!p) return json({error:'Player unavailable'},404);
  const [first,second]=[id,target].sort();
  const link=await db.prepare('SELECT accepted,sender FROM friendships WHERE first=? AND second=?').bind(first,second).first();
  p.build=JSON.parse(p.build);
  p.relation=id===target?'self':!link?'none':link.accepted?'friends':link.sender===id?'sent':'received';
  return json(p);
}

async function route(request,env,url,realm,resource,target) {
  const db=env.DB;
  const id=await playerId(request,realm);
  if (!id) return json({error:'Game identity required'},401);
  if (resource==='me' && !target && request.method==='PUT') return updatePlayer(request,db,id,realm);
  const me=await db.prepare('SELECT revision FROM players WHERE id=?').bind(id).first();
  if (!me) return json({error:'Player unavailable'},404);
  if (resource==='me' && !target && request.method==='DELETE') {
    await db.prepare('DELETE FROM players WHERE id=?').bind(id).run();
    return json({removed:true});
  }
  if (resource==='world' && !target && (request.method==='GET' || request.method==='PUT')) {
    return worldBoss(request,db,id,realm);
  }
  if (resource==='players' && request.method==='GET') {
    if (!target) return listPlayers(url,db,realm,id);
    if (publicId.test(target)) return profile(db,realm,id,target);
  }
  if (resource==='friends' && publicId.test(target || '') && target!==id) {
    const [first,second]=[id,target].sort();
    if (request.method==='PUT') {
      const peer=await db.prepare('SELECT id FROM players WHERE id=? AND realm=?').bind(target,realm).first();
      if (!peer) return json({error:'Player unavailable'},404);
      await db.prepare('INSERT INTO friendships(first,second,sender) VALUES(?,?,?) ON CONFLICT(first,second) DO UPDATE SET accepted=1 WHERE friendships.sender<>excluded.sender').bind(first,second,id).run();
      return json({ok:true});
    }
    if (request.method==='DELETE') {
      await db.prepare('DELETE FROM friendships WHERE first=? AND second=?').bind(first,second).run();
      return json({ok:true});
    }
  }
  return json({error:'Unknown action'},404);
}

export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    const path=/^\/v1\/(live|test)\/(me|players|friends|world)(?:\/([a-f0-9]{24}))?$/.exec(url.pathname);
    if (!path) return new Response(url.pathname==='/'?'Lumenfall Leaderboard · Open Deeds in the game to view players and builds.':'Not found',{status:url.pathname==='/'?200:404});
    const origin=request.headers.get('Origin');
    const allowed=path[1]==='test'
      ? ['https://lumenfall-gameplay-test.xarib.chatgpt.site','http://localhost','https://localhost']
      : ['https://localhost','http://localhost','capacitor://localhost'];
    if (origin && origin!==url.origin && !allowed.includes(origin)) return json({error:'Unsupported game origin'},403);
    let response;
    try {response=request.method==='OPTIONS'?new Response(null,{status:204}):await route(request,env,url,path[1],path[2],path[3]);}
    catch {response=json({error:'Leaderboard temporarily unavailable'},503);}
    const headers=new Headers(response.headers);
    headers.set('Cache-Control','no-store');
    headers.set('Vary','Origin');
    if (origin) headers.set('Access-Control-Allow-Origin',origin);
    headers.set('Access-Control-Allow-Headers','Authorization, Content-Type');
    headers.set('Access-Control-Allow-Methods','GET, PUT, DELETE, OPTIONS');
    return new Response(response.body,{status:response.status,headers});
  }
};
