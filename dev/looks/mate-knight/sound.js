/* The sound is made here too: hooves, air, brass, stone. at = seconds of the scene */
let AC=null,bus=null,NB=null,sound=true;
/* the manga version speaks: 終わりだ (it is over) and チェックメイト (checkmate). Made with Kokoro, an open voice */
let VB=null;const voice=()=>VB||(VB=Promise.all(VOICE.map(b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new OfflineAudioContext(1,1,44100).decodeAudioData(u.buffer);})).then(v=>VB=v));
function stopSnd(){if(bus){const b=bus;bus=null;b.gain.setTargetAtTime(0,b.context.currentTime,.03);setTimeout(()=>b.disconnect(),250);}}
function playSnd(slow=1){if(!AC)AC=new(window.AudioContext||webkitAudioContext)();AC.resume();stopSnd();bus=AC.createGain();bus.connect(AC.destination);score(AC,bus,AC.currentTime+.02,slow,3);}
/* writes the music of the film: part 1 = everything, 2 = the last chord, 3 = both */
function score(c,to,T,slow,part){const X=x=>T+x*slow;let bus;
  if(!NB||NB.sampleRate!==c.sampleRate){NB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const x=NB.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;}
  bus=c.createGain();bus.gain.value=.8;const lim=c.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=8;lim.attack.value=.002;lim.release.value=.18;bus.connect(lim).connect(to);
  /* a big dark hall */const ir=c.createBuffer(2,c.sampleRate*2.4,c.sampleRate);for(let k=0;k<2;k++){const x=ir.getChannelData(k);let l=0;for(let i=0;i<x.length;i++){const u=i/x.length;l+=(Math.random()*2-1-l)*(.55-.45*u);x[i]=l*(1-u)**3.2;}}const rv=c.createConvolver();rv.buffer=ir;const rg=c.createGain();rg.gain.value=.55;rv.connect(rg).connect(bus);
  const env=(g,k)=>{g.gain.setValueAtTime(.0001,X(k[0][0]));for(const[a,b]of k.slice(1))g.gain.exponentialRampToValueAtTime(Math.max(b,.0001),X(a));};
  const go=(n,p,k,fr,out,wet,pan)=>{p.setValueAtTime(fr[0][1],X(fr[0][0]));for(const[a,b]of fr.slice(1))p.exponentialRampToValueAtTime(b,X(a));const g=c.createGain();env(g,k);out.connect(g);let o=g;if(pan){o=c.createStereoPanner();o.pan.value=pan;g.connect(o);}o.connect(bus);if(wet){const w=c.createGain();w.gain.value=wet;o.connect(w).connect(rv);}n.start(X(k[0][0]));n.stop(X(k[k.length-1][0])+.05);};
  const air=(k,fr,Q=1,ty='bandpass',wet=0,pan=0)=>{const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=NB;n.loop=true;f.type=ty;f.Q.value=Q;n.connect(f);go(n,f.frequency,k,fr,f,wet,pan);};
  const osc=(k,fr,ty='sine',wet=0,pan=0,lp)=>{const o=c.createOscillator();o.type=ty;let out=o;if(lp){out=c.createBiquadFilter();out.type='lowpass';out.Q.value=1.2;out.frequency.setValueAtTime(lp[0][1],X(lp[0][0]));for(const[a,b]of lp.slice(1))out.frequency.exponentialRampToValueAtTime(b,X(a));o.connect(out);}go(o,o.frequency,k,fr,out,wet,pan);};
  const tock=(b,m,v,wet=.3,pan=0)=>{for(const[f,a]of[[520,1],[690,.8],[745,.6],[1120,.35]])osc([[b,0],[b+.001,a*.45*v],[b+.09,0]],[[b,f*m]],'sine',wet,pan);};
  const brass=(b,f,v,len,open)=>{for(const[m,dt]of[[1,-4],[1,5],[2,3],[.5,0]]){const F=f*m*2**(dt/1200);osc([[b,0],[b+.05,v*(m===2?.35:.5)],[b+len*.45,v*.3],[b+len,0]],[[b,F*.97],[b+.07,F]],'sawtooth',.5,dt/12,[[b,120],[b+.09,open],[b+len,180]]);}};
  if(part&1){if(MODE===1&&Array.isArray(VB))[[1.44,1.5,.35],[TL.hit+INKS[1][0]+INKS[1][1],1.9,.5]].forEach(([t,v,w],i)=>{if(!VB[i])return;const n=c.createBufferSource(),g=c.createGain(),z=c.createGain();n.buffer=VB[i];g.gain.value=v;z.gain.value=w;n.connect(g);g.connect(bus);g.connect(z).connect(rv);n.start(X(t));});
  const u=TL.up,cut=TL.hit,h=TL.hit+LATE(),kb=TB+LATE();
  /* the board wakes: a deep breath of air and glass */
  air([[0,0],[.35,.20],[.8,0]],[[0,200],[.8,2600]],.8,'bandpass',.5);osc([[0,0],[.1,.35],[.7,0]],[[0,55],[.7,38]]);[0,1,2,3,4].forEach(i=>osc([[.08+i*.07,0],[.09+i*.07,.05],[.6+i*.07,0]],[[.08+i*.07,[587,880,1175,1397,1760][i]]],'sine',1,(i-2)*.3));
  /* four hooves, each louder */
  BEAT.forEach((b,i)=>{const v=.5+i*.22;tock(b,.42+(i%2)*.08,v*1.3,.35,(i%2?.25:-.25));osc([[b,0],[b+.003,.55*v],[b+.16,0]],[[b,105],[b+.12,46]]);air([[b,0],[b+.002,.35*v],[b+.05,0]],[[b,900]],.7,'lowpass',.3);});
  /* the breath of the beast and the strength that gathers */
  air([[.60,0],[.93,.42],[.975,0]],[[.60,240],[.97,3800]],1.3,'bandpass',.3);osc([[.5,0],[.95,.30],[.985,0]],[[.5,48],[.98,196]],'sawtooth',.3,0,[[.5,120],[.97,1700]]);
  /* the leap */
  osc([[u,0],[u+.006,.95],[u+.5,0]],[[u,150],[u+.4,34]]);air([[u,0],[u+.003,.7],[u+.18,0]],[[u,2400],[u+.18,300]],.6,'lowpass',.6);air([[u,0],[u+.07,.62],[1.42,.10],[1.6,0]],[[u,500],[1.2,3000],[1.6,420]],.9,'bandpass',.5,.2);brass(u,73.4,.34,.8,900);
  /* slow motion: everything goes under water, a heart */
  for(const[f,v]of[[55,.16],[82.4,.12],[110,.07],[164.8,.045],[220.6,.03]])osc([[1.2,0],[1.5,v],[2.2,v*1.2],[cut-.07,0]],[[1.2,f],[cut-.07,f*1.02]],'triangle',.5);for(const b of[1.42,1.60,1.98,2.15]){osc([[b,0],[b+.012,.62],[b+.2,0]],[[b,82],[b+.16,38]]);}air([[1.3,0],[1.6,.09],[2.1,.07],[2.2,0]],[[1.3,380],[2.1,230]],1.6,'lowpass',.4);
  [1568,2093,2637].forEach((f,i)=>osc([[1.5+i*.13,0],[1.52+i*.13,.035],[2.2+i*.05,0]],[[1.5,f]],'sine',1,i*.4-.4));
  /* it falls: a scream of air, and an instant of nothing */
  air([[2.05,0],[cut-.10,.85],[cut-.035,0]],[[2.05,260],[cut-.05,5200]],1.4,'bandpass',.2);osc([[2.1,0],[cut-.09,.26],[cut-.035,0]],[[2.1,330],[cut-.04,70]],'sawtooth',.2,0,[[2.1,500],[cut-.05,3000]]);
  /* the drawn instant: one dry blow, a blade, and a hole of silence before the real blast */
  osc([[cut,0],[cut+.002,1.2],[cut+.10,0]],[[cut,210],[cut+.09,40]]);air([[cut,0],[cut+.001,.9],[cut+.045,0]],[[cut,9000],[cut+.045,900]],.6,'lowpass',.2);air([[cut,0],[cut+.012,.8],[cut+.16,0]],[[cut,2200],[cut+.05,9500],[cut+.16,5200]],2.2,'bandpass',.5,.2);
  for(const[f,v]of[[2093,.10],[3322,.085],[4699,.07],[6271,.05],[7902,.035]])osc([[cut+.004,0],[cut+.008,v],[cut+.60,0]],[[cut+.004,f*1.03],[cut+.03,f]],'sine',.9,(f%5)/5-.4);air([[h-.09,0],[h-.012,.5],[h-.002,0]],[[h-.09,300],[h-.01,5000]],1.2,'bandpass',.1);
  /* the hit */
  osc([[h,0],[h+.003,1.3],[h+.22,.7],[h+1.2,0]],[[h,170],[h+.10,58],[h+1.1,27]]);osc([[h,0],[h+.002,.7],[h+.10,0]],[[h,340],[h+.08,70]],'square',.2,0,[[h,2600],[h+.1,200]]);air([[h,0],[h+.001,1.2],[h+.28,0]],[[h,7000],[h+.28,260]],.5,'lowpass',.9);air([[h+.01,0],[h+.05,.34],[h+1.3,0]],[[h,3600],[h+1.3,340]],.5,'bandpass',.6);
  tock(h,.40,2.2,.8);tock(h+.004,.72,1.4,.8);brass(h+.01,36.7,.62,1.3,1500);brass(h+.01,73.4,.48,1.2,1200);brass(h+.012,110,.28,1.0,1300);
  for(let i=0;i<17;i++){const b=h+.10+i*i*.0022+i*.026,v=.32*(1-i/20);tock(b,1.1+((i*37)%10)/7,v,.4,((i*53)%10)/6-.8);}
  /* the king cracks… */
  for(let i=0;i<13;i++){const b=h+.30+.5*(1-(1-i/13)**1.7);air([[b,0],[b+.001,.20+.022*i],[b+.022,0]],[[b,2600+((i*631)%2600)]],3,'bandpass',.4,((i*3)%7)/9-.3);}osc([[h+.32,0],[kb-.02,.24],[kb,0]],[[h+.32,110],[kb,470]],'sawtooth',.4,0,[[h+.32,300],[kb,2600]]);
  /* …and bursts */
  osc([[kb,0],[kb+.003,1],[kb+.8,0]],[[kb,190],[kb+.09,52],[kb+.7,30]]);air([[kb,0],[kb+.001,1],[kb+.22,0]],[[kb,8500],[kb+.22,500]],.5,'lowpass',.9);air([[kb,0],[kb+.01,.30],[kb+.9,0]],[[kb,6200],[kb+.9,1500]],.8,'bandpass',.7);for(let i=0;i<24;i++){const b=kb+.02+i*.017+((i*29)%7)*.012;osc([[b,0],[b+.001,.10*(1-i/28)],[b+.14,0]],[[b,1500+((i*797)%3800)]],'sine',.6,((i*31)%10)/5-1);}
  /* its crown rolls, and the last chord */
  [[.67,1.5,.9],[.92,1.7,.5],[1.03,1.62,.3],[1.10,1.75,.2],[1.15,1.7,.12]].forEach(([d,m,v])=>{tock(kb+d,m,v,.6,.3);osc([[kb+d,0],[kb+d+.001,.10*v],[kb+d+.5,0]],[[kb+d,2349]],'sine',.8,.3);});
  }if(part&2){const e=TL.back-.22+LATE();for(const[f,v]of[[73.4,.26],[110,.2],[146.8,.18],[220,.14],[293.7,.12],[440,.07],[587.3,.05]])osc([[e,0],[e+.12,v],[e+.7,v*.6],[e+2.1,0]],[[e,f]],'triangle',.9,f%2?.2:-.2);air([[e,0],[e+.35,.12],[e+.95,0]],[[e,2800],[e+.9,240]],.8,'bandpass',.6);}}
