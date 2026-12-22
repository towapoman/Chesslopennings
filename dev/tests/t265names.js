// opening names in Spanish (only shown: saved data stays in English), dates day/month/year. node t265names.js <port> <es|en> <phone|pc|land> [outdir]
const {chromium,devices}=require('playwright');const [,,port='8811',lang='es',dev='phone',out]=process.argv;
const LN=[['w','Italian Game: Two Knights Defense, Fried Liver Attack','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7'],
  ['w','Italian Game: Giuoco Piano','e4 e5 Nf3 Nc6 Bc4 Bc5'],['w','Italian Game: Giuoco Piano (2)','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3'],
  ['w',"Queen's Gambit Declined: Exchange Variation",'d4 d5 c4 e6 Nc3 Nf6 cxd5'],['b','Sicilian Defense: Najdorf Variation','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],
  ['b','My own thing','e4 c5 Nc3 Nc6'],['b',"King's Indian Defense",'d4 Nf6 c4 g6 Nc3 Bg7']].map(([side,name,m],i)=>({id:'l'+i,side,name,moves:m.split(' '),created:i+1}));
(async()=>{
const b=await chromium.launch(),V={phone:devices['Pixel 5'],pc:{viewport:{width:1366,height:768}},land:devices['Pixel 5 landscape']}[dev];
let F=0;const ok=(n,v,x='')=>{if(!v)F++;console.log((v?'ok   ':'FAIL ')+n,v?'':x);};
const c=await b.newContext({...V,serviceWorkers:'block'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
const t=new Date(2026,11,22,12).getTime(),es=lang==='es';
await p.addInitScript(([L,lang,t])=>{if(localStorage.getItem('ot.lines.v1'))return;const s=(k,v)=>localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  s('ot.lang',lang);s('ot.lines.v1',L);
  s('ot.games',[{id:'d:1',t,src:'direct',w:'Ana',b:'Luis',res:'1-0',san:['e4','e5','Nf3'],col:'w',why:'Mate'}]);
  s('ot.pzHist',[{id:'x',fen:'4k3/8/8/8/8/8/8/4K2R w K - 0 1',mv:'e1g1',r:1500,th:['short'],op:'Kings Gambit Accepted',res:'ok',t,elo:1500}]);
  s('ot.merges',[{id:'m1',name:"Queen's Gambit Declined + Italian Game",side:'w',fams:["Queen's Gambit Declined",'Italian Game']}]);},[LN,lang,t]);
const go=async()=>{await p.goto(`http://localhost:${port}/`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.APP_OK);await p.evaluate(()=>document.querySelector('#landing').close());await p.waitForTimeout(500);};
const tab=k=>p.evaluate(k=>document.querySelector(`#appNav [data-tab=${k}]`).click(),k);
const press=(re,box)=>p.evaluate(([re,box])=>{const r=new RegExp(re),b=[...document.querySelector(box).querySelectorAll('button')].find(b=>b.offsetParent&&r.test(b.textContent.trim())&&!b.closest('#appNav'));if(b)b.click();return b?b.id+' '+b.textContent:'no button';},[re.source,box]);
const tx=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.textContent.replace(/\s+/g,' ').trim()),s);
const shot=n=>out?p.screenshot({path:`${out}/${n}-${lang}-${dev}.png`}):0;
const is=async(n,s,E,X)=>{const v=await tx(s),w=es?X:E;ok(n+' → '+w,v.some(x=>x.includes(w)),JSON.stringify(v).slice(0,400));};
await go();
/* saved lines */
await p.evaluate(()=>{const b=document.querySelector('#linesTog');if(b.getAttribute('aria-expanded')!=='true')b.click();});
for(let i=0;i<4;i++)await p.evaluate(()=>{const b=document.querySelector('#lines [data-a=gtog][aria-expanded=false]');if(b)b.click();});
await p.waitForTimeout(200);
await is('group','#lines .gt','Italian Game','Apertura Italiana');
await is('line','#lines .sub .nm','Two Knights Defense, Fried Liver Attack','Defensa de los Dos Caballos, Ataque del Hígado Frito');
await is('line (2)','#lines .sub .nm','Giuoco Piano (2)','Giuoco Piano (2)');await is('own name','#lines .nm','My own thing','My own thing');
await is('single line','#lines .nm',"Queen's Gambit Declined: Exchange Variation",'Gambito de Dama Rehusado: Variante del Cambio');
const at=await p.evaluate(()=>[...document.querySelectorAll('#lines .x')].map(x=>x.getAttribute('aria-label')).join('|'));
ok('delete label',at.includes(es?'Borrar Gambito de Dama Rehusado':"Delete Queen's Gambit Declined"),at);
await p.evaluate(()=>[...document.querySelectorAll('#lines [data-a=load]')].find(b=>/Najdorf/.test(b.textContent)).click());await p.waitForTimeout(300);
await is('board','#opening .nm','Sicilian Defense','Defensa Siciliana');await p.evaluate(()=>scrollTo(0,0));await shot('n1');
/* drill menu */
await p.evaluate(()=>document.querySelector('#bDrill').click());await p.waitForTimeout(250);
await is('drill menu','#dSel option',"King's Indian Defense",'Defensa India de Rey');await shot('n2');
/* trees */
await go();await tab('tree');await p.waitForTimeout(500);
await is('tree card','#tpOv .tpN','Sicilian Defense','Defensa Siciliana');
await is('merge','#tpOv .tpN',"Queen's Gambit Declined + Italian Game",'Gambito de Dama Rehusado + Apertura Italiana');
await is('merge, inside','#tpOv .tpMv',"Queen's Gambit Declined · Italian Game",'Gambito de Dama Rehusado · Apertura Italiana');await shot('n3');
await p.evaluate(()=>document.querySelector('#tpOv .tpC.mg').click());await p.waitForTimeout(700);
await is('tree title','#trTitle','Italian Game','Apertura Italiana');
{const v=(await tx('.treg text')).join(' ');ok('names in the tree',v.includes(es?'Italiana':'Italian')&&(!es||!/Game|Declined/.test(v)),v);}await shot('n4');
/* dates */
await go();await tab('profile');await p.waitForTimeout(600);
{const v=(await tx('#prOv')).join(' ');ok('dates day/month/year in the profile',(v.match(/22\/12\/2026/g)||[]).length>1&&!/12\/22/.test(v),v.slice(0,500));}await shot('n5');
await press(/^1500|Puz(z)?les/,'#prOv');await p.waitForTimeout(500);{const v=(await tx('#prMode')).join(' ');ok('puzzle history',v.includes('22/12/2026')&&v.includes(es?'Gambito de Rey Aceptado':'Kings Gambit Accepted'),v.slice(0,600));}await shot('n8');
await go();await tab('profile');await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#prGm').click());await p.waitForTimeout(500);await is('games list','.gmR small','22/12/2026','22/12/2026');await shot('n6');
/* what is saved has not changed */
const L=await p.evaluate(()=>['ot.lines.v1','ot.fam','ot.merges','ot.groups'].map(k=>localStorage.getItem(k)).join(' '));
ok('saved data still in English',/Italian Game: Two Knights Defense, Fried Liver Attack/.test(L)&&!/Apertura|Defensa/.test(L),L.slice(0,300));
/* the puzzles' list of openings */
await go();await tab('learn');await p.waitForTimeout(400);const lv=[await press(/Free practice|Práctica libre/,'#learn')];
await p.waitForFunction(()=>document.querySelectorAll('#pzOp option').length>5,null,{timeout:6000}).catch(()=>{});
{const v=await tx('#pzOp option');
  if(v.length>5){ok('puzzle filter',v.some(x=>x===(es?'Gambito de Rey Aceptado':'Kings Gambit Accepted')),v.slice(0,20).join('|'));
    const n=v.slice(1);ok('puzzle filter in order',n.every((x,i)=>!i||n[i-1].localeCompare(x)<=0),n.join('|').slice(0,600));
    if(es)ok('nothing left in English',!v.some(x=>/\b(Opening|Defense|Game|Gambit|Attack|Declined|Accepted|with)\b/.test(x)),v.filter(x=>/Opening|Defense|Game|Gambit\b|Attack/.test(x)).join('|'));}
  else ok('puzzle filter loaded',false,lv.join(' | '));}await shot('n7');
ok('no errors',!er.length,er.join(' | '));console.log('FAILS',F);await b.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
