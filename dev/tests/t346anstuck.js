// Analysis never gets stuck: a daily game's Analyze (side lines, stream drops, their move arriving, leaving and coming back) and a finished game on the board
const {chromium,devices}=require('playwright');(async()=>{const [port,vp]=[process.argv[2],process.argv[3]||'pc'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
let moves='e2e4 e7e5 g1f3';const full=()=>({type:'gameFull',id:'dly1',rated:false,variant:{key:'standard'},speed:'correspondence',clock:null,white:{id:'tester',name:'tester',rating:1500},black:{id:'bob',name:'Bob',rating:1480},state:{type:'gameState',moves,wtime:259200000,btime:259200000,winc:0,binc:0,status:'started'}});
await c.route('https://lichess.org/**',r=>{const u=r.request().url();
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:[{gameId:'dly1',color:'white',speed:'correspondence',isMyTurn:false,opponent:{username:'Bob'}}]}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/api/stream/event')||u.includes('following'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 if(u.includes('/api/board/game/stream/'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(full())+'\n'});
 return r.fulfill({json:[]});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
const rep='e4 e5 Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8'.split(' ');
await c.addInitScript(rep=>{localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');localStorage.setItem('ot.games',JSON.stringify([{id:'l:r1',t:Date.now(),src:'lichess',w:'tester',b:'Bob',res:'½-½',san:rep,col:'w'},{id:'l:r2',t:Date.now()-9e5,src:'lichess',w:'tester',b:'Bob',res:'1-0',san:['e4','e5','Nf3','Nc6'],col:'w'}]));},rep);
const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);
const tap=async(id,q)=>{const s=p.locator(`${id} [data-s="${q}"]`);if(vp==='pc')await s.click({timeout:3000});else await s.tap({timeout:3000});await p.waitForTimeout(120);};
const has=(id,q)=>p.evaluate(([id,q])=>!!document.querySelector(`${id} [data-s="${q}"] .pc`),[id,q]);
const mv=async(id,f,t)=>{let e='';try{await tap(id,f);await tap(id,t);}catch(x){e=x.message.split('\n').slice(0,12).join(' ').slice(0,500);}const v=!e&&await has(id,t)&&!await has(id,f);ok(v,id+' '+f+t+' '+e);return v;};
const B='#onBoard';
const enter=async()=>{await p.evaluate(()=>document.querySelector('#onOv').hidden&&document.querySelector('#bOnline').click());await p.waitForSelector('#onSide [data-dly]');await p.click('#onSide [data-dly]');await p.waitForSelector('#onAnS');await p.waitForTimeout(300);};
await enter();await p.click('#onAnS');
await mv(B,'b8','c6');await mv(B,'f1','b5');await mv(B,'a7','a6');
await p.waitForTimeout(5000);await mv(B,'b5','a4');
moves+=' d7d6';await p.waitForTimeout(12000);await mv(B,'g8','f6');
await p.click('[data-nv="-1"]');await p.click('[data-nv="-1"]');await mv(B,'b5','c6');
await p.evaluate(()=>window.onDailyBack());await p.waitForTimeout(300);await p.evaluate(()=>window.onDailyBack());await p.waitForTimeout(500);
await enter();await p.click('#onAnS');await mv(B,'d2','d4');await mv(B,'e5','d4');
await p.screenshot({path:__dirname+'/ev/anstuck_'+vp+'.png'});
await p.evaluate(()=>{window.onDailyBack();window.onDailyBack();});await p.evaluate(()=>document.querySelector('#onClose').click());
// a finished game whose last position is a draw by repetition, then a board line
const open=async i=>{await p.evaluate(()=>document.querySelector('#prGm').click());await p.evaluate(i=>document.querySelectorAll('#gmList [data-gi]')[i].click(),i);await p.waitForTimeout(500);await p.evaluate(()=>{const l=document.querySelector('#landing');if(l&&l.open)l.close();});await p.waitForTimeout(2200);};
const M='#board',back=async n=>{for(let i=0;i<n;i++){await p.evaluate(()=>document.querySelector('#bBack').click());}await p.waitForTimeout(250);};
await open(0);await mv(M,'d2','d4');await mv(M,'e5','d4');// from the last position, a draw by repetition
await back(6);await mv(M,'f1','c4');// a side line
await open(1);await mv(M,'d2','d4');await mv(M,'e5','d4');await back(4);await mv(M,'f1','c4');
console.log(vp,'FAILS',F,'errors',er);await b.close();})();
