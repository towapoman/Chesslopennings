// the best move found by the game's analysis is kept (rep.b): its arrow is there at once and does not change; other positions as before, and remembered.
// node t318best.js <port> pc|phone
const {chromium,devices}=require('playwright');(async()=>{const [,,port='8811',m='phone']=process.argv,b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const c=await b.newContext({...(m==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']),serviceWorkers:'block'});
const S='e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'.split(' '),G={id:'d:1',t:Date.now(),src:'direct',w:'Ana',b:'Beto',col:'w',res:'0-1',why:'Mate',tc:'10+0',san:S};
/* the queue waits when this computer's battery is low */await c.addInitScript(()=>{delete Navigator.prototype.getBattery;});
await c.addInitScript(g=>{if(localStorage.getItem('ot.games'))return;localStorage.setItem('ot.lang','es');localStorage.setItem('ot.games',g);},JSON.stringify([G]));
const p=await c.newPage(),er=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>er.push(e.message));
const home=async()=>{await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(900);await p.evaluate(()=>{const l=document.querySelector('#landing');if(l.open)l.close();});},open=()=>p.evaluate(()=>{document.querySelector('#prGm').click();document.querySelector('[data-gi]').click();});
const rep=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ot.games'))[0].rep),wait=async()=>{for(let i=0;i<1200;i++){const r=await rep();if(r?.b!=null)return r;await p.waitForTimeout(200);}return null;};
const dec=(r,i)=>[0,1].map(k=>{const n=r.b.charCodeAt(i*2+k)-48;return 'abcdefgh'[n&7]+((n>>3)+1);}).join('');
await home();await open();const r=await wait();ok(r&&r.b.length===30&&r.b.slice(-2)==='  ','a move per position: '+(r&&r.b.match(/../g).slice(0,14).map((_,i)=>dec(r,i))));if(!r)process.exit(1);
const n0=r.s;await p.evaluate(()=>{window.LOG=[];new MutationObserver(()=>LOG.push([...document.querySelectorAll('#arrows polygon')].map(e=>e.getAttribute('points')))).observe(document.querySelector('#arrows g'),{childList:true});});
const setPly=async k=>{while(await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.pos.v1')).ply)>k){await p.click('#bBack');await p.waitForTimeout(60);}/* in one go, so no drawing of the position before gets in the log */await p.evaluate(async()=>{document.querySelector('#bFwd').click();await 0;LOG.length=0;LOG.push([...document.querySelectorAll('#arrows polygon')].map(e=>e.getAttribute('points')));});};
const arr=()=>p.evaluate(()=>[...document.querySelectorAll('#arrows polygon')].map(e=>e.getAttribute('points')));
await p.evaluate(()=>0);const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.pos.v1')).ply);if(st<8)for(let i=st;i<8;i++){await p.click('#bFwd');await p.waitForTimeout(60);}
await setPly(5);await p.waitForTimeout(90);const a0=await arr();await p.waitForTimeout(4200);const log=(await p.evaluate(()=>LOG)).filter(x=>x.length),a1=await arr();
ok(a0.length>=1,'the arrow is there at once: '+a0.length);ok(new Set(log.map(x=>x.at(-1))).size===1,'the main one never changes, '+log.length+' drawings');ok(a1.length===3,'three at the end: '+a1.length);
await setPly(5);await p.waitForTimeout(90);ok((await arr()).join()===a1.join(),'coming back: the same three at once');
/* closing the app: still there, without searching */
await home();await open();await p.waitForTimeout(600);for(let i=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.pos.v1')).ply);i<7;i++){await p.click('#bFwd');await p.waitForTimeout(60);}
await p.evaluate(()=>{window.LOG=[];});await setPly(5);await p.waitForTimeout(90);const a2=await arr();ok(a2.join()===a1.join(),'after a reload: the same three at once '+a2.length);console.log('     kept: '+await p.evaluate(()=>{const t=localStorage.getItem('ot.engM');return JSON.parse(t).length+' positions, '+t.length+' characters';}));
/* a report from before, without moves: completed, same numbers */
await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('ot.games'));delete a[0].rep.b;localStorage.setItem('ot.games',JSON.stringify(a));localStorage.removeItem('ot.anOp');localStorage.removeItem('ot.anPart');});
await home();const q=await wait();ok(q&&q.s===n0&&q.b===r.b,'an old report is completed, same numbers and moves '+(q?(q.s===n0)+' '+q.b+' | '+r.b:'none in time'));
if(await p.evaluate(()=>document.querySelector('#pzOv').hidden))await p.screenshot({path:`dev/tests/t318_${m}.png`});
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
