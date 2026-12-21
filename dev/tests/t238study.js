// import: a Lichess study link (fetched as PGN, every chapter and side line), the share menu (?imp=1&text=…), plain moves, Lichess-style PGN
const {chromium,devices}=require('playwright');(async()=>{const [port,vp]=[process.argv[2],process.argv[3]||'phone'];
const b=await chromium.launch();const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const STUDY=`[Event "Repertorio: Italiana"]
[Site "https://lichess.org/study/kRSCIY7c/AbCdEfGh"]
[Result "*"]
[Variant "Standard"]
[ECO "C50"]
[Opening "Italian Game"]
[Annotator "https://lichess.org/@/someone"]
[StudyName "Repertorio"]
[ChapterName "Italiana"]
[Orientation "white"]
[UTCDate "2025.01.01"]

1. e4 { [%cal Ge2e4] Mejor por test } 1... e5 2. Nf3 Nc6 (2... d6 3. d4!? $1) 3. Bc4 { [%csl Gc4][%clk 0:03:00] } 3... Bc5 (3... Nf6 4. Ng5) 4. c3 *


[Event "Repertorio: Contra d4"]
[Site "https://lichess.org/study/kRSCIY7c/IjKlMnOp"]
[Result "*"]
[Variant "Standard"]
[ChapterName "Contra d4"]
[Orientation "black"]

1. d4 Nf6 2. c4 (2. Nf3 d5 { [%cal Bc1f4] }) 2... e6 { Sólida. [%cal Gf8b4,Rd8h4][%csl Ye6] } *


[Event "Repertorio: Posición"]
[Site "https://lichess.org/study/kRSCIY7c/QrStUvWx"]
[Result "*"]
[Variant "Standard"]
[FEN "8/8/8/4k3/8/8/8/4K3 w - - 0 1"]
[SetUp "1"]
[Orientation "white"]

1. Kd2 *
`;
const hits=[];await c.route('https://lichess.org/**',r=>{const u=r.request().url();hits.push(u);if(/\/api\/study\/kRSCIY7c\.pgn/.test(u))return r.fulfill({contentType:'application/x-chess-pgn',body:STUDY,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization'}});
  if(/\/api\/study\/privat02/.test(u)&&r.request().headers().authorization==='Bearer tk')return r.fulfill({contentType:'application/x-chess-pgn',body:'[Event "P"]\n[Orientation "black"]\n\n1. c4 e5 *\n',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization'}});
  if(/\/api\/study\/privat0/.test(u))return r.fulfill({status:403,body:'',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization'}});return r.fulfill({json:{}});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const lines=()=>p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ot.lines.v1')||'[]');return (Array.isArray(o)?o:o.lines||[]).map(l=>l.side+':'+l.moves.join(' '));});
const imp=async t=>{await p.click('#gear');await p.waitForTimeout(200);await p.click('#bImport');await p.fill('#impTxt',t);await p.click('#impGo');await p.waitForTimeout(800);};
await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1200);await p.click('#landBoard').catch(()=>{});await p.waitForTimeout(400);
await imp('https://lichess.org/study/kRSCIY7c');let L=await lines();
ok(hits.some(u=>u==='https://lichess.org/api/study/kRSCIY7c.pgn?orientation=true'),'the study link is fetched as PGN '+JSON.stringify(hits));
ok(L.includes('w:e4 e5 Nf3 Nc6 Bc4 Bc5 c3')&&L.includes('w:e4 e5 Nf3 d6 d4')&&L.includes('w:e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5'),'chapter 1: main line and both side lines, comments/arrows/clocks/!? ignored '+JSON.stringify(L));
ok(L.includes('b:d4 Nf6 c4 e6')&&L.includes('b:d4 Nf6 Nf3 d5'),'chapter 2 as black (Orientation)');
ok(L.length===5,'the chapter from a set-up position is skipped, nothing else '+L.length);
const note=await p.evaluate(()=>document.body.innerText);ok(/Imported 5 lines/.test(note)&&/2 notes/.test(note),'says how many');
const ex=await p.evaluate(()=>({n:JSON.parse(localStorage.getItem('ot.notes')||'{}'),m:JSON.parse(localStorage.getItem('ot.marks')||'{}')}));
ok(ex.n['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -']==='Mejor por test'&&/Sólida\./.test(Object.values(ex.n).join('|'))&&!/%/.test(Object.values(ex.n).join('|')),'comments become notes, without the [%…] codes '+JSON.stringify(ex.n));
ok(JSON.stringify(ex.m['e4'])==='{"a":[["e2","e4","g"]],"s":[]}'&&JSON.stringify(ex.m['d4 Nf6 c4 e6'])==='{"a":[["f8","b4","g"],["d8","h4","r"]],"s":[["e6","y"]]}'&&JSON.stringify(ex.m['d4 Nf6 Nf3 d5'])==='{"a":[["c1","f4","b"]],"s":[]}'&&JSON.stringify(ex.m['e4 e5 Nf3 Nc6 Bc4'])==='{"a":[],"s":[["c4","g"]]}','arrows and squares go on their positions, side lines too '+JSON.stringify(ex.m));
ok(/1 chapter starts from a set-up position/.test(note),'says why a chapter was left out');
await imp('[Event "z"]\n[FEN "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3"]\n\n1. d4 d5 *\n\n\n[Event "t"]\n\n{ Welcome! } *');ok((await lines()).length===5&&/No moves to import[^]*1 chapter starts from a set-up position[^]*1 chapter has no moves, only text/.test(await p.evaluate(()=>document.querySelector('#bnote').innerText)),'a set-up chapter whose moves would fit the start position is not imported as if from move 1');
await imp('1. e4 c5 2. Nf3 d6 3. d4');L=await lines();ok(L.length===6&&L.some(x=>/e4 c5 Nf3 d6 d4$/.test(x)),'plain moves still import');
await imp('1. e4 c5 2. Nf3 d6 3. d4');ok(await p.evaluate(()=>document.querySelector('#gearMenu').hidden&&/You already had/.test(document.querySelector('#bnote').innerText)),'the same again: the menu closes and it says you had them');
await imp('https://lichess.org/study/privat01/abcdefgh');ok(hits.some(u=>/api\/study\/privat01\/abcdefgh\.pgn/.test(u))&&/its author turned off export/.test(await p.evaluate(()=>document.body.innerText)),'a private study says why');
await p.waitForTimeout(2500);ok(await p.evaluate(()=>{const n=document.querySelector('#bnote');return n.classList.contains('on')&&+getComputedStyle(n).opacity>.9;}),'the reason is still readable after 3 s');
await p.waitForTimeout(2300);ok(!(await p.evaluate(()=>document.querySelector('#bnote').classList.contains('on'))),'and gone after 5 s');
await p.screenshot({path:'/tmp/claude-0/s/326799281535/scratchpad/st_'+vp+'.png'});
await p.evaluate(()=>localStorage.removeItem('ot.lines.v1'));
await p.goto(`http://localhost:${port}/?imp=1&text=`+encodeURIComponent('Mira este estudio https://lichess.org/study/kRSCIY7c'));await p.waitForTimeout(2000);L=await lines();
ok(L.length===5&&!/imp=1/.test(p.url()),'shared to the app: imported at once, the address cleaned '+L.length+' '+p.url());
await p.evaluate(()=>localStorage.setItem('ot.liTok','tk'));await p.goto(`http://localhost:${port}/?imp=1&text=`+encodeURIComponent('https://lichess.org/study/privat02'));await p.waitForTimeout(2000);L=await lines();ok(L.includes('b:c4 e5'),'a private study is read with the connected account');
ok(await p.evaluate(()=>!document.querySelector('#landing').open&&document.querySelector('#bnote').classList.contains('on')),'shared: the result shows, not the start menu');
console.log(vp,'FAILS',F,'errors',er);await b.close();})();
