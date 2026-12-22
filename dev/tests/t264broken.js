// the app opens whatever is damaged in its storage. node t264broken.js <port> [key|all] [part/parts]
const {chromium,devices}=require('playwright'),fs=require('fs');const port=process.argv[2]||8811,only=process.argv[3]==='all'?'':process.argv[3],[PI,PN]=(process.argv[4]||'1/1').split('/').map(Number);
const src=fs.readFileSync(__dirname+'/../../index.html','utf8');
const keys=[...new Set([...src.matchAll(/['"`](ot\.[A-Za-z0-9.]+)['"`]/g)].map(m=>m[1]))].filter(k=>(!only||k===only)&&!['ot.lang','ot.bootTry'].includes(k));
const L=o=>JSON.stringify([{id:'a',side:'w',name:'Ok',created:1,moves:['e4','e5']},o]);
const BAD=['{bad','null','5','"x"','[]','{}','[null]','[5]','[{}]','{"a":null}','{"w|e4 e5":5}'],LN={noName:L({id:'b',side:'w',moves:['d4']}),noId:L({side:'b',name:'X',moves:['d4']}),nameNum:L({id:'c',side:'w',name:7,moves:['c4']}),noMoves:L({id:'d',side:'w',name:'Y'}),illegal:L({id:'e',side:'w',name:'Z',moves:['Qh8']}),nul:L(null),sameId:L({id:'a',side:'b',name:'W',moves:['d4']})};
(async()=>{const b=await chromium.launch();let F=0,n=0;const jobs=[];
if(!only||only==='ot.lines.v1')for(const k in LN)jobs.push(['ot.lines.v1',LN[k],k]);for(const k of keys)for(const v of BAD)jobs.push([k,v,v]);
for(let i=jobs.length-1;i>=0;i--)if(i%PN!==PI-1)jobs.splice(i,1);
const work=async()=>{const c=await b.newContext({...devices['Pixel 5'],serviceWorkers:'block'});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await c.route(/\/(engine|book|puzzles)\//,r=>r.abort());const p=await c.newPage();let er=[];p.on('pageerror',e=>er.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await p.route('**/__z',r=>r.fulfill({contentType:'text/html',body:'x'}));
  for(let j;(j=jobs.shift());){n++;await p.goto(`http://localhost:${port}/__z`);er=[];await p.evaluate(([k,v])=>{localStorage.clear();sessionStorage.clear();localStorage.setItem('ot.lang','es');localStorage.setItem('ot.lines.v1',JSON.stringify([{id:'a',side:'w',name:'Ok',created:1,moves:['e4','e5']}]));localStorage.setItem(k,v);},j);
    await p.goto(`http://localhost:${port}/`,{waitUntil:'domcontentloaded'});const ok=await p.waitForFunction(()=>window.APP_OK,null,{timeout:2500}).then(()=>true,()=>false);
    /* and its main pages open */
    if(ok)await p.evaluate(async()=>{document.querySelector('#landing').close();for(const t of ['tree','learn','profile','board'])document.querySelector(`#appNav [data-tab=${t}]`)?.click();}).catch(e=>er.push('open '+e.message));
    if(!ok||er.length){F++;console.log('FAIL',ok?'error':'DOES NOT OPEN',j[0],j[2],'|',(er[0]||'').slice(0,170));}}};
await Promise.all(Array.from({length:6},work));console.log(keys.length+' keys, '+n+' cases, FAILS',F);await b.close();})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
