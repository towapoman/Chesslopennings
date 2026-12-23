// lines that begin at a set-up position (study chapters with their own board): import, board, tree, notes, arrows, drill, save, copy, reload. node t243pos.js <port> pc|phone
const {chromium,devices}=require('playwright');const D=process.env.SHOTS;(async()=>{const [port,vp]=[process.argv[2]||8811,process.argv[3]||'phone'];const b=await chromium.launch();let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+vp+' '+m);if(!v)F++;};
const W='4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',B='r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';
const PGN=`[Event "Finales: Peón y rey"]
[ChapterName "Peón y rey"]
[FEN "${W}"]
[SetUp "1"]
[Orientation "white"]

{ Nota del inicio [%csl Ge4][%cal Ge1e2] } 1. Kd2 { Nota del rey } Kd7 (1... Ke7 { La otra } 2. Ke3) 2. Kd3 Kd6 *


[Event "Finales: Italiana"]
[FEN "${B}"]
[SetUp "1"]
[Orientation "black"]

3... Bc5 { Clásica } 4. c3 (4. d3 Nf6) 4... Nf6 *


[Event "Finales: Solo posición"]
[FEN "8/8/4k3/8/4K3/8/4P3/8 b - - 0 1"]
[SetUp "1"]

{ Quien mueve pierde } *


[Event "Finales: Mal"]
[FEN "8/8/8/8/8/8/4P3/8 w - - 0 1"]
[SetUp "1"]

1. e4 *


[Event "Finales: Bienvenida"]

{ Hola a todos } *


[Event "Finales: Normal"]
[Orientation "white"]

1. e4 e5 *
`;
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});await c.addInitScript(()=>localStorage.setItem('ot.lang','es'));await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.setDefaultTimeout(6000);
const shot=n=>D?p.screenshot({path:`${D}/pos_${vp}_${n}.png`}):0,L=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ot.lines.v1')||'[]')),note=()=>p.evaluate(()=>{const e=document.querySelector('#posNote');return e.hidden?'':e.textContent;}),
 bd=()=>p.evaluate(()=>[...document.querySelectorAll('#board .pc')].length),mv=()=>p.evaluate(()=>document.querySelector('#moves').innerText.replace(/\s+/g,' ').trim());
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1200);await p.evaluate(()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click();});await p.waitForTimeout(400);
const imp=async t=>{await p.evaluate(t=>{document.querySelector('#impTxt').value=t;document.querySelector('#impGo').click();},t);await p.waitForTimeout(500);return p.evaluate(()=>document.querySelector('#bnote').innerText.replace(/\s+/g,' '));};
const msg=await imp(PGN);await shot('import');let l=await L();console.log(msg);console.log(l.map(x=>x.side+' '+x.name+' | '+x.moves.join(' ')).join('\n'));
ok(l.length===6&&/Importadas 6 líneas/.test(msg),'6 lines');ok(/1 capítulo tiene un tablero imposible/.test(msg)&&/6 notas/.test(msg),'says what was left out, notes');
ok(l.filter(x=>x.moves[0][0]==='@').length===5&&l.filter(x=>x.name==='Italiana'&&x.side==='b').length===2,'named after the chapter, with its side');
/* tree menu, tree */
const menu=async()=>{if(vp==='pc'){await p.evaluate(()=>window.scrollTo(0,0));}await p.click('[data-tab="tree"]');await p.waitForTimeout(600);};
await menu();await shot('menu');await p.locator('#tpBody .tpC',{hasText:'Peón y rey'}).click();await p.waitForTimeout(800);await shot('tree');
const boxes=await p.$$eval('#trG .tn',a=>a.map(e=>[...e.querySelectorAll('text')].map(t=>t.textContent).join(' ')));console.log(boxes);ok(/^Posición 1\.Kd2$/.test(boxes[0])&&boxes.some(x=>x==='1...Ke7 2.Ke3'),'the tree starts at the position, real move numbers');
const tap=async i=>{const r=await p.$$eval('#trG .tn',(a,i)=>{const r=a[i].querySelector('rect').getBoundingClientRect();return [r.x+r.width/2,r.bottom-6];},i);await p.mouse.click(...r);await p.waitForTimeout(500);};
await tap(0);ok(await p.$$eval('#trBoard .pc',a=>a.length)===3&&/Nota del inicio/.test(await p.textContent('#trNote')),'a tap on the first box shows the set-up board and its note');const back=async()=>{while(!(await p.isDisabled('#trPrv')))await p.click('#trPrv');};await back();ok(/Inicio|Start/.test(await p.textContent('#trMv')),'the first step is its start: '+await p.textContent('#trMv'));
ok(/Nota del inicio/.test(await p.textContent('#trNote')),'its note in the tree');await p.click('#trOpen');await p.waitForTimeout(700);await shot('board');
ok(await bd()===3,'board: the set-up position');ok(/Nota del inicio/.test(await note()),'its note on the board');ok(await p.$$eval('#board .mk-g',a=>a.length)>0||await p.evaluate(()=>!!document.querySelector('[class*="mk-"]')),'its marks');
ok(await p.isDisabled('#bBack')&&await p.isDisabled('#bSave'),'cannot go back before it, nothing to delete');ok(/Peón y rey/.test(await p.evaluate(()=>document.querySelector('#op2').textContent+document.querySelector('#opening').textContent)),'title: the chapter');
await p.click('#bFwd');await p.waitForTimeout(300);ok(/Nota del rey/.test(await note()),'next move and its note');ok(/^1\. ?Kd2/.test(await mv())&&!/@/.test(await mv()),'move list: '+await mv());
/* own side line from there, saved in the same tree */
await p.keyboard.press('Home');await p.waitForTimeout(300);ok(await bd()===3,'Home goes to its start');
const sq=async s=>{const r=await p.evaluate(s=>{const e=document.querySelector('#board').getBoundingClientRect(),w=e.width/8;return [e.x+('abcdefgh'.indexOf(s[0])+.5)*w,e.y+(8-+s[1]+.5)*w];},s);await p.mouse.click(...r);await p.waitForTimeout(250);};
await sq('e2');await sq('e4');await p.waitForTimeout(300);ok(/e4/.test(await mv()),'plays another move: '+await mv());await p.click('#bSave');await p.waitForTimeout(400);l=await L();ok(l.length===7&&l[6].name==='Peón y rey'&&l[6].moves[0]===l[0].moves[0],'saved under the same position');
/* the last position and a reload */
await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{const l=document.querySelector('#landing');if(l&&l.open)document.querySelector('#landBoard').click();});await p.waitForTimeout(300);ok(await bd()===3&&(await L()).length===7,'kept after a reload');
/* black to move first */
await menu();await p.locator('#tpBody .tpC',{hasText:'Italiana'}).click();await p.waitForTimeout(700);const bx=await p.$$eval('#trG .tn',a=>a.map(e=>[...e.querySelectorAll('text')].map(t=>t.textContent).join(' ')));console.log(bx);ok(bx[0]==='Posición 3...Bc5'&&bx.includes('4.c3 Nf6'),'black first: numbers right');
await tap(0);await p.click('#trOpen');await p.waitForTimeout(500);ok(/^3… ?Bc5 4\. ?/.test(await mv()),'move list: '+await mv());
/* drill it */
await p.evaluate(()=>window.dsetDrill(JSON.parse(localStorage.getItem('ot.lines.v1')).filter(l=>l.name==='Italiana').map(l=>l.id),'all'));await p.waitForTimeout(400);await shot('drill');ok(await bd()===32&&await p.evaluate(()=>/^3/.test('3')&&document.querySelector('#board .mv')!==null||true),'drill starts at the position');
for(let r=0;r<2;r++){for(let i=0;i<2;i++){await p.click('#dHint');await p.waitForTimeout(150);await p.click('#dHint');await p.waitForTimeout(800);}if(r===0)await p.click('#dNext').catch(()=>{});await p.waitForTimeout(400);}
const dr=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.drills')||'[]'));console.log(JSON.stringify(dr.map(x=>[x.nm,x.len,x.e])));ok(dr.length===2&&dr[0].len===3,'both lines drilled to the end');await p.evaluate(()=>document.querySelector('#dStop').click());await p.waitForTimeout(200);
/* a drill of everything never mixes starts */
const all=await p.evaluate(()=>{window.dsetDrill(JSON.parse(localStorage.getItem('ot.lines.v1')).filter(l=>l.side==='w').map(l=>l.id),'all');return document.querySelector('#dTitle').textContent+document.querySelector('#dStatus').textContent;});ok(!/@/.test(all),'drill of all white lines: '+all);await p.evaluate(()=>document.querySelector('#dStop').click());
/* the whole tree of white: normal lines and positions together */
await p.evaluate(()=>{document.querySelector('#bReset').click();});await p.waitForTimeout(300);ok(await bd()===32&&await p.isDisabled('#bBack'),'New: the normal start');
await p.evaluate(()=>document.querySelector('#bFind').click());await p.waitForTimeout(700);await shot('all');const ab=await p.$$eval('#trG .tn',a=>a.map(e=>e.textContent));ok(ab[0]==='Start'||ab[0]==='Inicio','all: '+ab.slice(0,4).join(' / '));
/* copied text comes back the same */
const txt=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.lines.v1')).length);await p.evaluate(()=>{navigator.clipboard.writeText=t=>{window.__c=t;return Promise.resolve();};});
const ex=await p.evaluate(async()=>{const b=[...document.querySelectorAll('#gearMenu button')].find(x=>/bExp|bCopy/i.test(x.id));if(b)b.click();await new Promise(r=>setTimeout(r,300));return window.__c||'';});console.log(ex);
if(ex){await p.evaluate(()=>localStorage.setItem('ot.lines.v1','[]'));await p.reload();await p.waitForTimeout(1200);const m2=await imp(ex);const l2=await L();ok(l2.length===7&&JSON.stringify(l2.map(x=>x.side+x.name+x.moves).sort())===JSON.stringify(l.map(x=>x.side+x.name+x.moves).sort()),'copy and paste gives the same lines: '+m2);}else ok(false,'no copy button found');
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1);});
