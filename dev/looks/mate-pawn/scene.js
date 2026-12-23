/* Mate with the pawn. Everything is worked out from the time t, so any instant can be drawn alone.
   0 the board wakes up · .16 the army rises and rushes INTO the pawn · .98 it darts to its square · 1.10 it brakes and coils in front of the king · 1.36 backflip: the sole comes up from the floor, and just before
   the chin time stretches · 1.80 the blow: the scene itself, almost stopped, inked over; at .30 the force gets through · 2.42 time is let go: the king shoots up, the pawn ends its flip · 2.78 the king bursts in the air ·
   3.64 its crown lands on the pawn · 4.20 back to the flat board. */
const TL={up:.98,ram:1.045,go:1.14,kick:1.36,hit:1.80,ink:2.42,burst:2.78,down:2.92,land:3.64,back:4.20,end:5.25};
/* the time inside the explosion: it bursts, hangs in the air and goes on */
const simC=curve([[0,0,2.2],[.14,.27,1.1],[.38,.41,.30],[.70,.56,.60],[1.08,.95,1.05],[2.6,2.55,1.05]]),sim=a=>a<=0?0:a<2.6?simC(a):2.55+(a-2.6)*1.05;
/* the dash: k how much of the square, l how it leans (degrees). The kick: kR its turn, back over its head; kK how much of the way to the chin. lt = the time of what it throws up */
const stepK=curve([[TL.up,0,3],[1.06,.72],[TL.go,1,0]]),stepL=curve([[.50,0,0],[.88,-12,0],[TL.up,8,300],[1.04,27],[1.10,8],[1.17,-15],[1.27,0,0]]),
  kR=curve([[1.16,0,0],[1.33,27,0],[TL.kick,18],[1.50,-84],[1.70,-107],[TL.hit,-124,-420],[TL.hit+.05,-128],[TL.ink,-132,-90],[TL.ink+.05,-160],[TL.down-.05,-344],[TL.down,-360,-200]]),kK=curve([[TL.kick,0,.5],[1.50,.60],[1.70,.84],[TL.hit,1,3.5]]),
  lt=curve([[TL.kick,0,1.4],[1.50,.17],[1.70,.23],[TL.hit,.30]]),ip=curve([[0,0,16],[.05,.40],[.29,.52],[.335,.88],[.50,.95],[.62,1]]);
/* 1 = all the sparks and stones; less on a slow processor */let THIN=1;const few=a=>THIN<1?a.filter((_,i)=>(i*.618)%1<THIN):a;
let S=null;/* f,g,k squares [x,z]; me; pos [[piece,[x,z]]]; cap; the rest is worked out in plan() */
const near=(a,b)=>{while(a-b>Math.PI)a-=2*Math.PI;while(b-a>Math.PI)a+=2*Math.PI;return a;},ln=Math.log;
const onBoard=(x,z)=>Math.abs(x)<4&&Math.abs(z)<4,pulse=(x,w)=>Math.exp(-((x/w)**2));
let W=1,H=1,q=40,OX=0,OY=0;/* the page: size, side of a square, how far the board is from the middle */
function plan(){const{f,g,k}=S,fz=Math.sign(g[1]-f[1])||-1,ks=S.ks=Math.sign(k[0]-g[0])||1;S.F=[0,fz];const D=S.Dk=Math.hypot(k[0]-g[0],k[1]-g[1]);S.dg=[(k[0]-g[0])/D,(k[1]-g[1])/D];
  const w=S.me[0]==='w';S.kc=S.kp[0]==='b'?1:0;S.acc=w?[.36,.30,1.0]:[1.0,.11,.20];S.lite=w?[.74,.72,1]:[1,.62,.58];S.hot=[1,.50,.13];S.gold=[1,.80,.46];S.cool=w?[.10,.22,.62]:[.40,.10,.34];S.rim=w?[.55,.58,1.15]:[1.0,.50,.62];
  const ab=fz<0?0:Math.PI,sg=S.sg=ks*Math.cos(ab),A=a=>near(ab-sg*a,0),T=TL,z=T.end-.14;S.az0=ab;
  /* the camera goes round it in one single movement, from behind to its side, and there it waits for the blow: low, close and wide */
  const dg=S.dg,cs=[1,-1].map(s=>near(Math.atan2(s*dg[1]*.98+dg[0]*.20,-s*dg[0]*.98+dg[1]*.20),ab-sg*.9)).sort((a,b)=>Math.abs(a-(ab-sg*.9))-Math.abs(b-(ab-sg*.9))),aS=cs[0],aE=aS+.26*Math.sign(near(Math.atan2(dg[0],dg[1]),aS)-aS),h=T.hit,j=T.ink,l=T.land;
  S.kC=[k[0]-dg[0]*.18,1.20,k[1]-dg[1]*.18];{const o=sole(0),f=sole(1);S.mv=P=>V3.add(S.iT,V3.sub(sole(P),o),.92);S.jT=V3.add([k[0]-dg[0]*.24,1.17,k[1]-dg[1]*.24],V3.sub(f,o),.92);}S.d3=V3.norm([dg[0]*.66,.75,dg[1]*.66]);S.iT=[k[0]-dg[0]*.24,1.17,k[1]-dg[1]*.24];S.bs=[k[0]+dg[0]*.75,3.05,k[1]+dg[1]*.75];
  S.camA={az:curve([[0,0,0],[.10,0,0],[.78,ab-sg*.42],[T.up,ab-sg*.48],[T.kick,mix(ab-sg*.48,aS,.80)],[h,aS],[j,aE]]),el:curve([[0,1.5708,0],[.08,1.545],[.76,.10],[T.up,.07],[1.30,.02],[1.55,-.10],[h,-.15],[h+.07,-.24],[j,-.31]]),
    ld:curve([[0,ln(21),0],[.10,ln(20)],[.74,ln(3.0)],[T.up,ln(2.6)],[1.25,ln(2.9)],[1.52,ln(2.6)],[h,ln(2.3)],[h+.06,ln(1.85)],[j,ln(1.70)]]),n:n0=>curve([[0,ln(n0),0],[.08,ln(n0*.99)],[.74,ln(2.6)],[T.up,ln(2.05)],[1.16,ln(2.75)],[T.kick,ln(2.45)],[1.52,ln(2.65)],[h,ln(2.35)],[h+.05,ln(1.68)],[h+.29,ln(1.60)],[h+.34,ln(1.80)],[j,ln(1.68)]]),
    fo:curve([[0,0,0],[.08,0,0],[.68,1,0]]),lead:curve([[.3,0,0],[.76,.80],[T.up,.60],[1.2,.0,0]]),y:curve([[0,0,0],[.70,.10],[T.up,.08],[T.hit,.0]]),roll:curve([[0,0,0],[.60,-.05],[T.up,.04],[1.25,-.05],[1.52,.10],[h,.05],[h+.05,-.13],[h+.30,-.10],[h+.34,-.19],[j,-.21]])};
  const z0=ab-sg*.46;
  S.camD={az:curve([[j,aE],[j+.45,mix(aE,ab-sg*.62,.30)],[l,ab-sg*.62],[T.back-.02,z0],[z,0,0]]),el:curve([[j,-.31],[j+.28,-.40],[T.burst+.30,-.14],[l,.05],[T.back-.02,.13],[z,1.5708,0]]),ld:curve([[j,ln(1.7),4],[j+.24,ln(3.5)],[T.burst+.2,ln(3.8)],[l,ln(2.8)],[T.back-.02,ln(2.7)],[z,ln(21),0]]),
    n:n0=>curve([[j,ln(1.68),4],[j+.20,ln(3.2)],[T.burst+.06,ln(4.1)],[T.burst+.36,ln(3.5)],[l,ln(1.85)],[T.back-.02,ln(1.80)],[z,ln(n0),0]]),roll:curve([[j,-.21],[j+.22,.10],[T.burst+.2,-.04],[l,-.02],[T.back,0],[z,0,0]]),to:curve([[T.back-.04,0,0],[z,1,0]]),
    w:curve([[j,1,0],[T.burst,.85],[l-.08,0,0]]),y:curve([[j,S.jT[1],2],[j+.20,1.95],[T.burst+.02,2.32],[T.burst+.36,1.75],[l,.68],[T.back,.62]])};
  /* the army: a pawn of light on every free square of its rank and of the ones behind */
  const at=(x,z)=>S.pos.some(p=>p[1][0]===x&&p[1][1]===z);S.army=[];seedN=77;for(let r=0;r<4;r++)for(let i=0;i<8;i++){const x=i-3.5,z0=f[1]-fz*r;if(r===0&&x===f[0]||!onBoard(x,z0)||at(x,z0))continue;const d=Math.hypot(x-f[0],r);S.army.push({p:[x,z0],d,r,s:rnd(),in:.16+d*.034});}
  S.nC=null;S.cf=null;S.hd=null;bits();}
