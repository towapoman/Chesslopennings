const {chromium,devices}=require('playwright');const N=require('./nav.js');(async()=>{const b=await chromium.launch();const c=await b.newContext(devices['Pixel 5']);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const W=ms=>p.waitForTimeout(ms);const V=async()=>(await p.evaluate(N.view)).replace(/ st=.*/,'');const back=async()=>{await p.goBack().catch(()=>{});await W(1000);};
const mv=async(a,b2)=>{await p.click(`#board [data-s=${a}]`);await p.click(`#board [data-s=${b2}]`);await W(250);};
await p.goto('http://localhost:8767/?d=1');await W(1500);await p.evaluate(()=>document.querySelectorAll('#landLinks button')[0].click());await W(1000);
await mv('e2','e4');await mv('d7','d5');await mv('e4','d5');await p.click('#bSave');await W(800);
console.log('saved lines:',await p.evaluate(()=>Object.keys(localStorage).filter(k=>/line/i.test(k)).join(',')));
// on tree from board (position after moves)
await p.click('#bFind');await W(1000);console.log('On tree ->',await V());await back();console.log(' back ->',await V());await back();console.log(' back ->',await V());
// drill
await p.evaluate(()=>document.querySelectorAll('#landLinks button')[0].click());await W(1000);
await p.click('#bDrill');await W(500);const opts=await p.$$eval('#drillMenu button, [role=menu] button',e=>e.map(x=>x.id+':'+x.textContent.trim().slice(0,20)));console.log('drill menu',opts.join(' | '));
const first=await p.$('#drillMenu button, [role=menu]:not([hidden]) button');if(first)await first.click();await W(1200);
console.log('drilling:',await p.evaluate(()=>document.body.classList.contains('drilling')));
// make a wrong move to create a mistake
await mv('a2','a3');await W(800);
await back();await p.screenshot({path:'dx1.png'});console.log(' back -> dialog open:',await p.$eval('#dxOv',e=>!e.hidden),await p.$eval('#dxT',e=>e.textContent),'| drilling',await p.evaluate(()=>document.body.classList.contains('drilling')),await V());
await p.click('#dxNo');await W(300);console.log(' No -> drilling',await p.evaluate(()=>document.body.classList.contains('drilling')),await V());
await back();await p.click('#dxYes');await W(500);console.log(' back+Yes -> drilling',await p.evaluate(()=>document.body.classList.contains('drilling')),await V(),'miss:',await p.evaluate(()=>Object.entries(localStorage).filter(([k])=>/miss/i.test(k)).map(([k,v])=>k+'='+v.slice(0,80)).join(' ')));
await back();console.log(' back ->',await V());
await p.screenshot({path:'dx.png'});
console.log('errors',er);await b.close();})();
