// double click on the tree's preview board must open the main board (not Play), from every way into a tree
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const vp=process.argv[3]||'pc';
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']);const L=fs.readFileSync(__dirname+'/big.json','utf8');
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},L);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const st=()=>p.evaluate(()=>{const v=s=>{const e=document.querySelector(s);return !!e&&!e.hidden;};return {tab:window.navCur&&window.navCur(),landing:!!document.querySelector('#landing[open]'),tree:v('#treeOv'),trees:v('#tpOv'),online:v('#onOv'),board:document.querySelector('#board').getBoundingClientRect().width>0};});
const dblPrev=async()=>{const pts=await p.evaluate(()=>{const v=document.querySelector('#trView').getBoundingClientRect();const a=[...document.querySelectorAll('#trG .tn')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.x>v.x+4&&r.right<v.right-4&&r.y>v.y+4&&r.bottom<v.bottom-4).sort((p,q)=>q.y-p.y);return a.slice(0,1).map(r=>[r.x+r.width/2,r.y+r.height/2]);});
  if(vp==='pc')await p.mouse.click(...pts[0]);else await p.touchscreen.tap(...pts[0]);await p.waitForTimeout(500);
  const q=await p.evaluate(()=>{const r=document.querySelector('#trBoard [data-s=d4]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
  if(vp==='pc')await p.mouse.dblclick(...q);else{await p.touchscreen.tap(...q);await p.waitForTimeout(80);await p.touchscreen.tap(...q);}
  await p.waitForTimeout(1200);};
await p.goto(`http://localhost:${process.argv[2]||8767}/`);await p.waitForSelector('#landLinks button');await p.waitForTimeout(800);
// A: menu -> Tree -> opening card -> preview -> double click
await p.evaluate(()=>[...document.querySelectorAll('#landLinks button')].find(b=>/tree|árbol/i.test(b.textContent)).click());await p.waitForTimeout(1000);
await p.evaluate(()=>document.querySelectorAll('#tpOv .tpC')[1].click());await p.waitForTimeout(1500);
await dblPrev();console.log(vp,'A menu>Tree>card ->',JSON.stringify(await st()));
// B: board -> On tree -> preview -> double click
await p.goto(`http://localhost:${process.argv[2]||8767}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await p.waitForTimeout(1200);
for(const [a,z] of [['e2','e4'],['e7','e5']]){await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${z}]`);}
await p.evaluate(()=>document.querySelector('#bFind').click());await p.waitForTimeout(1500);
await dblPrev();console.log(vp,'B board>On tree ->',JSON.stringify(await st()));
// C: board -> Tree tab -> card
await p.evaluate(()=>document.querySelector('#appNav [data-tab=tree]').click());await p.waitForTimeout(1000);
await p.evaluate(()=>document.querySelectorAll('#tpOv .tpC')[1].click());await p.waitForTimeout(1500);
await dblPrev();console.log(vp,'C board>Tree tab>card ->',JSON.stringify(await st()));
// D: a late click right after the double click (as a phone's tap gives), at the same spot, must not go anywhere
await p.goto(`http://localhost:${process.argv[2]||8767}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await p.waitForTimeout(1200);
const nav=await p.evaluate(()=>{const r=[...document.querySelectorAll('#appNav button')].find(b=>b.dataset.tab==='play').getBoundingClientRect();return [r.x,r.y,r.right,r.bottom];});
for(const [a,z] of [['e2','e4'],['e7','e5']]){await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${z}]`);}
await p.evaluate(()=>document.querySelector('#bFind').click());await p.waitForTimeout(1500);
{const pts=await p.evaluate(()=>{const v=document.querySelector('#trView').getBoundingClientRect();const a=[...document.querySelectorAll('#trG .tn')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.x>v.x+4&&r.right<v.right-4&&r.y>v.y+4&&r.bottom<v.bottom-4).sort((p,q)=>q.y-p.y);return a.slice(0,1).map(r=>[r.x+r.width/2,r.y+r.height/2]);});
 await p.mouse.click(...pts[0]);await p.waitForTimeout(500);
 const q=await p.evaluate(nav=>{const sq=[...document.querySelectorAll('#trBoard .sq')].map(e=>e.getBoundingClientRect()).find(s=>{const x=s.x+s.width/2,y=s.y+s.height/2;return x>=nav[0]&&x<=nav[2]&&y>=nav[1]&&y<=nav[3];});return sq?[sq.x+sq.width/2,sq.y+sq.height/2]:null;},nav);
 console.log('over Play:',!!q);if(q){await p.mouse.dblclick(...q);await p.waitForTimeout(40);await p.mouse.click(...q);await p.waitForTimeout(1200);}}
console.log(vp,'D double click + late click ->',JSON.stringify(await st()));
console.log('errors',er);await b.close();})();
