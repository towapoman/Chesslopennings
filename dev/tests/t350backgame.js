// review: Back to game, from a side line to where it began. node t350backgame.js <port> pc|phone|small|land   (LG=es, SHOTS=folder)
const {chromium,devices}=require('playwright');const D=process.env.SHOTS;(async()=>{const [,,port='8767',m='phone']=process.argv,b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const V={pc:{viewport:{width:1366,height:768}},small:{viewport:{width:320,height:640},hasTouch:true,isMobile:true},phone:devices['Pixel 5'],land:devices['Pixel 5 landscape']}[m];
const c=await b.newContext({...V,serviceWorkers:'block'}),S='e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'.split(' '),G={id:'d:1',t:Date.now(),src:'direct',w:'Ana',b:'Beto',col:'w',res:'0-1',why:'Mate',tc:'10+0',san:S};
await c.addInitScript(([g,l])=>{if(localStorage.getItem('ot.games'))return;localStorage.setItem('ot.lang',l);localStorage.setItem('ot.games',g);},[JSON.stringify([G]),process.env.LG||'en']);
const p=await c.newPage(),er=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));const w=n=>p.waitForTimeout(n);
await p.goto(`http://localhost:${port}/`);await w(1200);await p.locator('#landing button',{hasText:process.env.LG?'Perfil':'Profile'}).click();await w(700);await p.locator('#prOv [data-gi]').first().click();await w(600);
await p.waitForFunction(()=>{const e=document.querySelector('#repNav .rS');return !!e&&!e.querySelector('.repPc');},null,{timeout:90000});
const st=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ot.pos.v1')),q=x=>document.querySelector(x),B=[...document.querySelectorAll('#grvB button:not([hidden])')];return {ply:o.ply,line:o.line.join(' '),vars:(o.variations||[]).length,btn:!q('#grvG').hidden,rep:!q('#grvP').hidden,fit:document.documentElement.scrollWidth<=innerWidth&&B.every(e=>{const r=e.getBoundingClientRect();return e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+2&&r.right<=innerWidth&&r.bottom<=innerHeight+1;})};});
const cl=async(q,n=1)=>{for(let i=0;i<n;i++){await p.click(q);await w(120);}},mv=async(a,z)=>{await cl(`#board [data-s="${a}"]`);await cl(`#board [data-s="${z}"]`);},to=async n=>{const d=n-(await st()).ply;await cl(d>0?'#bFwd':'#bBack',Math.abs(d));},full=S.join(' ');
await to(4);let s=await st();ok(!s.btn&&s.rep&&s.ply===4,'in the game: no button '+JSON.stringify(s));
await mv('d2','d4');await mv('d7','d6');await mv('h2','h3');s=await st();ok(s.btn&&!s.rep&&s.ply===7&&s.fit,'three moves of my own: the button, and it fits '+JSON.stringify(s));if(D)await p.screenshot({path:`${D}/bg_${m}${process.env.LG||''}.png`});
await cl('#grvG');s=await st();ok(s.ply===4&&s.line===full&&!s.btn&&s.rep&&s.vars===2,'one tap: back where it began, my moves kept '+JSON.stringify(s));if(D)await p.screenshot({path:`${D}/bg2_${m}${process.env.LG||''}.png`});
await cl('#bFwd');s=await st();ok(s.ply===5&&s.line===full&&!s.btn,'forward: the next move of the game');
/* after stepping about inside the side line */
await to(4);await mv('d2','d4');await mv('d7','d6');await cl('#bBack');s=await st();ok(s.btn&&s.ply===5,'inside the side line');await cl('#grvG');s=await st();ok(s.ply===4&&s.line===full,'back too');
/* a side line inside a side line, and one from the start */
await to(0);await mv('d2','d4');await cl('#grvG');s=await st();ok(s.ply===0&&s.line===full,'a side line from the first move');await cl('#bFwd');ok((await st()).ply===1,'and on');
/* after Retry and after Best move */
await cl('#repNav [data-r="1"]');const k=(await st()).ply;await cl('#repNav [data-r="t"]');await mv('h2','h3');s=await st();ok(s.btn,'Retry with another move: the button');await cl('#grvG');s=await st();ok(s.ply===k-1&&s.line===full&&!s.btn,'back before the mistake '+s.ply);await cl('#bFwd');ok((await st()).ply===k&&/\d/.test(await p.innerText('#repNav .rS')),'forward: the mistake');
await cl('#grvS');await p.waitForFunction(()=>!document.querySelector('#grvG').hidden,null,{timeout:12000});await cl('#grvG');s=await st();ok(s.ply===k-1&&s.line===full&&await p.getAttribute('#grvS','aria-pressed')==='false','after Best move');
await cl('#grvP');ok(await p.isVisible('#repOv'),'the report still opens');
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
