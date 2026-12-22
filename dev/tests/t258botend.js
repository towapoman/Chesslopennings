// a finished game against the computer: the bar offers Analyse, which opens the game with its report. node t258botend.js <port>
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();let F=0;const ok=(v,t)=>{console.log((v?'ok   ':'FAIL ')+t);if(!v)F++;};
const p=await (await b.newContext({...devices['Pixel 5'],serviceWorkers:'block'})).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
/* one move before 4.Qxf7# */await p.addInitScript(()=>{localStorage.setItem('ot.lang','es');if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('ot.botG',JSON.stringify({k:'bot',id:'b1',lv:2,side:'w',san:['e4','e5','Bc4','Nc6','Qh5','Nf6'],t:Date.now()}));}});
await p.goto(`http://localhost:${process.argv[2]||8811}/`);await p.waitForTimeout(1200);ok(await p.textContent('#botX')==='Parar','while playing: Stop');
await p.click('#board [data-s="h5"]');await p.click('#board [data-s="f7"]');await p.waitForTimeout(500);ok(await p.textContent('#botX')==='Analizar','mate: Analyse');
await p.click('#botX');await p.waitForSelector('#repB .repT');await p.waitForFunction(()=>!/Analizando/.test(document.querySelector('#repB').textContent),null,{timeout:20000});const t=await p.innerText('#repB');ok(/\d+%/.test(t),'report: '+t.replace(/\s+/g,' '));
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('ot.games')).length===1),'saved once');ok(!er.length,'no errors '+er);console.log('FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1);});
