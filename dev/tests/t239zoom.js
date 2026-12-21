// no page zoom: a two-finger pinch on the page leaves visualViewport.scale at 1; the backup menu items have no icons
const {chromium,devices}=require('playwright');(async()=>{const port=process.argv[2]||8811;const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 5']});
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1200);await p.click('#landBoard').catch(()=>{});await p.waitForTimeout(400);
const cdp=await c.newCDPSession(p);
const pinch=async(x,y)=>{const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});
  await T('touchStart',[{x:x-20,y,id:0},{x:x+20,y,id:1}]);for(let i=1;i<=10;i++){await T('touchMove',[{x:x-20-i*12,y,id:0},{x:x+20+i*12,y,id:1}]);await p.waitForTimeout(16);}await T('touchEnd',[]);await p.waitForTimeout(300);};
await pinch(200,500);ok(await p.evaluate(()=>visualViewport.scale)===1,'pinch on the page: no zoom');
await p.click('#gear');await p.waitForTimeout(300);await pinch(250,400);ok(await p.evaluate(()=>visualViewport.scale)===1,'pinch on the settings: no zoom');
ok(!(await p.$('#bBackup svg'))&&!(await p.$('#bRestore svg'))&&!!(await p.$('#bBkI')),'backup and restore: no arrow icons, (i) stays');
console.log('FAILS',F,'errors',er);await b.close();})();
