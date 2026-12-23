/* Mate with the knight. Everything is worked out from the time t, so any instant can be drawn alone.
   0 the board wakes up in 3D · 1.0 leap · 1.3-2.1 slow motion, one turn · 2.5 it lands · 3.4 the king bursts · 3.9 back to the flat board */
let MODE=0;/* 0 normal, 1 manga */
const TL={up:1.0,hit:2.46,back:4.15,end:4.98},INKS=[[.10,.085,.15],[.085,.085,.24]],HOLD=()=>INKS[MODE].reduce((a,b)=>a+b),LATE=()=>HOLD()-.05,LEN=()=>TL.end+LATE(),BREAK=.42,BEAT=[.36,.54,.70,.85];
/* on a phone, fewer of the tiny things: there are plenty left and its processor is slower */let LITE=false;let THIN=1;/* less than 1 if its processor cannot keep up */const some=n=>Math.round(n*(LITE?.66:1)*THIN);
let still=false;/* one frame alone, for tests */
let S=null;/* f,g,k squares [x,z]; me; pos [[piece,[x,z]]]; cap; the rest is worked out in plan() */
/* at the hit the world stops for HOLD seconds and there are three drawings (ink.js); what comes after is LATE by that much */
/* time inside the explosion: it stops for an instant, bursts and slows down */
const simC=curve([[0,0,0],[.055,0,0],[.20,.20,1.25],[.55,.40,.42],[.98,.60,.6],[1.30,.95,1.15],[1.9,1.62,1]]),sim=a=>a<0?0:a<1.9?simC(a):1.62+(a-1.9);
const kC=curve([[TL.up,0,2.9],[1.27,.42,.75],[2.12,.60,.30],[TL.hit,1,3.6]]),spinC=curve([[.62,0,0],[.97,-.17,.2],[TL.up+.13,.34,.8],[1.32,.30,.1],[1.90,.44,.7],[2.06,.90,7],[TL.hit-.03,6.10,8],[TL.hit+.10,6.36,0],[TL.hit+.42,6.2832,0]]);
const nearA=(a,b)=>{while(a-b>Math.PI)a-=2*Math.PI;while(b-a>Math.PI)a+=2*Math.PI;return a;};
function plan(){const{f,g,k}=S,dx=g[0]-f[0],dz=g[1]-f[1],lx=Math.abs(dx)>Math.abs(dz);S.u=lx?[dx,0]:[0,dz];S.v=lx?[0,dz]:[dx,0];
  S.yaw0=Math.atan2(-S.u[1],S.u[0]);S.yaw1=nearA(Math.atan2(-(k[1]-g[1]),k[0]-g[0]),S.yaw0);const rest=S.me[0]==='w'?1.15:-1.15;S.yawR=nearA(rest,S.yaw0);
  /* the camera stays on the side of the player: it sees the horse from the side, a bit from the front */
  const s=lx?Math.sign(S.u[0]):0,side=lx?0:((k[0]-f[0])||f[0]||1)>0?-1:1;S.azA=lx?s*.50:side*1.02*(S.u[1]>0?.8:1);
  const kx=k[0]-g[0],kz=k[1]-g[1];let px=-kz,pz=kx;if(pz<0||(Math.abs(pz)<.01&&px*S.azA<0)){px=-px;pz=-pz;}let e=Math.atan2(px,pz);const to=Math.sign(kx*Math.cos(e)-kz*Math.sin(e))||1;S.azE=e-to*.30;S.to=to;
  const mid=[mix(g[0],k[0],.46),mix(g[1],k[1],.46)];S.mid=mid;
  /* the path of the knight on the squares: two and one */
  S.path=[f];for(const i of[1,2])S.path.push([f[0]+S.u[0]*i/2,f[1]+S.u[1]*i/2]);S.path.push(g);
  S.acc=S.me[0]==='w'?[.16,.46,1.0]:[1.0,.10,.16];S.acc2=S.me[0]==='w'?[.55,.78,1]:[1,.45,.35];
  const T=TL,a=S.azA,b=S.azE,m=mix(a,b,.55);
  const am=a*1.05,X=[Math.cos(am),-Math.sin(am)],sd=Math.sign(S.u[0]*X[0]+S.u[1]*X[1])||1;S.sd=sd;S.yawH=nearA(am+sd*.92-Math.PI/2,S.yaw0);S.yaw1=nearA(S.yaw1,S.yawH);
  S.emb=[];S.cam={az:curve([[0,0,0],[.12,0,0],[.78,a*.92],[1.0,a],[1.35,a*1.05],[1.85,a*1.05-sd*.16],[2.05,m],[T.hit-.06,b],[T.back-.1,b+to*.34],[T.end-.22,0,0]]),
    el:curve([[0,1.5708,0],[.10,1.54],[.74,.33],[1.0,.17],[1.30,.06],[1.80,.13],[2.08,.46],[T.hit-.05,.33],[T.hit+.25,.25],[T.back-.1,.21],[T.end-.22,1.5708,0]]),
    ld:curve([[0,Math.log(21),0],[.12,Math.log(20)],[.78,Math.log(6.2)],[1.0,Math.log(5.2)],[1.32,Math.log(5.4)],[1.8,Math.log(4.2)],[2.12,Math.log(5.6)],[T.hit,Math.log(6.2)],[T.back-.1,Math.log(6.6)],[T.end-.22,Math.log(21),0]]),
    n:n0=>curve([[0,Math.log(n0),0],[.10,Math.log(n0*.99)],[.76,Math.log(3.7)],[1.0,Math.log(2.6)],[1.20,Math.log(3.1)],[1.78,Math.log(1.62)],[2.10,Math.log(3.3)],[2.30,Math.log(5.6)],[T.hit-.02,Math.log(4.6)],[T.hit+.3,Math.log(3.9)],[T.back-.1,Math.log(3.35)],[T.end-.22,Math.log(n0),0]]),
    hero:curve([[0,0,0],[.10,0,0],[.70,1],[2.30,1],[T.hit,.0,0]]),end:curve([[2.27,0,0],[T.hit,1,0],[T.back-.12,1,0],[T.end-.24,0,0]]),
    roll:curve([[0,0,0],[.75,-.05],[1.0,-.02],[1.4,.10],[2.0,-.05],[T.hit,.0],[T.back,.03],[T.end-.2,0,0]]),off:curve([[0,1,0],[.12,1,0],[.75,0,0],[T.back-.1,0,0],[T.end-.22,1,0]])};}