/* a point of the skin of the king where the sole digs in, as the shader bends it. P = how far in */
const bend=P=>({ang:.80*P,push:1.0*P,dent:Math.min(1,P*1.5),rip:P*(1.25-.5*P),neck:.34*P});
function sole(P){const{dg,k}=S,b=bend(P),y=1.20-1+.55*.17*b.dent,x=-.18+.72*.17*b.dent,c=Math.cos(b.ang),s=Math.sin(b.ang),X=x*c+y*s+.34*b.push,Y=1+y*c-x*s+.30*b.push;return[k[0]+dg[0]*X,Y,k[1]+dg[1]*X];}
/* where the pawn is. C its middle, a1 its lean in the dash, a2 its turn in the kick, back over its head */
function hero(t){const{f,g,dg}=S,T=TL,b=t-T.land,q=t-T.down,D=Math.PI/180,mv=V3.norm([g[0]-f[0],0,g[1]-f[1]]),a1=(t<1.27?stepL(t):0)*D,a2=t<T.down?kR(t)*D:0;
  let sq=.30*sm(t,.50,.88)*(1-sm(t,.955,T.up+.03))+.36*sm(t,1.06,1.31)*(1-sm(t,T.kick-.03,T.kick+.05));if(t>T.kick&&t<T.hit)sq-=.13*sm(t,T.kick,1.46);if(t>=T.hit&&t<T.ink)sq+=.02+.24*ip(t-T.hit);if(t>=T.ink)sq+=.26*Math.exp(-(t-T.ink)*14)-.0;if(q>0)sq+=.26*Math.exp(-q*9)*Math.cos(q*24);if(b>0)sq+=.15*Math.exp(-b*8)*Math.sin(Math.min(b*22,40));
  /* its middle when the sole is on the chin */const at=(P,a)=>{const e=sole(P),L=.42;return[e[0]-dg[0]*L*Math.sin(-a),e[1]+L*Math.cos(a),e[2]-dg[1]*L*Math.sin(-a)];};
  let C;const G=[g[0],.42,g[1]];if(t<T.kick){const k=t<T.up?0:stepK(t);C=[mix(f[0],g[0],k),.42+(t>T.up&&t<T.go?.05*Math.sin(seg(t,T.up,T.go)*Math.PI):0),mix(f[1],g[1],k)];C[1]+=t<T.up?tileY(f,t):0;}
  else if(t<T.hit){const k=kK(t),e=at(0,kR(T.hit)*D);C=V3.mix(G,e,k);}
  else if(t<T.ink)C=at(ip(t-T.hit),a2);
  else if(t<T.down){const u=seg(t,T.ink,T.down),e=at(1,kR(T.ink)*D);C=V3.mix(e,G,ss(u*.9+.1*u));C[1]=mix(e[1],.42,u)+3.4*u*(1-u);}
  else C=[g[0],.42+tileY(g,t),g[1]];
  const M=M34.of(M34.T(...C),M34.RA([dg[1],0,-dg[0]],a2),M34.RA([mv[2],0,-mv[0]],a1),M34.T(0,-.42,0),M34.S(1+sq*.45,1-sq,1+sq*.45));
  return{M,C,p:[C[0],Math.max(0,C[1]-.42),C[2]],l:a2,ax:[dg[1],0,-dg[0]],mid:M34.ap(M,[0,.42,0]),top:M34.ap(M,[0,.868,0]),foot:M34.ap(M,[0,.0,0]),sq};}
/* the king, shot into the air */
function fly(t){const u=clamp((t-TL.ink)/(TL.burst-TL.ink)),{k,dg,bs}=S,e=1-(1-u)**2,p=[mix(k[0]+dg[0]*.16,bs[0],u),mix(1.05,bs[1],e),mix(k[1]+dg[1]*.16,bs[2],u)];return{p,M:M34.of(M34.T(...p),M34.RA([dg[1],0,-dg[0]],.45+u*8.6),M34.S(1-.10*(1-u),1+.22*(1-u)**2,1-.10*(1-u)),M34.T(0,-.85,0))};}
/* its crown: the burst throws it a little higher, it turns slowly and comes to rest on the head of the pawn */
function crown(t){const T=TL,a=t-T.burst,b=t-T.land,D=T.land-T.burst,{g,dg,bs}=S,h=hero(t);if(!S.cy)S.cy=curve([[0,bs[1]+.1,3],[.22,bs[1]+.45],[.46,bs[1]+.12],[D,.776,-5]]);const u=clamp(a/D),m=ss(u*1.08);let y=b<0?S.cy(a):h.top[1]-.092;if(b>0)y+=.085*Math.abs(Math.sin(Math.min(b*13,6.283)))*Math.exp(-b*7);
  const wob=b>0?.13*Math.exp(-b*6)*Math.sin(b*19):0,x=mix(bs[0],g[0],m),z=mix(bs[2],g[1],m);return{p:[x,y,z],M:M34.of(M34.T(x,y+.1,z),M34.RA([dg[1],0,-dg[0]],-6.2832*E.o(Math.min(1,u*1.02))+wob),M34.RY(4.6*E.o(u)),M34.T(0,-.1,0))};}
/* the squares move like water: a ring from each blow */
function tileY(s,t){const T=TL;if(t<T.up)return 0;let y=0;const wv=(c,a,A,sp,dc)=>{if(a<=0)return;const D=Math.hypot(s[0]-c[0],s[1]-c[1]),x=a*sp-D;if(x>0)y+=A*Math.exp(-D*.28)*Math.exp(-x*dc)*Math.sin(x*2.4);};
  wv(S.f,t-T.up,-.13,8,1.1);wv(S.g,t<T.hit?lt(t)*1.6:t-T.hit+.48,-.26,8,1.0);const a=t-T.ink,cr=1-sm(t,T.back-.05,T.end-.42);if(a>0){const s0=sim(a);wv(S.k,s0+.05,-.62,8,.75);wv(S.g,s0,-.22,8,.8);const E=Math.hypot(s[0]-S.k[0],s[1]-S.k[1]);y-=.13*Math.exp(-E*E*.9)*sm(a,0,.06);}
  wv(S.g,t-T.down,-.24,7,1.0);wv(S.g,t-T.land,-.13,7,1.0);return y*cr;}
