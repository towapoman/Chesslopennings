// the game against the computer comes back when the app is opened again. node t255bot.js <port> pc|phone
const {chromium,devices}=require('playwright');(async()=>{const [,,port='8811',m='phone']=process.argv;const b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const c=await b.newContext({...(m==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']),serviceWorkers:'block'}),p=await c.newPage(),er=[];p.on('pageerror',e=>{if(!/Access is denied/.test(e.message))er.push(e.message);});
await c.addInitScript(()=>localStorage.setItem('ot.lang','es'));await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(900);
const st=()=>p.evaluate(()=>{const r=JSON.parse(localStorage.getItem('ot.botG')||'null'),v=e=>e&&e.getBoundingClientRect().width>0;return {on:document.body.classList.contains('botOn')&&v(document.querySelector('#botBar')),san:r?r.san.join(' '):'',n:r?r.san.length:0,lv:document.querySelector('#botL').textContent,pc:[...document.querySelectorAll('#board .pc')].map(e=>e.className+(e.closest('[data-s]')||{dataset:{}}).dataset.s).sort().join()+document.querySelector('#moves').innerText.replace(/\s+/g,' '),menu:!!document.querySelector('#landing[open]')};});
const wait=n=>p.waitForFunction(n=>(JSON.parse(localStorage.getItem('ot.botG')||'{"san":[]}').san.length)>=n,n,{timeout:15000});
const mv=async(a,z)=>{for(const s of [a,z]){const r=await p.evaluate(s=>{const e=document.querySelector('#board').getBoundingClientRect(),w=e.width/8;return [e.x+('abcdefgh'.indexOf(s[0])+.5)*w,e.y+(8-+s[1]+.5)*w];},s);await p.mouse.click(...r);await p.waitForTimeout(150);}};
const again=async()=>{await p.goto('about:blank');await p.goto(`http://localhost:${port}/`);};
await p.evaluate(()=>document.querySelector('#landBoard').click());await p.waitForTimeout(900);await p.evaluate(()=>[...document.querySelectorAll('#appNav button')].find(x=>/Jugar/.test(x.textContent)).click());await p.click('#botB');await p.waitForTimeout(300);await p.click('#botM');
await mv('a2','a3');await wait(2);await p.waitForTimeout(400);const a=await st();
await again();await p.waitForTimeout(1200);let s=await st();ok(s.on&&s.san===a.san&&s.lv===a.lv&&s.pc===a.pc&&!s.menu,'opened again: same game, no menu: '+s.san+' level '+s.lv);
await mv('h2','h3');await wait(4);ok((await st()).on,'the computer keeps answering');await p.waitForTimeout(400);
/* closed with the computer to move */
await mv('g2','g3');await again();await wait(6);ok((await st()).on,'closed on its turn: it moves on return');
await p.click('#botX');await p.reload();await p.waitForTimeout(800);ok(!(await st()).on,'stopped: does not come back');
await again();await p.waitForTimeout(900);ok((await st()).menu,'and the menu shows as always');
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1);});
