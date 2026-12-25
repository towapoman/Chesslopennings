// Hint / Show move / Play move pressed as fast as possible while drilling: never a mistake. node t348hintspam.js <port> pc|phone [path]
const {chromium,devices}=require('playwright');(async()=>{const [,,port='8767',m='phone',path='']=process.argv,b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
/* the opponent's moves are often legal for the other side too (Nf6 / Nc6 / d5 / Nf3), in both colours */
const L=[['a','w','e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6'],['b','w','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O'],['c','b','e4 d5 exd5 Nf6 d4 Bg4 Nf3 e6 dxe6 Bxf3'],['d','b','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O']].map(([id,side,s])=>({id,name:'Line '+id,side,moves:s.split(' '),t:1}));
for(const [name,seq,gap] of [['Hint, Show move',['dPiece','dHint'],30],['Hint, Show move, slower',['dPiece','dHint'],170],['Show move only',['dHint'],25],['Show move only, slower',['dHint'],210],['Hint, Show, Play',['dPiece','dHint','dHint'],60]]){
const c=await b.newContext({...(m==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']),serviceWorkers:'block'});
await c.addInitScript(l=>{if(localStorage.getItem('ot.lines.v1'))return;localStorage.setItem('ot.lang','en');localStorage.setItem('ot.lines.v1',l);},JSON.stringify(L));
const p=await c.newPage(),er=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${port}/${path}`);await p.waitForTimeout(1200);await p.click('#landLinks button >> nth=0');await p.waitForTimeout(700);await p.evaluate(()=>window.dsetDrill(['a','b','c','d'],'all'));
const r=await p.evaluate(async([seq,gap])=>{let roast=0,own=0;new MutationObserver(()=>{if(document.querySelector('#roast').classList.contains('on'))roast++;}).observe(document.querySelector('#roast'),{attributes:true});
  const vis=q=>{const e=document.querySelector(q);return e&&e.style.display!=='none';},t0=Date.now();let i=0;
  while(Date.now()-t0<45000){if(vis('#dAgain'))break;if(vis('#dNext')){document.querySelector('#dNext').click();i=0;}else document.getElementById(seq[i++%seq.length]).click();await new Promise(r=>setTimeout(r,gap));}
  const D=JSON.parse(localStorage.getItem('ot.drills')||'[]');return {roast,over:vis('#dAgain'),n:D.length,wrong:D.reduce((a,x)=>a+x.m,0),s:Math.round((Date.now()-t0)/1000)};},[seq,gap]);
ok(r.over&&r.n===4&&!r.wrong&&!r.roast&&!er.length,`${name} (${gap} ms): ${JSON.stringify(r)} ${er}`);
/* a real wrong move still counts */
if(r.over&&seq.length===1&&gap===25){await p.click('#dAgain');await p.waitForTimeout(900);const w=await p.evaluate(()=>/White/.test(document.querySelector('#dTitle').textContent));for(const s of w?['a2','a3']:['a7','a6'])await p.click(`#board [data-s=${s}]`);await p.waitForTimeout(100);ok(await p.evaluate(()=>document.querySelector('#roast').classList.contains('on')),'a real wrong move still shows the mistake screen');}
await c.close();}
console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
