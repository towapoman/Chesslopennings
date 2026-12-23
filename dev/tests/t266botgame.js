// the computer game on the game screen: level and colour, moves, takeback, looking back, reopening, resign, mate, play again. node t266botgame.js <port> pc|phone|land
const {chromium,devices}=require('playwright');const D=process.env.SHOTS;(async()=>{const [,,port='8811',m='phone']=process.argv;const b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const c=await b.newContext({...(m==='pc'?{viewport:{width:1366,height:768}}:m==='land'?devices['Pixel 5 landscape']:devices['Pixel 5']),serviceWorkers:'block'}),p=await c.newPage(),er=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>{if(!/Access is denied/.test(e.message))er.push(e.message);});
/* a note at the start position from before must not show anywhere here */
await c.addInitScript(()=>{localStorage.setItem('ot.lang','es');localStorage.setItem('ot.onCol','white');if(!localStorage.getItem('ot.notes'))localStorage.setItem('ot.notes',JSON.stringify({'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -':'NOTA VIEJA'}));});
const go=async()=>{await p.goto('about:blank');await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1200);},rec=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ot.botG')||'null')),shot=n=>D&&p.screenshot({path:`${D}/bot_${n}_${m}.png`});
const wait=n=>p.waitForFunction(n=>(JSON.parse(localStorage.getItem('ot.botG')||'{"san":[]}').san.length)>=n,n,{timeout:15000});
const mv=async(a,z)=>{for(const s of [a,z]){const r=await p.evaluate(s=>{const e=document.querySelector('#onBoard').getBoundingClientRect(),w=e.width/8;return [e.x+('abcdefgh'.indexOf(s[0])+.5)*w,e.y+(8-+s[1]+.5)*w];},s);await p.mouse.click(...r);await p.waitForTimeout(150);}};
const inG=()=>p.evaluate(()=>!document.querySelector('#onOv').hidden&&document.querySelector('#onOv').classList.contains('inGame'));
const play=async()=>{await p.evaluate(()=>{const l=document.querySelector('#landing');if(l.open)document.querySelector('#landBoard').click();});await p.waitForTimeout(900);await p.evaluate(()=>[...document.querySelectorAll('#appNav button')].find(x=>/Jugar/.test(x.textContent)).click());await p.waitForTimeout(300);await p.click('#botB');await p.waitForTimeout(200);};
await go();await play();await p.click('[data-lv="2"]');await shot('setup');await p.click('#botNew');await p.waitForTimeout(500);
ok(await inG(),'game screen');ok(/Computadora 2/.test(await p.innerText('#onTop')),'the computer on top: '+(await p.innerText('#onTop')).replace(/\s+/g,' '));
ok(await p.evaluate(()=>{const v=e=>e&&e.getBoundingClientRect().width>0;return !v(document.querySelector('.onCk'))&&!v(document.querySelector('#onChat'))&&!v(document.querySelector('#onDraw'));}),'no clock, no chat, no draw button');
ok(!(await p.evaluate(()=>document.body.innerText.includes('NOTA VIEJA'))),'no note from the start position');
await mv('a2','a3');await wait(2);await p.waitForTimeout(400);await shot('game');let r=await rec();ok(r.san[0]==='a3'&&r.san.length===2,'it answers: '+r.san);
await p.click('#onTkB');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.querySelector('#onBoard [data-s="a2"] .wP')&&!document.querySelector('#onBoard [data-s="a3"] .pc')),'takeback: both moves back');
/* take it back while the computer thinks, then another move: only one answer, to the new move */
await mv('h2','h3');await p.click('#onTkB');await p.waitForTimeout(100);await mv('b2','b3');await wait(2);await p.waitForTimeout(1500);r=await rec();ok(r.san[0]==='b3'&&r.san.length===2,'takeback while it thinks: '+r.san);
await p.click('[data-nv="-1"]');await p.waitForTimeout(300);await mv('g2','g3');ok((await rec()).san.length===2,'looking back: no moves');await p.click('[data-nv="e"]');
await mv('g2','g3');await go();await wait(4);ok(await inG(),'reopened: same game, it goes on by itself: '+(await rec()).san);ok(!(await p.evaluate(()=>document.querySelector('#landing').open)),'no menu over it');
await p.evaluate(()=>history.back());await p.waitForTimeout(400);ok(await inG(),'Back does not leave the game');await p.click('#onClose');ok(await inG(),'nor does the X');
await p.click('#onRes2');await p.click('#onRes2');await p.waitForTimeout(800);await shot('epic');await p.click('.epic');await p.waitForTimeout(500);await shot('over');
ok(/Has perdido/.test(await p.innerText('#onRes'))&&!(await rec()),'resigned');const gs=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.games')));ok(gs.length===1&&gs[0].src==='bot'&&gs[0].res==='0-1'&&gs[0].san.length===4,'saved once: '+JSON.stringify([gs[0].w,gs[0].b,gs[0].res,gs[0].why,gs[0].tc]));
if(m==='land')await p.evaluate(()=>history.back()); /* there the report covers the buttons */await p.waitForTimeout(300);await p.click('#onAgain');await p.waitForTimeout(400);ok(await inG()&&!!(await p.$('#onAbort')),'play again');await p.click('#onAbort');await p.waitForTimeout(300);ok(!!(await p.$('#botNew'))&&!(await inG()),'abort: back to the level screen');
/* black: the computer starts, the board is turned */
await p.click('[data-col="black"]');await p.click('#botNew');await wait(1);ok(await p.evaluate(()=>document.querySelector('#onBoard .sq').dataset.s==='h1')&&!(await p.$('#onTkB')),'as black: it starts');
/* mate, then analyse */
await p.evaluate(()=>localStorage.setItem('ot.botG',JSON.stringify({k:'bot',id:'b1',lv:2,side:'w',san:['e4','e5','Bc4','Nc6','Qh5','Nf6'],t:Date.now()})));await go();await mv('h5','f7');await p.waitForTimeout(900);await p.click('.epic');await p.waitForTimeout(400);ok(/Has ganado.*mate/i.test(await p.innerText('#onRes')),'mate: '+await p.innerText('#onRes'));
await p.waitForFunction(()=>/\d+%/.test(document.querySelector('#onRpB').textContent)&&!/Analizando/.test(document.querySelector('#onRpB').textContent),null,{timeout:60000});ok(true,'report');
await p.click('#onRp .repAn');await p.waitForTimeout(600);ok(await p.evaluate(()=>document.querySelector('#onOv').hidden&&/Qxf7#/.test(document.querySelector('#moves').innerText)),'Analyse: the game on the board');await shot('ana');
await go();ok(await p.evaluate(()=>document.querySelector('#landing').open),'finished: the menu as always');
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
