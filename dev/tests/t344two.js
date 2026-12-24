// two phones with a fake link between them play random games: moves, takebacks, draws, resigning, reloads, cuts, rematches. node t344two.js <port> <seed> <steps>
const {chromium,devices}=require('playwright');const fs=require('fs');(async()=>{const [,,port,seed0,N]=process.argv;let seed=+seed0;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},pick=a=>a[Math.floor(R()*a.length)];
const src=fs.readFileSync(__dirname+'/t245takeback.js','utf8');const FAKE=src.slice(src.indexOf('const FAKE=`')+12,src.indexOf('})();`;')+5);
const b=await chromium.launch();const pages=[],log=[],seen=new Set();let F=0,cut=false;const bad=(k,m)=>{const q=k.replace(/\d+/g,'#');if(seen.has(q))return;seen.add(q);F++;console.log('FAIL',k,m||'','\n   after:',log.slice(-14).join(' > '));};
for(const [name,o] of [['Ana',devices['Pixel 5']],['Beto',{viewport:{width:1366,height:768}}]]){const c=await b.newContext({...o,serviceWorkers:'block'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await c.route('**/lib/peerjs.min.js',r=>r.fulfill({contentType:'text/javascript',body:'window.Peer||0'}));
 await c.addInitScript(([n])=>{localStorage.setItem('ot.lang','es');localStorage.setItem('ot.prof',JSON.stringify({name:n,t:1}));localStorage.setItem('ot.onCol','white');localStorage.setItem('ot.cfmL','0');},[name]);const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>/Access is denied/.test(e.message)||bad('ERR '+name+' '+e.message,(e.stack||'').slice(0,250)));
 const i=pages.length;await p.exposeFunction('__net',m=>{if(cut)return;const q=pages[1-i];if(q)q.evaluate(m=>window.__in(m),m).catch(()=>{});});await c.addInitScript(FAKE);pages.push(p);}
const [A,B]=pages,nm=p=>p===A?'A':'B',w=ms=>A.waitForTimeout(ms);
const st=p=>p.evaluate(()=>{try{const x=JSON.parse(localStorage.getItem('ot.p2g'));return x&&x.S?{mv:x.S.moves.join(' '),s:x.S.status,tb:x.S.tb|0}:null}catch(e){return null}});
const start=async()=>{for(const p of pages){await p.goto('about:blank');}await A.goto(`http://localhost:${port}/`);await A.evaluate(()=>localStorage.removeItem('ot.p2g')).catch(()=>{});await B.goto(`http://localhost:${port}/`);await B.evaluate(()=>localStorage.removeItem('ot.p2g'));await A.waitForTimeout(1200);
 await A.evaluate(()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click();});await A.waitForTimeout(1500);await A.evaluate(()=>[...document.querySelectorAll('#appNav button')].find(x=>/Jugar/.test(x.textContent)).click());await A.waitForTimeout(500);await A.click('#p2B');await A.click('#p2New');
 await A.waitForFunction(()=>/^[A-Z0-9]{6}$/.test((document.querySelector('.p2Code')||{}).textContent||''));const code=await A.textContent('.p2Code');await B.goto(`http://localhost:${port}/?p=${code}`);await A.waitForSelector('#onAbort',{timeout:20000});log.push('GAME '+code);};
const over=p=>p.evaluate(()=>!!document.querySelector('.epic')||!!document.querySelector('#onAgain')||!!document.querySelector('#onRp'));
const tap=async(p,s)=>{const r=await p.locator(`#onBoard>[data-s=${s}],#onBoard .sq[data-s=${s}]`).first().boundingBox();if(r)await p.mouse.click(r.x+r.width/2,r.y+r.height/2);};
const move=async p=>{for(let k=0;k<5;k++){const own=await p.evaluate(()=>[...document.querySelectorAll('#onBoard .sq')].filter(e=>e.querySelector('.pc')).map(e=>[e.dataset.s,e.className]));const m=own.filter(x=>/\bmv\b/.test(x[1]));const a=pick(m.length?m:own);if(!a)return;await tap(p,a[0]);await w(40);const h=await p.evaluate(()=>[...document.querySelectorAll('#onBoard .sq.dot,#onBoard .sq.cap')].map(e=>e.dataset.s));if(h.length){const z=pick(h);await tap(p,z);await w(60);await p.evaluate(()=>document.querySelector('.pPick button')?.click());log.push(nm(p)+':'+a[0]+z);return;}}};
const same=async why=>{let a,c;for(let i=0;i<70;i++){a=await st(A);c=await st(B);if(JSON.stringify(a)===JSON.stringify(c)){if(i>16)log.push("same after "+i*.5+" s");return;}await w(500);}bad('NOT THE SAME '+why,JSON.stringify([a,c]));};
const press=async(p,re)=>{const t=await p.evaluate(re=>{const r=new RegExp(re,'i');const b=[...document.querySelectorAll('#onOv button,.epic button')].filter(e=>e.offsetParent&&!e.disabled&&r.test((e.id||'')+' '+(e.textContent||'')+' '+(e.getAttribute('aria-label')||'')));if(!b.length)return null;const e=b[0];e.click();return (e.id||'')+'"'+e.textContent.trim().slice(0,20)+'"';},re);if(t)log.push(nm(p)+' '+t);return t;};
await start();let games=1,moves=0;
for(let i=0;i<+N;i++){const p=pick(pages),x=R();try{
 if(await over(A)||await over(B)){await w(1200);await same('at the end');const ga=await A.evaluate(()=>(JSON.parse(localStorage.getItem('ot.games')||'[]')[0]||{})),gb=await B.evaluate(()=>(JSON.parse(localStorage.getItem('ot.games')||'[]')[0]||{}));if(ga.san&&gb.san&&(ga.san.join()!==gb.san.join()||ga.res!==gb.res))bad('SAVED DIFFERENT',JSON.stringify([ga.san.length,ga.res,gb.san.length,gb.res]));
  if(games++>40)break;if(R()<.6){let k=await press(p,'epRematch|Revancha');await w(900);const o=p===A?B:A;k=await press(o,'epRematch|Revancha|Aceptar');await w(1500);if(!await over(A)&&!await over(B)){log.push('REMATCH OK');continue;}}await start();continue;}
 if(x<.72){await move(p);moves++;}
 else if(x<.76)await press(p,'onTkB');
 else if(x<.82)await press(p,'onTkY|Aceptar');
 else if(x<.85)await press(p,'onTkN|Rechazar');
 else if(x<.88)await press(p,'onDraw|Tablas');
 else if(x<.895){await press(p,'onRes');await press(p,'onRes2|onRes');}
 else if(x<.93){log.push(nm(p)+' RELOAD');await p.reload();await w(1500);await p.evaluate(()=>{const l=document.querySelector('#landing');if(l&&l.open)l.querySelector('button')?.click();});}
 else if(x<.95){log.push('CUT');cut=true;await w(pick([500,3000,8000]));cut=false;log.push('BACK ON');await w(2500);}
 else if(x<.97){log.push(nm(p)+' back');await p.evaluate(()=>history.back());}
 else {log.push(nm(p)+' key');await p.keyboard.press(pick(['Escape','ArrowLeft','ArrowRight']));}
 await w(pick([60,120,400]));if(i%12===11&&!await over(A)&&!await over(B))await same('in the middle');
 for(const q of pages){const t=await q.evaluate(()=>{const m=document.body.innerText.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object ).{0,30}/);return m&&m[0]});if(t)bad('TEXT '+t);}
}catch(e){bad('EXC '+e.message.split('\n')[0]);await start().catch(e=>{bad('START '+e.message.split('\n')[0]);});}}
console.log('DONE p2p',seed0,'games',games,'moves',moves,'FAILS',F);await b.close();process.exit(0);})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1);});