/* a thrown thing: it falls, bounces twice and stays; over the edge it keeps falling */
function toss(p,v,a,g=9.5){let y=p[1]+v[1]*a-g/2*a*a,x=p[0]+v[0]*a,z=p[2]+v[2]*a;const t1=(v[1]+Math.sqrt(v[1]*v[1]+2*g*Math.max(0,p[1]-.05)))/g;let rot=1;
  if(a>t1){const X=p[0]+v[0]*t1,Z=p[2]+v[2]*t1;if(onBoard(X,Z)){let b=a-t1,vy=(g*t1-v[1])*.38,T=2*vy/g,q=.55;x=X+v[0]*q*Math.min(b,T);z=Z+v[2]*q*Math.min(b,T);y=.05+Math.max(0,vy*b-g/2*b*b);if(b>T){const c=Math.min(b-T,.5);x+=v[0]*.25*(c-c*c);z+=v[2]*.25*(c-c*c);y=.05;}rot=(t1+Math.min(b,T)*.7+Math.min(Math.max(0,b-T),.3)*.3)/Math.max(a,.001);if(!onBoard(x,z))y=.05-g/2*Math.max(0,b-T)**2;}}
  return{p:[x,y,z],r:rot*a};}
/* sparks, stones and smoke are thrown once, here. b = when they are born, in the time of the explosion */
function bits(){const sp=S.sp=[],ls=S.ls=[],lp=S.lp=[],lu=S.lu=[],st=S.st=[],pu=S.pu=[],{g,k,dg}=S,r2=()=>rnd()*2-1;seedN=5;
  /* b = with which clock: 0 the blow, 1 the king bursts in the air, 2 the piece it takes */
  const S1=(b,p,v,L,w,c)=>sp.push({b,p,v,L,w,c}),stone=(b,p,v,z,blk,ht,sh)=>st.push({b,p,v,z,blk,ht,sh,ax:V3.norm([r2(),r2(),r2()]),ws:3+rnd()*10,a:rnd()*6,q:[.7+rnd()*.8,.5+rnd()*.9]}),puff=(b,p,v,z,L,a,h)=>pu.push({b,p,v,z,L,a,h,s:rnd()}),{kC,d3,bs}=S,kb=S.kc;
  /* what the kick tears from the floor */{const F=S.g;for(let i=0;i<80;i++){const an=rnd()*6.283,q=1.2+rnd()*3.5;lp.push({p:[F[0]+Math.cos(an)*.32,.05,F[1]+Math.sin(an)*.32],v:[Math.cos(an)*q+dg[0]*2,1+rnd()*8,Math.sin(an)*q+dg[1]*2],L:.3+rnd()*.5,w:.007+rnd()*.008,c:i%4});}
    for(let i=0;i<26;i++){const an=rnd()*6.283,q=.8+rnd()*2;ls.push({p:[F[0]+Math.cos(an)*.38,.06,F[1]+Math.sin(an)*.38],v:[Math.cos(an)*q+dg[0]*1.5,2+rnd()*6,Math.sin(an)*q+dg[1]*1.5],z:.04+rnd()*rnd()*.10,blk:0,ht:.4,sh:i%3?'shard':'slab',ax:V3.norm([r2(),r2(),r2()]),ws:4+rnd()*10,a:rnd()*6,q:[.7+rnd()*.8,.5+rnd()*.9]});}
    for(let i=0;i<18;i++){const an=i/18*6.283+rnd()*.25,q=2.0+rnd()*1.6;lu.push({p:[F[0]+Math.cos(an)*.35,.09,F[1]+Math.sin(an)*.35],v:[Math.cos(an)*q,.2+rnd()*.5,Math.sin(an)*q],z:.26+rnd()*.22,L:.55+rnd()*.3,a:.36});}}
  /* chips of the jaw, hanging in the air during the blow */S.ic=[];for(let i=0;i<34;i++){const v=V3.norm(V3.add(d3.map(x=>x*(i%4?.9:-.5)),[r2(),r2(),r2()])),q=.10+rnd()*.95;S.ic.push({v,q,z:.018+rnd()*rnd()*.075,sh:i%3?'shard':'slab',ax:V3.norm([r2(),r2(),r2()]),a:rnd()*6,ws:1+rnd()*3});}
  /* the blow is let go */for(let i=0;i<150;i++){const q=2+rnd()*9,j=.55;S1(0,kC,d3.map(x=>x*q+r2()*q*j),.25+rnd()*.7,.006+rnd()*.009,i%3);}
  for(let i=0;i<34;i++){const q=2+rnd()*5;stone(0,kC,d3.map(x=>x*q+r2()*q*.5),.03+rnd()*rnd()*.10,kb,1,i%3?'shard':'slab');}
  for(let i=0;i<34;i++){const an=rnd()*6.283,q=1.4+rnd()*3;stone(0,[k[0]+Math.cos(an)*.42,.06,k[1]+Math.sin(an)*.42],[Math.cos(an)*q,1.6+rnd()*4.4,Math.sin(an)*q],.035+rnd()*rnd()*.09,1,.5,'slab');}
  for(let i=0;i<22;i++){const an=i/22*6.283+rnd()*.25,q=2.3+rnd()*1.4;puff(0,[k[0]+Math.cos(an)*.40,.09,k[1]+Math.sin(an)*.40],[Math.cos(an)*q,.2+rnd()*.3,Math.sin(an)*q],.30+rnd()*.24,.8+rnd()*.4,.42,.3);}
  /* it bursts */const ball=()=>V3.norm([r2(),r2()+.12,r2()]);
  for(let i=0;i<260;i++){const d=ball(),q=1.5+rnd()*8;S1(1,V3.add(bs,d,.15),V3.add(d.map(x=>x*q),d3,rnd()*2.5),.35+rnd()*.9,.007+rnd()*.010,i%4);}
  for(let i=0;i<130;i++){const d=ball(),q=1.0+rnd()*5;stone(1,V3.add(bs,d,.10+rnd()*.35),V3.add(d.map(x=>x*q),[0,1.2,0]),.045+rnd()*rnd()*.17,kb,1,i%3?'shard':'slab');}
  for(let i=0;i<22;i++){const d=ball(),q=1.4+rnd()*2;puff(1,V3.add(bs,d,.2),d.map(x=>x*q),.40+rnd()*.34,.7+rnd()*.5,.46,1);}
  /* the piece it takes */if(S.cap){const blk=S.cap[0][0]==='b'?1:0,m=V3.norm([g[0]-S.f[0],0,g[1]-S.f[1]]);for(let i=0;i<70;i++){const an=rnd()*6.283,y=rnd()*.9,q=.6+rnd()*2.6,f=1+rnd()*6;stone(2,[g[0]+Math.cos(an)*.2,y+.06,g[1]+Math.sin(an)*.2],[Math.cos(an)*q+m[0]*f,.8+rnd()*4.5,Math.sin(an)*q+m[2]*f],.035+rnd()*rnd()*.10,blk,.7,i%3?'shard':'slab');}
    for(let i=0;i<70;i++){const an=rnd()*6.283,q=1+rnd()*4,f=1+rnd()*6;S1(2,[g[0],.2+rnd()*.5,g[1]],[Math.cos(an)*q+m[0]*f,rnd()*5,Math.sin(an)*q+m[2]*f],.2+rnd()*.5,.006+rnd()*.008,i%3);}}}
