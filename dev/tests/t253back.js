/* Phone Back on the menu. Android's Back first sends a "close request" to an open modal <dialog> (it closes it) and only goes back in history
   if nothing takes it. Playwright's goBack skips that step, so it can't show the bug; Esc on a computer sends the very same close request.
   back() below does what Android does: close request first; if nothing took it, history back. node t253back.js <port> pc|phone */
const {chromium,devices}=require('playwright');(async()=>{const [,,port=8811,vp='phone']=process.argv,b=await chromium.launch();let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;},er=[];
const c=await b.newContext({...(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']),serviceWorkers:'block'});await c.addInitScript(()=>{try{localStorage.setItem('ot.lang','es');}catch(e){}/* the app's own Esc keys are not part of Android's Back */addEventListener('keydown',e=>{if(e.key==='Escape')e.stopImmediatePropagation();},true);});
for(const [name,go] of [['board',async p=>{await p.click('#landBoard');}],['board, some moves',async p=>{await p.click('#landBoard');await p.waitForTimeout(900);for(const s of ['e2','e4','e7','e5'])await p.click(`#board [data-s="${s}"]`);}],['learn and back to the board',async p=>{await p.click('#landBoard');await p.waitForTimeout(900);await p.click('#appNav [data-tab="learn"]');await p.waitForTimeout(300);await p.click('#appNav [data-tab="home"]');}],['just opened',null]]){
 const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>er.push(e.message));await p.goto('about:blank');await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);
 const st=async()=>p.url()==='about:blank'?'LEFT':p.evaluate(()=>document.querySelector('#landing').open?'MENU':'APP').catch(()=>'LEFT');
 const back=async()=>{const m=await st();await p.keyboard.press('Escape');await p.waitForTimeout(150);if(await st()===m)await p.goBack({timeout:3000}).catch(()=>{});await p.waitForTimeout(1100);return st();};
 ok(await st()==='MENU',name+': starts in the menu');
 if(go){await go(p);await p.waitForTimeout(1000);ok(await st()==='APP',name+': on the board');let s='APP',n=0;while(s==='APP'&&n<25){s=await back();n++;}ok(s==='MENU',name+': Back gets to the menu ('+n+')');}
 const s=await back();ok(s==='LEFT',name+': Back on the menu leaves the app ('+s+')');await p.close();}
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1);});
