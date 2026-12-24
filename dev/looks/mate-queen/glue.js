/*PAINTER*/
/* ---- size and quality. PX = pixels of the 3D (what flies past uses fewer). Measured once on each device, in idle time, and corrected if the
   film runs late; if the device cannot do it smoothly the queen just leaps (mate.js) ---- */
const TOUCH=matchMedia('(pointer:coarse) and (hover:none)').matches,LIM=TOUCH?{out:2.2e6,max:1.5e6,min:.55e6}:{out:3.2e6,max:3.0e6,min:.8e6};
let PX=0,TOP=TOUCH?1e6:1.8e6,E3=null,PT=null,cvs=null,OK=false,slowPC=false,setNow=null,raf=0,A=null,STEP=1,HZ=16.7,busy=null;const KEY='mateQn',tuned=[];let poor=0;
const keep=()=>{try{localStorage.setItem(KEY,Math.round(PX)+(E3.smp===2?'m':''));}catch(e){}};
function size(r){W=innerWidth;H=innerHeight;q=r.width/8;OX=r.x+r.width/2-W/2;OY=r.y+r.height/2-H/2;fit();}
function fit(){const d=Math.min(2.5,Math.max(1,devicePixelRatio||1)),a=Math.min(d,Math.sqrt(LIM.out/(W*H))),w=Math.round(W*a/2)*2,h=Math.round(H*a/2)*2;if(cvs.width!==w)cvs.width=w;if(cvs.height!==h)cvs.height=h;const b=Math.min(1,Math.sqrt(PX/(w*h))),v=k=>[Math.max(16,Math.round(w*b*k/2)*2),Math.max(16,Math.round(h*b*k/2)*2)];/* what is fast is drawn smaller: it is blurred anyway */E3.size(v(1),v(.82));E3.PR=w*b/W;}
const rgb=(()=>{const x=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),M={};return s=>M[s]||(x.fillStyle='#000',x.fillStyle=s,x.fillRect(0,0,1,1),M[s]=[...x.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255));})();
/* what the film needs to know of this mate. o: from, to, king, me, pos, cap (squares from the centre), drag */
function setup(o,cols,cols0,n){S={me:o.me,f:o.f,g:o.g,k:o.k,kp:(o.me[0]==='w'?'b':'w')+'K',cap:o.cap,pos:o.pos,wUp:o.wUp!==false};plan();E3.sq=cols0.flat();const plain=cols.map((c,i)=>cols0[((i%8)+(i>>3))%2]);
  PT.paint(E3.board('start',n),n,o.drag?cols:plain,[...o.pos,...(o.cap?[o.cap]:[]),[o.me,o.drag?o.g:o.f]]);PT.paint(E3.board('end',n),n,cols,[...o.pos,[o.me,o.g]],o.k);}
/* a queen that gives the check itself: in line with the king and nothing in between. Not a pawn that has just become one */
function canPlay(o){if(!OK||slowPC||A||o.ctx&&!REC/* its sound is not ready yet */||o.pr||o.from===o.to||E3.gl.isContextLost())return false;const me=o.after[o.to],B=o.before&&o.before[o.from];if(me?.[1]!=='Q'||B&&B!==me)return false;const K=Object.keys(o.after).find(s=>o.after[s]===(me[0]==='w'?'b':'w')+'K');if(!K)return false;
  const X=s=>[s.charCodeAt(0)-97,+s[1]],a=X(o.to),k=X(K),dx=k[0]-a[0],dy=k[1]-a[1],n=Math.max(Math.abs(dx),Math.abs(dy));if(!n||dx&&dy&&Math.abs(dx)!==Math.abs(dy))return false;for(let i=1;i<n;i++)if(o.after['abcdefgh'[a[0]+dx/n*i]+(a[1]+dy/n*i)])return false;return true;}
function end(){if(!A)return;const a=A;A=null;cancelAnimationFrame(raf);a.el.style.visibility='';a.el.classList.add('km');cvs.style.pointerEvents='none';
  const hide=()=>{if(A)return;cvs.style.display='none';/* the memory goes back until the next one */cvs.width=cvs.height=1;E3.free();};
  /* the real board is already as the last frame: a short fade hides what little changes */
  if(a.t>TL.end-.12){const an=cvs.animate([{opacity:1},{opacity:0}],{duration:140});an.onfinish=an.oncancel=hide;}else{hide();stopSnd();}
  removeEventListener('keydown',onKey,true);removeEventListener('popstate',end);removeEventListener('resize',onSize);document.removeEventListener('visibilitychange',end);a.onEnd?.();}
