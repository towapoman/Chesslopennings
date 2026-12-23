// going through the errors by hand: Retry, Best move and the number go by the move on the board. node t326retry.js <port> pc|phone|small|land
const {chromium,devices}=require('playwright');const D=process.env.SHOTS;(async()=>{const [,,port='8767',m='phone']=process.argv,b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const V={pc:{viewport:{width:1366,height:768}},small:{viewport:{width:320,height:640},hasTouch:true,isMobile:true},phone:devices['Pixel 5'],land:devices['Pixel 5 landscape']}[m];
const c=await b.newContext({...V,serviceWorkers:'block'});
const S='e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'.split(' '),G={id:'d:1',t:Date.now(),src:'direct',w:'Ana',b:'Beto',col:'w',res:'0-1',why:'Mate',tc:'10+0',san:S,clk:S.map((x,i)=>[6e5-i*9e3,6e5-i*7e3]),t0:[6e5,6e5],inc:[0,0]};
await c.addInitScript(([g,l])=>{if(localStorage.getItem('ot.games'))return;localStorage.setItem('ot.lang',l);localStorage.setItem('ot.games',g);},[JSON.stringify([G]),process.env.LG||'en']);
const p=await c.newPage(),er=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));const w=n=>p.waitForTimeout(n);
await p.goto(`http://localhost:${port}/`);await w(1200);await p.locator('#landing button',{hasText:process.env.LG?'Perfil':'Profile'}).click();await w(700);await p.locator('#prOv [data-gi]').first().click();await w(500);
await p.waitForFunction(()=>!document.querySelector('#grvE').disabled,null,{timeout:90000});
const J=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.games'))[0].rep.j),E=[...J].map((x,i)=>x!=='.'&&i%2===0?i:-1).filter(i=>i>=0);console.log('     '+J+' '+E);
await p.click('#grvE');await w(500);
const st=()=>p.evaluate(()=>{const q=x=>document.querySelector(x),T=q('#repMv'),n=q('#repNav'),B=[...n.querySelectorAll('button')].map(x=>x.getBoundingClientRect()),r=n.getBoundingClientRect();return {ply:JSON.parse(localStorage.getItem('ot.pos.v1')).ply,n:+/(\d+) (?:of|de)/.exec(n.innerText)[1],arr:[...document.querySelectorAll('#arrows polygon')].map(e=>e.getAttribute('fill')).join(),mark:T.hidden?'':T.className,re:!n.querySelector('[data-r=t]').disabled,fit:r.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&[...n.querySelectorAll('button,.rS>span')].every(e=>e.scrollWidth<=e.clientWidth+1)&&B.every(b=>b.height>=24&&b.right<=innerWidth)};});
const cl=async(q,n=1)=>{for(let i=0;i<n;i++){await p.click(q);await w(120);}},R='#repNav [data-r="t"]',BM='#repNav [data-r="s"]',shot=n=>D&&p.screenshot({path:`${D}/re_${n}_${m}.png`});let s=await st();
ok(E.length>1&&s.ply===E[0]+1&&s.n===1&&s.arr&&/jm-/.test(s.mark)&&s.re,'first error on the board '+JSON.stringify(s));ok(s.fit,'all the buttons fit');await shot('first');
await cl('#bFwd',E[1]-E[0]);s=await st();ok(s.ply===E[1]+1&&s.n===2&&s.arr,'forward by hand to the second one: its number, arrow '+JSON.stringify(s));await shot('second');
await cl(R);s=await st();ok(s.ply===E[1]&&s.n===2&&!s.arr&&!s.mark&&!s.re,'Retry: the second one, not the first '+JSON.stringify(s));await shot('retry');
await p.click('#board [data-s="d2"]');await p.click('#board [data-s="d3"]');await w(200);s=await st();ok(s.ply===E[1]+1&&s.mark&&!s.arr&&s.re,'any other move can be made '+s.mark);
await p.waitForFunction(()=>!/jm-wait/.test(document.querySelector('#repMv').className),null,{timeout:12000}).catch(()=>{});s=await st();ok(/jm-[a-z]$/.test(s.mark),'and is judged '+s.mark);await shot('tried');
await cl('#bBack');s=await st();ok(s.ply===E[1]&&!s.mark,'back by hand: ready for another');await cl('#bFwd');s=await st();ok(s.arr&&s.n===2,'forward: the bad move');
await cl(BM);await w(300);s=await st();ok(s.ply===E[1]&&s.arr==='#22b14c'&&s.n===2,'Best move: of the second one '+JSON.stringify(s));await cl(BM);ok(!(await st()).arr,'hidden again');
await cl('#bFwd',2);s=await st();ok(s.ply===E[1]+2&&!s.arr&&s.n===2&&s.re,'the rival\'s answer: no arrow');await cl(R);ok((await st()).ply===E[1],'Retry there: your last move');
await cl('#repNav [data-r="-1"]');s=await st();ok(s.ply===E[0]+1&&s.n===1,'previous: the first one');await cl('#bBack',4);s=await st();const good=s.ply;ok(!s.arr&&s.n===1,'a move that was not an error: no arrow');
await cl(BM);await w(2500);s=await st();ok(s.ply===good&&s.arr==='#22b14c','Best move there: without leaving the position');
await cl('#repNav [data-r="1"]');ok((await st()).ply===E[0]+1,'next, from before the first one: the first one');for(let i=1;i<E.length;i++){await cl('#repNav [data-r="1"]');s=await st();ok(s.ply===E[i]+1&&s.n===i+1&&s.arr,'in order: '+s.n);await cl(R);ok((await st()).ply===E[i],'and Retry');}
ok(await p.isDisabled('#repNav [data-r="1"]'),'the last one: no next');await cl('#bBack',(await st()).ply);s=await st();ok(s.ply===0&&!s.re,'start of the game: nothing to retry');
ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1);});
