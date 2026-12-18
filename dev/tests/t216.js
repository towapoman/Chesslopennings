// trees menu: groups + timing, fresh (no ot.fam) and after idle
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,B=process.argv[3]||'big.json',wait=+process.argv[4]||0;
const c=await b.newContext(devices['Pixel 5']);const L=fs.readFileSync(__dirname+'/'+B,'utf8');
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},L);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await p.waitForTimeout(800+wait);
const tab=await p.evaluate(()=>[...document.querySelectorAll('#landLinks button')].map(b=>b.textContent.trim()));
const t0=Date.now();await p.evaluate(()=>[...document.querySelectorAll('#landLinks button')].find(b=>/tree|árbol/i.test(b.textContent)).click());
await p.waitForSelector('#tpBody > *');await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));const t=Date.now()-t0;
const g=await p.evaluate(()=>[...document.querySelectorAll('#tpBody .tpC, #tpBody button, #tpBody [class]')].slice(0,400).map(e=>e.textContent.trim().slice(0,40)).filter(Boolean).join('|').slice(0,1500));
console.log(port,B,'wait',wait,'open ms',t);console.log('G',require('crypto').createHash('md5').update(g).digest('hex'),g.slice(0,200));console.log('errors',er);await b.close();})();
