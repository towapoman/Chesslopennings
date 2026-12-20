// sound off = no sound at all, including the drill mistake buzz
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const L=fs.readFileSync(__dirname+'/big.json','utf8');
for(const snd of ['0','1']){const c=await b.newContext({...devices['Pixel 5']});
await c.addInitScript(([l,snd])=>{if(!localStorage.getItem('ot.lines.v1'))localStorage.setItem('ot.lines.v1',l);localStorage.setItem('ot.sound',snd);
  window.__osc=0;const st=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){window.__osc++;return st.apply(this,a);};},[L,snd]);
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${process.argv[2]||8767}/`);await p.waitForSelector('#landLinks button');await p.click('#landBoard');await p.waitForTimeout(1200);
await p.evaluate(()=>document.querySelector('#bDrill').click());await p.waitForTimeout(300);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#drillPop button')].find(x=>x.offsetParent&&/drill/i.test(x.textContent));b&&b.click();});await p.waitForTimeout(900);
const o0=await p.evaluate(()=>window.__osc);await p.click('#board [data-s=a2]');await p.click('#board [data-s=a3]');await p.waitForTimeout(800);
const r=await p.evaluate(()=>({osc:window.__osc,status:document.querySelector('#dStatus').textContent.slice(0,40),wrong:document.querySelector('#dStatus').className}));
console.log('sound',snd==='1'?'on ':'off','oscillators after a wrong move:',r.osc-o0,JSON.stringify(r),'errors',er);await c.close();}
await b.close();})();
