/*PAINTER*/
/* ---- size and quality. PX = pixels of the 3D (what flies past uses fewer). Measured once on each device, in idle time, and corrected if the
   film runs late; if the device cannot do it smoothly the knight just leaps (mate.js) ---- */
const TOUCH=matchMedia('(pointer:coarse) and (hover:none)').matches,LIM=TOUCH?{out:2.2e6,max:1.5e6,min:.55e6}:{out:4.2e6,max:3.0e6,min:.8e6};
let PX=0,TOP=TOUCH?1e6:1.8e6,E3=null,PT=null,cvs=null,subEl=null,OK=false,slowPC=false,setNow=null,raf=0,A=null,STEP=1,HZ=16.7,busy=null;const KEY='mateN',tuned=[];
/* Normal or manga: ot.mateN */const styleNow=()=>{try{return localStorage.getItem('ot.mateN')==='manga'?1:0;}catch(e){return 0;}};
const keep=()=>{try{localStorage.setItem(KEY,Math.round(PX)+(E3.smp===2?'m':''));}catch(e){}};
function size(r){W=innerWidth;H=innerHeight;q=r.width/8;OX=r.x+r.width/2-W/2;OY=r.y+r.height/2-H/2;fit();}
function fit(){const d=Math.min(2.5,Math.max(1,devicePixelRatio||1)),a=Math.min(d,Math.sqrt(LIM.out/(W*H))),w=Math.round(W*a/2)*2,h=Math.round(H*a/2)*2;if(cvs.width!==w)cvs.width=w;if(cvs.height!==h)cvs.height=h;E3.scale=Math.min(1,Math.sqrt(PX/(w*h)));}
const rgb=(()=>{const x=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),M={};return s=>M[s]||(x.fillStyle='#000',x.fillStyle=s,x.fillRect(0,0,1,1),M[s]=[...x.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255));})();
/* what the film needs to know of this mate. o: from, to, king, me, pos, cap (squares from the centre), drag */
function scene(o,cols,cols0,n){S={me:o.me,f:o.f,g:o.g,k:o.k,cap:o.cap,pos:o.pos,drag:o.drag};plan();const plain=cols.map((c,i)=>cols0[((i%8)+(i>>3))%2]);
  PT.paint(E3.board('start',n),n,o.drag?cols:plain,[...o.pos,...(o.cap?[o.cap]:[]),[o.me,o.drag?o.g:o.f]]);PT.paint(E3.board('empty',n),n,plain,[],null,1);PT.paint(E3.board('end',n),n,cols,[...o.pos,[o.me,o.g]],o.k);}
/* any mate with a knight move */
function can(o){return OK&&!slowPC&&!A&&(!o.ctx||!!REC&&recM===MODE)/* its sound is ready too */&&!o.pr&&o.after[o.to]?.[1]==='N'&&o.from!==o.to&&o.before?.[o.from]?.[1]!=='P'&&!E3.gl.isContextLost()&&(MODE===styleNow());}
/* the subtitles of the manga version */
function sub(t){const d=TL.hit+INKS[1][0]+INKS[1][1],es=document.documentElement.lang==='es',s=MODE!==1?'':t>1.50&&t<2.16?(es?'Se acabó…':'It’s over…'):t>d&&t<d+1.15?(es?'¡JAQUE MATE!':'CHECKMATE!'):'';if(subEl.textContent!==s){subEl.textContent=s;subEl.style.display=s?'block':'none';}}
function end(){if(!A)return;const a=A;A=null;cancelAnimationFrame(raf);sub(0);a.el.style.visibility='';a.el.classList.add('km');cvs.style.pointerEvents='none';
  const hide=()=>{if(A)return;cvs.style.display='none';/* the memory goes back until the next one */cvs.width=cvs.height=1;E3.free();};
  /* the real board is already as the last frame: a short fade hides what little changes */
  if(a.t>LEN()-.12){const an=cvs.animate([{opacity:1},{opacity:0}],{duration:140});an.onfinish=an.oncancel=hide;}else{hide();stopSnd();}
  removeEventListener('keydown',onKey,true);removeEventListener('popstate',end);removeEventListener('resize',onSize);document.removeEventListener('visibilitychange',end);a.onEnd?.();}
