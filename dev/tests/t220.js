const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const port=process.argv[2]||8767,vp=process.argv[3]||'phone';
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:devices['Pixel 5']);
const M=s=>s.split(' ');let k=0;const L=[
 ['w','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4'],['w','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5'],['w','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O'],['w','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4'],
 ['w','e4 e5 Nf3 Nc6 d4 exd4 Nxd4'],['w','e4 e5 Nf3 d6 d4 exd4'],['w','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3'],['w','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4'],['w','e4 e6 d4 d5 Nc3'],
 ['w','d4 d5 c4 e6 Nc3 Nf6'],['w','d4 d5 c4 c6 Nf3 Nf6'],['w','d4 d5 Bf4 Nf6 e3'],['b','e4 c5 Nf3 d6'],['b','d4 Nf6 c4 g6']
].map(([side,m])=>({id:'x'+(k++),name:'Line '+k,side,moves:M(m),created:k}));
await c.addInitScript(l=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);},JSON.stringify(L));
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));const W=ms=>p.waitForTimeout(ms);
await p.goto(`http://localhost:${port}/`);await p.waitForSelector('#landLinks button');await W(1500);
await p.evaluate(()=>[...document.querySelectorAll('#landLinks button')].find(b=>/tree|árbol/i.test(b.textContent)).click());await W(1000);
console.log(vp,'cards',await p.evaluate(()=>[...document.querySelectorAll('#tpOv .tpC')].map(c=>c.dataset.g).join(' ; ')));
// everything tree
await p.click('#tpFull');await W(1000);await p.click('#trFit').catch(()=>{});await W(500);
console.log(vp,'regions',await p.evaluate(()=>[...document.querySelectorAll('#trSvg .treg')].map(g=>(g.querySelector('text')||{}).textContent||'(no label)').join(' | ')));
await p.screenshot({path:__dirname+`/e220_${vp}_all.png`});
await p.click('#trClose');await W(800);
console.log(vp,'back to',await p.evaluate(()=>!document.querySelector('#tpOv').hidden?'trees menu':'other'));
// select two white openings
const cards=p.locator('#tpOv .tpC');const gs=await p.evaluate(()=>[...document.querySelectorAll('#tpOv .tpC')].map(c=>c.dataset.g));
const want=gs.filter(g=>g[0]==='w').slice(0,3);
for(const [i,g] of want.entries()){const el=p.locator(`#tpOv .tpC[data-g="${g}"]`);await el.scrollIntoViewIfNeeded();
  if(vp==='pc'){if(i===0)await el.click({button:'right'});else await el.click();}
  else{const bb=await el.boundingBox();if(i===0){await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await W(600);await p.mouse.up();}else await el.tap();}
  await W(200);}
console.log(vp,'selected',await p.evaluate(()=>[...document.querySelectorAll('#tpOv .tpC.on')].map(c=>c.dataset.g).join(' ; ')),'| bar',await p.evaluate(()=>document.querySelector('#tpBar').innerText.replace(/\n/g,' / ')),'| still menu',await p.evaluate(()=>!document.querySelector('#tpOv').hidden));
await p.screenshot({path:__dirname+`/e220_${vp}_sel.png`});
await p.click('#tpComb');await p.click('#tpView');await W(1000);await p.click('#trFit').catch(()=>{});await W(400);
console.log(vp,'combined title',await p.evaluate(()=>document.querySelector('#trTitle').textContent),'| regions',await p.evaluate(()=>[...document.querySelectorAll('#trSvg .treg')].map(g=>(g.querySelector('text')||{}).textContent||'-').join(' | ')),'| nodes',await p.evaluate(()=>document.querySelectorAll('#trSvg .tn').length));
await p.screenshot({path:__dirname+`/e220_${vp}_comb.png`});
await p.click('#trClose');await W(800);
// delete one via selection
const g1=await p.evaluate(()=>document.querySelector('#tpOv .tpC').dataset.g);const e1=p.locator('#tpOv .tpC').first();
if(vp==='pc')await e1.click({modifiers:['Control']});else{const bb=await e1.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await W(600);await p.mouse.up();}
await W(200);await p.click('#tpDelS');await W(150);console.log(vp,'del btn',await p.textContent('#tpDelS'));await p.click('#tpDelS');await W(500);
console.log(vp,'deleted',g1,'| cards now',await p.evaluate(()=>document.querySelectorAll('#tpOv .tpC').length),'| bar hidden',await p.evaluate(()=>document.querySelector('#tpBar').hidden),'| lines',await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.lines.v1')).length));
// plain tap opens tree
await p.locator('#tpOv .tpC').first().click();await W(800);console.log(vp,'tap opens',await p.evaluate(()=>!document.querySelector('#treeOv').hidden));
console.log('errors',er);await b.close();})();
