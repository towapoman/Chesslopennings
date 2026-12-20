// drilling on a phone: everything (board, nav, drill box with its buttons) fits without scrolling
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const vp=process.argv[3]||'p5';
const D={p5:{...devices['Pixel 5']},tall:{viewport:{width:412,height:1300},deviceScaleFactor:1,isMobile:true,hasTouch:true},small:{viewport:{width:360,height:640},deviceScaleFactor:1,isMobile:true,hasTouch:true},land:{viewport:{width:851,height:393},deviceScaleFactor:1,isMobile:true,hasTouch:true},pc:{viewport:{width:1366,height:768}}}[vp];
const c=await b.newContext(D);const L=fs.readFileSync(__dirname+'/big.json','utf8');
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},L);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${process.argv[2]||8767}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await p.waitForTimeout(1200);
await p.evaluate(()=>document.querySelector('#bDrill').click());await p.waitForTimeout(300);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#drillPop button, .drillPop button, [id*=Pop] button')].find(x=>x.offsetParent&&/drill|entrenar/i.test(x.textContent));b&&b.click();});await p.waitForTimeout(900);
const out=process.argv[4]||(__dirname+'/d225_'+vp);
const fit=()=>p.evaluate(()=>{const vh=innerHeight,se=document.scrollingElement;const vis=s=>{const e=document.querySelector(s);if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect();return Math.round(r.bottom);};
  return {vh,scrollH:se.scrollHeight,board:vis('#board'),status:vis('#dStatus'),stop:vis('#dStop'),next:vis('#dNext'),nav:vis('#nav'),flag:vis('#bFlag')};});
await p.screenshot({path:out+'_mid.png'});console.log(vp,'mid',JSON.stringify(await fit()));
for(let i=0;i<40;i++){const done=await p.evaluate(()=>{const n=document.querySelector('#dNext');return !!n&&!!n.offsetParent;});if(done)break;
  await p.evaluate(()=>document.querySelector('#dHint').click());await p.waitForTimeout(120);await p.evaluate(()=>document.querySelector('#dHint').click());await p.waitForTimeout(700);}
await p.waitForTimeout(800);await p.screenshot({path:out+'_done.png'});console.log(vp,'done',JSON.stringify(await fit()),'errors',er);await b.close();})();
