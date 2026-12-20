// review eval graph: white fills up to the evaluation (higher = better for White), dark above; drag to seek still works
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const vp=process.argv[3]||'pc';
const c=await b.newContext(vp==='pc'?{viewport:{width:1366,height:768}}:{...devices['Pixel 5']});
const san="e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 a3 Nxc2+ Kd1 Nxa1 Nxd5 Qh4 Nxc7+ Kd7 Qf7+ Qe7 Nxa8 Qxf7 Bxf7 b6 d3 Bb7 Nxb6 axb6 Bg5 Be7".split(' ');
const game={id:'tev1',t:2,src:'direct',w:'Alice',b:'Bob',res:'1-0',san,col:'w'};
await c.addInitScript(g=>localStorage.setItem('ot.games',JSON.stringify([g])),game);const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto(`http://localhost:${process.argv[2]||8767}/`);await p.waitForSelector('#landLinks button');await p.locator('#landLinks button').last().click();
await p.locator('#prList [data-gi="0"]').click();await p.locator('#gmClk').waitFor();
await p.waitForFunction(()=>{const s=document.querySelector('#gmClk .gmEvalStatus');return s&&s.textContent==='';},null,{timeout:120000}).catch(()=>{});
const svg=p.locator('#gmClk svg');await svg.scrollIntoViewIfNeeded();const r=await svg.boundingBox();
await p.mouse.click(r.x+r.width*0.5,r.y+r.height/2);await p.waitForTimeout(500);
const st=await p.evaluate(()=>({d:document.querySelector('#gmClk svg path').getAttribute('d').length,fill:document.querySelector('#gmClk svg path').getAttribute('fill'),ply:document.querySelectorAll('#moves .cur, #moves .on').length}));
await p.screenshot({path:__dirname+'/ev/ev_'+vp+'.png',clip:{x:Math.max(0,r.x-10),y:Math.max(0,r.y-30),width:Math.min(r.width+20,1366),height:r.height+70}});
console.log(vp,JSON.stringify(st),'errors',er);await b.close();})();
