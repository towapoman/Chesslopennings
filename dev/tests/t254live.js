// open the opponent's profile from a game and come back; reopen the app into the game; carry it on on another device.
// Three devices: Ana's phone, Beto (friend, PC), Ana's PC. Fake Peer and fake Firebase between them. node t254live.js <port>
const {chromium,devices}=require('playwright');const D=process.env.SHOTS;(async()=>{const port=process.argv[2]||8811;const b=await chromium.launch();let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const FAKE=`(()=>{const net={},P={};window.__in=m=>{if(m.k==='conn'){const p=P[m.to];if(!p)return;const c=mk(m.cid,m.from);p.f.connection&&p.f.connection.forEach(f=>f(c));setTimeout(()=>{c.open=true;c.e('open');__net({k:'ok',cid:m.cid});},10);}else{const c=net[m.cid];if(!c)return;if(m.k==='ok'){c.open=true;c.e('open');}else if(m.k==='d')c.e('data',JSON.parse(m.d));else if(m.k==='x'){c.open=false;c.e('close');}}};
const mk=(cid,peer)=>net[cid]={peer,open:false,f:{},on(n,f){(this.f[n]=this.f[n]||[]).push(f);},e(n,a){(this.f[n]||[]).forEach(f=>f(a));},send(d){__net({k:'d',cid,d:JSON.stringify(d)});},close(){if(this.open){this.open=false;__net({k:'x',cid});this.e('close');}}};
window.Peer=class{constructor(id){this.id=typeof id==='string'?id:'g'+Math.random();this.f={};P[this.id]=this;setTimeout(()=>(this.f.open||[]).forEach(f=>f(this.id)),20);}on(n,f){(this.f[n]=this.f[n]||[]).push(f);}connect(to){const cid=Math.random()+'';const c=mk(cid,to);__net({k:'conn',to,cid,from:this.id});return c;}destroy(){this.destroyed=true;delete P[this.id];}reconnect(){}};})();`;

const FS=`const app=m=>m;export const initializeApp=()=>({}),getFirestore=()=>({}),browserLocalPersistence=1,setPersistence=async()=>{};
const U={uid:localStorage.getItem('t.uid'),isAnonymous:false,email:'x@x',displayName:''};export const getAuth=()=>({currentUser:U,authStateReady:async()=>{}}),onAuthStateChanged=(a,cb)=>setTimeout(()=>cb(U),50);
const P=a=>a.filter(x=>typeof x==='string').join('/');export const doc=(...a)=>({p:(a[0].p?a[0].p+'/':'')+P(a),id:a[a.length-1]}),collection=(...a)=>({p:P(a)});
const S=(p,d)=>({id:p.split('/').pop(),ref:{p},exists:()=>d!=null,data:()=>d});
export const setDoc=(r,d)=>__fs('set',r.p,d),deleteDoc=r=>__fs('del',r.p),getDoc=async r=>S(r.p,await __fs('get',r.p)),getDocFromServer=async r=>S(r.p,await __fs('get',r.p)),getDocs=async c=>{const a=(await __fs('list',c.p)).map(([p,d])=>S(p,d));return {docs:a,empty:!a.length,forEach:f=>a.forEach(f)};};
export const onSnapshot=(c,o,cb)=>{if(typeof o==='function')cb=o;let on=true,go=false;const M=new Map(),L=window.__subs=window.__subs||[];/* like the real one: docs is always the whole list */
const say=ch=>{const docs=[...M].map(([p,d])=>S(p,d));cb({docChanges:()=>ch,forEach:g=>docs.forEach(g),docs,size:docs.length});};
L.push((p,d)=>{if(!on||!p.startsWith(c.p+'/'))return;M.set(p,d);if(go)say([{type:'added',doc:S(p,d)}]);});
__fs('list',c.p).then(a=>{if(!on)return;for(const [p,d] of a)M.set(p,d);go=true;say([...M].map(([p,d])=>({type:'added',doc:S(p,d)})));});return()=>{on=false;};};
export const runTransaction=async(db,fn)=>fn({get:getDoc,set:(r,d)=>{setDoc(r,d)},delete:r=>{deleteDoc(r)},update:(r,d)=>{setDoc(r,d)}}),writeBatch=()=>({set:setDoc,delete:deleteDoc,commit:async()=>{}}),serverTimestamp=()=>Date.now(),query=c=>c,where=()=>0,limit=()=>0,orderBy=()=>0;export class GoogleAuthProvider{setCustomParameters(){}};
export const signInAnonymously=async()=>({user:U}),signOut=async()=>{},linkWithPopup=async()=>{},signInWithPopup=async()=>{},signInWithCredential=async()=>{},deleteUser=async()=>{};`;
const store=new Map(),pages=[],er=[];let writes=0;
async function dev(name,uid,o){const c=await b.newContext({...o,serviceWorkers:'block'});await c.route('**/lib/peerjs.min.js',r=>r.fulfill({contentType:'text/javascript',body:'window.Peer||0'}));await c.route('**/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:FS}));
 await c.addInitScript(([n,u])=>{if(localStorage.getItem('t.uid'))return;localStorage.setItem('t.uid',u);localStorage.setItem('ot.lang','es');localStorage.setItem('ot.prof',JSON.stringify({name:n,t:1}));localStorage.setItem('ot.onCol','white');localStorage.setItem('ot.cfmL','0');sessionStorage.setItem('ot.accBoot','acc:'+u);},[name,uid]);await c.addInitScript(FAKE);
 if(process.env.DBG)await c.addInitScript(()=>{window.__log=[];addEventListener('ot-livegame',e=>{const d=e.detail;__log.push([Date.now()%1e6,d&&d.k,d&&d.dev,d&&d.c]);});});
 const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>{if(!/Access is denied/.test(e.message))er.push(name+' '+e.message);});pages.push(p);
 await p.exposeFunction('__net',m=>{for(const q of pages)if(q!==p&&!q.isClosed())q.evaluate(m=>window.__in&&window.__in(m),m).catch(()=>{});});
 await p.exposeFunction('__fs',(op,path,d)=>{if(op==='get')return store.get(path)??null;if(op==='list')return [...store].filter(([k])=>k.startsWith(path+'/')&&!k.slice(path.length+1).includes('/'));if(op==='del'){store.delete(path);return;}store.set(path,d);if(/ot\.live$/.test(path))writes++;for(const q of pages)if(!q.isClosed())q.evaluate(([p,d])=>(window.__subs||[]).forEach(f=>f(p,d)),[path,d]).catch(()=>{});});
 return p;}
const PH={...devices['Pixel 5']},PC={viewport:{width:1366,height:768}},url=`http://localhost:${port}/`;
const A=await dev('Ana','ua',PH),B=await dev('Beto','ub',PC);
const board=p=>p.evaluate(()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click();});
const st=p=>p.evaluate(()=>{const g=window.__ON&&window.__ON.G;return g?{mv:g.moves.join(' '),over:g.over,watch:!!g.watch,col:g.col,vis:!document.querySelector('#onOv').hidden,menu:!!document.querySelector('#landing[open]')}:null;});
const till=(p,f,a)=>p.waitForFunction(f,a,{timeout:12000}).then(()=>true,()=>false);
const inGame=(p,mv)=>till(p,mv=>{const g=window.__ON&&window.__ON.G;return !!g&&g.p2p&&!g.over&&g.moves.join(' ')===mv&&!document.querySelector('#onOv').hidden&&!document.querySelector('#landing[open]');},mv);
const mv=async(p,a,z)=>{for(const s of [a,z]){const r=await p.evaluate(s=>{const e=document.querySelector('#onBoard').getBoundingClientRect(),w=e.width/8;let c='abcdefgh'.indexOf(s[0]),r=8-+s[1];if(window.__ON.G.col==='b'){c=7-c;r=7-r;}return [e.x+(c+.5)*w,e.y+(r+.5)*w];},s);await p.mouse.click(...r);await p.waitForTimeout(120);}await p.waitForTimeout(350);};
const T0=Date.now(),lap=m=>console.log('     '+m+' '+((Date.now()-T0)/1000).toFixed(0)+'s');
const show=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'));},h);
const rated=p=>p.evaluate(()=>[JSON.parse(localStorage.getItem('ot.ratedG')||'[]').length,JSON.parse(localStorage.getItem('ot.rating')||'{}').rapid?.n||0]);
const start=async()=>{await board(A);await A.waitForTimeout(700);await A.evaluate(()=>[...document.querySelectorAll('#appNav button')].find(x=>/Jugar/.test(x.textContent)).click());await A.waitForTimeout(400);await A.click('#p2B');await A.click('#p2New');await till(A,()=>/^[A-Z0-9]{6}$/.test((document.querySelector('.p2Code')||{}).textContent||''));const code=await A.textContent('.p2Code');await B.goto(url+'?p='+code);return await inGame(A,'')&&await inGame(B,'');};
await A.goto(url);await B.goto(url);await A.waitForTimeout(2500);

ok(await start(),'game started');await mv(A,'e2','e4');await mv(B,'e7','e5');
/* 1. the opponent's profile */
const old={id:'x1',t:1.7e12,src:'direct',w:'Ana',b:'Zoe',col:'w',res:'1-0',why:'mate',tc:'10+0',rd:'1337 (+8)',san:['d4','d5','c4','e6','Nc3']};
const prof=p=>p.evaluate(g=>{window.ACC.profile=async n=>({name:n,ratings:{rapid:{r:1337,n:3}},games:[g],puzzles:[]});},old);await prof(A);await prof(B);
await B.click('#onTop .pAv');ok(await till(B,()=>!document.querySelector('#fpOv').hidden&&/1337/.test(document.querySelector('#fpDetails').textContent)&&/Zoe/.test(document.querySelector('#fpDetails').textContent)),'tap on the photo: profile with ratings and games');
ok(!(await B.$('#fpPlay')),'no Challenge button in a game');if(D)await B.screenshot({path:D+'/prof_pc.png'});
await mv(A,'g1','f3');await B.waitForTimeout(300);await B.click('#fpOv .pgX');ok(await inGame(B,'e2e4 e7e5 g1f3')&&await B.evaluate(()=>document.querySelector('#fpOv').hidden),'back arrow: the game, with the move played meanwhile');
await mv(B,'b8','c6');await B.click('#onTop .pAv');await B.waitForSelector('#fpDetails .prRows [data-gi]');await B.click('#fpDetails .prRows [data-gi]');ok(await till(B,()=>window.__ON.G.watch),'an old game opens from the profile');
const z=await B.evaluate(()=>{const a=document.querySelector('#onBoard').getBoundingClientRect(),e=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2);return !!e.closest('#onOv');});ok(z,'and is on top');
await mv(A,'f1','b5');await B.waitForTimeout(1500);await B.click('#onClose');await B.waitForTimeout(300);if(await B.evaluate(()=>!document.querySelector('#fpOv').hidden))await B.click('#fpOv .pgX');
ok(await inGame(B,'e2e4 e7e5 g1f3 b8c6 f1b5'),'back again: the running game with the new move');ok(await B.evaluate(()=>{const g=window.__ON.G,d=Date.now()-g.at;return d>1300&&d<9000;}),'the clock counted from when the move arrived');
await mv(B,'a7','a6');ok(await inGame(A,'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6'),'and it goes on');
await A.tap('#onTop .nmR');ok(await till(A,()=>!document.querySelector('#fpOv').hidden),'phone: tap on the name');await A.waitForTimeout(300);if(D)await A.screenshot({path:D+'/prof_phone.png'});await A.goBack().catch(()=>{});await A.waitForTimeout(400);ok(await A.evaluate(()=>document.querySelector('#fpOv').hidden&&!document.querySelector('#onOv').hidden),"phone's Back: the game");lap('profile');
/* 2. close the app and open it again */
const M='e2e4 e7e5 g1f3 b8c6 f1b5 a7a6';await A.reload();ok(await inGame(A,M),'app opened again: straight into the game');await A.waitForTimeout(3500);
/* 3. another device */
const C=await dev('Ana','ua',PC);await C.goto(url);ok(await inGame(C,M),'other device opened: straight into the game');ok(await till(A,()=>document.querySelector('#onOv').hidden&&!!document.querySelector('#lvPill')&&!localStorage.getItem('ot.p2g')),'the first one lets go and offers it');if(D){await A.screenshot({path:D+'/pill.png'});await C.screenshot({path:D+'/other.png'});}
await C.waitForTimeout(3500);if(process.env.DBG)for(const q of [A,C])console.log(await q.evaluate(()=>JSON.stringify([window.__ON.G&&window.__ON.G.id,window.__log])),store.get('users/ua/apps/main/kv/ot.live'));await mv(C,'b5','a4');ok(await inGame(B,M+' b5a4'),'plays from the other device');await mv(B,'g8','f6');ok(await inGame(C,M+' b5a4 g8f6'),'and gets the answers');lap('device');
await show(A,true);await A.waitForTimeout(200);await show(A,false);ok(await inGame(A,M+' b5a4 g8f6'),'back on the phone: it takes the game again');ok(await till(C,()=>document.querySelector('#onOv').hidden),'the PC lets go');
await A.waitForTimeout(3500);await mv(A,'b1','c3');ok(await inGame(B,M+' b5a4 g8f6 b1c3'),'and plays on');
/* 4. closed on the phone, finished on the PC: no ghost game, no second rating change */
const keep=await A.evaluate(()=>localStorage.getItem('ot.p2g'));await A.goto('about:blank');await C.click('#lvPill button');ok(await inGame(C,M+' b5a4 g8f6 b1c3'),'button: opens it here');await C.waitForTimeout(3500);
await B.click('#onRes2');await B.click('#onRes2');ok(await till(C,()=>window.__ON.G&&window.__ON.G.over),'finished on the PC');await C.waitForTimeout(1500);
await A.goto(url);await A.waitForTimeout(300);await A.evaluate(k=>{const r=JSON.parse(k);r.at=Date.now()-36e5;localStorage.setItem('ot.p2g',JSON.stringify(r));},keep);await A.reload();await A.waitForTimeout(6000);
ok(await A.evaluate(()=>(!window.__ON.G||window.__ON.G.over)&&!localStorage.getItem('ot.p2g')),'phone: the finished game is not running again');const ra=await rated(A),rc=await rated(C);ok(ra[1]<=1&&rc[1]===1,'rated once '+JSON.stringify([ra,rc]));lap('ended');
/* 5. a device already open only offers it */
await C.evaluate(()=>{document.querySelectorAll('.epic').forEach(e=>e.remove());document.querySelector('#onClose').click();});await C.waitForTimeout(300);await C.evaluate(()=>{const n=Date.now;Date.now=()=>n()+40000;});
await A.evaluate(()=>{const o=document.querySelector('#onOv');if(!o.hidden)document.querySelector('#onClose').click();});ok(await start(),'new game');await mv(A,'d2','d4');ok(await till(C,()=>!!document.querySelector('#lvPill'))&&await C.evaluate(()=>document.querySelector('#onOv').hidden),'a device already open only shows the button');ok(await inGame(A,'d2d4'),'and the phone keeps the game');
await A.click('#onRes2').catch(()=>{});await A.click('#onRes2').catch(()=>{});await A.evaluate(()=>document.querySelector('#onAbort')?.click());ok(await till(C,()=>!document.querySelector('#lvPill')),'the button goes when it ends');lap('idle');
console.log('     cloud writes '+writes);ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
