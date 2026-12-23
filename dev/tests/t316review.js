// the review screen of a game: what it shows, going through the errors, open on board, Back. node t316review.js <port> pc|phone|small|land|tall (SHOTS=dir for pictures)
const {chromium,devices}=require('playwright');const D=process.env.SHOTS;(async()=>{const [,,port='8767',m='phone']=process.argv,b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const V={pc:{viewport:{width:1366,height:768}},tall:{viewport:{width:1080,height:1800}},small:{viewport:{width:360,height:640},hasTouch:true,isMobile:true},phone:devices['Pixel 5'],land:devices['Pixel 5 landscape']}[m];
const c=await b.newContext({...V,serviceWorkers:'block'});
const S='e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'.split(' '),G={id:'d:1',t:Date.now(),src:'direct',w:'Ana',b:'Beto',col:'w',res:'0-1',why:'Mate',tc:'10+0',san:S,clk:S.map((x,i)=>[6e5-i*9e3,6e5-i*7e3]),t0:[6e5,6e5],inc:[0,0]};
await c.addInitScript(g=>{if(localStorage.getItem('ot.games'))return;localStorage.setItem('ot.lang','es');localStorage.setItem('ot.arrMe','pop');localStorage.setItem('ot.arrThem','off');localStorage.setItem('ot.games',g);},JSON.stringify([G]));
const p=await c.newPage(),er=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));
const w=n=>p.waitForTimeout(n),shot=n=>D&&p.screenshot({path:`${D}/rv_${n}_${m}.png`}),vis=q=>p.evaluate(q=>[...document.querySelectorAll(q)].some(e=>e.getClientRects().length>0),q),grv=()=>p.evaluate(()=>document.body.classList.contains('grv')),menu=()=>p.evaluate(()=>document.querySelector('#landing').open),arrows=()=>p.evaluate(()=>document.querySelectorAll('#arrows>g:first-child>*').length),back=async()=>{await p.goBack().catch(()=>{});await w(500);};
const HID=['#appNav','#acts','#exSec','#bFlag','#bReset','#posNote'];
await p.goto(`http://localhost:${port}/`);await w(1200);
await p.locator('#landing button',{hasText:'Perfil'}).click();await w(700);await p.locator('#prOv [data-gi]').first().click();await w(500);
ok(await grv(),'a saved game opens in the review');for(const q of HID)ok(!await vis(q),'hidden: '+q);for(const q of ['#grvX','#grvO','#grvE','#elines','#gmClk svg.gv','#movesTog','#bBack'])ok(await vis(q),'there: '+q);
ok(await p.isDisabled('#grvE'),'the errors wait for the analysis');await shot('wait');
await p.waitForFunction(()=>!document.querySelector('#grvE').disabled,null,{timeout:90000});await p.click('#bBack');await p.click('#bBack');await w(1500);await shot('review');
ok(await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),B=r('#grvB'),n=r('#nav');return B.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&(B.top>=n.bottom-1||n.top>=B.bottom);}),'buttons on screen, nothing on top of the arrows');
if(m!=='land')ok(await p.evaluate(()=>document.querySelectorAll('.gmCk').length===2&&!/Precis/.test(document.querySelector('.left').innerText)),'clocks beside the names, no accuracy');
await p.click('#grvP');await w(300);ok(await p.evaluate(()=>/Precisión/.test(document.querySelector('#repB').innerText)&&document.querySelector('#repB').innerText.includes('50%')),'the accuracy button opens the report');await shot('report');await back();ok(await grv()&&!await vis('#repOv'),'Back closes it');
if(m==='phone'){await p.evaluate(()=>scrollTo(0,0));await w(200);ok(await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect();return r('#capB').bottom<=r('#nav').top&&r('#nav').bottom<=r('#grvB').bottom&&r('.top').top>=0;}),'phone: everything up to the arrows fits without scrolling');await shot('top');}
/* arrows: the engine's here, the board's own there */
const arr=()=>p.evaluate(()=>[...document.querySelectorAll('#arrOpts .on')].map(e=>e.dataset.v).join());ok(await arr()==='eng,eng'&&await arrows()>0,'engine arrows in the review whatever the board has');
/* the moves: folded at first, aligned when open, remembered apart from the board's */
ok(!await vis('#moves'),'moves folded');await p.click('#movesTog');await w(300);ok(await p.evaluate(()=>{const B=[...document.querySelectorAll('#moves button')],b=B.map(x=>x.getBoundingClientRect()),M=document.querySelector('#moves'),W=B.map(x=>x.querySelector('.mvT i').getBoundingClientRect().width),T=B.map(x=>x.querySelector('.mvT').getBoundingClientRect().width);return b.length===14&&b[0].top===b[1].top&&b[2].top>b[1].top&&b[0].left===b[2].left&&W.every((w,i)=>w>=2&&w<=T[i]+1)&&W[4]>W[0]&&M.scrollWidth<=M.clientWidth&&M.clientHeight<=232&&M.scrollHeight>=M.clientHeight;}),'open: one turn a row, a bar on every move');await shot('moves');await p.click('#movesTog');await w(200);ok(!await vis('#moves'),'folded again');
/* side line: the graph stays */
await p.click('#bBack');await p.evaluate(()=>{});const h0=await p.evaluate(()=>document.querySelector('#board').getBoundingClientRect().top);await p.click('#board [data-s="a2"]');await p.click('#board [data-s="a3"]').catch(()=>{});await w(300);ok(await vis('#gmClk svg.gv')&&await p.evaluate(()=>document.querySelector('#board').getBoundingClientRect().top)===h0,'a move of your own: the graph stays, nothing jumps');
{const r=await p.evaluate(()=>{document.querySelector('#gmClk svg.gv').scrollIntoView({block:'center'});const r=document.querySelector('#gmClk svg.gv').getBoundingClientRect();return [r.x+r.width*.98,r.y+r.height/2];});await p.mouse.click(...r);await w(300);ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.pos.v1')).ply)===14,'tap on the graph: back in the game');}
/* errors */
await p.click('#grvE');await w(1500);ok(await vis('#repNav')&&!await vis('#elines')&&!await vis('#gmClk')&&await arrows()===1&&!await vis('#grvE'),'errors: no engine moves or graph, one arrow: the bad move');await shot('errors');
await p.click('#repNav [data-r=s]');await w(2500);ok(await arrows()>0,'the bulb still shows the best move');
await back();ok(await grv()&&!await vis('#repNav'),'Back: from the errors to the review');
/* on the board */
await p.click('#grvO');await w(1200);ok(!await grv()&&!await vis('#gmClk')&&!await vis('#grvB')&&await vis('#acts')&&(m==='land'||await vis('#appNav')),'on the board: no graph, the usual buttons');ok(await vis('#moves'),'the board keeps its own moves open');ok(await arr()==='pop,off'&&await p.evaluate(()=>localStorage.getItem('ot.arrMe')==='pop'),'and its own arrows');
if(m!=='land')ok(await p.evaluate(()=>document.querySelector('#capT').textContent.includes('Beto')&&document.querySelector('#capB').textContent.includes('Ana')&&!document.querySelector('.gmCk')),'names stay, clocks do not');await shot('board');
ok(await vis('.grvGo'),'button back to the review');await back();ok(await grv(),'Back: from the board to the review');
await p.click('#grvO');await w(300);await p.click('.grvGo >> visible=true');await w(300);ok(await grv(),'the button too');
await back();ok(!await grv()&&await vis('#prOv [data-gi]')&&!await menu(),'Back: to the profile it was opened from');await back();ok(await menu(),'Back: menu');
/* board from the menu: the position; review from there and back */
await p.click('#landLinks button >> nth=0');await w(900);ok(!await grv()&&await vis('.grvGo'),'Board: the position, not the review');await p.click('.grvGo >> visible=true');await w(300);await p.click('#grvX');await w(400);ok(!await grv()&&!await menu(),'arrow: back on the board');
await p.click('.grvGo >> visible=true');await w(300);await p.click('#grvO');await w(300);await back();ok(await menu(),'no loop: Back from the board goes to the menu');
await p.click('#landLinks button >> nth=0');await w(900);await p.click('.grvGo >> visible=true');await w(300);await p.reload();await w(1500);ok(await grv()&&!await menu(),'reload: still in the review');
await p.click('#grvO');await w(300);await p.click('#bReset');await w(300);ok(!await vis('.grvGo')&&!await grv(),'New: nothing left of the game');
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,600));process.exit(1);});
