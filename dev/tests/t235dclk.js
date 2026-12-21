// daily games: clocks in days+hours / h:mm / m:ss, and the Play box with a small board and the time left
const {chromium,devices}=require('playwright');(async()=>{const [port,vp]=[process.argv[2],process.argv[3]||'pc'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const gid='dly1',FEN='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R';let wt=90000000,bt=4000000;
const full=()=>({type:'gameFull',id:gid,rated:false,variant:{key:'standard'},speed:'correspondence',clock:null,daysPerTurn:3,
 white:{id:'tester',name:'tester',rating:1500},black:{id:'bob',name:'Bob',rating:1480},state:{type:'gameState',moves:'e2e4 e7e5 g1f3 b8c6',wtime:wt,btime:bt,winc:0,binc:0,status:'started'}});
await c.route('https://lichess.org/**',r=>{const u=r.request().url();
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:[
   {gameId:gid,color:'white',speed:'correspondence',isMyTurn:true,secondsLeft:190800,fen:FEN,opponent:{username:'Bob',rating:1480}},
   {gameId:'dly2',color:'black',speed:'correspondence',isMyTurn:false,secondsLeft:null,fen:'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR',opponent:{username:'aaaishaaa',rating:1497}},
   {gameId:'dly3',color:'white',speed:'correspondence',isMyTurn:true,secondsLeft:2700,fen:FEN,opponent:{username:'Zed',rating:1610}}]}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/api/stream/event'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 if(u.includes('/api/board/game/stream/'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(full())+'\n'});
 if(u.includes('/api/rel/following'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 return r.fulfill({json:[]});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
await c.addInitScript(()=>{localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');});
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#bOnline').click());await p.waitForSelector('#onSide [data-dly]');await p.waitForTimeout(300);
const rows=await p.evaluate(()=>[...document.querySelectorAll('#onSide .dRow')].map(r=>({t:r.querySelector('.dInf').innerText.replace(/\n/g,' | '),pcs:r.querySelectorAll('.dMini b').length,first:(r.querySelector('.dMini b')||{}).className})));
ok(rows.length===3&&rows[0].t==='Bob 1480 | Your turn · 2d 5h'&&rows[1].t==='aaaishaaa 1497 | Their turn'&&rows[2].t==='Zed 1610 | Your turn · 45:00','rows: name, rating, turn, time left '+JSON.stringify(rows));
ok(rows[0].pcs===32&&rows[1].pcs===32,'a small board of each position');
ok(rows[1].first==='wR','Black sees the board from Black\'s side (white rook top left) '+rows[1].first);
await p.screenshot({path:__dirname+'/ev/dclk_lobby_'+vp+'.png'});
await p.click('#onSide [data-dly="dly1"]');await p.waitForTimeout(900);
const ck=await p.evaluate(()=>[...document.querySelectorAll('#onSide .onCk')].map(e=>e.textContent));ok(ck.includes('1d 1h')&&ck.includes('1:06'),'clocks: 1d 1h over a day, h:mm under a day '+JSON.stringify(ck));
wt=1500000;bt=200000;await p.waitForTimeout(3500);const ck2=await p.evaluate(()=>[...document.querySelectorAll('#onSide .onCk')].map(e=>e.textContent));ok(ck2.some(x=>/^2[45]:\d\d$/.test(x))&&ck2.includes('3:20'),'under an hour: m:ss '+JSON.stringify(ck2));
await p.screenshot({path:__dirname+'/ev/dclk_game_'+vp+'.png'});
console.log(vp,'FAILS',F,'errors',er);await b.close();})();
