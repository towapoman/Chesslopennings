/* The list of chapters of a public Lichess study (Cloudflare Worker, free plan).
   When its author turned off "Share & export", Lichess refuses the PGN of the whole study but still gives each chapter's. The ids of the
   chapters are on the study's public page, which a browser cannot read from another site: that is all this does.
   GET /<study id> -> {ch:[{id,name}]}. It asks as nobody (no login), so a private study stays closed: 403. The app asks for the chapters itself. */
const SITES=['https://towapoman.github.io'],KEEP=300;
const LI=env=>env.LICHESS||'https://lichess.org';
export default {async fetch(q,env,ctx){
  const origin=q.headers.get('Origin')||'',ok=!!origin&&SITES.concat((env.DEV_SITES||'').split(',')).includes(origin);
  const say=(status,body)=>new Response(body?JSON.stringify(body):null,{status,headers:{'Access-Control-Allow-Origin':ok?origin:SITES[0],Vary:'Origin',...(body?{'Content-Type':'application/json'}:{})}});
  const id=(new URL(q.url).pathname.match(/^\/([A-Za-z0-9]{8})$/)||[])[1];
  if(q.method!=='GET'||!ok)return say(403);if(!id)return say(400);
  const C=globalThis.caches?.default,key=new Request('https://openings-study/'+id),hit=C&&await C.match(key);if(hit)return say(200,await hit.json());
  let r;try{r=await fetch(`${LI(env)}/study/${id}?chapters=1`,{headers:{Accept:'application/json','User-Agent':'openings-app'},redirect:'manual'});}catch(e){return say(502);}
  if(!r.ok)return say([403,404,429].includes(r.status)?r.status:r.status===401?403:502);
  let s=null;try{s=(await r.json()).study;}catch(e){}
  if(!s||!Array.isArray(s.chapters))return say(502);if(!['public','unlisted'].includes(s.visibility))return say(403);
  const o={ch:s.chapters.filter(c=>/^[A-Za-z0-9]{8}$/.test(c?.id||'')).map(c=>({id:c.id,name:String(c.name||'').slice(0,100)}))};
  if(C)ctx?.waitUntil(C.put(key,new Response(JSON.stringify(o),{headers:{'Cache-Control':'max-age='+KEEP}})));
  return say(200,o);
}};
