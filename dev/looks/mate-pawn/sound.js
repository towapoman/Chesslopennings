/* The sound, made here: drums of an army, air, glass, brass. Everything is placed at seconds of the film (TL of scene.js) */
let AC=null,bus=null,NB=null,IR=null,sound=true;
function stopSnd(){if(bus){const b=bus;bus=null;b.gain.setTargetAtTime(0,b.context.currentTime,.03);setTimeout(()=>b.disconnect(),250);}}
function playSnd(slow=1){if(!AC)AC=new(window.AudioContext||webkitAudioContext)();AC.resume();stopSnd();const T=AC.currentTime+.09;bus=score(AC,T,slow);/* how long until the film may start, so that both go together */return clamp(T-AC.currentTime,0,.12)*1000;}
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
  if(part&1){
  /* the board wakes, and the army answers from far away: a march */
  air([[0,0],[.35,.16],[.8,0]],[[0,180],[.8,2300]],.8,'bandpass',.5);osc([[0,0],[.06,.40],[.8,0]],[[0,58],[.8,36]],'sine',.3);
  [[.30,.34],[.46,.40],[.62,.55],[.70,.34],[.78,.72],[.94,.90]].forEach(([b,v],i)=>{drum(b,v,72,i%2?.25:-.25);air([[b,0],[b+.002,.12*v],[b+.09,0]],[[b,4200]],1.2,'bandpass',.5,i%2?-.3:.3);});
  for(let i=0;i<7;i++)osc([[.42+i*.06,0],[.46+i*.06,.045],[1.0+i*.05,0]],[[.42+i*.06,[293.7,349.2,440,523.3,587.3,698.5,880][i]]],'sine',1,(i-3)*.22);
  osc([[.55,0],[u-.05,.26],[u,0]],[[.55,36.7],[u,73.4]],'sawtooth',.2,0,[[.55,110],[u,900]]);air([[.7,0],[u-.03,.22],[u,0]],[[.7,500],[u,4600]],1.2,'bandpass',.2);
  /* the dash: a crack of air, and the stone that brakes */
  const kk=TL.kick,tb=TL.burst,dn=TL.down;
  air([[u,0],[u+.03,.85],[u+.17,.12],[u+.26,0]],[[u,900],[u+.08,5200],[u+.26,900]],1.3,'bandpass',.3,[-.5,.4]);osc([[u,0],[u+.003,1.0],[u+.12,.2],[u+.3,0]],[[u,170],[u+.08,50],[u+.3,34]],'sine',.2,0,null,1);
  air([[TL.go-.03,0],[TL.go,.30],[TL.go+.17,0]],[[TL.go,2300],[TL.go+.17,900]],2,'bandpass',.3,.2,0,[[TL.go,90],[TL.go+.17,38]]);
  /* it coils, and the sole cuts the air upwards */
  osc([[TL.go,0],[kk-.02,.20],[kk,0]],[[TL.go,55],[kk,98]],'sawtooth',.2,0,[[TL.go,140],[kk,900]]);
  osc([[kk,0],[kk+.003,1.1],[kk+.12,.3],[kk+.4,0]],[[kk,160],[kk+.07,50],[kk+.4,30]],'sine',.3,0,null,1);air([[kk,0],[kk+.06,1.0],[kk+.16,.25],[kk+.26,0]],[[kk,500],[kk+.10,4200],[kk+.26,1500]],1.8,'bandpass',.4,[.5,-.3]);
  /* time stretches: everything goes under water, and is sucked in */
  pad(kk+.10,h-.10,h-.03,[73.4,110,146.8,220],.10);osc([[1.56,0],[1.57,.7],[1.72,0]],[[1.56,80],[1.72,36]],'sine',.2);
  const e=h-.03;air([[kk+.18,0],[e-.02,1.0],[e,0]],[[kk+.18,260],[e,6400]],1.3,'bandpass',.1);osc([[kk+.18,0],[e-.02,.36],[e,0]],[[kk+.18,49],[e,392]],'sawtooth',.1,0,[[kk+.18,300],[e,3600]]);
  /* the blow: bone, stone and the bottom of a drum; then the ears ring */
  const crunch=(b,v)=>{osc([[b,0],[b+.001,2.0*v],[b+.09,1.0*v],[b+.40,0]],[[b,300],[b+.05,52],[b+.36,27]],'sine',.12,0,null,1);air([[b,0],[b+.001,1.5*v],[b+.05,.35*v],[b+.16,0]],[[b,9500],[b+.05,1700],[b+.16,350]],.5,'lowpass',.25,0,1);for(let i=0;i<9;i++){const x=b+.004+i*.011+(i*37%10)*.0012;air([[x,0],[x+.001,.75*v*(1-i/11)],[x+.012,0]],[[x,[2600,1400,3400,900][i%4]]],2.2,'bandpass',.2,(i%3-1)*.4,1);}stone(b+.002,.5,1.3*v,.4);iron(b+.002,.7*v,.71,.5,.6);};
  crunch(h,1);osc([[h+.03,0],[h+.08,.035],[j-.06,.022],[j,0]],[[h,3150]],'sine',.3);osc([[h+.06,0],[h+.14,.30],[j-.05,.38],[j-.01,0]],[[h,36],[j,49]],'sine',.1);
  for(let i=0;i<12;i++){const b=h+.10+i*.043;air([[b,0],[b+.002,.10+.02*i],[b+.016,0]],[[b,[3200,1900,4300,2500][i%4]]],3,'bandpass',.5,(i*37%10)/5-1);}
  brass(h+.004,36.7,.50,.55,900);brass(h+.004,77.8,.30,.5,900);
  /* and it gets through */crunch(h+.30,.85);brass(h+.30,73.4,.40,.32,1500);brass(h+.30,103.8,.26,.30,1500);air([[j-.13,0],[j-.012,.8],[j-.002,0]],[[j-.13,500],[j,7000]],1,'bandpass',.1);
  /* time is let go: the king goes up like a shell */
  osc([[j,0],[j+.003,1.4],[j+.16,.5],[j+.36,0]],[[j,180],[j+.08,50],[j+.34,30]],'sine',.1,0,null,1);air([[j,0],[j+.001,1.2],[j+.10,.35],[tb-.02,.20],[tb,0]],[[j,8500],[j+.12,1600],[tb,3200]],.5,'lowpass',.6,0,1);osc([[j,0],[j+.02,.16],[tb-.02,.10],[tb,0]],[[j,520],[tb,1500]],'triangle',.6,[0,-.3]);
  /* the pawn lands */drum(dn,.9,60,.1,.4);stone(dn,.7,.6,.4,.1);
  /* it bursts in the sky */{const j=tb;
  osc([[j,0],[j+.003,1.6],[j+.28,.85],[j+1.3,0]],[[j,150],[j+.10,50],[j+1.2,25]],'sine',.1,0,null,1);air([[j,0],[j+.001,1.4],[j+.15,.45],[j+.7,0]],[[j,9000],[j+.14,1500],[j+.7,190]],.4,'lowpass',.9,0,1);air([[j+.01,0],[j+.05,.30],[j+1.3,0]],[[j,3800],[j+1.3,300]],.5,'bandpass',.7);
  brass(j+.004,36.7,.62,1.4,1500);brass(j+.004,73.4,.46,1.3,1500);brass(j+.008,110,.30,1.1,1500);brass(j+.01,146.8,.18,1.0,1600);
  for(let i=0;i<24;i++){const b=j+.05+i*i*.0012+i*.021,v=.28*(1-i/28);stone(b,.8+(i*37%10)/6,v,.6,(i*53%10)/5.5-.85);}
  /* the crown turns in the air: a ring of gold, nearer and nearer */
  bell(j+.02,1318.5,1.0,1.2,.4);for(let i=0;i<7;i++){const b=j+.14+i*.095;osc([[b,0],[b+.02,.030+.004*i],[b+.16,0]],[[b,1975.5*(1+.012*(i%2))]],'sine',1,.5-i*.07);air([[b,0],[b+.05,.05],[b+.13,0]],[[b,1500],[b+.06,2600],[b+.13,1500]],3,'bandpass',.4,.5-i*.07);}
  pad(j+.30,l-.15,l+.02,[146.8,220,277.2],.055);air([[l-.4,0],[l-.03,.16],[l,0]],[[l-.4,900],[l,4800]],1.1,'bandpass',.4);}
  /* crowned */
  drum(l,1.35,56,0,.6);bell(l,587.3,1.5,2.4);bell(l+.008,880,1.1,2.0,-.3);bell(l+.016,1174.7,1.0,1.8,.3);bell(l+.24,1760,.30,.9,.1);
  brass(l+.01,73.4,.42,1.7,1300);brass(l+.01,146.8,.34,1.6,1500);brass(l+.012,185,.26,1.5,1600);brass(l+.014,220,.24,1.5,1700);brass(l+.016,293.7,.18,1.5,1900);
  [.12,.20,.28].forEach((d,i)=>drum(l+d,.34-.06*i,96,(i-1)*.5));for(let i=0;i<16;i++){const b=l+.05+i*.042;osc([[b,0],[b+.002,.028*(1-i/20)],[b+.4,0]],[[b,[2349.3,2960,3520,4698.6][(i*3)%4]]],'sine',1,(i*37%10)/5-1);}
  }
  if(part&4&&(part===4||S.cap)){const r=TL.ram;osc([[r,0],[r+.002,1.2],[r+.10,.3],[r+.25,0]],[[r,210],[r+.06,60],[r+.25,40]],'sine',.2,0,null,1);air([[r,0],[r+.001,.9],[r+.10,.2],[r+.3,0]],[[r,7000],[r+.3,700]],.5,'lowpass',.5,0,1);for(let i=0;i<10;i++)stone(r+.02+i*.026,.9+(i*37%10)/7,.24*(1-i/13),.5,(i*53%10)/5.5-.85);}
  /* back to the flat board */
  if(part&2){  air([[bk,0],[bk+.35,.13],[bk+1.0,0]],[[bk,2800],[bk+1.0,240]],.8,'bandpass',.6);for(const[f,v]of[[73.4,.20],[146.8,.16],[220,.12],[293.7,.09],[370,.06],[440,.05]])osc([[bk,0],[bk+.2,v],[bk+.9,v*.5],[bk+2.2,0]],[[bk,f]],'triangle',.9,f%3<1?.25:-.25);}
  return out;}
