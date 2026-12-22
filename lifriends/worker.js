/* "From Lichess" in Friends: which of the people you follow on Lichess also have this app (Cloudflare Worker, free plan).
   POST /match {tok, id, app}: tok = Lichess token, id = Firebase ID token. Both accounts are checked with their owners (Lichess, Firestore),
   so nobody can pass for someone else. It notes "this Lichess account is this app user" and answers with the noted people the caller follows.
   POST /forget {id, app}: Lichess was disconnected, delete the note.
   KV (binding LF): "<app>:li:<lichess id>" = {uid,user,fid,name,t}, "<app>:u:<uid>" = lichess id. Tokens are never stored. Notes unused for 180 days expire. */
const SITES=['https://towapoman.github.io'],TTL=180*86400,FRESH=30*86400e3,MAX=2000;
const LI=env=>env.LICHESS||'https://lichess.org';
const FS=env=>env.FIRESTORE||'https://firestore.googleapis.com/v1/projects/cheopennigs/databases/(default)/documents';
/* the app user behind an ID token: Firestore checks its signature, and its rules only let the owner read handles/<app>/byUid/<uid> */
async function appUser(env,id,app){
  let uid;try{uid=JSON.parse(atob(id.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).user_id;}catch(e){}
  if(typeof uid!=='string'||!/^[A-Za-z0-9]{1,128}$/.test(uid))return 401;
  const r=await fetch(`${FS(env)}/handles/${app}/byUid/${uid}`,{headers:{Authorization:'Bearer '+id}});
  if(r.status===401||r.status===403)return 401;if(r.status===404)return 404;if(!r.ok)return 502;
  const f=(await r.json()).fields||{},user=f.user?.stringValue,fid=f.fid?.stringValue;
  return /^[A-Za-z0-9_]{3,20}$/.test(user||'')&&/^[A-Z0-9]{6}$/.test(fid||'')?{uid,user,fid}:404;}
async function drop(env,app,uid){const li=await env.LF.get(`${app}:u:${uid}`);if(!li)return;
  const k=`${app}:li:${li}`,x=await env.LF.get(k,'json');if(x&&x.uid===uid)await env.LF.delete(k);await env.LF.delete(`${app}:u:${uid}`);}
export default {async fetch(q,env){
  const origin=q.headers.get('Origin')||'',ok=!!origin&&SITES.concat((env.DEV_SITES||'').split(',')).includes(origin);
  const cors={'Access-Control-Allow-Origin':ok?origin:SITES[0],'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type','Access-Control-Max-Age':'86400',Vary:'Origin'};
  const say=(status,body)=>new Response(body?JSON.stringify(body):null,{status,headers:{...cors,...(body?{'Content-Type':'application/json'}:{})}});
  if(q.method==='OPTIONS')return say(204);
  const path=new URL(q.url).pathname;if(q.method!=='POST'||!ok||!['/match','/forget'].includes(path))return say(403);
  let o;try{o=await q.json();}catch(e){return say(400);}
  const {tok,id,app}=o||{};
  if(typeof id!=='string'||id.length>4000||!['main','test'].includes(app))return say(400);
  if(path==='/match'&&(typeof tok!=='string'||!/^[\w-]{1,200}$/.test(tok)))return say(400);
  const me=await appUser(env,id,app);if(typeof me==='number')return say(me);
  if(path==='/forget'){await drop(env,app,me.uid);return say(200,{ok:true});}
  const H={Authorization:'Bearer '+tok},a=await fetch(LI(env)+'/api/account',{headers:H});
  if(!a.ok)return say(a.status===401?401:502);
  const li=await a.json(),k=`${app}:li:${li.id}`,old=await env.LF.get(k,'json');
  if(!old||old.uid!==me.uid||old.user!==me.user||old.fid!==me.fid||Date.now()-old.t>FRESH){
    if(!old||old.uid!==me.uid)await drop(env,app,me.uid);/* they had another Lichess account */
    await env.LF.put(k,JSON.stringify({...me,name:li.username,t:Date.now()}),{expirationTtl:TTL});
    await env.LF.put(`${app}:u:${me.uid}`,li.id,{expirationTtl:TTL});}
  const f=await fetch(LI(env)+'/api/rel/following',{headers:{...H,Accept:'application/x-ndjson'}});
  if(f.status===401||f.status===403)return say(200,{rows:[]});/* an old login without permission to read who they follow */
  if(!f.ok)return say(502);
  const ids=[];for(const l of (await f.text()).split('\n')){if(ids.length>=MAX)break;if(l.trim())try{const x=JSON.parse(l).id;if(x)ids.push(x);}catch(e){}}
  const rows=[];
  for(let i=0;i<ids.length;i+=100){const m=await env.LF.get(ids.slice(i,i+100).map(x=>`${app}:li:${x}`),'json');
    for(const x of m.values())if(x&&x.uid!==me.uid)rows.push({li:x.name,user:x.user,uid:x.uid,fid:x.fid});}
  return say(200,{rows});
}};