const onKey=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();end();};
const onSize=()=>{if(Math.abs(innerWidth-W)>2||Math.abs(innerHeight-H)>90)end();};
function stage(el,o){const r=el.getBoundingClientRect(),sq=[...el.querySelectorAll(':scope>.sq')];if(sq.length!==64||r.width<80)return false;
  const m=sq[0].dataset.s==='h1'?-1:1,xy=s=>[(s.charCodeAt(0)-97-3.5)*m,(8-s[1]-3.5)*m],me=o.after[o.to],B=o.before||{},K=Object.keys(o.after).find(s=>o.after[s]===(me[0]==='w'?'b':'w')+'K');if(!K)return false;
  const cs=getComputedStyle(document.documentElement),V=n=>rgb(cs.getPropertyValue(n).trim()),c0=[V('--lt'),V('--dk')],cl=[V('--lastl'),V('--lastd')],cols=sq.map(e=>(e.classList.contains('last')?cl:c0)[+e.classList.contains('d')]);
  const co=[...el.querySelectorAll('.co')].filter(e=>e.offsetParent).map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return[e.textContent,+((b.x+b.width/2-r.x)/r.width).toFixed(4),+((b.y+b.height/2-r.y)/r.height).toFixed(4),+(parseFloat(s.fontSize)/r.width).toFixed(4),s.fontWeight,s.fontFamily,s.color];});PT.labels(co);
  size(r);setup({me,f:xy(o.from),g:xy(o.to),k:xy(K),pos:Object.entries(o.after).filter(([s])=>s!==o.to).map(([s,p])=>[p,xy(s)]),cap:!o.drag&&B[o.to]&&B[o.to][0]!==me[0]?[B[o.to],xy(o.to)]:null,drag:!!o.drag,wUp:m>0},cols,c0,r.width*(devicePixelRatio||1)>1150?2048:1024);return true;}
/* same call as MATE.play: el = the board, already redrawn; o = {from,to,before,after,drag,pr,ctx,chord,onEnd} */
function play(el,o){try{if(!stage(el,o))return false;draw(E3,.001);}catch(e){console.warn('mate-queen',e);return false;}
  A={el,onEnd:o.onEnd,t:0};const a=A;cvs.getAnimations().forEach(x=>x.cancel());const host=el.closest('dialog[open]')||document.body;if(cvs.parentNode!==host)host.append(cvs);cvs.style.display='block';cvs.style.pointerEvents='auto';el.style.visibility='hidden';
  addEventListener('keydown',onKey,true);addEventListener('popstate',end);addEventListener('resize',onSize);document.addEventListener('visibilitychange',end);
  let t0=0,last=0,wait=14,buzz=0,n=0,late=0,cut=0,js=0,run=0,bad=0,worst=0,jr=0;const gaps=[];const at=performance.now(),step=HZ*STEP;
  raf=requestAnimationFrame(function f(now){if(a!==A)return;raf=requestAnimationFrame(f);
    /* the move has just redrawn half the app: the clock starts at the first calm frame, or soon anyway */
    if(!t0){const calm=last&&now-last<HZ*1.5;last=now;if(!calm&&wait-->0&&now<at+280)return;t0=now;last=0;if(o.ctx)t0+=playRec(o.ctx,o.chord,!!S.cap||!!o.drag&&o.from[0]!==o.to[0]);}
    /* a screen of 120 Hz or more: one picture for every two (or more) of its beats, always the same, instead of as many as it can */
    if(STEP>1&&last&&now-last<step-HZ*.5)return;
    const gap=last?now-last:0;last=now;if(gap){n++;worst=Math.max(worst,gap);const L=gap>step*1.5;if(L){late++;gaps.push([+a.t.toFixed(2),Math.round(gap)]);}run++;bad+=L;/* one hiccup is not the graphics; many are: fewer pixels from now on */if(run===15){if(bad>5&&cut<1){/* what is slow, the processor or the graphics? */if(jr/15>step*.45)THIN=Math.max(.45,THIN*.7);else if(PX>LIM.min){cut++;TOP=PX;PX=Math.max(LIM.min,PX*.75);fit();}}run=bad=jr=0;}}
    const t=a.t=Math.max(.001,(now-t0)/1000);if(t>TL.hit&&!buzz){buzz=1;try{navigator.vibrate?.([80,200,90,90,140,520,70]);}catch(e){}}
    if(t<TL.end){const b=performance.now();draw(E3,t);const d=performance.now()-b;js+=d;jr+=d;}
    else{window.__mateStat={queen:1,cnt:n,slow:late,Q:+(PX/1e6).toFixed(2),js:+(js/n).toFixed(1),worst:Math.round(worst),cut,STEP,THIN,gaps};/* still late with the fewest pixels: from now on the short one */if(PX<=LIM.min&&n<TL.end*18){if(++poor>1)slowPC=true;}else poor=0;/* it cannot keep up with every beat of the screen: one picture for every two, always the same, looks smoother than some late and some not */if(late>n*.3&&step<20)STEP*=2;if(cut)keep();/* it went well with fewer pixels than it could draw: some come back next time */else if(late<n*.02&&PX<TOP){PX=Math.min(TOP,PX*1.15);keep();}end();}});
  return true;}
