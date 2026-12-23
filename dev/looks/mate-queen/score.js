/* What the sound is made of: a choir, blades of air, stone that is wrung, brass. Everything is placed at seconds of the film (TL of scene.js).
   Not in the app: make_sound.py records it into main.aac, ram.aac and chord.aac */
let NB=null,IR=null;
/* part: 1 the film, 2 the last chord, 4 the piece it takes */
function score(c,T,slow,part=7,to=c.destination){const X=x=>T+x*slow,sr=c.sampleRate;
  if(!NB||NB.sampleRate!==sr){NB=c.createBuffer(1,sr*3,sr);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;}
  const out=c.createGain();out.gain.value=.82;const lim=c.createDynamicsCompressor();lim.threshold.value=-7;lim.ratio.value=10;lim.attack.value=.002;lim.release.value=.16;out.connect(lim);
  /* the last stage rounds what is left over, so it never crackles */const lo=c.createGain(),rd=c.createWaveShaper(),rc=new Float32Array(2049);for(let i=0;i<2049;i++)rc[i]=.96*Math.tanh((i/1024-1)*1.9);rd.curve=rc;lo.gain.value=.44;lim.connect(lo).connect(rd).connect(to);
  /* soft clipping gives weight to the blows */const cl=c.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;cv[i]=Math.tanh(x*2.6)/Math.tanh(2.6);}cl.curve=cv;cl.oversample='2x';const hard=c.createGain();hard.gain.value=1;hard.connect(cl).connect(out);
  /* a great stone hall */if(!IR||IR.sampleRate!==sr){const ir=IR=c.createBuffer(2,sr*2.8,sr);for(let k=0;k<2;k++){const x=ir.getChannelData(k);let l=0;for(let i=0;i<x.length;i++){const u=i/x.length;l+=(Math.random()*2-1-l)*(.50-.42*u);x[i]=l*(1-u)**3.4*(i<sr*.012?0:1);}}}const rv=c.createConvolver();rv.buffer=IR;const rg=c.createGain();rg.gain.value=.6;rv.connect(rg).connect(out);
  const ramp=(p,k)=>{p.setValueAtTime(Math.max(k[0][1],.0001),X(k[0][0]));for(const[a,b]of k.slice(1))p.exponentialRampToValueAtTime(Math.max(b,.0001),X(a));};
  const go=(n,src,k,wet,pan,h)=>{const g=c.createGain();g.gain.value=0;ramp(g.gain,k);src.connect(g);let o=g;if(pan!=null&&pan!==0){o=c.createStereoPanner();if(Array.isArray(pan)){o.pan.setValueAtTime(pan[0],X(k[0][0]));o.pan.linearRampToValueAtTime(pan[1],X(k[k.length-1][0]));}else o.pan.value=pan;g.connect(o);}o.connect(h?hard:out);if(wet){const w=c.createGain();w.gain.value=wet;o.connect(w).connect(rv);}n.start(X(k[0][0]),n.buffer?(k[0][0]*7.31)%2:undefined);n.stop(X(k[k.length-1][0])+.06);};
  const air=(k,fr,Q=1,ty='bandpass',wet=0,pan=0,h=0,am=0)=>{const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=NB;n.loop=true;f.type=ty;f.Q.value=Q;ramp(f.frequency,fr);n.connect(f);let o=f;/* scraping: the noise is chopped */if(am){o=c.createGain();o.gain.value=.55;const l=c.createOscillator(),lg=c.createGain();l.type='sawtooth';ramp(l.frequency,am);lg.gain.value=.55;l.connect(lg).connect(o.gain);f.connect(o);l.start(X(k[0][0]));l.stop(X(k[k.length-1][0])+.06);}go(n,o,k,wet,pan,h);};
  const osc=(k,fr,ty='sine',wet=0,pan=0,lp,h=0)=>{const o=c.createOscillator();o.type=ty;ramp(o.frequency,fr);let s=o;if(lp){s=c.createBiquadFilter();s.type='lowpass';s.Q.value=1.1;ramp(s.frequency,lp);o.connect(s);}go(o,s,k,wet,pan,h);};
  const stone=(b,m,v,wet=.3,pan=0)=>{for(const[f,a,d]of[[190,1,.13],[412,.8,.09],[655,.5,.07],[1130,.3,.04]])osc([[b,0],[b+.001,a*.42*v],[b+d,0]],[[b,f*m*1.08],[b+.03,f*m]],'sine',wet,pan);air([[b,0],[b+.001,.22*v],[b+.022,0]],[[b,2600*m]],.8,'bandpass',wet,pan);};
  const iron=(b,v,m=1,d=.9,wet=.8,pan=0)=>{for(const[f,a]of[[1187,1],[1893,.8],[2741,.7],[3809,.5],[5273,.35],[7019,.2]])osc([[b,0],[b+.001,a*.12*v],[b+d*(.4+.6*a),0]],[[b,f*m]],'sine',wet,pan);};
  const brass=(b,f,v,len,open)=>{for(const[m,dt]of[[1,-6],[1,6],[1.003,0],[2,3],[.5,0]]){const F=f*m*2**(dt/1200);osc([[b,0],[b+.035,v*(m===2?.30:.42)],[b+len*.4,v*.30],[b+len,0]],[[b,F*.965],[b+.06,F]],'sawtooth',.45,dt/14,[[b,160],[b+.06,open],[b+len,170]]);}};
  const u=TL.up,h=TL.hit,j=TL.ink,l=TL.land,bk=TL.back;
  const drum=(b,v,f=74,pan=0,wet=.4)=>{osc([[b,0],[b+.003,v],[b+.09,v*.35],[b+.34,0]],[[b,f*2.1],[b+.045,f],[b+.3,f*.62]],'sine',wet,pan,null,1);air([[b,0],[b+.001,.40*v],[b+.05,0]],[[b,1500],[b+.05,240]],.6,'lowpass',wet,pan,1);};
  const pad=(a,b,e,fs,v)=>fs.forEach((f,i)=>{for(const d of[-5,5])osc([[a,0],[b,v*(1-i*.09)],[e-.06,v*.9*(1-i*.09)],[e,0]],[[a,f*2**(d/1200)]],'sawtooth',.7,(i%2?1:-1)*.35*(i/fs.length)+d/40,[[a,180],[b,700+i*160],[e-.05,1500+i*200],[e,400]]);});
  const bell=(b,f,v,d=1.6,pan=0)=>{for(const[m,a]of[[1,1],[2.01,.55],[3.02,.28],[4.21,.18],[5.43,.10]])osc([[b,0],[b+.002,.13*v*a],[b+d*(.35+.65*a),0]],[[b,f*m]],'sine',.9,pan);};
  const G=TL.go,V=TL.dive,A=TL.apex,tp=TL.top,hp=TL.hop,sk=TL.stick;
  /* voices far away: three formants over a saw */const choir=(a,b,e,fs,v)=>fs.forEach((f,i)=>{for(const[F,q,w]of[[620,7,1],[1080,9,.55],[2500,9,.20]])for(const d of[-9,8]){const o=c.createOscillator(),p=c.createBiquadFilter();o.type='sawtooth';ramp(o.frequency,[[a,f*2**(d/1200)*.985],[a+.2,f*2**(d/1200)]]);p.type='bandpass';p.Q.value=q;p.frequency.value=F;o.connect(p);go(o,p,[[a,0],[b,v*w*(1-i*.1)],[e-.12,v*w*.9*(1-i*.1)],[e,0]],.9,(i-1)*.3+d/50);}});
  const slash=(b,v,up,pan)=>{air([[b-.055,0],[b-.004,.55*v],[b+.05,.20*v],[b+.13,0]],[[b-.055,900*up],[b,5600*up],[b+.13,1300]],1.6,'bandpass',.35,[pan,-pan]);osc([[b,0],[b+.002,1.05*v],[b+.07,.3*v],[b+.17,0]],[[b,230*up],[b+.045,62*up],[b+.16,40]],'sine',.15,0,null,1);air([[b,0],[b+.001,.75*v],[b+.05,0]],[[b,7800],[b+.05,1300]],.6,'lowpass',.3,-pan*.5,1);stone(b+.003,1.1*up,.45*v,.35,-pan*.4);iron(b,.55*v,.80*up,.55,.9,pan*.5);};
  const crunch=(b,v)=>{osc([[b,0],[b+.001,2.0*v],[b+.09,1.0*v],[b+.42,0]],[[b,300],[b+.05,50],[b+.38,26]],'sine',.12,0,null,1);air([[b,0],[b+.001,1.5*v],[b+.05,.35*v],[b+.16,0]],[[b,9500],[b+.05,1700],[b+.16,350]],.5,'lowpass',.25,0,1);for(let i=0;i<9;i++){const x=b+.004+i*.011+(i*37%10)*.0012;air([[x,0],[x+.001,.75*v*(1-i/11)],[x+.012,0]],[[x,[2600,1400,3400,900][i%4]]],2.2,'bandpass',.2,(i%3-1)*.4,1);}stone(b+.002,.5,1.3*v,.4);iron(b+.002,1.1*v,.71,.8,.7);};
  if(part&1){
  /* the board wakes; she rises, and everything leans back */
  air([[0,0],[.35,.16],[.8,0]],[[0,180],[.8,2300]],.8,'bandpass',.5);osc([[0,0],[.06,.40],[.8,0]],[[0,58],[.8,36]],'sine',.3);
  drum(.46,1.0,58,0,.6);air([[.45,0],[.47,.34],[.85,0]],[[.45,700],[.6,3600],[.85,900]],.8,'bandpass',.7,[-.5,.5]);osc([[.46,0],[.47,.5],[.95,0]],[[.46,92],[.9,41]],'sine',.3);
  choir(.42,.62,1.10,[293.7,440,587.3],.16);for(let i=0;i<8;i++)osc([[.46+i*.028,0],[.47+i*.028,.055],[.95+i*.03,0]],[[.46+i*.028,[587.3,740,880,1174.7,1480,1760,2349.3,2960][i]]],'sine',1,(i-3.5)*.24);
  osc([[.55,0],[u-.03,.26],[u,0]],[[.55,36.7],[u,73.4]],'sawtooth',.2,0,[[.55,110],[u,1000]]);air([[.68,0],[u-.02,.26],[u,0]],[[.68,500],[u,5200]],1.2,'bandpass',.2);
  /* the dash */
  air([[u,0],[u+.03,.9],[u+.15,.14],[u+.26,0]],[[u,900],[u+.07,5600],[u+.26,900]],1.3,'bandpass',.3,[.6,-.3]);osc([[u,0],[u+.003,1.0],[u+.12,.2],[u+.3,0]],[[u,170],[u+.08,50],[u+.3,34]],'sine',.2,0,null,1);
  air([[TL.at-.03,0],[TL.at,.34],[TL.at+.15,0]],[[TL.at,2500],[TL.at+.15,900]],2,'bandpass',.3,-.2,0,[[TL.at,95],[TL.at+.15,40]]);osc([[TL.at,0],[G-.02,.24],[G,0]],[[TL.at,55],[G,110]],'sawtooth',.2,0,[[TL.at,140],[G,1100]]);
  /* five blows, each one higher and closer to the next */
  osc([[G,0],[G+.003,1.1],[G+.10,.25],[G+.22,0]],[[G,180],[G+.06,55],[G+.22,36]],'sine',.2,0,null,1);
  TL.x.forEach((x,i)=>{slash(x,.66+.085*i,1+.085*i,(i%2?1:-1)*.65);const f=[146.8,174.6,196,220,261.6][i];brass(x,f,.26+.03*i,.15,1700+300*i);brass(x,f*1.5,.14+.02*i,.13,1700+300*i);});
  /* up */
  const r=TL.rise;air([[r-.02,0],[r+.05,.75],[A,.10],[A+.12,0]],[[r,700],[A,6800]],1.4,'bandpass',.5,[-.2,.2]);osc([[r,0],[r+.03,.24],[A+.05,0]],[[r,196],[A+.05,1174.7]],'triangle',.8);
  /* up there time holds its breath: a choir, a heart, and everything is sucked in */
  choir(A-.08,A+.06,V+.04,[293.7,349.2,440,698.5],.17);osc([[A,0],[A+.01,.65],[A+.13,0]],[[A,70],[A+.13,36]],'sine',.3);osc([[A+.14,0],[A+.15,.8],[A+.27,0]],[[A+.14,76],[A+.27,36]],'sine',.3);bell(A+.02,1174.7,.5,1.2,.2);
  air([[A+.06,0],[V-.01,.70],[V+.01,0]],[[A+.06,300],[V,7200]],1.2,'bandpass',.2);
  /* the fall: a scream that comes down, spinning */
  const e=h-.012;osc([[V,0],[V+.02,.34],[e-.01,.46],[e,0]],[[V,1568],[e,196]],'sawtooth',.25,0,[[V,5200],[e,1500]]);air([[V,0],[V+.03,.6],[e-.01,1.25],[e,0]],[[V,7000],[e,900]],1.1,'bandpass',.25,0,0,[[V,30],[e,74]]);osc([[V,0],[e-.01,.7],[e,0]],[[V,110],[e,41]],'sine',.1,0,null,1);
  /* the blow: crown against crown. Then stone wrung like a cloth: it groans, it grinds */
  crunch(h,1.05);brass(h+.004,36.7,.55,.6,900);brass(h+.004,77.8,.34,.55,950);osc([[h+.03,0],[h+.08,.034],[tp-.03,.020],[tp,0]],[[h,3322]],'sine',.3);
  air([[h+.10,0],[h+.15,.62],[h+.27,.34],[h+.28,0]],[[h+.10,620],[h+.27,1150]],2.4,'bandpass',.35,-.15,1,[[h+.10,64],[h+.27,24]]);osc([[h+.09,0],[h+.15,.44],[h+.27,.30],[h+.285,0]],[[h+.09,58],[h+.18,83],[h+.27,66]],'sawtooth',.25,.1,[[h+.09,260],[h+.2,760],[h+.27,340]],1);
  crunch(h+.28,.95);brass(h+.28,73.4,.42,.24,1500);brass(h+.28,103.8,.28,.22,1500);
  air([[h+.33,0],[h+.38,.75],[tp-.01,.5],[tp,0]],[[h+.33,760],[tp,1900]],2.2,'bandpass',.35,.15,1,[[h+.33,40],[tp,92]]);osc([[h+.33,0],[h+.38,.48],[tp-.01,.42],[tp,0]],[[h+.33,69],[tp,147]],'sawtooth',.25,-.1,[[h+.33,380],[tp,1700]],1);
  for(let i=0;i<14;i++){const b=h+.10+i*.026;air([[b,0],[b+.002,.13+.018*i],[b+.016,0]],[[b,[3200,1900,4300,2500][i%4]]],3,'bandpass',.5,(i*37%10)/5-1);}
  /* the board tears in eight */crunch(tp,.80);for(let i=0;i<8;i++){const b=tp+.008+i*.0145;air([[b,0],[b+.001,.85*(1-i*.05)],[b+.030,0]],[[b,[5200,3100,6400,2300][i%4]],[b+.03,700]],1.3,'bandpass',.5,((i*3)%8)/3.5-1,1);}air([[tp+.02,0],[j-.008,.9],[j-.001,0]],[[tp+.02,500],[j,7600]],1,'bandpass',.1);
  /* everything bursts */
  osc([[j,0],[j+.003,1.7],[j+.28,.9],[j+1.4,0]],[[j,155],[j+.10,49],[j+1.3,24]],'sine',.1,0,null,1);air([[j,0],[j+.001,1.5],[j+.15,.48],[j+.8,0]],[[j,9500],[j+.14,1600],[j+.8,190]],.4,'lowpass',.9,0,1);air([[j+.01,0],[j+.05,.32],[j+1.4,0]],[[j,3800],[j+1.4,300]],.5,'bandpass',.7);
  brass(j+.004,36.7,.66,1.3,1500);brass(j+.004,73.4,.48,1.2,1600);brass(j+.008,110,.32,1.0,1600);brass(j+.01,146.8,.22,.9,1700);brass(j+.012,174.6,.18,.9,1700);
  for(let i=0;i<24;i++){const b=j+.05+i*i*.0012+i*.021,v=.27*(1-i/28);stone(b,.8+(i*37%10)/6,v,.6,(i*53%10)/5.5-.85);}
  /* she turns in the air */for(let i=0;i<3;i++){const b=hp+.02+i*.165;air([[b,0],[b+.07,.42+.10*i],[b+.16,0]],[[b,700],[b+.08,3000+500*i],[b+.16,800]],1.8,'bandpass',.3,[.5-.4*i,.2-.4*i]);}
  /* on her square */drum(l,1.5,54,0,.6);stone(l,.55,1.0,.5);air([[l,0],[l+.002,.5],[l+.3,0]],[[l,3200],[l+.3,260]],.5,'lowpass',.6,0,1);
  /* the cross of the king nails itself: it rings and trembles */iron(sk,1.5,1.25,1.5,1,-.35);stone(sk,1.5,.7,.5,-.3);bell(sk,1396.9,.8,1.4,-.35);for(let i=0;i<9;i++)osc([[sk+i*.045,0],[sk+i*.045+.004,.05*(1-i/10)],[sk+i*.045+.04,0]],[[sk,2793.8]],'sine',.8,-.35);
  /* and they all bow: the queen's chord */
  {const b=l+.16;choir(b,b+.16,b+1.5,[293.7,370,440,587.3],.15);for(const[f,v]of[[73.4,.40],[110,.24],[146.8,.32],[185,.25],[220,.24],[293.7,.19],[370,.13]])brass(b,f,v,1.5,1700);drum(b,1.1,62,0,.6);drum(b+.30,.5,62,-.2,.6);bell(b,587.3,1.2,2.0);bell(b+.012,880,.9,1.8,-.3);bell(b+.024,1480,.7,1.6,.3);for(let i=0;i<16;i++){const x=b+.05+i*.042;osc([[x,0],[x+.002,.026*(1-i/20)],[x+.4,0]],[[x,[2349.3,2960,3520,4698.6][(i*3)%4]]],'sine',1,(i*37%10)/5-1);}}
  }
  if(part&4&&(part===4||S.cap)){const r=TL.ram;osc([[r,0],[r+.002,1.2],[r+.10,.3],[r+.25,0]],[[r,210],[r+.06,60],[r+.25,40]],'sine',.2,0,null,1);air([[r,0],[r+.001,.9],[r+.10,.2],[r+.3,0]],[[r,7000],[r+.3,700]],.5,'lowpass',.5,0,1);for(let i=0;i<10;i++)stone(r+.02+i*.026,.9+(i*37%10)/7,.24*(1-i/13),.5,(i*53%10)/5.5-.85);}
  /* back to the flat board */
  if(part&2){air([[bk,0],[bk+.35,.13],[bk+1.0,0]],[[bk,2800],[bk+1.0,240]],.8,'bandpass',.6);for(const[f,v]of[[73.4,.20],[146.8,.16],[220,.12],[293.7,.09],[370,.06],[440,.05]])osc([[bk,0],[bk+.2,v],[bk+.9,v*.5],[bk+2.2,0]],[[bk,f]],'triangle',.9,f%3<1?.25:-.25);}
  return out;}
