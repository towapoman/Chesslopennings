const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,vp=process.argv[3]||'phone';
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']);const L=fs.readFileSync(__dirname+'/big.json','utf8');
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},L);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));const W=ms=>p.waitForTimeout(ms);
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await W(1200);
for(const [a,z] of [['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6']]){await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${z}]`);}
await p.evaluate(()=>document.querySelector('#bNote').click());await p.fill('#noteTx','Plan: d4 break, castle short');await p.click('#noteOk');await W(300);
await p.evaluate(()=>document.querySelector('#bFind').click());await W(1500);
const st=async n=>console.log(port,vp,n,JSON.stringify(await p.evaluate(()=>({prev:!document.querySelector('#trPrev').hidden,note:document.querySelector('#trNote').hidden?null:document.querySelector('#trNote').textContent,tag:!!document.querySelector('#trBoard .trTag'),mv:document.querySelector('#trMv').textContent,ov:!document.querySelector('#treeOv').hidden&&document.querySelector('#treeOv').open!==false}))));
await st('on tree');await p.screenshot({path:__dirname+`/n218_${port}_${vp}.png`});
// double tap/click on preview board empty square
const sq=await p.locator('#trBoard [data-s=d4]').boundingBox();
await p.mouse.click(sq.x+sq.width/2,sq.y+sq.height/2);await W(120);await p.mouse.click(sq.x+sq.width/2,sq.y+sq.height/2);await W(1200);
console.log(port,vp,'after dbl',JSON.stringify(await p.evaluate(()=>({tree:!document.querySelector('#treeOv').hidden,moves:[...document.querySelectorAll('#moves button')].map(b=>b.textContent).join(' '),drag:0}))));
// tap piece then move quickly (not a double tap)
console.log('errors',er);await b.close();})();