/* where the knight is */
function hero(t){const{f,g,u,v}=S,h=TL.hit;let k=clamp(kC(t));if(t<=TL.up)k=0;if(t>=h)k=1;const A=ss(k/.66),B=ss((k-.38)/.62),a=t-h;
  let y=5.0*4*k*(1-k)*(1-.12*k);const x=f[0]+u[0]*A+v[0]*B,z=f[1]+u[1]*A+v[1]*B;
  const crouch=t<TL.up?sm(t,.62,.94)*(1-sm(t,.955,TL.up)*1.5):0;let sy=1-.24*crouch,sx=1+.10*crouch;
  if(t>=TL.up&&t<TL.up+.35){const w=Math.sin(seg(t,TL.up,TL.up+.35)*Math.PI);sy+=.16*w;sx-=.07*w;}
  if(t>h-.2&&a<0){const w=sm(t,h-.2,h-.03);sy+=.10*w;sx-=.05*w;}if(a>=0){const w=Math.exp(-Math.max(0,a-.05)*8)*Math.cos(Math.max(0,a-.05)*24);sy-=.26*w;sx+=.12*w;}
  let bx=x,bz=z;if(S.drag&&t<.62){/* it was dropped on its square by hand: it steps back to take a run */const w=1-sm(t,.12,.60);bx+=(g[0]-f[0])*w;bz+=(g[1]-f[1])*w;y+=.45*Math.sin(w*Math.PI);}
  const yaw=mix(mix(S.yaw0,S.yawH-S.sd*.16*(seg(t,1.2,2.0)-.5)*2,sm(t,.98,1.34)),S.yaw1,sm(t,1.92,h-.03)),turn=mix(S.yawR,yaw,sm(t,.2,.62)),big=1+.12*sm(t,TL.up,1.3)*(1-sm(t,2.1,h));
  if(t<TL.up)y+=tileY(f,t);if(a>0)y+=tileY(g,t);
  /* while it gathers strength it trembles */const j=t<TL.up?crouch*.012:0,sp=spinC(t);
  const M=M34.of(M34.T(bx+j*Math.sin(t*160),y,bz+j*Math.cos(t*143)),M34.RY(turn),M34.T(0,.62*big,0),M34.RZ(sp),M34.RX(Math.sin(k*Math.PI)*.22),M34.T(0,-.62*big,0),M34.S(sx*big,sy*big,sx*big));
  return{M,p:[bx,y,bz],k,yaw:turn,sp};}
/* the squares move like water: how high is one, at the instant t */
function tileY(s,t){let y=0;const wv=(c,a,A,sp,dc)=>{if(a<=0)return;const D=Math.hypot(s[0]-c[0],s[1]-c[1]),w=a*sp-D;if(w>0)y+=A*Math.exp(-D*.30)*Math.exp(-w*dc)*Math.sin(w*2.5);};
  wv(S.f,t-TL.up,-.17,8,.9);const a=sim(t-TL.hit),cr=1-sm(t,TL.back-.05,TL.end-.35);if(t>TL.hit){wv(S.g,a,-.42,8.5,.75);const D=Math.hypot(s[0]-S.g[0],s[1]-S.g[1]);y-=.17*Math.exp(-D*D*.75)*ss(a/.05);}
  if(t>TB){const D=Math.hypot(s[0]-S.k[0],s[1]-S.k[1]);wv(S.k,sim(t-TL.hit)-sim(TB-TL.hit),-.24,8,.9);y-=.06*Math.exp(-D*D)*sm(t,TB,TB+.1);}
  return y*cr;}
const TB=TL.hit+.80;/* the king bursts */
const onBoard=(x,z)=>Math.abs(x)<4&&Math.abs(z)<4;
/* a thrown thing: it falls, bounces twice and stays; over the edge it keeps falling */
function toss(p,v,a,g=9.5){let y=p[1]+v[1]*a-g/2*a*a,x=p[0]+v[0]*a,z=p[2]+v[2]*a;const t1=(v[1]+Math.sqrt(v[1]*v[1]+2*g*Math.max(0,p[1]-.05)))/g;let rot=1;
  if(a>t1){const X=p[0]+v[0]*t1,Z=p[2]+v[2]*t1;if(onBoard(X,Z)){let b=a-t1,vy=(g*t1-v[1])*.38,T=2*vy/g,q=.55;x=X+v[0]*q*Math.min(b,T);z=Z+v[2]*q*Math.min(b,T);y=.05+Math.max(0,vy*b-g/2*b*b);if(b>T){const c=Math.min(b-T,.5);x+=v[0]*.25*(c-c*c);z+=v[2]*.25*(c-c*c);y=.05;}rot=(t1+Math.min(b,T)*.7+Math.min(Math.max(0,b-T),.3)*.3)/Math.max(a,.001);if(!onBoard(x,z))y=.05-g/2*Math.max(0,b-T)**2;}}
  return{p:[x,y,z],r:rot*a};}
