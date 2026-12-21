// premove worker: /set checks the game with the token, the cron plays the expected answer, drops dead lines, forgets ended games
import w from '../../premove/worker.js';
let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const kv=new Map(),env={PM:{get:async k=>kv.get(k)||null,put:async(k,v)=>kv.set(k,v)},LICHESS:'https://li.test'};
let state={fen:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR',my:false,on:true};const posts=[];
globalThis.fetch=async(url,o={})=>{const u=String(url);const auth=(o.headers||{}).Authorization;if(auth!=='Bearer good')return new Response('',{status:401});
  if(u.includes('/api/account/playing'))return Response.json({nowPlaying:state.on?[{gameId:'abcdefgh',speed:'correspondence',color:'white',isMyTurn:state.my,fen:state.fen}]:[]});
  if(o.method==='POST'&&u.includes('/move/')){posts.push(u.split('/move/')[1]);return Response.json({ok:true});}
  return new Response('',{status:404});};
const set=(body,origin='https://towapoman.github.io')=>w.fetch(new Request('https://x/set',{method:'POST',headers:{Origin:origin,'content-type':'application/json'},body:JSON.stringify(body)}),env);
const L=[{b:'e2e4',l:['e7e5','g1f3','b8c6','f1b5']},{b:'e2e4',l:['c7c5','g1f3']}];
ok((await set({tok:'good',gid:'abcdefgh',lines:L},'https://evil.com')).status===403,'other sites are refused');
ok((await set({tok:'bad',gid:'abcdefgh',lines:L})).status===401,'a bad token is refused');
ok((await set({tok:'good',gid:'zzzzzzzz',lines:L})).status===404,'a game that is not yours is refused');
ok((await set({tok:'good',gid:'abcdefgh',lines:[{b:'x',l:['e7e5','g1f3']}]})).status===400,'bad moves are refused');
ok((await set({tok:'good',gid:'abcdefgh',lines:L})).status===200&&JSON.parse(kv.get('all')).abcdefgh.lines.length===2,'lines saved');
const tick=()=>{let p;w.scheduled({}, env,{waitUntil:x=>p=x});return p;};
await tick();ok(!posts.length,'their turn: nothing played');
state={...state,my:true,fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR'};await tick();
ok(posts.join()==='g1f3','they play e5: Nf3 is played');let a=JSON.parse(kv.get('all')).abcdefgh;ok(a&&a.lines.length===1&&a.lines[0].l[0]==='e7e5','only the e5 line stays');
state={...state,my:true,fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R'};await tick();ok(posts.join()==='g1f3,f1b5','then Nc6: Bb5 is played');ok(!JSON.parse(kv.get('all')).abcdefgh,'line used up: game forgotten');
await set({tok:'good',gid:'abcdefgh',lines:L});state={...state,my:true,fen:'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR'};await tick();
ok(posts.length===2&&!JSON.parse(kv.get('all')).abcdefgh,'they play something else: nothing played, lines dropped');
await set({tok:'good',gid:'abcdefgh',lines:L});state={...state,on:false};await tick();ok(!JSON.parse(kv.get('all')).abcdefgh,'game ended: forgotten');
state={...state,on:true};await set({tok:'good',gid:'abcdefgh',lines:L});ok((await set({tok:'good',gid:'abcdefgh',lines:[]})).status===200&&!JSON.parse(kv.get('all')).abcdefgh,'Clear deletes them');
console.log('worker FAILS',F);
