// a tapped move slides from the square it left (board turned for Black too): daily game analysis and the main board
const {chromium,devices}=require('playwright');(async()=>{const [port,vp]=[process.argv[2],process.argv[3]||'pc'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const gid='dly1',full={type:'gameFull',id:gid,rated:false,variant:{key:'standard'},speed:'correspondence',clock:null,daysPerTurn:3,
 white:{id:'bob',name:'Bob',rating:1480},black:{id:'tester',name:'tester',rating:1500},state:{type:'gameState',moves:'e2e4',wtime:259200000,btime:259200000,winc:0,binc:0,status:'started'}};
await c.route('https://lichess.org/**',r=>{const u=r.request().url();
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:[{gameId:gid,color:'black',speed:'correspondence',isMyTurn:true,opponent:{username:'Bob',rating:1480}}]}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/api/stream/event'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 if(u.includes('/api/board/game/stream/'))return r.fulfill({contentType:'application/x-ndjson',body:JSON.stringify(full)+'\n'});
 if(u.includes('/api/rel/following'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 return r.fulfill({json:[]});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
await c.addInitScript(()=>{localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');});
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#bOnline').click());await p.waitForTimeout(1200);
await p.waitForSelector('#onSide [data-dly]',{timeout:10000}).catch(async()=>console.log('SIDE',await p.evaluate(async()=>{const r=await fetch('https://lichess.org/api/account/playing?nb=50',{headers:{Authorization:'Bearer t'}});return r.status+' '+(await r.text()).slice(0,200)+' tok '+localStorage.getItem('ot.liTok')+' sc '+localStorage.getItem('ot.liScope')})));await p.click('#onSide [data-dly]');await p.waitForTimeout(800);await p.click('#onAnS');await p.waitForTimeout(300);
const start=(bd,from,to)=>p.evaluate(([bd,from,to])=>{const pc=document.querySelector(`${bd} [data-s="${to}"] .pc`),a=pc&&pc.getAnimations()[0];if(!a)return null;
  const t=a.effect.getKeyframes()[0].transform,m=t.match(/translate\((-?[\d.]+)%,\s*(-?[\d.]+)%\)/),r=pc.parentElement.getBoundingClientRect(),f=document.querySelector(`${bd} [data-s="${from}"]`).getBoundingClientRect();
  return {dx:Math.round(r.left+r.width*m[1]/100-f.left),dy:Math.round(r.top+r.height*m[2]/100-f.top)};},[bd,from,to]);
const tap=async(bd,a,z)=>{await p.click(`${bd} [data-s="${a}"]`);await p.waitForTimeout(150);await p.click(`${bd} [data-s="${z}"]`);return start(bd,a,z);};
let s=await tap('#onBoard','e7','e5');ok(s&&Math.abs(s.dx)<3&&Math.abs(s.dy)<3,'analysis as Black: piece slides from e7 '+JSON.stringify(s));
await p.waitForTimeout(400);s=await tap('#onBoard','g1','f3');ok(s&&Math.abs(s.dx)<3&&Math.abs(s.dy)<3,'analysis, White piece on a turned board: slides from g1 '+JSON.stringify(s));
console.log(vp,'FAILS',F,'errors',er);await b.close();})();
