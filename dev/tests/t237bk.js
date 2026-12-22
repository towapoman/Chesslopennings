const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [vp,lang] of [['phone','es'],['pc','en']]){const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
await c.addInitScript(l=>{localStorage.setItem('ot.lang',l);},lang);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://localhost:8811/');await p.waitForTimeout(1500);
await p.click('#landBoard').catch(()=>{});await p.waitForTimeout(500);await p.click('#gear');await p.waitForTimeout(300);await p.click('#gTabs [data-g="l"]');await p.$eval('#bBackup',e=>e.scrollIntoView());const h0=await p.isVisible('#bBkInfo');await p.click('#bBkI');await p.waitForTimeout(200);
const r=await p.evaluate(()=>({info:document.querySelector('#bBkInfo').textContent,menu:!document.querySelector('#gearMenu').hidden,bk:document.querySelector('#bBackup').innerText,svg:!!document.querySelector('#bBackup svg')}));
await p.$eval('#bBkInfo',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/claude-0/s/326799281535/scratchpad/bk_'+vp+'.png'});
console.log(vp,!h0,JSON.stringify(r),'errors',er);await c.close();}await b.close();})();