const onKey=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();end();};
const onSize=()=>{if(Math.abs(innerWidth-W)>2||Math.abs(innerHeight-H)>90)end();};
function stage(el,o){const r=el.getBoundingClientRect(),sq=[...el.querySelectorAll(':scope>.sq')];if(sq.length!==64||r.width<80)return false;
  const m=sq[0].dataset.s==='h1'?-1:1,xy=s=>[(s.charCodeAt(0)-97-3.5)*m,(8-s[1]-3.5)*m],me=o.after[o.to],B=o.before||{},K=Object.keys(o.after).find(s=>o.after[s]===(me[0]==='w'?'b':'w')+'K');if(!K)return false;
  const cs=getComputedStyle(document.documentElement),V=n=>rgb(cs.getPropertyValue(n).trim()),c0=[V('--lt'),V('--dk')],cl=[V('--lastl'),V('--lastd')],cols=sq.map(e=>(e.classList.contains('last')?cl:c0)[+e.classList.contains('d')]);
  const co=[...el.querySelectorAll('.co')].filter(e=>e.offsetParent).map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return[e.textContent,+((b.x+b.width/2-r.x)/r.width).toFixed(4),+((b.y+b.height/2-r.y)/r.height).toFixed(4),+(parseFloat(s.fontSize)/r.width).toFixed(4),s.fontWeight,s.fontFamily,s.color];});PT.labels(co);
  size(r);scene({me,f:xy(o.from),g:xy(o.to),k:xy(K),pos:Object.entries(o.after).filter(([s])=>s!==o.to).map(([s,p])=>[p,xy(s)]),cap:!o.drag&&B[o.to]&&B[o.to][0]!==me[0]?[B[o.to],xy(o.to)]:null,drag:!!o.drag},cols,c0,r.width*(devicePixelRatio||1)>1150?2048:1024);return true;}
/* same call as MATE.play: el = the board, already redrawn; o = {from,to,before,after,drag,pr,ctx,chord,onEnd} */
function play(el,o){try{if(!stage(el,o))return false;draw(E3,.001);}catch(e){console.warn('mate-knight',e);return false;}
  A={el,onEnd:o.onEnd,t:0};const a=A;cvs.getAnimations().forEach(x=>x.cancel());const host=el.closest('dialog[open]')||document.body;if(cvs.parentNode!==host)host.append(cvs);if(MODE===1&&subEl.parentNode!==host)host.append(subEl);cvs.style.display='block';cvs.style.pointerEvents='auto';el.style.visibility='hidden';
  addEventListener('keydown',onKey,true);addEventListener('popstate',end);addEventListener('resize',onSize);document.addEventListener('visibilitychange',end);
  let t0=0,last=0,wait=14,buzz=0,n=0,late=0,cut=0,js=0,run=0,bad=0,worst=0,jr=0;const gaps=[];const at=performance.now(),step=HZ*STEP;
  raf=requestAnimationFrame(function f(now){if(a!==A)return;raf=requestAnimationFrame(f);
    /* the move has just redrawn half the app: the clock starts at the first calm frame, or soon anyway */
    if(!t0){const calm=last&&now-last<HZ*1.5;last=now;if(!calm&&wait-->0&&now<at+280)return;t0=now;last=0;if(o.ctx)t0+=playRec(o.ctx,o.chord);}
    /* a screen of 120 Hz or more: one picture for every two (or more) of its beats, always the same, instead of as many as it can */
    if(STEP>1&&last&&now-last<step-HZ*.5)return;
    const gap=last?now-last:0;last=now;if(gap){n++;worst=Math.max(worst,gap);const L=gap>step*1.5;if(L){late++;gaps.push([+a.t.toFixed(2),Math.round(gap)]);}run++;bad+=L;/* one hiccup is not the graphics; many are: fewer pixels from now on */if(run===15){if(bad>5&&cut<1){/* what is slow, the processor or the graphics? */if(jr/15>step*.45)THIN=Math.max(.45,THIN*.7);else if(PX>LIM.min){cut++;PX=Math.max(LIM.min,PX*.75);fit();}}run=bad=jr=0;}}
    const t=a.t=Math.max(.001,(now-t0)/1000);if(t>TL.hit&&!buzz){buzz=1;try{navigator.vibrate?.([40,60,40,80,110,520,70]);}catch(e){}}
    if(t<LEN()){const b=performance.now();draw(E3,t);sub(t);const d=performance.now()-b;js+=d;jr+=d;}
    else{window.__mateStat={knight:1,mode:MODE,cnt:n,slow:late,Q:+(PX/1e6).toFixed(2),js:+(js/n).toFixed(1),worst:Math.round(worst),cut,STEP,THIN,gaps};/* still late with the fewest pixels: from now on the short one */if(late>n*.25&&PX<=LIM.min)slowPC=true;if(cut)keep();/* it went well with fewer pixels than it could draw: some come back next time */else if(late<n*.02&&PX<TOP){PX=Math.min(TOP,PX*1.15);keep();}end();}});
  return true;}
