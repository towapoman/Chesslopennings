const {chromium,devices}=require('playwright');const N=require('./nav.js');(async()=>{const b=await chromium.launch();
for(const app of [true,false]){const c=await b.newContext(devices['Pixel 5']);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
if(app)await c.addInitScript(()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode: standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m(q);});
const W=ms=>p.waitForTimeout(ms);const V=async()=>p.url().startsWith('http')?(await p.evaluate(N.view)).replace(/ len=.*/,'')+' idx='+(await p.evaluate(()=>navigation.currentEntry.index))+' vis='+(await p.evaluate(()=>document.documentElement.style.visibility||'ok')):'LEFT '+p.url();
const board=async()=>{await p.evaluate(()=>document.querySelectorAll('#landLinks button')[0].click());await W(1000);};
console.log(app?'APP':'BROWSER');
await p.goto('http://localhost:8767/?l=1');await W(1500);await board();                 // copy 1 on board
await p.goto('http://localhost:8767/?l=2');await W(1500);await board();                 // copy 2 on board
await p.goto('http://localhost:8767/?l=3');await W(2500);console.log(' launch 3:',await V());  // copy 3 = relaunch
await board();console.log(' board:',await V());
await p.goBack();await W(1200);console.log(' back1:',await V());
await p.goBack().catch(()=>{});await W(2000);console.log(' back2:',await V());
console.log(' errors',er);await c.close();}
await b.close();})();