/* ---- made ready in idle time, a bit at a time ---- */
const calm=()=>!A&&!document.hidden&&!E3.gl.isContextLost();
/* waits for the graphics card without stopping the app */
const fence=()=>new Promise(r=>{const g=E3.gl,s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();const f=()=>{if(g.isContextLost()||g.clientWaitSync(s,0,0)!==g.TIMEOUT_EXPIRED){g.deleteSync(s);r();}else setTimeout(f,1);};f();});
async function init(IMG,set,idle){if(busy)return busy;return busy=(async()=>{try{
  if(A)return;if(!E3||E3.gl.isContextLost()){OK=false;setNow=null;cvs?.remove();cvs=document.createElement('canvas');cvs.id='mateQn';cvs.width=cvs.height=1;cvs.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;display:none;touch-action:none';cvs.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();end();});cvs.addEventListener('webglcontextlost',()=>{OK=false;end();dispatchEvent(new Event('mate-lost'));});document.body.append(cvs);
    await idle();E3=await Engine(cvs,HORSE,idle);PT=Painter(E3.gl);await idle();}
  if(setNow!==set){OK=false;PT.atlas(IMG);setNow=set;await idle();}
  if(!OK){    const k=(()=>{try{return localStorage.getItem(KEY)||'';}catch(e){return'';}})();
    if(!PX){/* the beat of the screen */const g=[];let l=0;await new Promise(r=>{const f=n=>{if(l)g.push(n-l);l=n;g.length<24&&!document.hidden?requestAnimationFrame(f):r();};requestAnimationFrame(f);setTimeout(r,1500);});g.sort((a,b)=>a-b);HZ=clamp(g[g.length>>1]||16.7,4,17);STEP=Math.max(1,Math.floor(17.5/HZ));PX=clamp(parseFloat(k)||(TOUCH?.9e6:1.6e6),LIM.min,LIM.max);if(/m/.test(k))E3.smp=2;}
    if(!calm())return;
    const warm=()=>{W=innerWidth;H=innerHeight;q=Math.min(W,H*.8)/8;OX=OY=0;fit();};warm();PT.labels([]);const c=[[.9,.9,.8],[.5,.6,.35]];setup({me:'wP',f:[-.5,-1.5],g:[.5,-2.5],k:[1.5,-3.5],cap:['bP',[.5,-2.5]],pos:[['bK',[1.5,-3.5]],['bP',[2.5,-2.5]],['bP',[3.5,-2.5]],['wN',[1.5,1.5]],['bN',[-1.5,-3.5]],['bQ',[-3.5,2.5]],['bB',[-2.5,-2.5]],['bR',[-3.5,-3.5]],['wK',[2.5,3.5]]]},Array(64).fill(c[0]),c,1024);
    /* every kind of moment is drawn once unseen, so none stutters the first time */
    const h=TL.hit,moments=[.3,.6,1,1.15,1.42,1.8,2.1,2.3,h+.02,h+.08,h+.2,h+.35,TL.top+.05,TL.ink+.05,TL.ink+.4,TL.land+.1,TL.back+.7];
    for(let r=0;r<2;r++)for(const t of moments){if(!calm())return;draw(E3,t);await fence();await idle();}
    /* how long a picture takes when several are asked for in a row, as in the film */
    if(!parseFloat(k)&&!tuned.length){const beat=HZ*STEP,goal=beat*.72;let busyNow=false;for(let i=0;i<4;i++){let m=0;for(const t of[1.65,1.9,h+.2,TL.ink+.4]){let b=99;for(let j=0;j<3;j++){if(!calm())return;await fence();const s=performance.now();for(let n=0;n<4;n++)draw(E3,t+n*.004);await fence();b=Math.min(b,(performance.now()-s)/4);await idle();}m=Math.max(m,b);}
        tuned.push([+m.toFixed(1),Math.round(PX),E3.smp]);/* fewer pixels do not make it faster: something else is keeping the device busy, so the good picture stays and it is measured again another day */if(i&&PX<tuned[0][1]*.75&&m>tuned[0][0]*.85){PX=tuned[0][1];E3.smp=4;warm();busyNow=true;break;}const p=clamp(PX*clamp(goal/m,.45,2),LIM.min,LIM.max);if(Math.abs(p/PX-1)>.1){PX=p;warm();continue;}
        if(PX<=LIM.min&&m>beat*.95){if(E3.smp>2){E3.smp=2;warm();continue;}/* only what cannot reach 18 pictures a second; a device that is busy with other things for a moment is not slow */if(m>55&&HZ*STEP<20)slowPC=true;}break;}if(!busyNow){TOP=Math.min(TOP,PX*1.25);keep();}}
    cvs.width=cvs.height=1;E3.free();S=null;await idle();OK=true;}
  await loadTapes();
 }catch(e){console.warn('mate-queen',e);}finally{busy=null;}})();}
/* draws one moment of a mate, for the tests */
const seek=(el,o,t)=>{cancelAnimationFrame(raf);if(!S||S.el!==el||S.key!==o.from+o.to){if(!stage(el,o))return false;S.el=el;S.key=o.from+o.to;}document.body.append(cvs);cvs.style.display='block';el.style.visibility='hidden';draw(E3,t);E3.gl.finish();return true;};
export const QUEEN={init,can:canPlay,play,end,seek,busy:()=>!!A,get ok(){return OK&&!slowPC;},/* nothing left to get ready */get done(){return OK&&!!REC;},TL,info:()=>({PX,smp:E3?.smp,HZ,STEP,slowPC,tuned,THIN,snd:!!REC})};
