/* Passes a game-invite or friend-request notification on to the browser's push service (Cloudflare Worker, see push.js).
   The message arrives already encrypted for the other person's device: this only signs the request, and stores nothing. */
const SITES=['https://towapoman.github.io'];
const HOSTS=/(^|\.)(googleapis\.com|google\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const text=o=>b64(new TextEncoder().encode(JSON.stringify(o)));
async function sign(jwk,aud){
  const k=JSON.parse(jwk),alg={name:'ECDSA',namedCurve:'P-256'},key=await crypto.subtle.importKey('jwk',k,alg,false,['sign']);
  const head=text({typ:'JWT',alg:'ES256'})+'.'+text({aud,exp:Math.floor(Date.now()/1000)+3600,sub:SITES[0]+'/Chesslopennings/'});
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(head));
  const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const pub=new Uint8Array(65);pub[0]=4;pub.set(bytes(k.x),1);pub.set(bytes(k.y),33);
  return `vapid t=${head}.${b64(sig)}, k=${b64(pub)}`;
}
export default {async fetch(q,env){
  const origin=q.headers.get('Origin')||'',ok=SITES.concat((env.DEV_SITES||'').split(',')).includes(origin)&&!!origin;
  const cors={'Access-Control-Allow-Origin':ok?origin:SITES[0],'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'x-endpoint, x-ttl','Access-Control-Max-Age':'86400',Vary:'Origin'};
  const say=(status)=>new Response(null,{status,headers:cors});
  if(q.method==='OPTIONS')return say(204);
  if(q.method!=='POST'||!ok)return say(403);
  let to;try{to=new URL(q.headers.get('x-endpoint'));}catch(e){return say(400);}
  if(to.protocol!=='https:'||to.port||!HOSTS.test(to.hostname))return say(400);
  const body=await q.arrayBuffer();if(!body.byteLength||body.byteLength>4096)return say(413);
  /* TTL: an invite the friend cannot receive within 10 minutes is dropped; a friend request waits up to 7 days */
  const ttl=Math.min(604800,Math.max(0,parseInt(q.headers.get('x-ttl')||'600',10)||0));
  const r=await fetch(to,{method:'POST',body,redirect:'manual',headers:{Authorization:await sign(env.VAPID_JWK,to.origin),'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:String(ttl),Urgency:'high'}});
  return say(r.ok?204:r.status===404||r.status===410?410:502);
}};
