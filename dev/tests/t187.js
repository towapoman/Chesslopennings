const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:768}});const p=await c.newPage();
await p.goto('http://localhost:8767/?s=1');await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__log=[];const L=(...a)=>__log.push(performance.now().toFixed(0)+' '+a.join(' '));window.__L=L;
 addEventListener('popstate',()=>L('pop',JSON.stringify(history.state),'open',document.querySelector('#landing').open));
 const m=document.querySelector('#landing');const c0=m.close.bind(m);m.close=()=>{L('close');c0()};const a0=m.animate.bind(m);m.animate=(k,o)=>{const an=a0(k,o);L('menu.animate',JSON.stringify(k.map(x=>x.opacity)),o.duration);const r0=an.reverse.bind(an);an.reverse=()=>{L('reverse',an.currentTime|0);r0()};const p0=an.play.bind(an);an.play=()=>{L('PLAY',JSON.stringify(k.map(x=>x.opacity)),new Error().stack.split('\n')[2]);p0()};const c0b=an.cancel.bind(an);an.cancel=()=>{L('CANCEL',JSON.stringify(k.map(x=>x.opacity)));c0b()};an.finished.then(()=>L('fin',JSON.stringify(k.map(x=>x.opacity)),an.currentTime|0),()=>L('cancel',JSON.stringify(k.map(x=>x.opacity))));return an};const s0=m.showModal.bind(m);m.showModal=()=>{L('showModal');s0()};});
const tap=()=>p.evaluate(()=>{__L('tap');document.querySelector('#landLinks button').click()});
let fails=0;for(let i=0;i<20;i++){
 await tap();await p.waitForTimeout(900); // on board
 await p.evaluate(()=>__log.length=0);
 const a=380+Math.floor(Math.random()*30),b2=420+Math.floor(Math.random()*40);
 await p.goBack();await p.waitForTimeout(a);await tap();await p.waitForTimeout(b2);await p.goBack();await p.waitForTimeout(1300);
 const s=await p.evaluate(()=>({open:document.querySelector('#landing').open,mo:getComputedStyle(document.querySelector('#landing')).opacity,st:history.state,log:__log}));
 if(s.mo!=='1'&&s.open){fails++;console.log(a,b2,JSON.stringify(s,null,1));console.log(await p.evaluate(()=>document.getAnimations().map(a=>(a.effect.target.id||a.effect.target.className)+":"+a.playState+":"+Math.round(a.currentTime)+":"+a.playbackRate+":"+JSON.stringify(a.effect.getKeyframes().map(k=>k.opacity))+":"+a.constructor.name+":"+a.effect.getTiming().fill+":"+a.effect.getTiming().easing).join("\n")));break;}
 if(!s.open){await p.goBack();await p.waitForTimeout(1300);}
}
console.log('fails',fails);await b.close();})();
