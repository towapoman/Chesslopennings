// Lichess daily (correspondence) games never lock the app: no auto-open at start, listed on Play, leave with Back / X / Back to lobby
const {chromium,devices}=require('playwright');(async()=>{const [port,vp,cs]=[process.argv[2],process.argv[3]||'pc',process.argv[4]||'daily'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const rapid=cs==='rapid',gid=rapid?'rap1':'dly1',speed=rapid?'rapid':'correspondence';
const full={type:'gameFull',id:gid,rated:false,variant:{key:'standard'},speed,clock:rapid?{initial:600000,increment:0}:null,daysPerTurn:rapid?undefined:3,
 white:{id:'tester',name:'tester',rating:1500},black:{id:'bob',name:'Bob',rating:1480},state:{type:'gameState',moves:'e2e4 e7e5',wtime:rapid?600000:259200000,btime:259200000,winc:0,binc:0,status:'started'}};
const playing=[{gameId:gid,fullId:gid+'xxxx',color:'white',speed,isMyTurn:true,opponent:{id:'bob',username:'Bob',rating:1480}}];
await c.route('https://lichess.org/**',r=>{const u=r.request().url();
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:playing}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/api/stream/event'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify({type:'gameStart',game:{gameId:gid,id:gid,color:'white',speed}})+'\n'});
 if(u.includes('/api/board/game/stream/'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(full)+'\n'});
 if(u.includes('/api/users/status')||u.endsWith('/chat'))return r.fulfill({json:[]});
 if(u.includes('/api/rel/following'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 return r.fulfill({json:{ok:true}});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
await c.addInitScript(([g])=>{if(!sessionStorage.getItem('seed')){sessionStorage.setItem('seed',1);localStorage.setItem('ot.liTok','test-token');localStorage.setItem('ot.liScope','play');localStorage.setItem('ot.onLive',g);}},[gid]);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const st=()=>p.evaluate(()=>{const o=document.querySelector('#onOv');return {open:!o.hidden,inGame:o.classList.contains('inGame'),live:localStorage.getItem('ot.onLive'),dly:document.querySelectorAll('#onSide [data-dly]').length,lobbyBtn:!!document.querySelector('#onAnS')&&!document.querySelector('#onLobby')};});
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(2500);let s=await st();
if(rapid){ok(s.open&&s.inGame,'rapid game left running reopens at start '+JSON.stringify(s));console.log(vp,cs,'FAILS',F,'errors',er);await b.close();return;}
ok(!s.open,'daily game does not open at start '+JSON.stringify(s));ok(s.live===null,'ot.onLive cleared for a daily game');
await p.evaluate(()=>document.querySelector('#bOnline').click());await p.waitForTimeout(1500);s=await st();
ok(s.open&&!s.inGame&&s.dly===1,'Play lobby lists the daily game, does not jump into it '+JSON.stringify(s));
await p.screenshot({path:__dirname+'/ev/dly_lobby_'+vp+'.png'});
await p.click('#onSide [data-dly]');await p.waitForTimeout(800);s=await st();ok(s.inGame&&s.lobbyBtn,'Open shows the game, Analyse, no Lobby button '+JSON.stringify(s));
await p.screenshot({path:__dirname+'/ev/dly_game_'+vp+'.png'});
// analysis: any piece of either side, nothing sent, no engine, no explorer
const posts=[],expl=[];p.on('request',r=>{if(r.method()==='POST'&&r.url().includes('lichess.org'))posts.push(r.url());if(r.url().includes('explorer'))expl.push(r.url());});
await p.click('#onAnS');await p.waitForTimeout(300);const sq=q=>p.click(`#onBoard [data-s="${q}"]`);
/* taken pieces follow the analysis and go back to the game's when leaving it */
{const cap=()=>p.evaluate(()=>['#onTop','#onBot'].map(q=>[...document.querySelectorAll(q+' .onCap i')].map(e=>e.className).join()).join('|')),k0=await cap();for(const [f,t] of [['d2','d4'],['e5','d4'],['d1','d4']]){await sq(f);await sq(t);await p.waitForTimeout(250);}const k1=await cap();ok(k0==='|'&&k1==='wP|bP','taken pieces in the analysis '+k1);
await p.click('#onNav [data-nv="-1"]');await p.waitForTimeout(250);const k2=await cap();ok(k2==='wP|','one step back '+k2);await p.click('#onAnX');await p.waitForTimeout(300);ok(await cap()===k0,'back to the game: its own');await p.click('#onAnS');await p.waitForTimeout(300);}
await sq('g1');await sq('f3');await p.waitForTimeout(250);await sq('b8');await sq('c6');await p.waitForTimeout(250);await sq('f1');await sq('b5');await p.waitForTimeout(300);
let a=await p.evaluate(()=>({line:(document.querySelector('#onAnL')||{}).textContent,f3:!!document.querySelector('#onBoard [data-s="f3"] .wN'),eng:!!document.querySelector('#onOv #eng,#onOv .elines'),draw:!!document.querySelector('#onDraw')}));
ok(/Nf3/.test(a.line)&&/Nc6/.test(a.line)&&/Bb5/.test(a.line)&&a.f3&&!a.draw,'analysis plays both sides '+JSON.stringify(a));
await p.screenshot({path:__dirname+'/ev/dly_an_'+vp+'.png'});
await p.click('#onNav [data-nv="-1"]');await p.waitForTimeout(250);a=await p.evaluate(()=>document.querySelector('#onAnL button.on').textContent);ok(/Nc6/.test(a),'arrows step through the analysis '+a);
await sq('f1');await sq('c4');await p.waitForTimeout(300);
a=await p.evaluate(()=>({rows:document.querySelectorAll('#onAnL .moveTurn').length,side:(document.querySelector('#onAnL .variation')||{}).textContent||'',main:[...document.querySelectorAll('#onAnL .moveTurn')].map(e=>e.textContent).join('|'),on:document.querySelector('#onAnL button.on').textContent}));
ok(!/Bb5/.test(a.main)&&/Bc4/.test(a.main)&&!a.side&&a.on==='Bc4','plain analysis: a move from an earlier point replaces what came after, no side lines '+JSON.stringify(a));
await p.screenshot({path:__dirname+'/ev/dly_var_'+vp+'.png'});
await p.click('#onAnL button:text-is("Nc6")');await p.waitForTimeout(300);a=await p.evaluate(()=>({on:document.querySelector('#onAnL button.on').textContent,c4:!!document.querySelector('#onBoard [data-s="c4"] .wB')}));ok(a.on==='Nc6'&&!a.c4,'tapping a move shows it '+JSON.stringify(a));
ok(!posts.some(u=>/move|draw|resign|abort/.test(u))&&!expl.length,'nothing sent, no explorer '+JSON.stringify(posts)+expl.length);
await p.goBack();await p.waitForTimeout(500);a=await p.evaluate(()=>({an:!!document.querySelector('#onAnB'),inG:document.querySelector('#onOv').classList.contains('inGame'),f3:!!document.querySelector('#onBoard [data-s="f3"] .wN'),e4:!!document.querySelector('#onBoard [data-s="e4"] .wP')}));
ok(!a.an&&a.inG&&!a.f3&&a.e4,'Back leaves the analysis, the game is as it was '+JSON.stringify(a));
// a daily move waits for Confirm
await sq('g1');await sq('f3');await p.waitForTimeout(400);
a=await p.evaluate(()=>({f3:!!document.querySelector('#onBoard [data-s="f3"] .wN'),y:!!document.querySelector('#onCf #onCfY'),n:!!document.querySelector('#onCf #onCfN'),mid:(()=>{const c=document.querySelector('#onCf'),b=document.querySelector('#onBoard');if(!c)return false;const r=c.getBoundingClientRect(),q=b.getBoundingClientRect();return Math.abs((r.left+r.right)/2-(q.left+q.right)/2)<4&&Math.abs((r.top+r.bottom)/2-(q.top+q.bottom)/2)<4;})()}));
ok(a.f3&&a.y&&a.n&&a.mid&&!posts.some(u=>/move/.test(u)),'a daily move waits on the board with Confirm / Cancel, nothing sent '+JSON.stringify(a)+JSON.stringify(posts));
await p.screenshot({path:__dirname+'/ev/dly_cf_'+vp+'.png'});
await p.waitForTimeout(2000);a=await p.evaluate(()=>!!document.querySelector('#onCfY')&&!!document.querySelector('#onBoard [data-s="f3"] .wN'));ok(a,'the waiting move survives the game stream reconnecting');
await p.click('#onCf #onCfN');await p.waitForTimeout(400);a=await p.evaluate(()=>({g1:!!document.querySelector('#onBoard [data-s="g1"] .wN'),y:!!document.querySelector('#onCfY')}));ok(a.g1&&!a.y,'Cancel takes the move back '+JSON.stringify(a));
await sq('g1');await sq('f3');await p.waitForTimeout(300);await p.click('#onCf #onCfY');await p.waitForTimeout(600);
ok(posts.some(u=>/move\/g1f3/.test(u)),'Confirm sends the move '+JSON.stringify(posts));
await p.goBack();await p.waitForTimeout(500);s=await st();ok(s.open&&!s.inGame&&s.dly===1,'Back leaves the game (no Lobby button) '+JSON.stringify(s));
await p.click('#onSide [data-dly]');await p.waitForTimeout(800);await p.goBack();await p.waitForTimeout(800);s=await st();ok(s.open&&!s.inGame,'phone Back leaves the game '+JSON.stringify(s)+' url '+p.url());
await p.click('#onSide [data-dly]');await p.waitForTimeout(800);await p.click('#onAnS');await p.waitForTimeout(300);await p.click('#onClose');await p.waitForTimeout(400);
s=await st();ok(s.open&&s.inGame&&!(await p.$('#onAnB')),'top Back in the analysis goes back to the game '+JSON.stringify(s));
await p.click('#onClose');await p.waitForTimeout(500);s=await st();ok(s.open&&!s.inGame&&s.dly===1,'top Back in the game leaves the game '+JSON.stringify(s));
await p.click('#onClose');await p.waitForTimeout(500);s=await st();ok(!s.open,'top Back on the Play screen closes it '+JSON.stringify(s));
await p.evaluate(()=>document.querySelector('#bOnline').click());await p.waitForTimeout(1200);s=await st();ok(s.open&&!s.inGame,'reopening Play shows the lobby, not the game '+JSON.stringify(s));
console.log(vp,cs,'FAILS',F,'errors',er);await b.close();})();
