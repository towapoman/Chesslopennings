const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,vp=process.argv[3]||'phone';
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']);
const L=[{id:'a1',name:'Italian Game',side:'w',moves:['e4','e5','Nf3','Nc6','Bc4'],created:1},{id:'a2',name:'Italian Game',side:'w',moves:['e4','e5','Nf3','Nc6','Bc4','Bc5','c3'],created:2},
 {id:'b1',name:'Sicilian Defense',side:'b',moves:['e4','c5'],created:3},{id:'c1',name:"Queen's Gambit",side:'w',moves:['d4','d5','c4'],created:4}];
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},JSON.stringify(L));
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));const W=ms=>p.waitForTimeout(ms);
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await W(800);
await p.evaluate(()=>[...document.querySelectorAll('#landLinks button')].find(b=>/tree|árbol/i.test(b.textContent)).click());await W(1200);
const cards=()=>p.evaluate(()=>[...document.querySelectorAll('#tpOv .tpC')].map(c=>c.dataset.g).join(' ; '));
console.log(vp,'cards',await cards());await p.screenshot({path:__dirname+`/d219_${vp}_0.png`});
const del=p.locator('#tpOv .tpDel').first();const g=await del.getAttribute('data-g');await del.click();await W(200);
console.log(vp,'after 1 tap',await cards(),'|',await del.textContent(),'| still tree',await p.evaluate(()=>!document.querySelector('#tpOv').hidden));await p.screenshot({path:__dirname+`/d219_${vp}_1.png`});
await p.locator('#tpOv .tpDel.sure').click();await W(400);
console.log(vp,'deleted',g,'->',await cards(),'| lines',await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.lines.v1')).map(l=>l.id).join(',')));
// timeout reset
await p.locator('#tpOv .tpDel').first().click();await W(3300);console.log(vp,'after 3.3s sure?',await p.locator('#tpOv .tpDel.sure').count());
// card click still opens tree
await p.locator('#tpOv .tpC').first().click();await W(1000);console.log(vp,'card opens tree',await p.evaluate(()=>!document.querySelector('#treeOv').hidden));
await p.goBack();await W(800);console.log(vp,'back ->',await p.evaluate(()=>({tp:!document.querySelector('#tpOv').hidden,menu:!!document.querySelector('#landing[open]')})));
console.log('errors',er);await b.close();})();
