// time "On tree" (#bFind) from a board position inside the saved lines
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,B=process.argv[3]||'big.json';
const c=await b.newContext(devices['Pixel 5']);const L=fs.readFileSync(__dirname+'/'+B,'utf8');
const NT=process.env.NOTES?fs.readFileSync(__dirname+'/notes.json','utf8'):'{}';await c.addInitScript(([l,nt])=>{if(!localStorage.getItem('ot.lines.v1')){localStorage.setItem('ot.lines.v1',l);localStorage.setItem('ot.notes',nt);}},[L,NT]);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await p.waitForTimeout(1500);
for(const [a,z] of [['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6']]){await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${z}]`);}
await p.waitForTimeout(12000);const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const res=[];for(let i=0;i<1;i++){const t0=Date.now();await p.evaluate(()=>document.querySelector('#bFind').click());await p.waitForSelector('#treeOv:not([hidden]) #trSvg g, #treeOv[open] #trSvg g',{timeout:60000}).catch(()=>{});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));res.push(Date.now()-t0);
 const n=await p.evaluate(()=>document.querySelectorAll('#trSvg g').length);res.push('nodes '+n);res.push(await p.evaluate(()=>'notes '+document.querySelectorAll('#trSvg .tnote').length+' nt '+document.querySelectorAll('#trSvg tspan.nt').length+' flg '+document.querySelectorAll('#trSvg .flg').length));await p.keyboard.press('Escape');await p.goBack().catch(()=>{});await p.waitForTimeout(1500);}
console.log(port,B,'On tree ms',res.join(' '),'errors',er);await b.close();})();
