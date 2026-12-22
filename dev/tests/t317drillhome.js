// leaving "Drill from here" puts back the position where it was pressed. node t317drillhome.js <port> pc|phone
const {chromium,devices}=require('playwright');(async()=>{const [,,port='8767',m='phone']=process.argv,b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const c=await b.newContext({...(m==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']),serviceWorkers:'block'});
const L=[['a','e4 d5 exd5 Qxd5 Nc3 Qa5 d4'],['b','e4 d5 exd5 Qxd5 Nc3 Qd6 d4']].map(([id,s])=>({id,name:'Scandi '+id,side:'w',moves:s.split(' '),t:1}));
await c.addInitScript(([l,p])=>{if(localStorage.getItem('ot.lines.v1'))return;localStorage.setItem('ot.lang','es');localStorage.setItem('ot.lines.v1',l);localStorage.setItem('ot.pos.v1',p);},[JSON.stringify(L),JSON.stringify({line:L[0].moves,ply:4,orient:'w'})]);
const p=await c.newPage(),er=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>er.push(e.message));const w=n=>p.waitForTimeout(n),pos=()=>p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('ot.pos.v1'));return x.ply+' '+x.line.join(' ')+' '+x.orient;}),mv=async(a,z)=>{await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${z}]`);await w(1300);},on=()=>p.evaluate(()=>document.body.classList.contains('drilling'));
await p.goto(`http://localhost:${port}/`);await w(1200);await p.click('#landLinks button >> nth=0');await w(900);const P0=await pos();console.log('     '+P0);ok(P0.startsWith('4 '),'at move 4 of a line');
const here=async()=>{await p.click('#bDrill');await p.click('#dHere');await w(700);ok(await on(),'drilling from here');};
await here();await mv('b1','c3');await p.click('#dStop');await w(300);ok(!await on()&&await pos()===P0,'Stop: back where it was pressed: '+await pos());
await here();await mv('b1','c3');await p.goBack().catch(()=>{});await w(500);await p.click('#dxYes');await w(300);ok(!await on()&&await pos()===P0,'Back and Yes: the same');
await here();await mv('b1','c3');await mv('d2','d4');await p.click('#dNext');await w(700);await mv('b1','c3');await mv('d2','d4');await p.click('#dAgain').catch(()=>{});await w(500);await p.click('#dStop');await w(300);ok(await pos()===P0,'after both lines and Again: the same '+await pos());
await p.click('#bFwd');await w(200);ok((await pos()).startsWith('5 '),'and the line goes on from there');await p.click('#bBack');
await p.click('#bDrill');await p.click('#dAll');await w(700);await mv('e2','e4');await p.click('#dStop');await w(300);ok(await pos()!==P0,'a normal drill stays as before: '+await pos());
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
