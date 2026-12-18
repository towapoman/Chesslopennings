const {chromium,devices}=require('playwright');const N=require('./nav.js');(async()=>{const b=await chromium.launch();
const dev=process.argv[2]==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5'];const c=await b.newContext(dev);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const W=ms=>p.waitForTimeout(ms);const V=async()=>(await p.evaluate(N.view)).replace(/ st=.*/,'');
const menuTap=async t=>{await p.evaluate(t=>{const i=['home','tree','play','learn','profile'].indexOf(t);document.querySelectorAll('#landLinks button')[i].click()},t);await W(900);};
const navTap=async t=>{await p.click(`#appNav [data-tab=${t}]`);await W(700);};
const back=async()=>{await p.goBack().catch(()=>{});await W(900);};
const inApp=()=>p.url().startsWith('http://localhost');
let fails=0;const exp=(got,want,label)=>{const ok=want instanceof RegExp?want.test(got):got.startsWith(want);if(!ok){fails++;console.log('FAIL',label,'got',got,'want',want);}else console.log('ok  ',label,'->',got);};
const fresh=async()=>{await p.goto('http://localhost:8767/?q='+Math.random());await W(1500);};
for(const t of ['tree','play','learn','profile']){
 await fresh();await menuTap(t);exp(await V(),'app['+t+']','menu->'+t);await back();exp(await V(),'MENU',t+' back (from menu)');
 await menuTap('home');await navTap(t);exp(await V(),'app['+t+']','board->'+t);await back();exp(await V(),'app[home]',t+' back (from board)');await back();exp(await V(),'MENU','board back');
 await back();exp(inApp()?'still in app':'left app','left app','menu back exits');}
// switching tabs
await fresh();await menuTap('tree');await navTap('profile');await back();exp(await V(),'MENU','menu->tree->profile back');
await fresh();await menuTap('home');await navTap('tree');await navTap('learn');await back();exp(await V(),'MENU','board->tree->learn back');
await fresh();await menuTap('learn');await navTap('home');await back();exp(await V(),'MENU','menu->learn->board back');
// show on tree from board
await fresh();await menuTap('home');await p.click('#board [data-s=e2]');await p.click('#board [data-s=e4]');await W(300);await p.click('#bFind');await W(900);exp(await V(),/treeOv/,'board->On tree');await back();exp(await V(),'app[home]','On tree back');await back();exp(await V(),'MENU','then back');
// learn -> puzzles inside
await fresh();await menuTap('home');await navTap('learn');console.log('     learn content buttons',await p.$$eval('#learnContent button',e=>e.map(x=>x.textContent.trim().slice(0,20)).join('|')));const pz=await p.$('#learnContent button');if(pz){await pz.click();await W(900);const s1=await V();console.log('     learn inner:',s1);await back();console.log('     after back:',await V());await back();exp(await V(),'app[home]','learn inner back back');}
// profile subpage
await fresh();await menuTap('profile');const sub=await p.$('#prOv button[data-pg], #prOv .prRow button, #p2Me');console.log('     profile sub button',!!sub);
// note overlay
await fresh();await menuTap('home');const nb=await p.$('#bNote');if(nb){await nb.click();await W(500);exp(await V(),/app\[home\]/,'note open');const nv=await p.$eval('#noteOv',e=>!e.hidden);await back();console.log('     note was',nv,'now',await p.$eval('#noteOv',e=>!e.hidden),await V());}
// reload stays
await fresh();await menuTap('home');await p.reload();await W(1500);exp(await V(),'app[home]','reload stays');await back();exp(await V(),'MENU','back after reload');
console.log('FAILS',fails,'errors',er);await b.close();})();
