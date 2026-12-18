const {chromium,devices}=require('playwright');const P=require('./probe.js');
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const out=[];
const ctxs=[['phoneV',devices['Pixel 5']],['phoneH',devices['Pixel 5 landscape']],['iphoneV',devices['iPhone 13']],['iphoneH',devices['iPhone 13 landscape']],
['tabletV',devices['iPad Mini']],['tabletH',devices['iPad Mini landscape']],['pcH',{viewport:{width:1366,height:768}}],['pcH-big',{viewport:{width:1920,height:1080}}],
['pcV',{viewport:{width:1080,height:1700}}],['pcV-small',{viewport:{width:800,height:1280}}]].filter(x=>!process.env.ONLY||x[0]===process.env.ONLY);
for(const [cn,co] of ctxs){const c=await b.newContext(co);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error')er.push(m.text())});
 const run=async(name,fn,wait=1300)=>{await p.evaluate(P.install);await fn();await W(wait);const L=await p.evaluate(()=>{window.__tok=0;return window.__L});out.push(P.check(L,cn+' '+name));};
 await p.goto('http://localhost:8767/');await W(1500);
 await run('enter cold',()=>p.click('#landLinks button >> nth=0'));
 await p.click('#board [data-s=e2]');await p.click('#board [data-s=e4]');await W(1500);
 await run('back after e4',()=>p.goBack());
 await run('enter after e4',()=>p.click('#landLinks button >> nth=0'));
 await p.click('#board [data-s=e7]');await p.click('#board [data-s=e5]');await W(400);
 await p.click('#board [data-s=g1]');await p.click('#board [data-s=f3]');await W(2500);
 await run('back after 3 moves',()=>p.goBack());
 await run('enter via bg tap',()=>p.click('#landBoard',{position:{x:5,y:5},force:true}));
 await W(800);await run('back quick',()=>p.goBack(),300);await run('enter during reverse',()=>p.click('#landLinks button >> nth=0',{force:true}));
 const flip=await p.$('#bFlip');if(flip){await flip.click();await W(600);}
 await run('back flipped',()=>p.goBack());await run('enter flipped',()=>p.click('#landLinks button >> nth=0'));
 await p.reload();await W(1500);await run('back after reload',()=>p.goBack());
 await run('enter after reload',()=>p.click('#landLinks button >> nth=0'));
 await p.goto('http://localhost:8767/?n=1');await run('cold load',async()=>{},1500);
 for(let i=0;i<4;i++){await run('rapid enter '+i,()=>p.evaluate(()=>document.querySelector('#landLinks button').click()),200+i*150);await run('rapid back '+i,()=>p.goBack(),200+i*150);if(!p.url().startsWith('http://localhost:8767'))out.push({name:cn+' rapid '+i,bad:['left app '+p.url()]});}
 await W(1500);out.push({name:cn+' errors',bad:er.filter(e=>!/peerjs|tunnel/.test(e))});await c.close();}
for(const o of out)if(o.bad.length)console.log(o.name,o.frames??'',JSON.stringify(o.bad,null,0));else console.log('ok',o.name,o.animFrames??'');
await b.close();})();
