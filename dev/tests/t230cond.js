// conditional premoves in a daily game: saved from the analysis, played when the opponent plays the expected move, dropped when not
const {chromium,devices}=require('playwright');(async()=>{const [port,vp,cs]=[process.argv[2],process.argv[3]||'pc',process.argv[4]||'game'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const gid='dly1';let cur='e2e4';const posts=[];
const full=()=>({type:'gameFull',id:gid,rated:false,variant:{key:'standard'},speed:'correspondence',clock:null,daysPerTurn:3,
 white:{id:'tester',name:'tester',rating:1500},black:{id:'bob',name:'Bob',rating:1480},state:{type:'gameState',moves:cur,wtime:259200000,btime:259200000,winc:0,binc:0,status:'started'}});
const FEN_E4E5='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
await c.route('https://lichess.org/**',r=>{const u=r.request().url();if(r.request().method()==='POST')posts.push(u);
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:[{gameId:gid,color:'white',speed:'correspondence',isMyTurn:cs==='sweep',fen:cs==='sweep'?FEN_E4E5.split(' ')[0]:'x',opponent:{username:'Bob',rating:1480}}]}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/api/stream/event'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 if(u.includes('/api/board/game/stream/'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(full())+'\n'});
 if(u.includes('/api/rel/following'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 return r.fulfill({json:u.includes('/move/')?{ok:true}:[]});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
await c.addInitScript(([cs])=>{localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');
  if(cs==='sweep'&&!sessionStorage.getItem('s')){sessionStorage.setItem('s',1);localStorage.setItem('ot.cond',JSON.stringify({dly1:[{b:'e2e4',l:['e7e5','g1f3','b8c6','f1b5']}]}));}},[cs]);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
await p.goto(`http://localhost:${port}/`);
if(cs==='sweep'){await p.waitForTimeout(6000);ok(posts.some(u=>/dly1\/move\/g1f3/.test(u)),'with the app open on the menu, a saved line answers the expected move '+JSON.stringify(posts));
  const left=await p.evaluate(()=>localStorage.getItem('ot.cond'));ok(left&&/b8c6/.test(left),'the rest of the line stays saved '+left);console.log(vp,cs,'FAILS',F,'errors',er);await b.close();return;}
await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#bOnline').click());await p.waitForSelector('#onSide [data-dly]');await p.click('#onSide [data-dly]');await p.waitForTimeout(800);
const sq=async q=>{await p.click(`#onBoard [data-s="${q}"]`);await p.waitForTimeout(120);};
ok(!(await p.$('#onCdS')),'no premove button outside the analysis');
await p.click('#onAnS');await p.waitForTimeout(200);for(const q of ['e7','e5','g1','f3','b8','c6','f1','b5'])await sq(q);await p.waitForTimeout(300);
ok(!!(await p.$('#onCdS')),'analysis from the game position, their move first: Premove this line shows');
await p.screenshot({path:__dirname+'/ev/cond_an_'+vp+'.png'});
await p.click('#onCdS');await p.waitForTimeout(300);let st=await p.evaluate(()=>localStorage.getItem('ot.cond'));ok(st==='{"dly1":[{"b":"e2e4","l":["e7e5","g1f3","b8c6","f1b5"]}]}','line saved '+st);
await p.click('#onAnX');await p.waitForTimeout(300);ok(/1 premove line saved/.test(await p.evaluate(()=>document.querySelector('#onSide').innerText)),'the game shows the saved line');
await p.screenshot({path:__dirname+'/ev/cond_game_'+vp+'.png'});
ok(!posts.some(u=>/\/move\//.test(u)),'nothing sent yet');
cur='e2e4 e7e5';await p.waitForTimeout(12000);ok(posts.filter(u=>/move\/g1f3/.test(u)).length===1,'they play e5: Nf3 is sent once by itself '+JSON.stringify(posts));
cur='e2e4 e7e5 g1f3 d7d6';await p.waitForTimeout(12000);st=await p.evaluate(()=>localStorage.getItem('ot.cond'));
ok(!posts.some(u=>/move\/f1b5/.test(u))&&st===null,'they leave the line: nothing more is sent, the line is dropped '+st);
ok(!/premove line/.test(await p.evaluate(()=>document.querySelector('#onSide').innerText)),'the note is gone');
console.log(vp,cs,'FAILS',F,'errors',er);await b.close();})();