/* ---- the sound is recorded once, in idle time, so playing it costs nothing while the film runs ---- */
let REC=null,recM=-1;
async function record(idle){if(recM===MODE)return;const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OC)return;const M=MODE,R={};if(M===1)await voice();
  for(const[k,part,len,off]of[['main',1,7.4,0],['chord',2,3.6,TL.back-.25+LATE()]]){const c=new OC(2,Math.ceil(44100*len),44100);score(c,c.destination,-off,1,part);const b=await c.startRendering();await idle();let m=0;for(let j=0;j<2;j++){const x=b.getChannelData(j);for(const v of x){const a=v<0?-v:v;if(a>m)m=a;}}
    const g=(part===1?.93:.40)/(m||1);for(let j=0;j<2;j++){const x=b.getChannelData(j),l=x.length,f=4000;for(let i=0;i<l;i++)x[i]*=i>l-f?g*(l-i)/f:g;}R[k]=b;R[k+'T']=off;await idle();}
  if(M===MODE){REC=R;recM=M;}}
/* starts it, and says in how many ms the film must start so both go together */
function playRec(c,chord){stopSnd();if(!REC||recM!==MODE)return 0;bus=c.createGain();bus.gain.value=.9;const lim=c.createDynamicsCompressor();lim.threshold.value=-2;lim.knee.value=2;lim.ratio.value=16;lim.attack.value=.001;lim.release.value=.09;bus.connect(lim).connect(c.destination);
  const T=c.currentTime+.045,put=(b,t)=>{const s=c.createBufferSource();s.buffer=b;s.connect(bus);s.start(T+t);};put(REC.main,0);if(chord)put(REC.chord,REC.chordT);return 45+Math.min(90,1000*(c.outputLatency||c.baseLatency||0));}
