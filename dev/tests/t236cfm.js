// Confirm moves: off by default in normal games, on by default in daily games, both switchable in the game's settings
const {chromium,devices}=require('playwright');(async()=>{const [port,vp,cs]=[process.argv[2],process.argv[3]||'pc',process.argv[4]||'rapid'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const daily=cs.startsWith('daily'),gid=daily?'dly1':'rap1',posts=[];
const full={type:'gameFull',id:gid,rated:false,variant:{key:'standard'},speed:daily?'correspondence':'rapid',clock:daily?null:{initial:600000,increment:0},
 white:{id:'tester',name:'tester',rating:1500},black:{id:'bob',name:'Bob',rating:1480},state:{type:'gameState',moves:'e2e4 e7e5',wtime:daily?259200000:600000,btime:daily?259200000:600000,winc:0,binc:0,status:'started'}};
await c.route('https://lichess.org/**',r=>{const u=r.request().url();if(r.request().method()==='POST')posts.push(u);
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:[{gameId:gid,color:'white',speed:full.speed,isMyTurn:true,opponent:{username:'Bob'}}]}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/api/stream/event'))return r.fulfill({contentType:'application/x-ndjson',body:daily?'':JSON.stringify({type:'gameStart',game:{gameId:gid,id:gid,color:'white',speed:'rapid'}})+'\n'});
 if(u.includes('/api/board/game/stream/'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(full)+'\n'});
 if(u.includes('/api/rel/following'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 return r.fulfill({json:u.includes('/move/')?{ok:true}:[]});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
await c.addInitScript(([gid])=>{localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');localStorage.setItem('ot.onLive',gid);},[gid]);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);
if(daily){await p.evaluate(()=>document.querySelector('#bOnline').click());await p.waitForSelector('#onSide [data-dly]');await p.click('#onSide [data-dly]');}
await p.waitForSelector('#onOv.inGame');await p.waitForTimeout(500);
const bars=await p.evaluate(()=>({top:(document.querySelector('.pzbw #onTop')||{}).innerText,bot:(document.querySelector('.pzbw #onBot')||{}).innerText,side:!!document.querySelector('#onSide #onTop')}));
ok(/Bob/.test(bars.top)&&/tester/.test(bars.bot)&&!bars.side,'names and clocks in bars above and below the board '+JSON.stringify(bars));
if(cs==='rapid-on'||cs==='daily-off'){await p.click('#gear');await p.waitForTimeout(200);const id=cs==='rapid-on'?'#gmCfL':'#gmCfD';
  const st=await p.evaluate(id=>({L:document.querySelector('#gmCfL').checked,D:document.querySelector('#gmCfD').checked,vis:!!document.querySelector(id).offsetParent}),id);
  ok(!st.L&&st.D&&st.vis,'defaults: normal off, daily on, shown in the game settings '+JSON.stringify(st));if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/ingm_'+vp+'.png'});ok(await p.evaluate(()=>{const v=q=>document.querySelector(q).offsetHeight>0;return !v('#gTabs')&&!v('#moreMenu')&&!v('#langTog')&&!v('#arrTog')&&v('#sndOn')&&v('#pcsTog')&&v('#gmZen');}),'in a game: only the board part, no tabs');await p.click(id);await p.click('#gear');await p.waitForTimeout(200);}
if(cs==='rapid')await p.screenshot({path:__dirname+'/ev/cfm_bars_'+vp+'.png'});
const sq=async q=>{await p.click(`#onBoard [data-s="${q}"]`);await p.waitForTimeout(150);};
await sq('g1');await sq('f3');await p.waitForTimeout(500);
const wait=await p.evaluate(()=>!!document.querySelector('#onCf'));const sent=posts.some(u=>/move\/g1f3/.test(u));
if(cs==='rapid'||cs==='daily-off')ok(!wait&&sent,cs+': the move goes at once '+JSON.stringify({wait,sent}));
else{ok(wait&&!sent,cs+': the move waits with No / Yes on the board '+JSON.stringify({wait,sent}));await p.screenshot({path:__dirname+'/ev/cfm_'+cs+'_'+vp+'.png'});
  await p.click('#onCf #onCfY');await p.waitForTimeout(500);ok(posts.some(u=>/move\/g1f3/.test(u))&&!(await p.$('#onCf')),'Yes sends it');}
const saved=await p.evaluate(()=>[localStorage.getItem('ot.cfmL'),localStorage.getItem('ot.cfmD')]);if(cs==='rapid-on'||cs==='daily-off')ok(saved[cs==='rapid-on'?0:1]===(cs==='rapid-on'?'1':'0'),'setting kept '+saved);
if(await p.$('#onDraw')){let d=[];for(let i=0;i<4&&!/Sure|Seguro/.test(d[0]);i++)d=await p.evaluate(()=>{/* in one go: the mocked stream redraws the panel */const e=document.querySelector('#onDraw');e.style.transition='none';e.click();const r=[e.textContent,getComputedStyle(e).backgroundColor];return r;});ok(/Sure|Seguro/.test(d[0])&&d[1]==='rgb(255, 213, 74)','offer draw: Sure? is yellow '+d);if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/draw_'+vp+'.png'});}
console.log(vp,cs,'FAILS',F,'errors',er);await b.close();})();
