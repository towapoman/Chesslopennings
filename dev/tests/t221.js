const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,vp=process.argv[3]||'phone';
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']);
const M=s=>s.split(' ');let k=0;const L=[['w','e4 e5 Nf3 Nc6 Bc4 Bc5'],['w','e4 e5 Nf3 Nc6 Bb5 a6'],['w','d4 d5 c4 e6'],['b','e4 c5 Nf3 d6']].map(([side,m])=>({id:'x'+(k++),name:'L'+k,side,moves:M(m),created:k}));
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},JSON.stringify(L));
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));const W=ms=>p.waitForTimeout(ms);
const st=()=>p.evaluate(()=>({tree:!document.querySelector('#treeOv').hidden,full:document.querySelector('#treeOv').classList.contains('full'),title:document.querySelector('#trTitle').textContent,prev:!document.querySelector('#trPrev').hidden,menuTrees:!document.querySelector('#tpOv').hidden,landing:!!document.querySelector('#landing[open]')}));
const tab=()=>p.evaluate(()=>document.querySelector('#appNav [data-tab=tree]').click());
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await W(800);
await p.evaluate(()=>[...document.querySelectorAll('#landLinks button')].find(b=>/tree|árbol/i.test(b.textContent)).click());await W(1200);
console.log(vp,'menu Tree ->',JSON.stringify(await st()));
await p.goBack();await W(1200);await p.click('#landBoard');await W(1200);
await tab();await W(1000);console.log(vp,'board start, Tree tab ->',JSON.stringify(await st()));
await p.goBack();await W(800);console.log(vp,'back ->',JSON.stringify(await st()));
for(const [a,z] of [['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','c4']]){await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${z}]`);}
await tab();await W(1000);console.log(vp,'after 3.Bc4, Tree tab ->',JSON.stringify(await st()));
await p.goBack();await W(800);console.log(vp,'back ->',JSON.stringify(await st()),await p.evaluate(()=>[...document.querySelectorAll('#moves button')].map(b=>b.textContent).join(' ')));
console.log('errors',er);await b.close();})();