const clock=(b,t)=>b===0?sim(t-TL.ink):b===1?sim(t-TL.burst):t<TL.ram?0:t<TL.hit?(t-TL.ram)*.9:t<TL.ink?.68:.68+sim(t-TL.ink);
/* ts = the instant of the shaking: the same for both ends of the blur, or everything would be blurred */
function cameraAt(t,ts=t){const m=Math.min(W,H*.84),n0=m/q;if(!S.nC||S.n0!==n0){S.nC=S.camA.n(n0);S.nD=S.camD.n(n0);S.n0=n0;}
  const tall=W/H<.8,pw=tall?1.14+.30*sm(t,1.3,TL.hit)*(1-sm(t,TL.burst,TL.land)):1,{g,F,jT}=S;let C,T,n,o,zoom;
  if(t<TL.ink){C=S.camA;const h=hero(Math.min(t,TL.hit)),fo=C.fo(t),w=sm(t,1.18,1.60),iT=t>TL.hit?S.mv(ip(t-TL.hit)):S.iT;T=V3.mix([h.C[0]*fo,(h.C[1]+C.y(t))*fo,(h.C[2]+F[1]*C.lead(t))*fo],iT,w);n=S.nC(t);o=1-fo;zoom=mix(1,pw,fo);}
  else{C=S.camD;const e=C.to(t),w=C.w(t);T=V3.mix([mix(g[0],jT[0],w),C.y(t),mix(g[1],jT[2],w)],[0,0,0],e);n=S.nD(t);o=e;zoom=mix(pw,1,e);}
  const D=Math.exp(C.ld(t)),s=m/Math.exp(n)/zoom,a=C.az(t),el=C.el(t),ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(a),ca=Math.cos(a);let X=[ca,0,-sa],Y=[-se*sa,ce,-se*ca],Z=[-ce*sa,-se,-ce*ca];
  let sh=0,r=C.roll(t);const ex=(t0,A,k)=>{if(ts>t0)sh+=A*Math.exp(-(ts-t0)*k);};if(ts<TL.hit){ex(TL.up,.045,9);ex(TL.kick,.07,9);}else if(ts<TL.ink){ex(TL.hit,.075,9);ex(TL.hit+.30,.085,8);sh+=.004;}else{ex(TL.ink,.20,6);ex(TL.burst,.15,7);ex(TL.down,.07,9);ex(TL.land,.075,8);}
  const nx=Math.sin(ts*67)+.6*Math.sin(ts*107+1),ny=Math.cos(ts*79)+.6*Math.sin(ts*119+2);T=V3.add(V3.add(T,X,nx*sh*.5),Y,ny*sh*.5);r+=sh*.14*Math.sin(ts*57);
  const cr=Math.cos(r),sr=Math.sin(r);[X,Y]=[V3.add(X.map(v=>v*cr),Y,sr),V3.add(Y.map(v=>v*cr),X,-sr)];let eye=V3.add(T,Z,-D);if(eye[1]<.12)eye=[eye[0],.12+(.0),eye[2]];
  return{eye,X,Y,Z,F:s*D,W,H,cx:OX*o,cy:OY*o+(1-o)*H*(tall?.05:.03),T,D};}
const COL={hot:[1,.86,.62]};
/* two blows of ink, as short as a blink; between them, the scene itself with time almost stopped */
const INKS=[[0,.045,1],[.045,.125,0],[.30,.345,1],[.345,.47,0]];
function draw(E3,t){const e=t-TL.hit,i=INKS.find(i=>e>=i[0]&&e<i[1]);if(i)blow(E3,t,i[2]);else scene(E3,t);}
/* how the king is bent, for the shader */
function bent(t){const e=t-TL.hit,P=ip(e),b=bend(P),h=hero(t),n=V3.norm(V3.sub(h.foot,h.mid)),{k,dg}=S;return{P,df:{uB:[b.ang,b.push,b.dent,b.rip],uBh:[dg[0],dg[1],e*34,b.neck],uSo:[h.foot[0]-k[0],h.foot[1],h.foot[2]-k[1]],uSn:n}};}
const chips=(E3,t,c,P,K)=>{for(const o of S.ic){const q=o.q*(.18+.95*P)+.05;E3.put(o.sh,M34.of(M34.T(...V3.add(c,o.v,q)),M34.RA(o.ax,o.a+o.ws*P),M34.S(o.z,o.z,o.z)),K);}};
/* the blow. The same place, the same camera, time almost stopped: only the two of them, the board and what flies off. The light comes out of the wound */
function blow(E3,t,inv){const T=TL,e=t-T.hit,P=ip(e),cd=cameraAt(t);E3.camera(cd);const h=hero(t),{k,dg,d3,g}=S,c=sole(P),w=S.me[0]==='b'?1:0,to=V3.norm(V3.sub(cd.eye,c));
  for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=i-3.5,z=r-3.5;E3.put('tile',M34.T(x,tileY([x,z],t)-.26,z),[x,z,0,0]);}
  E3.put('Kx',M34.T(k[0],0,k[1]),[S.kc,1,.0,1.4]);E3.put('H',h.M,[w,1,0,2]);
  chips(E3,t,c,P,[1-S.kc,1,0,1]);
  const p1=V3.add(V3.add(c,to,.42),d3,-.10),p2=V3.add(V3.add(c,cd.X,-.9*Math.sign(V3.dot(d3,cd.X))),to,.5),z=[0,0,0];
  const cl=E3.fx.clip,way=[];for(let i=0;i<12;i++){const x=cl(hero(mix(T.kick+.02,T.hit-.001,(i/11)**1.0)).foot),w=Math.max(.05,x[3]);way.push(x[0]/w*.5+.5,x[1]/w*.5+.5);}
  E3.frame({t,L:1,n:1,fast:false,b:'start',key:V3.norm(V3.add(V3.add(to,d3,-1.1),[0,.55,0])),keyC:[.75,.75,.75],rim:V3.norm(V3.add(d3,to,-.55)),rimC:[1.5,1.5,1.5],acc:z,hotC:z,cool:z,sky:z,amb:.05,pt:[{p:p1,k:2.2,c:[0,0,0]},{p:p1,k:2.0,c:[2.4,2.4,2.4]},{p:p2,k:1.2,c:[.5,.5,.5]}],spot:[k[0],k[1],6],shC:[k[0],.6,k[1]],shR:2.6,wave:[0,0,99,0],hits:[[k[0],k[1],1.2+1.4*P,0],[0,0,0,0]],ring:[0,0,0,0],king:[0,0,0],pic:false,glow:c,ray:0,
    focus:c,blur:0,prev:null,heroV:z,heroW:z,heroC:c,radial:0,chroma:0,flash:0,shock:[0,0,1],
    df:bent(t).df,im:{dir:d3,u:{uK:way,uE:e,uP:P,uI:inv,uBk:[w,S.kc]}}});}