const COL={gold:[1,.60,.22],hot:[1,.86,.62],red:[1,.10,.07],smoke:[.075,.08,.10]};
let W=1,H=1,q=40,OX=0,OY=0;/* the page: size, side of a square, how far the board is from the middle */
function cameraAt(t){const C=S.cam,m=Math.min(W,H*.84),n0=m/q,h=hero(Math.min(t,TL.hit)),w1=C.hero(t),w2=C.end(t);if(!S.nC||S.n0!==n0){S.nC=C.n(n0);S.n0=n0;}
  const pw=1+(W/H<.8?.15:0)*clamp(w1+w2),D=Math.exp(C.ld(t)),s=m/Math.exp(S.nC(t)*1)/pw,k=clamp(h.k*3)*(1-sm(t,2.0,TL.hit));
  let T=[0,0,0];const A=[h.p[0],h.p[1]+mix(.72,.60,k)+.12*sm(t,1.3,1.75)*(1-sm(t,1.95,2.15)),h.p[2]],B=[S.mid[0],.62,S.mid[1]];const tot=Math.max(w1,w2);T=V3.mix([0,0,0],V3.mix(A,B,tot>0?w2/Math.max(1e-4,w1*(1-w2)+w2):0),clamp(w1+w2));
  const az=C.az(t),el=C.el(t),ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(az),ca=Math.cos(az);let X=[ca,0,-sa],Y=[-se*sa,ce,-se*ca];const Z=[-ce*sa,-se,-ce*ca];
  /* blows and rumble */
  let sh=0,r=C.roll(t);const a0=t-TL.up,a1=t-TL.hit,a2=t-TB;if(a0>0)sh+=.10*Math.exp(-a0*6);if(a1>0)sh+=.30*Math.exp(-a1*4.5);if(a2>0)sh+=.17*Math.exp(-a2*5);sh+=.010*sm(t,.6,.98)*(t<TL.up?1:0);
  const nx=Math.sin(t*71)+.6*Math.sin(t*113+1),ny=Math.cos(t*83)+.6*Math.sin(t*127+2);T=V3.add(V3.add(T,X,nx*sh*.5),Y,ny*sh*.5);r+=sh*.16*Math.sin(t*61);
  const cr=Math.cos(r),sr=Math.sin(r);[X,Y]=[V3.add(X.map(v=>v*cr),Y,sr),V3.add(Y.map(v=>v*cr),X,-sr)];
  const eye=V3.add(T,Z,-D),o=C.off(t);return{eye,X,Y,Z,F:s*D,W,H,cx:OX*o,cy:OY*o+(1-o)*H*(W/H<.8?.03:.02),T,D};}
const HOT=t=>sm(t,.30,.95)*(1-.55*sm(t,TL.hit+.5,TL.back))*(1-sm(t,TL.back,TL.end-.35))*(1+.5*Math.exp(-Math.abs(t-TL.hit)*7));
/* the cut: it goes through the king, from the side of the knight. In the space of the screen: its middle, its direction */
function cutAt(E3,c){const as=c.W/c.H,A=[as>1?as:1,as>1?1:1/as],P=v=>{const q=E3.fx.clip(v);return[q[0]/q[3]*.5*A[0],q[1]/q[3]*.5*A[1]];},a=P([S.g[0],.25,S.g[1]]),b=P([S.k[0],.86,S.k[1]]),dx=b[0]-a[0],sg=dx<0?-1:1,an=clamp(Math.atan2(b[1]-a[1],Math.abs(dx)),.30,.62);return{as:A,cut:[b[0],b[1],Math.cos(an)*sg,Math.sin(an)],c:[a[0]/A[0]+.5,a[1]/A[1]+.5]};}
/* a camera of its own for the drawings: it looks at p from the side az, el up; u = how much of the short side is one square */
function shotCam(p,az,el,D,u){const ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(az),ca=Math.cos(az),Z=[-ce*sa,-se,-ce*ca];return{eye:V3.add(p,Z,-D),X:[ca,0,-sa],Y:[-se*sa,ce,-se*ca],Z,F:Math.min(W,H)*u*D,W,H,cx:0,cy:0};}
const HEAD=[.10,.93,0];/* the middle of the head of the knight */
/* the drawing of the instant b after the hit, 0..1 inside each */
function inkAt(E3,b,to){const I=INKS[MODE];let i=0;while(i<2&&b>=I[i])b-=I[i++];const u=clamp(b/I[i]),dir=S.to<0?-1:1,yaw=dir>0?0:Math.PI,shot=MODE*3+i,blk=S.me[0]==='b'?1:0,n=v=>v*(1+.05*u);
  const Hd=(az,el,uu,ox,oy,tilt=0)=>{E3.camera({...shotCam([HEAD[0]*Math.cos(yaw),HEAD[1],0],az*dir,el,3.2,n(uu)),cx:ox*dir*Math.min(W,H),cy:oy*Math.min(W,H)});E3.put('H',M34.of(M34.T(0,HEAD[1],0),M34.RZ(tilt*dir),M34.T(0,-HEAD[1],0),M34.RY(yaw)),[blk,1,0,2]);},Kg=(uu,az=.4,el=.10)=>{E3.camera(shotCam([0,.86,0],az*dir,el,6,n(uu)));E3.put('K',M34.id(),[0,1,0,1]);};
  const s={shot,u,dir,seed:shot+1};
  if(shot===0)s.head=E.o(clamp(u*1.45));
  if(shot===1){Hd(.20,-.04,.72,.02,.03,-.06);Object.assign(s,{key:[-.30*dir,.62,.72]});}
  if(shot===2){Kg(.30);Object.assign(s,{key:[-.62*dir,.42,.66],off:.004+.040*E.o(u)});}
  if(shot===3){Hd(.80,-.16,1.22,-.03,.05,-.17);Object.assign(s,{key:[-.2*dir,.8,.6],hatch:1,line:1});}
  if(shot===4){Kg(.50,.5,-.08);Object.assign(s,{key:[-.8*dir,.35,.4],hatch:1,off:.015+.055*E.o(u)});}
  if(shot===5){const k=u*I[2];s.tx=[Math.max(1,W/H)*.485*(1+1.5*Math.exp(-k*34)-.02*Math.sin(k*90)*Math.exp(-k*16)+.10*k),0,0,0];}
  E3.ink(s,to);}
