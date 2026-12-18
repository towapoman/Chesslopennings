const {chromium,devices}=require('playwright');const port=process.argv[2];(async()=>{const b=await chromium.launch();let bad=[],n=0;
const V=[['phoneV',devices['Pixel 5']],['phoneH',devices['Pixel 5 landscape']],['pcH',{viewport:{width:1366,height:768}}],['pcV',{viewport:{width:1080,height:1700}}]];
let seed=12345;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const [vn,vo] of V){const c=await b.newContext(vo);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${port}/?s=1`);await p.waitForTimeout(1500);
for(let r=0;r<40;r++){const steps=1+Math.floor(rnd()*5);const seq=[];
 for(let s=0;s<steps;s++){const act=rnd()<.5?'tap':'back';const d=Math.floor(rnd()*700);seq.push(act+d);
  const open=await p.$eval('#landing',e=>e.open).catch(()=>null);
  if(act==='tap'){await p.evaluate(()=>{const m=document.querySelector('#landing');if(m.open)document.querySelector('#landLinks button').click();});}
  else{const st=await p.evaluate(()=>history.state);if(st&&st.lb||!open)await p.goBack();else{if(!open)await p.goBack();}}
  await p.waitForTimeout(d);}
 await p.waitForTimeout(1300);n++;
 if(!p.url().startsWith('http://localhost')){bad.push(vn+' left app '+seq);await p.goto(`http://localhost:${port}/?s=1`);await p.waitForTimeout(1500);continue;}
 const s=await p.evaluate(()=>{const m=document.querySelector('#landing'),bd=document.querySelector('#board');return {open:m.open,lb:!!(history.state&&history.state.lb),mo:getComputedStyle(m).opacity,anims:document.getAnimations().filter(a=>a.playState==='running').length,
  bt:getComputedStyle(bd).transform,zoom:document.documentElement.classList.contains('zooming'),wrap:getComputedStyle(m.querySelector('.landWrap')).visibility,gs:m.querySelector('#landBoard>span').style.cssText,pcs:bd.querySelectorAll('.pc').length,inl:m.style.opacity,man:m.getAnimations().map(a=>a.playState+':'+Math.round(a.currentTime)+':'+JSON.stringify(a.effect.getKeyframes().map(k=>k.opacity))).join('|')}});
 const ok=(s.open?(!s.lb&&s.mo==='1'&&s.wrap==='visible'&&!s.gs):(s.lb))&&!s.zoom&&s.bt==='none'&&s.pcs>0;
 if(!ok)bad.push(vn+' '+seq.join(',')+' '+JSON.stringify(s));}
if(er.length)bad.push(vn+' errors '+er.join(' ; '));await c.close();}
console.log('port',port,'sequences',n,'bad',bad.length);bad.slice(0,10).forEach(x=>console.log(x));await b.close();})();