/* ---- made ready in idle time, a bit at a time ---- */
const calm=()=>!A&&!document.hidden&&!E3.gl.isContextLost();
/* waits for the graphics card without stopping the app */
const fence=()=>new Promise(r=>{const g=E3.gl,s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();const f=()=>{if(g.isContextLost()||g.clientWaitSync(s,0,0)!==g.TIMEOUT_EXPIRED){g.deleteSync(s);r();}else setTimeout(f,1);};f();});
let warmed=[0,0],inkOK=false;
async function init(IMG,set,idle){if(busy)return busy;return busy=(async()=>{try{
  if(A)return;if(!E3||E3.gl.isContextLost()){OK=false;setNow=null;inkOK=false;warmed=[0,0];cvs?.remove();cvs=document.createElement('canvas');cvs.id='mateKn';cvs.width=cvs.height=1;cvs.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483000;display:none;touch-action:none';cvs.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();end();});cvs.addEventListener('webglcontextlost',()=>{OK=false;end();dispatchEvent(new Event('mate-lost'));});document.body.append(cvs);
    if(!subEl){subEl=document.createElement('div');subEl.setAttribute('aria-hidden','true');subEl.style.cssText="position:fixed;left:0;right:0;bottom:9%;z-index:2147483001;text-align:center;font:italic 800 clamp(22px,4.2vmin,40px)/1.15 system-ui,'Segoe UI',sans-serif;color:#fff;-webkit-text-stroke:.24em #000;paint-order:stroke fill;pointer-events:none;display:none";document.body.append(subEl);}
    LITE=TOUCH;if(typeof HORSE.hi==='string')for(const k in HORSE)HORSE[k]=await unpack(HORSE[k]);await idle();E3=await Engine(cvs,HORSE,LITE);PT=Painter(E3.gl);await idle();}
  if(setNow!==set){OK=false;PT.atlas(IMG);setNow=set;await idle();}
  const M=styleNow();if(M!==MODE||!warmed[M])OK=false;
  if(!OK){if(M===1&&!inkOK){await words(E3,TOUCH?1024:2048);inkOK=true;await idle();}
    const k=(()=>{try{return localStorage.getItem(KEY)||'';}catch(e){return'';}})();
    if(!PX){/* the beat of the screen */const g=[];let l=0;await new Promise(r=>{const f=n=>{if(l)g.push(n-l);l=n;g.length<24&&!document.hidden?requestAnimationFrame(f):r();};requestAnimationFrame(f);setTimeout(r,1500);});g.sort((a,b)=>a-b);HZ=clamp(g[g.length>>1]||16.7,4,17);STEP=Math.max(1,Math.floor(17.5/HZ));PX=clamp(parseFloat(k)||(TOUCH?.9e6:1.6e6),LIM.min,LIM.max);if(/m/.test(k))E3.smp=2;}
    if(!calm())return;MODE=M;
    const warm=()=>{W=innerWidth;H=innerHeight;q=Math.min(W,H*.8)/8;OX=OY=0;fit();};warm();PT.labels([]);const c=[[.9,.9,.8],[.5,.6,.35]];scene({me:'wN',f:[-.5,.5],g:[.5,-1.5],k:[2.5,-3.5],cap:['bP',[.5,-1.5]],pos:[['bK',[2.5,-3.5]],['bP',[1.5,-2.5]],['bP',[2.5,-2.5]],['bP',[3.5,-2.5]],['wN',[1.5,1.5]],['bQ',[-3.5,2.5]],['bB',[-2.5,-2.5]],['bR',[-3.5,-3.5]],['wK',[2.5,3.5]]]},Array(64).fill(c[0]),c,1024);
    /* every kind of moment is drawn once unseen, so none stutters the first time */
    const h=TL.hit,I=INKS[M],moments=[.3,.6,.95,1.05,1.6,2.3,h+.02,h+I[0]+.03,h+I[0]+I[1]+.05,h+HOLD()+.1,h+HOLD()+.3,TB+LATE()+.1,TL.back+LATE()+.3];still=true;
    for(let r=0;r<2;r++)for(const t of moments){if(!calm()){still=false;return;}draw(E3,t);await fence();await idle();}still=false;
    /* how long a picture takes when several are asked for in a row, as in the film */
    if(!parseFloat(k)&&!tuned.length){const beat=HZ*STEP,goal=beat*.72;let busyNow=false;for(let i=0;i<4;i++){let m=0;for(const t of[1.95,.95,h+LATE()+.65]){let b=99;for(let j=0;j<3;j++){if(!calm())return;await fence();const s=performance.now();for(let n=0;n<4;n++)draw(E3,t+n*.004);await fence();b=Math.min(b,(performance.now()-s)/4);await idle();}m=Math.max(m,b);}
        tuned.push([+m.toFixed(1),Math.round(PX),E3.smp]);/* fewer pixels do not make it faster: something else is keeping the device busy, so the good picture stays and it is measured again another day */if(i&&PX<tuned[0][1]*.75&&m>tuned[0][0]*.85){PX=tuned[0][1];E3.smp=4;warm();busyNow=true;break;}const p=clamp(PX*clamp(goal/m,.45,2),LIM.min,LIM.max);if(Math.abs(p/PX-1)>.1){PX=p;warm();continue;}
        if(PX<=LIM.min&&m>beat*.95){if(E3.smp>2){E3.smp=2;warm();continue;}if(m>beat*1.4)slowPC=true;}break;}if(!busyNow)keep();}
    cvs.width=cvs.height=1;E3.free();S=null;warmed[M]=1;await idle();OK=true;}
  await record(idle);
 }catch(e){console.warn('mate-knight',e);}finally{still=false;busy=null;}})();}
/* draws one moment of a mate, for the tests */
const seek=(el,o,t)=>{cancelAnimationFrame(raf);if(!S||S.el!==el||S.key!==o.from+o.to){if(!stage(el,o))return false;S.el=el;S.key=o.from+o.to;}document.body.append(cvs);cvs.style.display='block';el.style.visibility='hidden';still=true;S.snap=0;draw(E3,t);still=false;E3.gl.finish();return true;};
export const KNIGHT={init,can,play,end,seek,busy:()=>!!A,get ok(){return OK&&!slowPC;},/* nothing left to get ready */get done(){return OK&&recM===styleNow();},fits:()=>MODE===styleNow(),TL,info:()=>({PX,smp:E3?.smp,HZ,STEP,slowPC,tuned,MODE,snd:recM})};