function scene(E3,t){const T=TL,tr=t,st=t>=T.hit&&t<T.ink,B=st?bent(t):null,e=t-T.hit,cd=cameraAt(t),c=E3.camera(cd),h=hero(t);if(st)t=T.hit-1e-4;const {f,g,k,dg,acc,hot,lite,gold,F}=S,hit=t>=T.ink,a=t-T.ink,aB=t-T.burst,s=sim(a),sB=sim(aB),fk=hit&&aB<0?fly(t):null,kp=fk?fk.p:S.bs,back=t>T.back+.24,b=t-T.land;
  const L=sm(t,.02,.62)*(1-sm(t,T.end-.56,T.end-.12)),n=sm(t,.0,.50)*(1-sm(t,T.end-.52,T.end-.02)),heal=1-sm(t,T.back-.05,T.back+.55);
  const R1=E.i(seg(t,.03,.80))*3+seg(t,.03,.80)*9.5,R2=seg(t,T.back+.30,T.end-.20)*11.5;
  const rev=p=>back?1-ss((R2-Math.hypot(p[0]-g[0],p[1]-g[1]))/1.5):ss((R1-Math.hypot(p[0]-f[0],p[1]-f[1]))/1.7);
  const air=t<T.hit?sm(t,1.2,1.5):0,dive=t<T.hit?sm(t,1.66,T.hit):0,power=sm(t,.40,.94)*(1-.35*sm(t,T.ink,T.ink+.5))*(1-sm(t,T.back,T.back+.5));
  for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=i-3.5,z=r-3.5,p=[x,z],y=tileY(p,t),e=.1;let gx=0,gz=0,gl=0,up=0;if(t>T.up){gx=(tileY([x+e,z],t)-y)/e;gz=(tileY([x,z+e],t)-y)/e;}
    /* the only two things it knows: the square in front, and the diagonal */
    if(x===g[0]&&z===g[1]&&t<T.hit){const u=t-.45;if(u>0){gl=(1.2*Math.exp(-u*5)+.42+.12*Math.sin(t*8))*(1-air);up=.08*Math.exp(-u*7)*Math.sin(Math.min(u*15,3.14));}}
    if(x===k[0]&&z===k[1]&&t>1.2&&t<T.hit)gl=1.1*sm(t,1.25,1.6);
    E3.put('tile',M34.of(M34.T(x,y+up-.26,z),M34.RZ(clamp(gx,-.4,.4)*.7),M34.RX(-clamp(gz,-.4,.4)*.7),M34.S(1+.0032*(1-L),1,1+.0032*(1-L))),[x,z,gl*L,0]);}
  /* what is between the lens and the scene fades away; once the way back starts, the flat board brings it back */
  const RV=new Map(),tf=T.back+.22,cv=t>tf?(S.cf||(S.cf=cameraAt(tf))):cd,aims=[h.mid,h.top];if(t>1.1&&t<T.hit)aims.push([k[0],.8,k[1]],S.kC);if(hit&&t<T.land)aims.push(fk?kp:crown(t).p);const clear=sm(t,.45,.75);
  S.pos.sort((a,b)=>(a[1][0]-b[1][0])*c.Z[0]+(a[1][1]-b[1][1])*c.Z[2]);
  for(const[pc,p]of S.pos){const isK=p[0]===k[0]&&p[1]===k[1];if(isK&&hit)continue;if(isK&&st){E3.put('Kx',M34.T(k[0],0,k[1]),[S.kc,1,.25+.55*B.P,1.4]);RV.set(p,1);continue;}
    if(st&&(p[0]-S.kC[0])*c.Z[0]+(p[1]-S.kC[2])*c.Z[2]<.45){RV.set(p,0);continue;}
    const rv=rev(p),P=[p[0],p[1]];let gone=0,y=tileY(p,t),A=[1,0,0],tilt=0;const N=pc[1]==='N',ya=N?(pc[0]===S.me[0]?1.5708:-1.5708)*(S.F[1]<0?1:-1):0,Dk=Math.hypot(p[0]-g[0],p[1]-g[1]);
    const hop=(u,A0,v)=>{if(u>0&&u<1){const w=Math.sin(u*Math.PI);y+=w*A0;A=V3.norm([v[1]||.01,0,-v[0]]);tilt+=Math.sin(u*6.283)*.30*A0;}};
    if(hit&&!isK)hop((s-Dk*.040)/.46,.90*Math.exp(-Dk*.22),[p[0]-k[0],p[1]-k[1]]);
    /* its own side jumps for joy */if(b>0&&pc[0]===S.me[0])hop((b-.05-Dk*.022)/.36,pc[1]==='P'?.34:.20,[0,1]);
    let crk=0;
    if(!isK){const V=[P[0],y+.5,P[1]],w0=t>T.up&&t<T.hit?.62:.50;for(const q of aims){const dir=V3.sub(q,cv.eye),dl=V3.len(dir),du=V3.norm(dir),r=V3.sub(V,cv.eye),al=V3.dot(r,du),of=V3.sub(r,du.map(v=>v*al)),off=Math.hypot(V3.dot(of,cv.X),V3.dot(of,cv.Y)*.55);if(al<dl-.35)gone=Math.max(gone,clear*(1-ss((off-w0)/.34)));}const nr=Math.hypot(V[0]-cv.eye[0],V[2]-cv.eye[2]);gone=Math.max(gone,clear*(1-ss((nr-.95)/.6)));}
    RV.set(p,rv*(1-gone));if(rv<=.01||gone>.985)continue;if(gone<.012)gone=0;
    E3.put(pc[1],M34.of(M34.T(P[0],y,P[1]),M34.RA(A,tilt),M34.RY(ya)),[pc[0]==='b'?1:0,rv,isK?crk:gone,isK?1:0]);}
  if(S.cap&&t<T.ram){const p=S.cap[1],rv=rev(p),w=0;if(rv>.01)E3.put(S.cap[0][1],M34.of(M34.T(p[0],tileY(p,t),p[1]),M34.S(1+.1*w,1-.35*w,1+.1*w)),[S.cap[0][0]==='b'?1:0,rv,0,0]);}
  {const rv=t<1?rev(f):back?rev(g):1;if(rv>.005)E3.put('H',h.M,[S.me[0]==='b'?1:0,rv,power*(.55+.5*air+.5*dive+.9*pulse(b-.04,.16)),2]);}
  /* the army. It rises from the squares and runs into the pawn: all that strength for one leap */
  if(t>.16&&t<T.up)for(const o of S.army){const u=ss((t-o.in)/.30);if(u<=0)continue;const y0=0;
    const cv=E.i(seg(t,.52+o.d*.014,.95)),fw=1-sm(cv,.40,.88),e=.10*Math.sin(cv*3.14);if(fw<=0)continue;const px=mix(o.p[0],f[0],cv),pz=mix(o.p[1],f[1],cv),nr=ss((Math.hypot(px-cd.eye[0],pz-cd.eye[2])-1.0)/1.3);E3.put('P',M34.of(M34.T(px,y0+e*3,pz),M34.S(1-.35*cv)),[0,u*1.02,nr*fw*(1.05-.12*o.r+.3*cv),9]);}
  /* what it leaves behind in the air: in the dash, in the kick and in the end of the flip */
  if(t>T.up&&t<T.hit&&!st||hit&&t<T.down+.1){const t0=hit?T.ink:t<T.kick?T.up:T.kick,v=t<T.kick?1-sm(t,1.12,1.22):1-.6*sm(t,1.52,1.62)*(hit?0:1);if(v>.02)for(let i=1;i<6;i++){const tt=t-i*.017;if(tt>t0)E3.put('P',hero(tt).M,[0,1.02,.80*v*(1-i/6.5)*(hit?.6:1),9]);}}
  if(t>T.kick&&t<T.hit)for(const o of few(S.ls)){const u=lt(t),j=toss(o.p,o.v,u);E3.put(o.sh,M34.of(M34.T(...j.p),M34.RA(o.ax,o.ws*j.r*1.6+o.a),M34.S(o.z*o.q[0],o.z*o.q[1],o.z)),[o.blk,1,Math.max(.012,o.ht*Math.exp(-u*3)),1]);}
  if(st)chips(E3,tr,sole(B.P),B.P,[S.kc,1,.5,1]);
  if(fk)E3.put('K',fk.M,[S.kc,1,.62+.38*seg(t,T.ink,T.burst),1]);
  {    if(b>-.05&&b<.95){const v=sm(b,-.05,.22),w=E.o(seg(b,0,.95));E3.put('Q',M34.of(M34.T(g[0],0,g[1]),M34.S(.78+.24*w)),[1,v*1.02,1.3*(1-sm(b,.12,.92)),9]);}}
  if(t>T.up&&heal>.01)for(const o of few(S.st)){const u=o.b===0?s:o.b===1?sB:clock(2,t);if(u<=0)continue;const j=toss(o.p,o.v,u);if(j.p[1]<-5)continue;const z=o.z*heal;if(z<.004)continue;E3.put(o.sh,M34.of(M34.T(...j.p),M34.RA(o.ax,o.ws*j.r+o.a),M34.S(z*o.q[0],z*o.q[1],z)),[o.blk,1,Math.max(.012,o.ht*Math.exp(-u*2.6)),1]);}
  /* the crown. On the way back it becomes light */
  let cw=null;if(hit&&aB>=0){const fd=1-sm(t,T.back+.02,T.back+.42);cw=crown(t);if(fd>.02)E3.put('crown',cw.M,[0,fd,0,0]);}
  /* light */
  const l1=t>T.kick&&t<T.hit?Math.exp(-(t-T.kick)*7):0,b0=a>=0?Math.exp(-a*5):0,bl=aB>0?Math.exp(-aB*3.6):0,ld=b>0?Math.exp(-b*3.0):0,after=sm(t,T.ink,T.ink+.2)*(1-sm(t,T.back,T.back+.45)),A=Math.atan2(cd.eye[0]-cd.T[0],cd.eye[2]-cd.T[2]),nw=Math.exp(t<T.ink?S.nC(t):S.nD(t));
  const focus=!hit?V3.mix(h.mid,S.kC,sm(t,1.4,1.7)):fk?kp:b>-.45?h.top:V3.mix(S.bs,cw.p,sm(aB,.05,.4));
  const sc=st?sole(B.P):null,sT=st?V3.norm(V3.sub(cd.eye,sc)):null,pu=st?.55+1.5*Math.exp(-Math.max(0,e-.125)*9)*(e<.3?1:0)+1.5*Math.exp(-Math.max(0,e-.47)*9)*(e>.3?1:0):0,pt=[{p:st?V3.add(V3.add(sc,sT,.45),S.d3,-.12):[g[0],1.5,g[1]],k:st?1.6:.8,c:st?lite.map(v=>v*pu*3):gold.map(v=>v*(3.4*ld))},{p:t<T.ink?[h.p[0],h.p[1]*.8+.12,h.p[2]]:[k[0],.3,k[1]],k:1.5,c:acc.map((v,i)=>(v*.7+lite[i]*.3)*(1.2*power*(hit?.2:1)+2.2*l1+1.8*b0))},{p:hit?kp:S.kC,k:.35,c:hit?hot.map((v,i)=>(v*.75+gold[i]*.25)*(5*bl+(fk?1.6:0)+.30*after)):lite.map(v=>v*.7*dive)}];
  const mx=V3.mix(V3.mix([h.p[0],0,h.p[2]],[k[0],0,k[1]],t<T.ink?.6*sm(t,1.1,1.5):.6*(1-sm(a,.6,1.1))),[0,0,0],0),key=(st?.42:1)*(1-.36*air-.46*after),wd=sm(t,.1,.8)*(1-sm(t,T.back+.1,T.end-.3));
  /* only what is fast is blurred: the slow part stays sharp */const bk=hit?1-sm(aB,.12,.40)*(1-sm(t,T.back+.05,T.back+.25)):1-sm(t,1.14,1.20)*(1-sm(t,T.kick-.02,T.kick+.03))-sm(t,1.50,1.58)*(1-sm(t,1.72,1.78));
  const pr=t>.06&&t<T.end-.22?Math.max(hit?T.ink+.0001:.0001,t-.0075):0;
  E3.frame({t,L,n,fast:t>.10&&t<.66||t>T.up&&t<1.12||t>T.kick&&t<1.50||hit&&aB<.12||t>T.back+.15,b:back&&t>T.back+.28?'end':'start',key:V3.norm([Math.sin(A-1.0)*.85,.95,Math.cos(A-1.0)*.85]),keyC:[1.85,1.70,1.52].map(v=>v*key),rim:[Math.sin(A+2.6)*.95,.42,Math.cos(A+2.6)*.95],rimC:S.rim.map(v=>v*(1.5+1.7*air+.9*after)),acc,hotC:hot,cool:S.cool,sky:acc.map((v,i)=>mix(v,hot[i],.35*bl)*(.55+.75*air+.35*after)),amb:(st?-.16:0)+.58-.26*air-.26*after,pt,
    spot:[mx[0],mx[2],mix(60,t<T.hit?mix(12,4,air):mix(7,3,sm(a,.8,1.4)),wd)],shC:V3.mix([0,0,0],mx,sm(t,.4,.85)*(1-sm(t,T.back,T.back+.5))),shR:clamp(nw*1.45,2.9,6),
    wave:t>T.back+.28?[g[0],g[1],R2,1-seg(t,T.end-.56,T.end-.22)]:[f[0],f[1],R1,t<1?1-seg(t,.62,.82):0],
    hits:!hit?[[g[0],g[1],t>T.kick?E.o(clamp((t-T.kick)/.12))*1.0:0,t>T.kick?.25+1.0*l1:0],[0,0,0,0]]:[[g[0],g[1],1.0,(.22+.7*Math.exp(-Math.max(0,t-T.down)*5)*(t>T.down?1:0))*heal],[k[0],k[1],E.o(clamp((s+.04)/.14))*2.8,(.42+1.5*Math.exp(-s*3))*heal]],
    ring:b>0?[g[0],g[1],b*6.5,.55*Math.exp(-b*4)]:t>T.down?[g[0],g[1],(t-T.down)*7,.6*Math.exp(-(t-T.down)*5)]:hit?[k[0],k[1],s*9,1.6*Math.exp(-s*3.4)]:t>T.kick?[g[0],g[1],lt(t)*12,1.0*l1]:t>T.up?[f[0],f[1],(t-T.up)*8,.6*Math.exp(-(t-T.up)*6)]:[0,0,0,0],
    king:[k[0],k[1],back?0:(hit?.3*b0:.45*sm(t,1.2,1.5)*(.8+.2*Math.sin(t*14)))*heal],pic:t<T.up||t>T.back+.28,
    glow:t<T.ink?V3.add(h.mid,[0,.35,0]):b>-.4?[g[0],.9,g[1]]:[mx[0],.9,mx[2]],ray:(st?.5:0)+.35*sm(t,.6,1.1)+.55*air+.7*bl+.8*b0+1.0*ld,focus,blur:bk,df:B?B.df:null,prev:pr&&bk>.01&&!st?cameraAt(pr,t):null,heroV:pr?V3.sub(h.p,hero(pr).p):[0,0,0],heroW:pr&&t<T.down&&pr>T.up?h.ax.map(v=>v*(h.l-hero(pr).l)):[0,0,0],heroC:h.mid,
    radial:.42*b0*b0+(aB>0?.20*Math.exp(-aB*9):0)+.10*dive*dive+.10*l1+(b>0?.10*Math.exp(-b*10):0),chroma:.0035*b0+.0025*bl,flash:(st?.02*pu:0)+(hit?.55*Math.exp(-a*16):0)+(aB>0?.55*Math.exp(-aB*13):0)+(b>0?.30*Math.exp(-b*9):0),
    shock:st?[.06+(e<.3?e-.1:e-.44)*1.5,.030,150]:aB>0&&aB<.6?[aB*1.9+.03,.018*(1-aB/.6),160]:hit&&a<.36?[a*2.6+.03,.024*(1-a/.36),130]:b>0&&b<.45?[b*1.5,.008*(1-b/.45),300]:t>1.6&&t<T.hit?[.16*(1-sm(t,1.6,T.hit))+.02,.016*dive,420]:[0,0,1],
    under(fx){const ao=(x,z,r,al,y0)=>{if(al>.01)fx.floor(x,y0+.007,z,r,[0,0,0],al*L,2);};for(const[pc,p]of S.pos){const v=RV.get(p);if(v)ao(p[0],p[1],.56,.62*v,tileY(p,t));}if(S.cap&&t<T.ram)ao(...S.cap[1],.56,.6*rev(S.cap[1]),0);ao(h.p[0],h.p[2],.52+h.p[1]*.22,.80*(t<1?rev(f):back?rev(g):1)*Math.exp(-h.p[1]*.75),t<T.down?0:tileY(g,t));},
    over(fx){const z=(v,k)=>V3.mix(v,c.eye,k),FT=heal,Y0=h.p[1];
      if(hit)for(const o of S.pu){const s=o.b?sB:sim(a);if(s>o.L||s<=0)continue;const x=s/o.L,k2=1-Math.exp(-s*3.2),p=[o.p[0]+o.v[0]*k2*.45,o.p[1]+o.v[1]*k2*.6+.10*s,o.p[2]+o.v[2]*k2*.45],hw=o.h*Math.exp(-s*4)*(.4+1.1*bl),wm=V3.mix([.060,.060,.080],[.15,.14,.16],o.s);fx.glow(p,o.z*(.55+1.15*k2),wm.map((v,i)=>v+hot[i]*hw*.5),o.a*Math.min(1,s*18)*(1-x)**1.4*FT,1);}
      /* the army comes out of the board: a line of light runs along each rank */
      if(t>.16&&t<T.up)for(const o of S.army){const u=t-o.in;if(u<0||u>.6)continue;fx.glow([o.p[0],.04,o.p[1]],.34,acc,1.5*Math.exp(-u*7));fx.ribbon([[o.p[0],.0,o.p[1]],[o.p[0],.5,o.p[1]],[o.p[0],1.3,o.p[1]]],x=>.05*(1-x*.5),acc,x=>.9*Math.exp(-u*7)*(1-x));}
      /* strength gathers */
      if(t>.40&&t<T.up){seedN=9;for(let i=0;i<110;i++){const st=.40+rnd()*.34,D=.24+rnd()*.18,an=rnd()*6.283,r=.8+rnd()*1.3,y=rnd()*1.2,x=(t-st)/D;if(x<0||x>1)continue;const p=x=>{const e=1-x*x,B=an+x*1.5;return[f[0]+Math.cos(B)*r*e,.35+(y-.35)*e,f[1]+Math.sin(B)*r*e];};fx.streak(p(x),p(Math.max(0,x-.16)),.009,lite,2.6*Math.sin(x*3.14),1);}}
      /* the dash: dust all along the way, and lines of air */
      if(t>T.up&&t<T.hit){for(let i=0;i<14;i++){const u=t-T.up-i*.010;if(u<0||u>.6)continue;const x=u/.6,m=i/13,o=((i*37)%10)/10-.5;fx.glow([mix(f[0],g[0],m)+o*.5*(1+x),.10+.22*x,mix(f[1],g[1],m)+(((i*53)%10)/10-.5)*.5*(1+x)],.18+.34*x,V3.mix([.10,.10,.14],acc,.12),.40*(1-x)**1.5,1);}
        const v=1-sm(t,T.go,1.26);if(v>.01){seedN=31;for(let i=0;i<40;i++){const o=(rnd()-.5)*1.1,y=.06+rnd()*.9,m=mix(-.6,1.0,rnd())*1.0+(t-T.up)*2.2-.3,l=.25+rnd()*.5,X=[f[0]+(g[0]-f[0])*m,f[1]+(g[1]-f[1])*m],n=V3.norm([g[1]-f[1],0,f[0]-g[0]]);fx.streak([X[0]+n[0]*o,y,X[1]+n[2]*o],[X[0]+n[0]*o-(g[0]-f[0])*l,y,X[1]+n[2]*o-(g[1]-f[1])*l],.007,i%4?lite:gold,1.7*v*sm(t,T.up,T.up+.03),1);}}}
      if(t>T.kick&&t<T.hit){const u=t-T.kick,s=lt(t);fx.glow([g[0],.15,g[1]],.8+u*2,lite,.9*Math.exp(-u*10));fx.flare([g[0],.2,g[1]],.9,.014,lite,1.4*Math.exp(-u*9));
        for(const o of few(S.lp)){const x=s/o.L;if(x>1)continue;fx.streak(toss(o.p,o.v,s).p,toss(o.p,o.v,Math.max(0,s-.03)).p,o.w,o.c?lite:gold,4*(1-x));}
        for(const o of S.lu){const x=s/o.L;if(x>1)continue;const k2=1-Math.exp(-s*6);fx.glow([o.p[0]+o.v[0]*k2*.45,o.p[1]+o.v[1]*k2*.5,o.p[2]+o.v[2]*k2*.45],o.z*(.5+1.2*k2),V3.mix([.10,.10,.14],acc,.10),o.a*Math.min(1,s*22)*(1-x),1);}
        /* just before: the air is squeezed between the sole and the chin */if(dive>0){seedN=61;const A=h.foot;if(!st)for(let i=0;i<46;i++){const an=rnd()*6.283,rr=.32+rnd()*.5,p0=(rnd()+t*5)%1,U=V3.norm(V3.cross(S.d3,[0,1,0])),V=V3.cross(U,S.d3),o=V3.add(V3.add(A,U,Math.cos(an)*rr),V,Math.sin(an)*rr),q=V3.add(o,S.d3,p0*.9-.7);fx.streak(q,V3.add(q,S.d3,-.5*dive),.007,i%3?lite:gold,2.0*dive*Math.sin(p0*3.14),1);}if(!st)fx.glow(V3.mix(A,S.kC,.6),.30,lite,.7*dive*dive);}}
      /* the blow, nearly still: sparks hang where they were born */
      if(st){const P=B.P,d=S.d3;
        seedN=77;for(let i=0;i<150;i++){const v=V3.norm(V3.add(d.map(x=>x*(i%5?.95:-.5)),[rnd()*2-1,rnd()*2-1,rnd()*2-1])),q=.12+rnd()*(.4+1.5*P),l=.05+.30*rnd()*P,A=V3.add(sc,v,q+e*.5*rnd());fx.streak(A,V3.add(A,v,-l),.004+rnd()*.007,i%3?lite:i%2?gold:COL.hot,3.2*(.3+rnd()),1);}
        fx.glow(V3.add(sc,sT,.12),.34,lite,.28*pu);fx.glow(sc,1.1,acc,.16*pu);fx.flare(V3.add(sc,sT,.2),.9,.012,lite,.8*pu);}
      /* the sole draws the arc of the kick */if(t>T.kick&&t<T.hit||hit&&t<T.down+.12){const t0=hit?T.ink:T.kick,B=[],A=[];for(let i=0;i<28;i++){const q=hero(Math.max(t0,t-i*(hit?.011:.0125)));B.push(q.foot);A.push(q.top);}const v=hit?.7*(1-sm(t,T.down,T.down+.12)):1;fx.ribbon(B,x=>.24*(1-x)**.6,acc,x=>1.5*v*(1-x)**1.3);fx.ribbon(B,x=>.09*(1-x)**.6,lite,x=>1.8*v*(1-x)**1.6);fx.ribbon(A,x=>.05*(1-x),gold,x=>.8*v*(1-x)**1.5);}
      if(t>T.ram)for(const o of few(S.sp)){const s=clock(o.b,t);if(s>o.L||s<=0)continue;const x=s/o.L,p=toss(o.p,o.v,s).p,q=toss(o.p,o.v,Math.max(0,s-.026)).p;fx.streak(p,q,o.w,x<.2?COL.hot:o.c?V3.mix(gold,hot,clamp(x*1.5)):lite,(5+3*(o.c===0))*(1-x)**1.2);}
      if(hit){if(fk||aB<.3){/* the way of the king: a column of light */const q=[];for(let i=0;i<18;i++)q.push(fly(Math.max(T.ink,Math.min(t,T.burst)-i*.013)).p);const v=fk?1:1-aB/.3;fx.ribbon(q,x=>.26*(1-x)+.04,hot,x=>.9*v*(1-x));fx.ribbon(q,x=>.08*(1-x)+.01,COL.hot,x=>1.6*v*(1-x));fx.glow([k[0],.9,k[1]],1.2+a*4,lite,1.0*Math.exp(-a*11));}
        const G=S.bs;if(aB>0&&aB<1.4){fx.glow(G,1.5+aB*3,hot,1.6*Math.exp(-aB*8));fx.glow(G,.8,COL.hot,3*Math.exp(-aB*17));fx.flare(G,1.3,.020,gold,2.2*Math.exp(-aB*7));}
        /* the crown leaves a thread of light */
        if(cw&&t<T.land+.25){const u=Math.min(t,T.land),q=[];for(let i=0;i<22;i++)q.push(V3.add(crown(Math.max(T.burst,u-i/21*.42)).p,[0,.15,0]));fx.ribbon(q,x=>.055*(1-x*.7),gold,x=>1.0*(1-x)**2*sm(aB,.02,.2)*(1-sm(b,0,.25)));fx.glow(z(V3.add(cw.p,[0,.2,0]),.03),.55,gold,.35*(1-sm(b,0,.3)));}
        if(t>T.down){const u=t-T.down;fx.glow([g[0],.06,g[1]],.5+u*2.5,lite,.8*Math.exp(-u*9));}
        seedN=131;for(let i=0;i<60;i++){const an=rnd()*6.283,r=rnd()*2.2,v=.35+rnd()*.7,ph=(rnd()+t*v*.40)%1;fx.glow([g[0]+Math.cos(an)*r+Math.sin(t*2+i)*.1,ph*2.0,g[1]+Math.sin(an)*r],.015*(1.2-ph),i%4?gold:lite,2.3*Math.sin(ph*3.14)*sm(a,.12,.5)*FT);}}
      /* crowned */
      if(b>0){const C=[g[0],.88,g[1]];fx.glow(C,.9+b*1.2,gold,.75*Math.exp(-b*6));fx.flare(C,1.0,.012,gold,1.8*Math.exp(-b*5));
        if(b<.8){const R=.30+E.o(b/.8)*1.5,q=[];for(let i=0;i<41;i++){const B=i/40*6.2832;q.push([g[0]+Math.cos(B)*R,.80-.25*b,g[1]+Math.sin(B)*R]);}fx.ribbon(q,()=>.030*(1-b),gold,()=>1.6*(1-b/.8)**2);}
        seedN=171;for(let i=0;i<90;i++){const an=rnd()*6.283,v=.6+rnd()*1.9,L0=.5+rnd()*.7;if(b>L0)continue;const x=b/L0,e=1-Math.exp(-b*3.5);fx.glow([g[0]+Math.cos(an)*(.2+v*e*.42),.95+(rnd()*1.3)*e-.5*b*b,g[1]+Math.sin(an)*(.2+v*e*.42)],.015,i%3?gold:COL.hot,3*(1-x)*(.6+.4*Math.sin(b*40+i)));}}
      /* the crown goes away as light */
      {const u=t-T.back;if(u>0&&u<.8){seedN=191;for(let i=0;i<70;i++){const st=rnd()*.35,L0=.35+rnd()*.3,v=u-st;if(v<0||v>L0)continue;const an=rnd()*6.283,r=.06+rnd()*.17;fx.glow([g[0]+Math.cos(an)*r*(1+v*2),.80+rnd()*.55+v*1.4,g[1]+Math.sin(an)*r*(1+v*2)],.016,i%3?gold:COL.hot,2.8*(1-v/L0));}}}
      /* dust that floats: it gives depth */
      const dz=sm(t,.5,1.1)*FT;if(dz>.01){seedN=23;for(let i=0;i<100;i++){const p=[(rnd()-.5)*9,rnd()*4.5-.1,(rnd()-.5)*9],v=.05+rnd()*.10,r=.005+rnd()*.012;fx.glow([p[0]+Math.sin(t*.9+i)*.12,p[1]+t*v,p[2]+Math.cos(t*.8+i*2)*.12],r*1.6,i%3?lite:gold,.8*dz*(.5+.5*Math.sin(t*2.4+i*1.7)));}}
      const wv=(C,R,k)=>{if(k<=0)return;seedN=151;for(let i=0;i<64;i++){const an=i/64*6.283+rnd()*.1,x=C[0]+Math.cos(an)*R,zz=C[1]+Math.sin(an)*R,y=rnd()*.5;if(onBoard(x,zz)&&R>.2)fx.streak([x,y+.25*rnd(),zz],[x,y*.4,zz],.008,lite,2.0*k*rnd());}};if(t<1)wv(f,R1,(1-seg(t,.6,.8))*seg(t,.03,.12));if(t>T.back+.28)wv(g,R2,1-seg(t,T.end-.56,T.end-.28));}});}
