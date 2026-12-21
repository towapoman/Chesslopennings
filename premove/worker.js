/* Conditional premoves for Lichess daily games, also with the app closed (Cloudflare Worker, free plan).
   The app sends, for one game: the player's Lichess token and the lines saved from the analysis ("if they play X, I play Y").
   Every minute (cron) this looks at the player's daily games on Lichess; when the opponent played the move a line expects,
   it plays the answer. Lines the game left are dropped, and a game that ended is forgotten.
   Everything lives in one KV key, "all": {gameId:{tok,uid,col,lines:[{b,l}]}} (b = game moves when saved, l = uci from their move). */
import {Chess} from './chess.js';
const SITES=['https://towapoman.github.io'];
const API=env=>env.LICHESS||'https://lichess.org';
const load=async env=>JSON.parse(await env.PM.get('all')||'{}');
const save=(env,all)=>env.PM.put('all',JSON.stringify(all));
const full=e=>(e.b?e.b.split(' '):[]).concat(e.l);
const play=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
/* the move a line gives in this position (board and side to move), or null */
function answer(lines,board){
  for(const e of lines){const f=full(e),bl=f.length-e.l.length;let g;
    try{g=new Chess();for(const u of f.slice(0,bl))play(g,u);}catch(err){continue;}
    for(let k=bl;k<f.length-1;k++){try{play(g,f[k]);}catch(err){break;}
      if((k-bl)%2===0&&g.fen().split(' ')[0]===board)return {u:f[k+1],upto:k+1,board};}}
  return null;}
/* keep the lines that went through this position with this answer */
function keep(lines,hit){return lines.filter(e=>{const f=full(e),bl=f.length-e.l.length;if(f.length<=hit.upto+1||f[hit.upto]!==hit.u)return false;
  try{const g=new Chess();for(const u of f.slice(0,hit.upto))play(g,u);return g.fen().split(' ')[0]===hit.board;}catch(err){return false;}});}
async function playing(env,tok){const r=await fetch(API(env)+'/api/account/playing?nb=50',{headers:{Authorization:'Bearer '+tok}});
  if(r.status===401)return 401;if(!r.ok)return null;return (await r.json()).nowPlaying||[];}
async function tick(env){
  const all=await load(env);let changed=false;const seen=new Map();
  for(const [gid,x] of Object.entries(all)){
    let list=seen.get(x.tok);if(list===undefined){list=await playing(env,x.tok);seen.set(x.tok,list);}
    if(list===401){delete all[gid];changed=true;continue;}if(!list)continue;
    const d=list.find(q=>q.gameId===gid);
    if(!d){delete all[gid];changed=true;continue;}           /* the game ended */
    if(!d.isMyTurn||!d.fen)continue;
    const board=d.fen.split(' ')[0],hit=answer(x.lines,board);
    if(!hit){delete all[gid];changed=true;continue;}          /* their move is in no line: nothing left to play */
    const r=await fetch(API(env)+`/api/board/game/${gid}/move/${hit.u}`,{method:'POST',headers:{Authorization:'Bearer '+x.tok}});
    if(r.ok){x.lines=keep(x.lines,hit);if(!x.lines.length)delete all[gid];changed=true;}}
  if(changed)await save(env,all);}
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
    if(lines.length)all[gid]={tok,col:d.color,lines};else delete all[gid];
    await save(env,all);return say(200,{ok:true,n:lines.length});},
  async scheduled(ev,env,ctx){ctx.waitUntil(tick(env));}
};
