/* The sound of the film, made here: a cathedral. Bell, organ, voices, a sword, drums and glass. It is too much to make while the film runs
   (that is what broke it up), so make_sound.py turns it into sound.aac once, and the page only plays that. Run it again after changing this or the times of scene.js. */
let NB=null,IR=null;const nap=()=>new Promise(r=>setTimeout(r,0));
/* the noise and the hall are made once, before anybody asks for them */function rooms(sr){const mk=(n,l)=>new AudioBuffer({numberOfChannels:n,length:l,sampleRate:sr});
  if(!NB||NB.sampleRate!==sr){NB=mk(1,sr*3);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;}
  if(!IR||IR.sampleRate!==sr){const ir=IR=mk(2,Math.round(sr*2.8));for(let k=0;k<2;k++){const x=ir.getChannelData(k);let l=0;for(let i=0;i<x.length;i++){const u=i/x.length;l+=(Math.random()*2-1-l)*(.50-.42*u);x[i]=l*(1-u)**3.4*(i<sr*.012?0:1);}}}}
async function score(c,T,slow,S){const X=x=>T+x*slow,sr=c.sampleRate;
  rooms(sr);
  const out=c.createGain();out.gain.value=.5;const lim=c.createDynamicsCompressor();lim.threshold.value=-15;lim.knee.value=12;lim.ratio.value=2.6;lim.attack.value=.004;lim.release.value=.11;out.connect(lim);
  lim.connect(c.destination);
  /* soft clipping gives weight to the blows */const cl=c.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;cv[i]=Math.tanh(x*2.6)/Math.tanh(2.6);}cl.curve=cv;cl.oversample='2x';const hard=c.createGain();hard.gain.value=1;hard.connect(cl).connect(out);
  /* a great stone hall */const rv=c.createConvolver();rv.buffer=IR;const rg=c.createGain();rg.gain.value=.6;rv.connect(rg).connect(out);
  const ramp=(p,k)=>{p.setValueAtTime(Math.max(k[0][1],.0001),X(k[0][0]));for(const[a,b]of k.slice(1))p.exponentialRampToValueAtTime(Math.max(b,.0001),X(a));};
  const go=(n,src,k,wet,pan,h)=>{const g=c.createGain();g.gain.value=0;ramp(g.gain,k);src.connect(g);let o=g;if(pan!=null&&pan!==0){o=c.createStereoPanner();if(Array.isArray(pan)){o.pan.setValueAtTime(pan[0],X(k[0][0]));o.pan.linearRampToValueAtTime(pan[1],X(k[k.length-1][0]));}else o.pan.value=pan;g.connect(o);}o.connect(h?hard:out);if(wet){const w=c.createGain();w.gain.value=wet;o.connect(w).connect(rv);}n.start(X(k[0][0]),n.buffer?(k[0][0]*7.31)%2:undefined);n.stop(X(k[k.length-1][0])+.06);};
  /* first everything is written down, and then made */
  const todo=[],in_=(b,f)=>todo.push([b,f]),osc=(...a)=>in_(a[0][0][0],()=>osc_(...a)),air=(...a)=>in_(a[0][0][0],()=>air_(...a)),voice=(...a)=>in_(a[0][0][0],()=>voice_(...a));
  const air_=(k,fr,Q=1,ty='bandpass',wet=0,pan=0,h=0,am=0)=>{const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=NB;n.loop=true;f.type=ty;f.Q.value=Q;ramp(f.frequency,fr);n.connect(f);let o=f;/* scraping: the noise is chopped */if(am){o=c.createGain();o.gain.value=.55;const l=c.createOscillator(),lg=c.createGain();l.type='sawtooth';ramp(l.frequency,am);lg.gain.value=.55;l.connect(lg).connect(o.gain);f.connect(o);l.start(X(k[0][0]));l.stop(X(k[k.length-1][0])+.06);}go(n,o,k,wet,pan,h);};
  const osc_=(k,fr,ty='sine',wet=0,pan=0,lp,h=0)=>{const o=c.createOscillator();o.type=ty;ramp(o.frequency,fr);let s=o;if(lp){s=c.createBiquadFilter();s.type='lowpass';s.Q.value=1.1;ramp(s.frequency,lp);o.connect(s);}go(o,s,k,wet,pan,h);};
  const stone=(b,m,v,wet=.3,pan=0)=>{for(const[f,a,d]of[[190,1,.13],[412,.8,.09],[655,.5,.07],[1130,.3,.04]])osc([[b,0],[b+.001,a*.42*v],[b+d,0]],[[b,f*m*1.08],[b+.03,f*m]],'sine',wet,pan);air([[b,0],[b+.001,.22*v],[b+.022,0]],[[b,2600*m]],.8,'bandpass',wet,pan);};
  const iron=(b,v,m=1,d=.9,wet=.8,pan=0)=>{for(const[f,a]of[[1187,1],[1893,.8],[2741,.7],[3809,.5],[5273,.35],[7019,.2]])osc([[b,0],[b+.001,a*.12*v],[b+d*(.4+.6*a),0]],[[b,f*m]],'sine',wet,pan);};
  /* a bell: its notes are not in tune with one another, and the low ones last longest */
  const bell=(b,f,v,d=2.4,wet=.7,pan=0)=>{for(const[m,a,l]of[[.5,.55,1],[1,.8,.8],[1.183,.45,.62],[1.506,.30,.5],[2,.55,.42],[2.514,.20,.3],[3.011,.18,.24],[4.166,.12,.16]])osc([[b,0],[b+.002,a*.34*v],[b+d*l*.35,a*.12*v],[b+d*l,0]],[[b,f*m]],'sine',wet,pan);air([[b,0],[b+.001,.10*v],[b+.03,0]],[[b,3100]],1.2,'bandpass',wet,pan);};
  /* a piece of glass: thin, high, short */
  const glass=(b,f,v,pan=0)=>{for(const[m,a,l]of[[1,1,.22],[2.32,.6,.13],[4.25,.35,.07]])if(f*m<15000)osc([[b,0],[b+.001,a*.075*v],[b+l,0]],[[b,f*m]],'sine',.55,pan);};
  /* organ pipes: a few octaves of each note; and voices: the same note sung by several, through the shape of an open mouth */
  const organ=(k,f,v,wet=.7)=>{for(const[m,a]of[[1,.5],[2,.42],[4,.20],[8,.07]])for(const p of[-.25,.25])osc(k.map(([t,g])=>[t,g*v*a]),[[k[0][0],f*m*(1+p*.006)]],m<4?'triangle':'sine',wet,p);};
  const voice_=(k,f,v)=>{for(const[dt,p]of[[-9,-.5],[0,0],[8,.5]]){const o=c.createOscillator(),vb=c.createOscillator(),vg=c.createGain(),mx=c.createGain(),b=X(k[0][0]),e=X(k[k.length-1][0])+.06;o.type='sawtooth';o.frequency.value=f*2**(dt/1200);vb.frequency.value=5.1+p;vg.gain.value=f*.006;vb.connect(vg).connect(o.frequency);for(const[F,Q,a]of[[720,6,1],[1120,8,.6],[2700,9,.22]]){const q=c.createBiquadFilter(),g=c.createGain();q.type='bandpass';q.frequency.value=F;q.Q.value=Q;g.gain.value=a;o.connect(q).connect(g).connect(mx);}vb.start(b);vb.stop(e);go(o,mx,k.map(([t,g])=>[t,g*v]),.9,p);}};
  /* a great drum: skin, wood, and the room behind it */
  const drum=(b,v,f=58,d=.75)=>{osc([[b,0],[b+.002,1.25*v],[b+.09,.62*v],[b+d,0]],[[b,f*2.9],[b+.035,f*1.35],[b+d,f*.86]],'sine',.35,0,null,1);osc([[b,0],[b+.002,.40*v],[b+.16,0]],[[b,f*5.1],[b+.1,f*3.1]],'triangle',.4);air([[b,0],[b+.001,.75*v],[b+.05,.10*v],[b+.16,0]],[[b,3400],[b+.05,900],[b+.16,300]],.6,'lowpass',.4);};
  /* steel. Its voice goes on after the blow, and it beats a little */
  const steel=(b,v,d=1.3,m=1,pan=0)=>{for(const[f,a,l]of[[2093,1,1],[2099,.8,.95],[3322,.75,.75],[4978,.55,.55],[4991,.4,.5],[7459,.34,.32],[10440,.18,.2]])osc([[b,0],[b+.002,a*.105*v],[b+d*l*.3,a*.045*v],[b+d*l,0]],[[b,f*m*1.004],[b+.08,f*m]],'sine',.7,pan);air([[b,0],[b+.001,.30*v],[b+.02,0]],[[b,7800*m]],1,'bandpass',.5,pan);};
  const u=TL.up,m=TL.dash,l=TL.land,sl=TL.cut,h=TL.hit,j=TL.ink,bk=TL.back,ck=TL.click,D=146.83,dr=S.dir;/* D minor, and at the end D major */
  /* the board wakes: air, and a low step for each square of the line */
  air([[0,0],[.35,.15],[.9,0]],[[0,180],[.9,2300]],.8,'bandpass',.5);osc([[0,0],[.08,.45],[.9,0]],[[0,62],[.9,37]],'sine',.3);
  S.lane.forEach((_,i)=>{const b=S.beat(i),pn=-.35+.7*i/S.lane.length;drum(b,.085,70+3*i,.2);glass(b,D*8*[1,1.189,1.498,2,2.378,2.997,4][i%7],.8,pn);});
  /* the great bell. The organ and the voices open with the window, and stay under everything until the picture breaks: there is no hole anywhere */
  bell(u,D/2,1.0,3.4);osc([[u,0],[u+.004,.4],[u+.6,0]],[[u,110],[u+.08,55],[u+.6,36]],'sine',.3);bell(1.62,D*.7492,.5,1.8,.8,.3);
  const sw=p=>[[u+.05,0],[1.05,.42*p],[1.62,1.0*p],[m,1.1*p],[m+.32,.36*p],[2.1,.30*p],[h-.05,.42*p],[h+.10,.16*p],[j-.03,.45*p],[j+.05,0]];organ(sw(1),D/4,.42);organ(sw(1),D/2,.28);organ(sw(.9),D*.7492,.13);
  const vs=p=>[[.84,0],[1.25,.42*p],[1.62,1*p],[m,1.1*p],[m+.35,.34*p],[2.15,.26*p],[h-.05,.50*p],[h+.12,.14*p],[j-.03,.50*p],[j+.05,0]];voice(vs(1),D,.36);voice(vs(1),D*1.1892,.27);voice(vs(1),D*1.4983,.24);voice([[1.25,0],[1.62,.8],[m,1.1],[m+.5,0]],D*2,.22);voice([[2.10,0],[2.3,.30],[h-.03,.75],[h+.15,0]],D*2.119,.13);
  for(let i=0;i<20;i++)glass(.74+i*.045,D*8*[1,1.189,1.498,2,2.378,2.997][(i*5)%6],.16+.30*i/20,(i*37%10)/5-1);
  /* the sword leaves the mitre: a long scrape that climbs, and steel that wakes up */
  const d0=1.16,d1=1.45;air([[d0,0],[d0+.05,.20],[d1-.03,.62],[d1+.02,0]],[[d0,1900],[d1,7600]],3.4,'bandpass',.5,[.1*dr,.4*dr]);air([[d0,0],[d1-.02,.34],[d1+.03,0]],[[d0,4200],[d1,11500]],5,'bandpass',.6,[.1*dr,.4*dr],0,[[d0,70],[d1,190]]);
  for(const[f,a]of[[2093,1],[3322,.7],[4978,.5]])osc([[d0+.04,0],[d1-.01,.085*a],[d1+.9,0]],[[d0,f*.90],[d1,f]],'sine',.8,.2*dr);steel(d1-.005,1.15,1.5,1,.3*dr);
  /* it turns over in the air, and the light runs along the edge */
  air([[1.45,0],[1.54,.26],[1.64,0]],[[1.45,700],[1.54,1700],[1.64,800]],1.6,'bandpass',.4,[.5*dr,-.3*dr]);osc([[1.62,0],[1.68,.06],[2.1,0]],[[1.62,D*32]],'sine',1);osc([[1.62,0],[1.70,.04],[2.1,0]],[[1.62,D*24]],'sine',1);
  /* the dash */
  osc([[m-.10,0],[m-.01,.30],[m+.02,0]],[[m-.1,70],[m,150]],'triangle',.2);drum(m,.6,60,.45);air([[m-.06,0],[m+.015,1.15],[l-.01,.85],[l+.14,0]],[[m-.06,500],[l-.03,5200],[l+.14,700]],.7,'bandpass',.5,[-.6*dr,.5*dr],1);
  /* it lands */
  drum(l,.6,52,.5);stone(l,.55,1.0,.6);air([[l,0],[l+.002,.45],[l+.25,0]],[[l,2600],[l+.25,240]],.5,'lowpass',.6);if(S.cap)for(let i=0;i<14;i++)glass(l+.01+i*.022+(i*29%7)*.004,1300+(i*797%4100),.9*(1-i/16),(i*53%10)/5-1);
  /* one slash. The air opens, and the blade goes on singing */
  const cc=sl+.055;air([[sl-.02,0],[sl+.03,.85],[cc+.01,1.25],[cc+.10,.22],[cc+.34,0]],[[sl-.02,1500],[cc,9800],[cc+.1,4200],[cc+.34,2000]],1.5,'bandpass',.6,[-.7*dr,.7*dr]);air([[cc-.004,0],[cc,.95],[cc+.035,.10],[cc+.10,0]],[[cc,12000],[cc+.1,5000]],.7,'highpass',.3);osc([[cc,0],[cc+.002,.55],[cc+.10,0]],[[cc,420],[cc+.08,95]],'triangle',.3);steel(cc,2.5,1.9,1.189,.3*dr);
  /* the wait: a heart, wind, and the sword going home */
  for(const b of[2.19,2.31])osc([[b,0],[b+.012,.42],[b+.2,0]],[[b,78],[b+.15,42]],'sine',.2);air([[2.0,0],[2.2,.10],[h-.1,.12],[h,0]],[[2.0,500],[h,820]],1.4,'bandpass',.5);
  air([[2.27,0],[2.33,.20],[2.41,0]],[[2.27,900],[2.33,1900],[2.41,1000]],1.8,'bandpass',.4,[.5*dr,-.4*dr]);air([[2.395,0],[ck-.02,.42],[ck,0]],[[2.395,7800],[ck,2600]],3.4,'bandpass',.45,-.35*dr);
  /* click */
  osc([[ck,0],[ck+.001,.85],[ck+.045,0]],[[ck,980],[ck+.03,520]],'triangle',.5,-.3*dr);air([[ck,0],[ck+.001,.70],[ck+.018,0]],[[ck,3600]],1.4,'bandpass',.5,-.3*dr);osc([[ck,0],[ck+.002,.5],[ck+.12,0]],[[ck,190],[ck+.08,110]],'sine',.4);steel(ck+.012,.55,1.2,1.4983,-.3*dr);
  /* three drawings: drum and blade; the moon, one low drum and a far bell; and the cut itself, which slides open */
  const blade=(b,v,q,pn)=>air([[b,0],[b+.003,.75*v],[b+.05,.24*v],[b+.24,0]],[[b,10500*q],[b+.05,5200*q],[b+.24,8200*q]],2.2,'bandpass',.5,pn);
  drum(h,1.25,56,.8);blade(h,1.2,1,[-.7*dr,.7*dr]);steel(h+.004,1.1,.6,1,.3*dr);drum(h+INK[1],1.0,46,.9);bell(h+INK[1],D,.55,1.6,.8);blade(h+INK[1]+.02,.45,.7,[.5,-.5]);drum(h+INK[2],1.25,60,.7);blade(h+INK[2],1.35,.88,[.7*dr,-.7*dr]);steel(h+INK[2],1.7,1.1,1.189,-.2*dr);
  air([[h+INK[2]+.03,0],[h+INK[2]+.09,.40],[j-.01,.55],[j+.02,0]],[[h+INK[2]+.03,320],[j,900]],2,'bandpass',.3,0,1,[[h+INK[2]+.03,34],[j,95]]);for(let i=0;i<8;i++){const b=j-.16+i*i*.0028;air([[b,0],[b+.001,.35+.06*i],[b+.016,0]],[[b,5000+i*350]],1.5,'bandpass',.3,(i*37%10)/8-.6);}
  /* everything breaks: the window, the drawing, the king */
  osc([[j,0],[j+.003,1.55],[j+.30,.80],[j+1.5,0]],[[j,140],[j+.10,50],[j+1.4,28]],'sine',.15,0,null,1);air([[j,0],[j+.001,1.15],[j+.12,.42],[j+.8,0]],[[j,11000],[j+.14,3800],[j+.8,900]],.4,'lowpass',.8);air([[j,0],[j+.002,.60],[j+.20,.26],[j+1.2,0]],[[j,6800],[j+1.2,4300]],.8,'bandpass',.8);
  for(let i=0;i<70;i++){const x=i/70,b=j+.004+x*x*1.25+(i*29%7)*.006;glass(b,1700+(i*1931%5600),2.1*(1-x)**1.1+.28,(i*53%20)/10-1);}
  /* and over it, the full organ, the voices and the great bell. They hold until the board comes back */
  bell(j+.004,D/2,1.4,3.4);const e=bk+.42,ch=p=>[[j-.01,0],[j+.03,1*p],[j+.45,.75*p],[bk+.05,.55*p],[e,0]];organ(ch(1),D/4,.55);organ(ch(1),D/2,.38);organ(ch(1),D*.7492,.22);organ(ch(1),D*1.1892,.15);voice(ch(1),D,.42);voice(ch(1),D*1.4983,.36);voice(ch(1),D*2.3784,.27);
  /* the head of the king slides down the cut, falls, and rolls */
  const at=a=>{let x=0,y=1.66;for(let i=0;i<30;i++){const q=(x+y)/2;sim(q)<a?x=q:y=q;}return j+x;},f0=at(.24),f1=at(.63);
  air([[j+.12,0],[j+.3,.12],[f0,.26],[f0+.14,0]],[[j+.12,700],[f0+.1,1900]],2.2,'bandpass',.4,.1,1,[[j+.12,26],[f0+.1,64]]);
  drum(f1,.75,62,.45);stone(f1,.7,1.1,.6);iron(f1,.75,.9,.6,.8,.2);[[.84,.6],[.96,.35],[1.03,.2]].forEach(([a,v],i)=>{const b=at(a);stone(b,1.0+.2*i,v,.5,.2);iron(b,.6*v,1.1+.06*i,.35,.8,.2);});
  for(let i=0;i<24;i++)glass(f0+.02+i*.030+(i*17%5)*.012,2300+(i*1277%5200),.75*(1-i/30),(i*59%20)/10-1);
  /* back to the board: the chord turns to light */
  const q=bk-.05;air([[bk-.1,0],[bk+.3,.13],[bk+.9,0]],[[bk-.1,2600],[bk+.9,260]],.8,'bandpass',.6);const fin=p=>[[q,0],[q+.05,.35*p],[q+.45,1*p],[q+1.1,.7*p],[q+2.6,0]];organ(fin(1),D/2,.26);organ(fin(1),D*.7492,.14);voice(fin(1),D,.24);voice(fin(1),D*1.2599,.20);voice(fin(1),D*1.4983,.18);bell(bk+.72,D,.5,2.2,.8);
  /* in small steps, so that the page never stops */let t0=performance.now();for(const[,f]of todo){f();if(performance.now()-t0>4){await nap();t0=performance.now();}}}
