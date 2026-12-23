/* Conditional premoves for Lichess daily games, also with the app closed (Cloudflare Worker, free plan).
   The app sends, for one game: the player's Lichess token and the lines saved from the analysis ("if they play X, I play Y").
   Every minute (cron) this looks at the player's daily games on Lichess; when the opponent played the move a line expects,
   it plays the answer. Lines the game left are dropped, and a game that ended is forgotten.
   Everything lives in one KV key, "all": {"gameId:white|black":{tok,lines:[{b,l}]}} (b = game moves when saved, l = uci from their move).
   One entry for each player: both may have this app and premoves in the same game. The colour comes from Lichess, with the player's token. */
const SITES=['https://towapoman.github.io'];
const API=env=>env.LICHESS||'https://lichess.org';
/* entries saved before each player had their own were under the game's id alone */
const load=async env=>{const o=JSON.parse(await env.PM.get('all')||'{}');for(const k of Object.keys(o))if(!k.includes(':')){const n=k+':'+o[k].col;if(!o[n])o[n]=o[k];delete o[k];}return o;};
const save=(env,all)=>env.PM.put('all',JSON.stringify(all));
const full=e=>(e.b?e.b.split(' '):[]).concat(e.l);
/* the lines that the game is still in, with a move of mine to come. By the moves, not by the board: a position can come twice in a line */
const alive=(lines,mv)=>lines.filter(e=>{const f=full(e);return f.length>mv.length+(mv.length%2===f.length%2?1:0)&&mv.every((u,i)=>f[i]===u);});
/* the game's moves so far (the first message of its stream), or null */
async function moves(env,tok,gid){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);
  try{const r=await fetch(API(env)+'/api/board/game/stream/'+gid,{headers:{Authorization:'Bearer '+tok},signal:c.signal});if(!r.ok||!r.body)return null;
    const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
    for(;;){const {done,value}=await rd.read();if(value)buf+=dec.decode(value,{stream:true});
      const L=buf.split('\n');if(!done)buf=L.pop();
      for(const l of L)if(l.trim()){const e=JSON.parse(l);if(e.type==='gameFull'){rd.cancel().catch(()=>{});return ((e.state||{}).moves||'').split(' ').filter(Boolean);}}
      if(done)return null;}
  }catch(e){return null;}finally{clearTimeout(t);}}
async function playing(env,tok){const r=await fetch(API(env)+'/api/account/playing?nb=50',{headers:{Authorization:'Bearer '+tok}});
  if(r.status===401)return 401;if(!r.ok)return null;return (await r.json()).nowPlaying||[];}
async function tick(env){
  const all=await load(env),seen=new Map(),upd=new Map();       /* upd: entry -> its new lines, [] = forget it */
  for(const [key,x] of Object.entries(all)){const [gid,col]=key.split(':');
    let list=seen.get(x.tok);if(list===undefined){list=await playing(env,x.tok);seen.set(x.tok,list);}
    if(list===401){upd.set(key,[]);continue;}if(!list)continue;
    const d=list.find(q=>q.gameId===gid);
    if(!d){upd.set(key,[]);continue;}                           /* the game ended */
    if(!d.isMyTurn)continue;
    const mv=await moves(env,x.tok,gid);
    if(!mv||(mv.length%2===0)!==(col==='white'))continue;       /* not known for sure: next minute */
    const left=alive(x.lines,mv),hit=left.find(e=>mv.length>(e.b?e.b.split(' ').length:0));
    if(!hit){if(left.length<x.lines.length)upd.set(key,left);continue;} /* their move is in no line: nothing left to play */
    const u=full(hit)[mv.length],r=await fetch(API(env)+`/api/board/game/${gid}/move/${u}`,{method:'POST',headers:{Authorization:'Bearer '+x.tok}});
    if(r.ok)upd.set(key,alive(left,mv.concat(u)));}
  if(!upd.size)return;
  /* lines saved by a player while this was asking Lichess stay as they are */
  const now=await load(env);let changed=false;
  for(const [key,lines] of upd){if(!now[key]||JSON.stringify(now[key])!==JSON.stringify(all[key]))continue;
    if(lines.length)now[key]={...now[key],lines};else delete now[key];changed=true;}
  if(changed)await save(env,now);}
export default {
  async fetch(q,env){
    const origin=q.headers.get('Origin')||'',ok=!!origin&&SITES.concat((env.DEV_SITES||'').split(',')).includes(origin);
    const cors={'Access-Control-Allow-Origin':ok?origin:SITES[0],'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type','Access-Control-Max-Age':'86400',Vary:'Origin'};
    const say=(status,body)=>new Response(body?JSON.stringify(body):null,{status,headers:{...cors,...(body?{'Content-Type':'application/json'}:{})}});
    if(q.method==='OPTIONS')return say(204);
    if(q.method!=='POST'||!ok||new URL(q.url).pathname!=='/set')return say(403);
    let o;try{o=await q.json();}catch(e){return say(400);}
    const {tok,gid,lines}=o||{};
    if(typeof tok!=='string'||tok.length>200||!/^[A-Za-z0-9]{8}$/.test(gid||'')||!Array.isArray(lines)||lines.length>64)return say(400);
    const U=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
    for(const e of lines)if(!e||typeof e.b!=='string'||e.b.length>4000||!Array.isArray(e.l)||e.l.length<2||e.l.length>60||!e.l.every(u=>U.test(u))||!(e.b===''||e.b.split(' ').every(u=>U.test(u))))return say(400);
    /* only the player's own daily game, checked with their token */
    const list=await playing(env,tok);if(list===401)return say(401);if(!list)return say(502);
    const d=list.find(x=>x.gameId===gid);if(!d||d.speed!=='correspondence')return say(404);
    const all=await load(env);
    const key=gid+':'+d.color;if(lines.length)all[key]={tok,lines};else delete all[key];
    await save(env,all);return say(200,{ok:true,n:lines.length});},
  async scheduled(ev,env,ctx){ctx.waitUntil(tick(env));}
};
