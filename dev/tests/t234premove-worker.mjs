// premove worker: /set checks the game with the token, the cron plays the expected answer, drops dead lines, forgets ended games
import w from '../../premove/worker.js';
let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const kv=new Map(),env={PM:{get:async k=>kv.get(k)||null,put:async(k,v)=>kv.set(k,v)},LICHESS:'https://li.test'};
let state={mv:'e2e4',my:false,on:true};const posts=[];
globalThis.fetch=async(url,o={})=>{const u=String(url);const auth=(o.headers||{}).Authorization;const col=auth==='Bearer good'?'white':auth==='Bearer rival'?'black':'';if(!col)return new Response('',{status:401});
  if(u.includes('/api/account/playing'))return Response.json({nowPlaying:state.on?[{gameId:'abcdefgh',speed:'correspondence',color:col,isMyTurn:state.my===(col==='white'),fen:'x'}]:[]});
  if(u.includes('/game/stream/'))return state.dead?new Response('',{status:500}):new Response(JSON.stringify({type:'gameFull',state:{moves:state.mv}})+'\n');
  if(o.method==='POST'&&u.includes('/move/')){posts.push(u.split('/move/')[1]);return Response.json({ok:true});}
  return new Response('',{status:404});};
const set=(body,origin='https://towapoman.github.io')=>w.fetch(new Request('https://x/set',{method:'POST',headers:{Origin:origin,'content-type':'application/json'},body:JSON.stringify(body)}),env);
const L=[{b:'e2e4',l:['e7e5','g1f3','b8c6','f1b5']},{b:'e2e4',l:['c7c5','g1f3']}];
ok((await set({tok:'good',gid:'abcdefgh',lines:L},'https://evil.com')).status===403,'other sites are refused');
ok((await set({tok:'bad',gid:'abcdefgh',lines:L})).status===401,'a bad token is refused');
ok((await set({tok:'good',gid:'zzzzzzzz',lines:L})).status===404,'a game that is not yours is refused');
ok((await set({tok:'good',gid:'abcdefgh',lines:[{b:'x',l:['e7e5','g1f3']}]})).status===400,'bad moves are refused');
ok((await set({tok:'good',gid:'abcdefgh',lines:L})).status===200&&JSON.parse(kv.get('all'))['abcdefgh:white'].lines.length===2,'lines saved');
const tick=()=>{let p;w.scheduled({}, env,{waitUntil:x=>p=x});return p;};
await tick();ok(!posts.length,'their turn: nothing played');
state={...state,my:true,mv:'e2e4 e7e5'};await tick();
ok(posts.join()==='g1f3','they play e5: Nf3 is played');let a=JSON.parse(kv.get('all'))['abcdefgh:white'];ok(a&&a.lines.length===1&&a.lines[0].l[0]==='e7e5','only the e5 line stays');
state={...state,my:true,mv:'e2e4 e7e5 g1f3 b8c6'};await tick();ok(posts.join()==='g1f3,f1b5','then Nc6: Bb5 is played');ok(!JSON.parse(kv.get('all'))['abcdefgh:white'],'line used up: game forgotten');
await set({tok:'good',gid:'abcdefgh',lines:L});state={...state,my:true,mv:'e2e4 e7e6'};await tick();
ok(posts.length===2&&!JSON.parse(kv.get('all'))['abcdefgh:white'],'they play something else: nothing played, lines dropped');
await set({tok:'good',gid:'abcdefgh',lines:L});state={...state,on:false};await tick();ok(!JSON.parse(kv.get('all'))['abcdefgh:white'],'game ended: forgotten');
state={...state,on:true};await set({tok:'good',gid:'abcdefgh',lines:L});ok((await set({tok:'good',gid:'abcdefgh',lines:[]})).status===200&&!JSON.parse(kv.get('all'))['abcdefgh:white'],'Clear deletes them');
// the same position twice in a line, with another answer each time
state={mv:'g1f3',my:true,on:true};posts.length=0;await set({tok:'rival',gid:'abcdefgh',lines:[{b:'',l:['g1f3','g8f6','f3g1','f6g8','g1f3','d7d5']}]});
for(const mv of ['g1f3','g1f3 g8f6 f3g1','g1f3 g8f6 f3g1 f6g8 g1f3']){state={...state,my:false,mv};await tick();}
ok(posts.join()==='g8f6,f6g8,d7d5','repeated position: the answer is the one for this moment '+posts);
// both players have premoves in the same game
state={mv:'e2e4',my:false,on:true};const K=()=>Object.keys(JSON.parse(kv.get('all'))).sort().join();
await set({tok:'rival',gid:'abcdefgh',lines:[{b:'',l:['e2e4','c7c5']}]});await set({tok:'good',gid:'abcdefgh',lines:L});ok(K()==='abcdefgh:black,abcdefgh:white','both kept '+K());
await set({tok:'good',gid:'abcdefgh',lines:[]});ok(K()==='abcdefgh:black','clearing mine leaves the rival\'s');
state={...state,dead:true};posts.length=0;await tick();ok(!posts.length&&K()==='abcdefgh:black','moves not known: nothing played, nothing lost');state={...state,dead:false};await tick();ok(posts.join()==='c7c5','next minute it is played');
// saved before each player had an entry; and saved again while the server was asking Lichess
kv.set('all',JSON.stringify({abcdefgh:{tok:'good',col:'white',lines:L}}));state={mv:'e2e4 e7e5',my:true,on:true};posts.length=0;const f0=globalThis.fetch;
globalThis.fetch=async(u,o)=>{if(String(u).includes('/move/')){globalThis.fetch=f0;await set({tok:'good',gid:'abcdefgh',lines:[{b:'e2e4 e7e5 g1f3',l:['d7d6','d2d4']}]});}return f0(u,o);};
await tick();ok(posts.join()==='g1f3','old entry still works');ok(JSON.parse(kv.get('all'))['abcdefgh:white'].lines[0].l[0]==='d7d6','lines saved meanwhile are not lost');
console.log('worker FAILS',F);
