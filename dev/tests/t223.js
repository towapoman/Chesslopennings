// tree pan/zoom smoothness: frame gaps while dragging and wheel-zooming the everything tree (big line set), CPU x4
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,B=process.argv[3]||'big.json',vp=process.argv[4]||'pc',shots=process.argv[5];
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']);const L=fs.readFileSync(__dirname+'/'+B,'utf8');
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},L);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('#bFind').click());await p.waitForSelector('#treeOv:not([hidden]) #trG g');await p.waitForTimeout(2500);
const nodes=await p.evaluate(()=>document.querySelectorAll('#trG .tn').length);
const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
const v=await p.evaluate(()=>{const r=document.querySelector('#trView').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
const rec=()=>p.evaluate(()=>{window.__f=[];let l=performance.now();const f=t=>{window.__f.push(t-l);l=t;if(window.__go)requestAnimationFrame(f);};window.__go=1;requestAnimationFrame(f);});
const stop=()=>p.evaluate(()=>{window.__go=0;const a=window.__f.slice(1).sort((x,y)=>x-y);const s=a.reduce((x,y)=>x+y,0);return {frames:a.length,avg:+(s/a.length).toFixed(1),p95:+a[Math.floor(a.length*.95)].toFixed(1),max:+a[a.length-1].toFixed(1),long:a.filter(x=>x>34).length};});
const out={nodes};
// zoom out fully with the wheel, then pan around
await rec();for(let i=0;i<25;i++){await p.mouse.move(v.x,v.y);await p.mouse.wheel(0,120);await p.waitForTimeout(16);}await p.waitForTimeout(300);out.zoomOut=await stop();
if(shots){await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});for(let i=0;i<4;i++){await p.screenshot({path:`${shots}_z${i}.png`});await p.mouse.move(v.x+i*3,v.y);await p.mouse.down();await p.mouse.move(v.x+i*3+1,v.y+1);await p.mouse.up();await p.waitForTimeout(80);}await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});}
await rec();await p.mouse.move(v.x,v.y);await p.mouse.down();for(let i=0;i<60;i++){await p.mouse.move(v.x+Math.sin(i/9)*250,v.y+Math.cos(i/9)*120);await p.waitForTimeout(16);}await p.mouse.up();await p.waitForTimeout(300);out.panOut=await stop();
await rec();for(let i=0;i<20;i++){await p.mouse.wheel(0,-120);await p.waitForTimeout(16);}await p.waitForTimeout(300);out.zoomIn=await stop();
await rec();await p.mouse.move(v.x,v.y);await p.mouse.down();for(let i=0;i<60;i++){await p.mouse.move(v.x+Math.sin(i/9)*250,v.y+Math.cos(i/9)*120);await p.waitForTimeout(16);}await p.mouse.up();await p.waitForTimeout(300);out.panIn=await stop();
console.log(B,vp,JSON.stringify(out),'errors',er);await b.close();})();
