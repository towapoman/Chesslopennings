// injects a per-frame logger; returns function to read the log
module.exports.install=`(()=>{const L=window.__L=[];const tok=window.__tok=Math.random();const bd=document.querySelector('#board'),g=document.querySelector('#landBoard>span'),m=document.querySelector('#landing');
const key=e=>{const c=[...e.classList].find(x=>/^[wb][KQRBNP]$/.test(x));return c?c[1].replace(/./,ch=>c[0]==='w'?ch:ch.toLowerCase()):'.'};
const f=()=>{const sq=[...bd.querySelectorAll(':scope>.sq')];const live=sq.map(s=>{const pc=s.querySelector('.pc');return pc?key(pc):'.'}).join('');
const grid=[...g.children].map(key).join('');
const svgs=[...bd.querySelectorAll('svg')].filter(s=>{const c=getComputedStyle(s);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.01}).map(s=>s.innerHTML.length).join(',');
const hl=sq.map(s=>s.className.replace(/\\bd\\b|sq/g,'').trim()).join('|');
const pcs=[...bd.querySelectorAll('.pc')];const moving=pcs.filter(p=>p.style.transform&&p.style.transform!=='none'||p.getAnimations().length).length;
const r=bd.getBoundingClientRect(),gr=g.getBoundingClientRect();
L.push({lastL:sq.map((s,i)=>s.classList.contains('last')?i:'').join(''),lastG:[...g.children].map((c,i)=>c.classList.contains('mv')?i:'').join(''),t:performance.now(),open:m.open,mo:+getComputedStyle(m).opacity,live,grid,svgs,hl,moving,bw:Math.round(r.width),gw:Math.round(gr.width),pcop:pcs.length?getComputedStyle(pcs[0]).opacity:'',flip:bd.className});if(window.__tok===tok)requestAnimationFrame(f)};requestAnimationFrame(f);})()`;
module.exports.check=(L,name)=>{L=L||[];const bad=[];let prev=null;
 const anim=L.filter(x=>x.open&&x.mo>0.01&&x.mo<0.99);
 for(const x of L){if(prev){if(prev.live!==x.live&&(x.open||prev.open))bad.push(`live pieces changed while menu visible (mo ${x.mo.toFixed(2)}) ${diff(prev.live,x.live)}`);
   if(prev.svgs!==x.svgs&&x.open&&x.mo>0.01&&x.mo<0.99)bad.push(`arrows changed while menu visible mo ${x.mo.toFixed(2)}: ${prev.svgs} -> ${x.svgs}`);
   if(prev.hl!==x.hl&&x.open&&x.mo>0.01&&x.mo<0.99)bad.push(`highlights changed mo ${x.mo.toFixed(2)}`);}
  if(x.open&&x.mo>0.01&&(x.live!==x.grid||x.lastL!==x.lastG))bad.push(`grid!=live mo ${x.mo.toFixed(2)} ${diff(x.grid,x.live)}`);
  if(x.moving&&x.open&&x.mo>0.01)bad.push(`pieces moving during fade (${x.moving})`);
  prev=x;}
 return {name,frames:L.length,animFrames:anim.length,bad:[...new Set(bad)].slice(0,8)};};
function diff(a,b){const o=[];for(let i=0;i<64;i++)if(a[i]!==b[i])o.push('abcdefgh'[i%8]+(8-(i>>3))+':'+a[i]+'>'+b[i]);return o.join(' ');}
