// Play through Lichess: one row for each kind of time, a tap opens it; everything fits without scrolling on a computer
// node t269litime.js <port> pc|pcS|phone|land
const {chromium,devices}=require('playwright');(async()=>{const [port,vp]=[process.argv[2],process.argv[3]||'pc'];
const b=await chromium.launch();const c=await b.newContext({pc:{viewport:{width:1333,height:817}},pcS:{viewport:{width:1366,height:650}},phone:{...devices['Pixel 5']},land:{...devices['Pixel 5 landscape']}}[vp]);
const seeks=[];
await c.route('https://lichess.org/**',r=>{const u=r.request().url();
 if(u.includes('/api/board/seek')){seeks.push(r.request().postData());return;/* left waiting */}
 if(u.includes('/api/account/playing'))return r.fulfill({json:{nowPlaying:[]}});
 if(u.includes('/api/account'))return r.fulfill({json:{id:'tester',username:'tester'}});
 if(u.includes('/stream/')||u.includes('/api/rel/'))return r.fulfill({contentType:'application/x-ndjson',body:''});
 return r.fulfill({json:[]});});
await c.route('https://explorer.lichess.ovh/**',r=>r.fulfill({json:{moves:[],white:0,black:0,draws:0}}));
await c.addInitScript(()=>{if(!localStorage.getItem('ot.liTc'))localStorage.setItem('ot.liTc','8+0');localStorage.setItem('ot.lang','es');localStorage.setItem('ot.onTcMore','1');localStorage.setItem('ot.liTok','t');localStorage.setItem('ot.liScope','play');});
const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));let F=0;const ok=(v,m)=>{console.log((v?'ok   ':'FAIL ')+m);if(!v)F++;};
const open=async()=>{await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#bOnline').click());await p.click('#liB');await p.waitForSelector('.tcRw');await p.waitForTimeout(200);};
const S=()=>p.evaluate(()=>({rows:[...document.querySelectorAll('.tcRw')].map(r=>r.dataset.g+(r.classList.contains('on')?'*':'')+(r.getAttribute('aria-expanded')==='true'?'^':'')+' '+r.querySelector('i').textContent),tcs:[...document.querySelectorAll('#onSide .tc')].map(x=>x.textContent),
 fit:Math.round(innerHeight-document.querySelector('#onRated').getBoundingClientRect().bottom),cut:[...document.querySelectorAll('.tcRw')].some(r=>r.scrollWidth>r.clientWidth+1),low:document.querySelector('#tcLow')&&!document.querySelector('#tcLow').hidden,dis:document.querySelector('#onSeek')&&document.querySelector('#onSeek').disabled,tc:localStorage.getItem('ot.liTc')}));
const set=(id,v)=>p.evaluate(([id,v])=>{const e=document.querySelector(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},[id,v]);
const shot=n=>p.screenshot({path:__dirname+'/ev/litime_'+vp+'_'+n+'.png'}),fits=(s,n)=>vp==='pc'||vp==='pcS'&&n==='closed'/* with the friends above, a low window scrolls while a row is open */?ok(s.fit>=0,n+' fits without scrolling, room below '+s.fit):console.log('     '+n+' room below '+s.fit);
await open();let s=await S();ok(s.rows.join()==='rapid* 8 min,classical ,daily ,custom '&&!s.tcs.length,'all closed, the chosen time on its row '+s.rows);ok(!s.cut,'nothing cut');fits(s,'closed');await shot('closed');
for(const g of ['rapid','classical','daily']){await p.click(`.tcRw[data-g=${g}]`);s=await S();ok(s.tcs.length===6&&s.rows.filter(x=>x.includes('^')).length===1,g+' opens alone '+s.tcs);fits(s,g);await shot(g);}
await p.click('.tc[data-k=d3]');s=await S();ok(s.rows.join()==='rapid ,classical ,daily* 3 días,custom '&&s.tc==='d3'&&!s.tcs.length,'choosing closes it and shows it '+s.rows);
await p.click('.tcRw[data-g=daily]');await p.click('.tcRw[data-g=daily]');s=await S();ok(!s.tcs.length,'a second tap closes');
await p.click('.tcRw[data-g=custom]');await set('#tcM',12);await set('#tcI',7);s=await S();const t=s.tc;ok(/^\d+\+7$/.test(t)&&s.rows[3].startsWith('custom*^ ')&&s.rows[3].endsWith('+ 7')&&!s.rows[2].includes('*'),'sliders choose at once '+s.rows+' '+t);fits(s,'custom');await shot('custom');
await set('#tcI',0);await set('#tcM',6);s=await S();ok(s.low&&s.dis&&s.tc!=='3+0','too short: says it, no start');await shot('low');
await set('#tcM',13);await set('#tcI',7);s=await S();ok(!s.low&&!s.dis,'long enough again');const t2=s.tc;
await p.click('#onSeek');await p.waitForTimeout(400);const q=new URLSearchParams(seeks[0]||'');ok(q.get('time')+'+'+q.get('increment')===t2,'the search asks Lichess for it: '+seeks[0]);
await open();s=await S();ok(s.tc===t2&&s.rows[3].startsWith('custom* '),'kept after reopening '+s.rows);
console.log(vp,'FAILS',F,'errors',er);await b.close();process.exit(F||er.length?1:0);})();