/* manga: a strip with the eye crosses the slow motion */
function strip(E3,t){const a=t-1.36,L=.78;if(a<0||a>L)return;const dir=S.to<0?-1:1,yaw=dir>0?0:Math.PI,k=E.o5(clamp(a/.16))*(1-E.i(clamp((a-L+.12)/.12))),pan=(a-.35)*.10*dir,e=[.208*.64*Math.cos(yaw),1.42*.64,0];
  E3.camera({...shotCam(e,.42*dir,.02,2.6,1.05),cx:(-.36*dir*(W>H?1:.60)+pan)*Math.min(W,H),cy:-.10*Math.min(W,H)});E3.put('H',M34.of(M34.T(0,e[1],0),M34.RZ(.20*dir),M34.T(0,-e[1],0),M34.RY(yaw)),[0,1,0,2]);
  E3.ink({shot:6,u:a,dir,seed:3,head:k,key:[-.5*dir,.8,.45],hatch:1,line:1,tx:[W>H?.40:.27,W>H?.36:.24,0,sm(a,.14,.22)]});}
function draw(E3,t){const real=t,b=real-TL.hit,gone_=b-HOLD();if(b>=0&&gone_<0){/* the drawings go at 30 a second, like the ones on paper: each stays for two frames */const q=Math.floor(b*30.001)/30,i=INKS[MODE],e=i.findIndex((_,k)=>b<i.slice(0,k+1).reduce((x,y)=>x+y)),f=i.slice(0,e).reduce((x,y)=>x+y,0),d=Math.max(q,f);if(S.ink===d&&!still)return;S.ink=d;inkAt(E3,d+1e-5);return;}if(gone_>=0&&gone_<BREAK&&S.snap!==MODE+1){S.snap=MODE+1;inkAt(E3,HOLD()-1e-4,'snap');}t=b<0?t:t-LATE();const c=E3.camera(cameraAt(t)),h=hero(t),{f,g,k}=S,hot=HOT(t),a=t-TL.hit,s=sim(a),aB=t-TB,sB=aB>0?s-sim(TB-TL.hit):0,back=t>TL.back-.12,acc=S.acc,T=TL;
  const L=sm(t,.02,.60)*(1-sm(t,T.end-.62,T.end-.14)),n=sm(t,.0,.50)*(1-sm(t,T.end-.55,T.end-.02));
  const R1=E.i(seg(t,.03,.80))*3+seg(t,.03,.80)*9.5,R2=seg(t,T.back-.1,T.end-.25)*11.5;
  const rev=p=>back?1-ss((R2-Math.hypot(p[0]-g[0],p[1]-g[1]))/1.5):ss((R1-Math.hypot(p[0]-f[0],p[1]-f[1]))/1.7);
  /* squares */
  for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=i-3.5,z=r-3.5,y=tileY([x,z],t),e=.1,gx=(tileY([x+e,z],t)-y)/e,gz=(tileY([x,z+e],t)-y)/e;let gl=0,up=0;
    S.path.forEach((p,j)=>{if(p[0]===x&&p[1]===z){const b=t-BEAT[j];if(b>0){gl=(1.15*Math.exp(-b*5)+.55)*(1-sm(t,j<3?1.15:T.hit-.02,j<3?1.7:T.hit));up=.09*Math.exp(-b*7)*Math.sin(Math.min(b*16,3.14));if(j===3&&t>1.3&&t<T.hit)gl+=.5+.5*Math.sin(t*22);}}});
    E3.put('tile',M34.of(M34.T(x,y+up-.26,z),M34.RZ(clamp(gx,-.35,.35)*.7),M34.RX(-clamp(gz,-.35,.35)*.7),M34.S(1+.0032*(1-L),1,1+.0032*(1-L))),[x,z,gl*L,0]);}
  /* what is between the camera and the scene steps aside */const RV=new Map();
  /* once the way back starts, who had stepped aside stays so: the flat board brings it back */const tf=T.back-.13,st=.2,ti=Math.min(t,tf)/st,ai=n=>{S.cf=S.cf||{};if(S.cf[n])return S.cf[n];const t=n*st,v=new Set(),c=cameraAt(t),h=hero(t),aims=[[h.p[0],h.p[1]+.65,h.p[2]]];if(t>T.hit-.2)aims.push([k[0],.8,k[1]],[S.mid[0],.7,S.mid[1]]);if(t>.45)for(const e of S.pos){const p=e[1];if(p[0]===k[0]&&p[1]===k[1])continue;for(const A of aims){const dir=V3.sub(A,c.eye),dl=V3.len(dir),du=V3.norm(dir),w=V3.sub([p[0],.55,p[1]],c.eye),al=V3.dot(w,du),r=V3.sub(w,du.map(v=>v*al));if(al<dl-.55&&Math.hypot(V3.dot(r,c.X),V3.dot(r,c.Y)*.55)<.72)v.add(e);}}return S.cf[n]=v;},A0=ai(Math.floor(ti)),A1=ai(Math.floor(ti)+1),gk=ti%1;
  S.pos.sort((a,b)=>(a[1][0]-b[1][0])*c.Z[0]+(a[1][1]-b[1][1])*c.Z[2]);/* the nearest first: what is hidden is not painted */
  for(const e0 of S.pos){const[pc,p]=e0;const isK=p[0]===k[0]&&p[1]===k[1];if(isK&&t>TB&&!back)continue;if(isK&&back)continue;
    let rv=rev(p),gone=0,y=tileY(p,t),M=M34.id(),tilt=0;const Dg=Math.hypot(p[0]-g[0],p[1]-g[1]),Df=Math.hypot(p[0]-f[0],p[1]-f[1]);
    if(!isK)gone=A0.has(e0)?(A1.has(e0)?1:1-gk):A1.has(e0)?gk:0;RV.set(p,rv*(1-gone));if(rv<=.01||gone>.995)continue;if(gone<.005)gone=0;
    const hop=(b,D,A)=>{const w=(b-D*.055)/(.42);if(w>0&&w<1){const u=Math.sin(w*Math.PI);y+=u*A*Math.exp(-D*.26);tilt+=Math.sin(w*6.283)*.34*A*Math.exp(-D*.22);}};hop(t-T.up,Df,.22);if(a>0)hop(s,Dg,.75);if(sB>0)hop(sB,Math.hypot(p[0]-k[0],p[1]-k[1]),.45);
    const N=pc[1]==='N',ya=N?(pc[0]===S.me[0]?1.5708:-1.5708)+(S.flip?0:0)*1:0,ax=V3.norm([p[1]-g[1]||.01,0,-(p[0]-g[0])]);
    let ex=0,fl=0;if(isK&&a>0){/* it leans back, cracks and swells until it bursts */const b=clamp(a/.8);tilt+=.10*ss(b*3)+.05*b;ex=b*b*.10;y+=.02*b;fl=1;}
    M=M34.of(M34.T(p[0]+(isK&&a>0?Math.sin(t*170)*.012*clamp(a):0),y,p[1]),M34.RA(ax,tilt),M34.RY(ya),M34.S(1+ex,1+ex*.5,1+ex));E3.put(pc[1],M,[pc[0]==='b'?1:0,rv,isK?clamp(a/.75):gone,isK?1:0]);}
  if(S.cap&&t<T.hit){const p=S.cap[1],rv=rev(p);if(rv>.01)E3.put(S.cap[0][1],M34.T(p[0],tileY(p,t),p[1]),[S.cap[0][0]==='b'?1:0,rv,0,0]);}
  {const rv=t<1?rev([h.p[0],h.p[2]]):back?rev(g):1;if(rv>.005)E3.put('H',h.M,[S.me[0]==='b'?1:0,rv,hot,2]);}
  /* pieces of what breaks */
  const bits=(sd,n,p,hgt,rad,a,blk,pow,dirv,ht=0)=>{if(a<=0||back&&a>3)return;const fade=1-sm(t,T.back-.1,T.back+.35);if(fade<=0)return;seedN=sd;for(let i=0;i<n;i++){const an=rnd()*6.283,y0=rnd()*hgt,r0=rad*(.4+.6*rnd()),sp=(.8+rnd()*2.6)*pow,vy=(1.0+rnd()*4.2)*pow*(.5+y0*.6),z0=(.055+rnd()*rnd()*.17)*(hgt>1?1.15:1),w=[rnd()*2-1,rnd()*2-1,rnd()*2-1],ws=4+rnd()*14;const v=[Math.cos(an)*sp+dirv[0],vy,Math.sin(an)*sp+dirv[1]],o=toss([p[0]+Math.cos(an)*r0,y0+.06,p[1]+Math.sin(an)*r0],v,a);if(o.p[1]<-6)continue;E3.put('shard',M34.of(M34.T(...o.p),M34.RA(V3.norm(w),ws*o.r+i),M34.S(z0*fade*(.7+rnd()*.9),z0*fade*(.5+rnd()*1.1),z0*fade)),[blk,1,ht,ht>.01?1:0]);}};
  if(a>0){const dk=[-(k[0]-g[0])*.0,0];if(S.cap)bits(311,38,S.cap[1],.8,.26,s,S.cap[0][0]==='b'?1:0,1.25,dk);bits(77,26,g,.05,.45,s,1,1.0,[0,0]);}
  if(sB>0){const e=V3.norm([k[0]-g[0],0,k[1]-g[1]]);bits(929,70,k,1.45,.24,sB,S.me[0]==='w'?1:0,1.15,[e[0]*.9,e[2]*.9],.95*Math.exp(-sB*2));
    /* only its crown is left, turning until it rests */
    const fd=back?rev(k):1;if(fd>.02){const u=sB,o=toss([k[0],1.15,k[1]],[-e[0]*.25,1.9,-e[2]*.25],u,11),r=o.r*7.5,ly=ss(u/.75);E3.put('crown',M34.of(M34.T(o.p[0],o.p[1]+.10*ly,o.p[2]),M34.RY(r*.8),M34.RZ(ly*1.72+(1-ly)*r*.6),M34.T(0,-.18,0)),[S.me[0]==='w'?1:0,fd,0,0]);}}
  /* lights */
  const hp=[h.p[0],h.p[1]+.7,h.p[2]],l1=t<T.hit?Math.exp(-Math.max(0,t-T.up)*5)*(t>T.up?1:0):0,az=S.cam.az(t),hb=a>0?Math.exp(-s*3.2):0,kb=sB>0?Math.exp(-sB*3.5):0,kc=a>0&&aB<0?clamp(a/.8):0,air=clamp(h.k*4)*(1-sm(t,2.2,T.hit));
  const spotX=t<T.hit?mix(h.p[0],S.mid[0],sm(t,2.1,T.hit)):S.mid[0],spotZ=t<T.hit?mix(h.p[2],S.mid[1],sm(t,2.1,T.hit)):S.mid[1];
  const pt=[{p:V3.add(hp,[0,-.2,0]),k:.9,c:acc.map(v=>v*hot*(.9+1.2*l1))},{p:t<T.hit?[f[0],.5,f[1]]:[g[0],.75,g[1]],k:.35,c:t<T.hit?S.acc2.map(v=>v*9*l1):COL.gold.map(v=>v*(11*hb+.42*sm(a,0,.1)*(1-sm(t,T.back-.3,T.back+.2))))},{p:[k[0],.8,k[1]],k:.45,c:COL.red.map(v=>v*(9*kb+2.4*kc*kc))}];
  const pulse=(x,w)=>Math.exp(-((x/w)**2)),diveK=sm(t,2.14,T.hit)*(a<0?1:0),end=a>0?Math.exp(-a*5):0;
  /* what flies past or explodes can be drawn with fewer pixels */const fast=t>2.06&&t<T.hit||a>0&&a<.60||aB>0&&aB<.40;
  E3.frame({fast,cel:MODE===1,lines:MODE===1?Math.max(.9*pulse(t-T.up-.10,.13),a<0?diveK:0):0,t,L,n,a:back?'empty':'start',b:back?'end':'empty',key:V3.norm([Math.sin(az-.9)*.75,1.05,Math.cos(az-.9)*.75]),sky:V3.mix(V3.mix(acc,[1,.40,.12],.85*sm(a,0,.15)),[1,.12,.09],aB>-.35?.8*sm(aB,-.35,.05):0).map(v=>v*(1-.25*sm(a,.3,.9))),keyC:[1.9,1.72,1.48].map(v=>v*(1-.38*air)*(1-.52*sm(a,0,.25)*(1-sm(t,T.back-.1,T.back+.4)))),rim:[Math.sin(az+2.7)*.95,.42,Math.cos(az+2.7)*.95],rimC:acc.map((v,i)=>(v*.75+.30)*(1.5+2.6*air)),acc,amb:.60-.36*air-.22*sm(a,0,.2)*(1-sm(t,T.back-.1,T.back+.4)),pt,
    spot:[spotX,spotZ,mix(60,mix(13,9,air),sm(t,.1,.8)*(1-sm(t,T.back,T.end-.3)))],shC:[0,0,0],shR:6,
    wave:back?[g[0],g[1],R2,(1-seg(t,T.end-.6,T.end-.25))]:[f[0],f[1],R1,(1-seg(t,.62,.82))],hit:[g[0],g[1],E.o(clamp(s/.12))*3.1],crack:a>0?(.55+1.3*Math.exp(-s*3))*(1-sm(t,T.back-.35,T.back+.25)):0,ring:a>0?Math.exp(-s*4)*1.3+(0):l1*1.0,ringR:a>0?s*8.5:(t-T.up)*8,
    king:[k[0],k[1],back?R2>Math.hypot(k[0]-g[0],k[1]-g[1])?0:.7*(1-sm(t,T.back,T.end-.5)):a>0?.35*kc+1.6*kb+(aB>0?.7:0):0],
    glow:hp,ray:air*.9+.5*sm(t,.5,1)*(t<T.up?1:0)+hb*.8,focus:t<T.hit-.02?hp:sB>0&&aB<.5?[k[0],.8,k[1]]:[g[0],.3,g[1]],
    radial:.10*pulse(t-T.up-.09,.10)+(a<0?.07*diveK*diveK:0)+(a>.05?.13*Math.exp(-(a-.05)*15):0)+(aB>0?.18*Math.exp(-aB*11):0),chroma:.0008*pulse(t-T.up-.05,.12)+.0003*diveK+(a>.05?.0016*Math.exp(-(a-.05)*9):0)+(aB>0?.004*Math.exp(-aB*7):0),
    flash:(a>.05?.55*Math.exp(-(a-.05)*22):0)+(aB>0?.32*Math.exp(-aB*16):0)+.35*l1*l1,...(()=>{const e=a>0?a-.05:9;if(e>.6)return{cut:[0,0,1,0],off:0,gash:0};return{cut:cutAt(E3,c).cut,off:.062*Math.exp(-e*15),gash:1.25*Math.exp(-e*7)*(1-seg(e,.4,.6))};})(),shock:a>.05&&a<.75?[(a-.05)*1.9,.030*(1-seg(a,.05,.75)),260]:aB>0&&aB<.5?[aB*1.7,.018*(1-aB/.5),320]:[0,0,1],
    under(fx){/* soft shadows where things touch the board */
      const ao=(x,z,r,al)=>{if(al>.01)fx.floor(x,tileY([x,z],t)+.006,z,r,[0,0,0],al*L,2);};for(const[pc,p]of S.pos){if(p[0]===k[0]&&p[1]===k[1]&&(aB>0))continue;ao(p[0],p[1],.56,.62*(RV.get(p)??0));}if(S.cap&&a<0)ao(...S.cap[1],.56,.6*rev(S.cap[1]));ao(h.p[0],h.p[2],.66+h.p[1]*.12,.7*(t<1?rev(f):back?rev(g):1)*Math.exp(-h.p[1]*.55));},
    over(fx){const z=(v,k)=>V3.mix(v,c.eye,k),fade=1-sm(t,T.back-.2,T.back+.35);
      /* strength gathers */
      if(t>.42&&t<T.up){seedN=5;for(let i=0;i<some(54);i++){const st=.40+rnd()*.42,L=.22+rnd()*.16,an=rnd()*6.283,r=1.0+rnd()*1.6,y=rnd()*1.9,u=(t-st)/L;if(u<0||u>1)continue;const at=u=>{const e=1-u*u,A=an+u*1.6;return[f[0]+Math.cos(A)*r*e,.45+(y-.45)*e,f[1]+Math.sin(A)*r*e];};fx.streak(at(u),at(Math.max(0,u-.16)),.016,S.acc2,3.2*Math.sin(u*3.14));}}
      const Tr=[];if(t>T.up-.02&&a<.55){const len=.16+.34*air;for(let i=0;i<26;i++)Tr.push(hero(Math.max(T.up-.05,Math.min(t,T.hit)-i/25*len)).M);}
      /* the eyes: a glint before it leaps, then two lines of light in the air */
      const ey=s=>[.208*.64,1.45*.64,s*.150*.64],eg=pulse(t-.84,.09)*1.1+hot*.30;for(const sd of[1,-1]){const e=M34.ap(h.M,ey(sd)),nn=V3.sub(M34.ap(h.M,[.2*.64,1.45*.64,sd]),M34.ap(h.M,[.2*.64,1.45*.64,0])),vis=ss(V3.dot(V3.norm(nn),V3.norm(V3.sub(c.eye,e)))*2.2+.15);if(t<T.back){fx.glow(z(e,.02),.17+.12*pulse(t-.84,.09),acc,2.0*eg*vis);fx.streak(z(V3.add(e,c.X,.9*eg),.025),z(V3.add(e,c.X,-.9*eg),.025),.013,S.acc2,3.4*pulse(t-.84,.08)*vis);}
        if(Tr.length&&a<.55){const P=Tr.map(M=>M34.ap(M,ey(sd)));fx.ribbon(P,u=>.030*(1-u*.7),acc,u=>5*(1-u)**1.5*(a>0?Math.exp(-a*9):1)*(.25+.75*vis));}}
      /* its wake */
      if(t>T.up&&a<.35){for(const[o,w,b]of[[[-.05,.05,0],.17,.85],[[-.42,.9,0],.055,1.5],[[-.36,.55,0],.05,1.3],[[-.30,1.22,0],.045,1.3]]){const P=Tr.slice(0,18).map(M=>M34.ap(M,o));fx.ribbon(P,u=>w*(1-u*.55),acc,u=>b*(1-u)**2*(a>0?Math.exp(-a*12):1)*(.55+.6*Math.max(l1,diveK)));}
        /* embers off the mane */
        seedN=17;for(let i=0;i<some(120);i++){const tb=mix(T.up-.05,T.hit,i/some(120))+rnd()*.02,L=.35+rnd()*.55,b=t-tb,r=[rnd()-.5,rnd()-.2,rnd()-.5],yy=.5+rnd()*.8;if(b<0||b>L||tb>t)continue;const p0=M34.ap(S.emb[i]||(S.emb[i]=hero(tb).M),[-.40-.1*r[0],yy,r[2]*.2]),u=b/L,p=[p0[0]+r[0]*b*1.3,p0[1]+r[1]*b*1.1-.3*b*b,p0[2]+r[2]*b*1.3],p2=[p[0]-r[0]*.05,p[1]-r[1]*.05,p[2]-r[2]*.05];fx.streak(p,p2,.014*(1-u*.5),i%4?acc:S.acc2,4.5*(1-u)*(.6+.4*Math.sin(t*50+i)));}}
      /* floating dust, near and far: it gives depth to the slow motion */
      const dz=sm(t,.6,1.2)*fade;if(dz>.01){seedN=23;for(let i=0;i<some(90);i++){const p=[(rnd()-.5)*9,rnd()*7-.2,(rnd()-.5)*9],sp=.05+rnd()*.12,r=.008+rnd()*.018;fx.glow([p[0]+Math.sin(t*.7+i)*.12,p[1]+t*sp,p[2]+Math.cos(t*.6+i*2)*.12],r*1.7,i%3?acc:COL.hot,.9*dz*(.5+.5*Math.sin(t*2.2+i*1.7)));}}
      /* the leap */
      const b0=t-T.up;if(b0>0&&b0<1.2){fx.glow([f[0],.3,f[1]],1.5+b0*3,S.acc2,.9*Math.exp(-b0*9));seedN=41;for(let i=0;i<some(80);i++){const an=rnd()*6.283,sp=1.5+rnd()*5,vy=1.5+rnd()*6,L=.25+rnd()*.55;if(b0>L)continue;const at=b=>toss([f[0]+Math.cos(an)*.35,.06,f[1]+Math.sin(an)*.35],[Math.cos(an)*sp,vy,Math.sin(an)*sp],b).p;fx.streak(at(b0),at(Math.max(0,b0-.035)),.017,i%3?acc:S.acc2,4*(1-b0/L));}
        seedN=43;for(let i=0;i<10;i++){const an=i/10*6.283+rnd()*.3,k=E.o(clamp(b0/.9)),r=.45+k*(1.2+rnd()*.6);fx.glow([f[0]+Math.cos(an)*r,.12+k*.35,f[1]+Math.sin(an)*r],.32+k*.5,[.07,.09,.15],.42*(1-seg(b0,.1,1.1)),1);}}
      /* the fall: the air tears */
      if(diveK>0&&a<0){seedN=61;const v=V3.sub(hero(t+.012).p,h.p),vn=V3.norm(v);for(let i=0;i<some(46);i++){const an=rnd()*6.283,r=.55+rnd()*2.4,ph=(rnd()+t*3.2)%1,p=V3.add(V3.add(V3.add(hp,c.X,Math.cos(an)*r),c.Z,Math.sin(an)*r*.8),vn,-2.6+ph*4);fx.streak(p,V3.add(p,vn,-1.5*diveK),.010,i%3?S.acc2:COL.hot,1.7*diveK*Math.sin(ph*3.14));}
        fx.glow([g[0],.02,g[1]],.8*diveK+.2,COL.gold,1.1*diveK*diveK);}
      /* the hit */
      if(a>.0&&a<2){const G=[g[0],.25,g[1]];fx.glow(G,1.5+s*4,COL.gold,1.7*Math.exp(-s*12));fx.glow(G,.8,COL.hot,3*Math.exp(-s*18));
        /* a column of light */if(a<.5){const u=Math.exp(-a*12);fx.ribbon([[g[0],-.1,g[1]],[g[0],3,g[1]],[g[0],7,g[1]],[g[0],13,g[1]]],()=>.55*u+.04,COL.hot,x=>2.6*u*(1-x));}
        seedN=83;for(let i=0;i<some(190);i++){const an=rnd()*6.283,sp=1.5+rnd()*rnd()*9,vy=.8+rnd()*8,L=.30+rnd()*.95,w=.011+rnd()*.016;if(s>L)continue;const V=[Math.cos(an)*sp,vy,Math.sin(an)*sp],at=b=>toss([g[0]+Math.cos(an)*.4,.06,g[1]+Math.sin(an)*.4],V,b).p,u=s/L;fx.streak(at(s),at(Math.max(0,s-.030)),w,u<.25?COL.hot:i%5?COL.gold:acc,6*(1-u)**1.3);}
        seedN=89;for(let i=0;i<18;i++){const an=i/18*6.283+rnd()*.4,k=E.o(clamp(s/1.0)),r=.5+k*(1.5+rnd()*1.3),y=.12+k*(.25+rnd()*.5);fx.glow([g[0]+Math.cos(an)*r,y,g[1]+Math.sin(an)*r],.35+k*.75,[.115,.095,.085],.50*Math.min(1,s*14)*(1-seg(s,.15,1.15))*fade,1);}}
      /* the king: red light through the cracks, and out it goes */
      if(kc>0){fx.glow(z([k[0],.75,k[1]],.05),.95,COL.red,.38*kc*kc*(1+.3*Math.sin(t*60)));}
      if(sB>0){const G=[k[0],.75,k[1]];fx.glow(G,1.4+sB*3,COL.red,1.9*Math.exp(-sB*8));fx.glow(G,.6,COL.hot,3*Math.exp(-sB*18));seedN=101;for(let i=0;i<some(130);i++){const an=rnd()*6.283,sp=1+rnd()*5.5,vy=-1+rnd()*7,y0=rnd()*1.4,L=.3+rnd()*.8;if(sB>L)continue;const V=[Math.cos(an)*sp,vy,Math.sin(an)*sp],at=b=>toss([k[0],y0+.08,k[1]],V,b).p,u=sB/L;fx.streak(at(sB),at(Math.max(0,sB-.032)),.015,u<.2?COL.hot:i%3?COL.red:COL.gold,5.5*(1-u)**1.3);}
        seedN=107;for(let i=0;i<8;i++){const an=rnd()*6.283,k2=E.o(clamp(sB/1.1)),r=k2*(.5+rnd()*.9);fx.glow([k[0]+Math.cos(an)*r,.4+k2*(.3+rnd()*1.1),k[1]+Math.sin(an)*r],.35+k2*.65,[.09,.05,.05],.55*Math.min(1,sB*14)*(1-seg(sB,.2,1.2))*fade,1);}}
      /* what still burns */
      if(a>.3){seedN=131;for(let i=0;i<some(60);i++){const an=rnd()*6.283,r=rnd()*2.6,sp=.35+rnd()*.7,ph=(rnd()+t*sp*.45)%1;fx.glow([g[0]+Math.cos(an)*r+Math.sin(t*2+i)*.1,ph*2.2,g[1]+Math.sin(an)*r],.022*(1.2-ph),i%4?COL.gold:acc,2.4*Math.sin(ph*3.14)*sm(a,.3,.8)*fade);}}
      /* the edge of the wave throws sparks */
      const wv=(C,R,k)=>{if(k<=0)return;seedN=151;for(let i=0;i<some(56);i++){const an=i/some(56)*6.283+rnd()*.1,x=C[0]+Math.cos(an)*R,zz=C[1]+Math.sin(an)*R,y=rnd()*.55;if(onBoard(x,zz)&&R>.2)fx.streak([x,y+.25*rnd(),zz],[x,y*.4,zz],.011,S.acc2,2.2*k*rnd());}};wv(f,R1,back?0:(1-seg(t,.6,.8))*seg(t,.03,.12));if(back)wv(g,R2,1-seg(t,T.end-.6,T.end-.3));}});
  /* on top of everything */
  if(MODE===1)strip(E3,real);
  if(gone_>=0&&gone_<BREAK)E3.shatter([.5,.5],Math.max(0,gone_),BREAK);
  if(MODE===1&&gone_>.06&&gone_<.95){const k=gone_-.06,dir=S.to<0?-1:1,w=W>H;E3.ink({shot:7,u:k,dir,tx:[(w?-.46:-.16)*dir,w?.24:.62,(w?.36:.36)*(1+.7*Math.exp(-k*30)+.012*Math.sin(k*140)*Math.exp(-k*5)),1-sm(k,.72,.89)]});}}
