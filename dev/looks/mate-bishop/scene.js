/* Mate with the bishop. Everything is worked out from the time t, so any instant can be drawn alone.
   0 the board wakes up in 3D · .6 the bishop rises, the great window lights up behind it, and a sword comes out of the cut of its mitre · 1.7 it dashes down the diagonal ·
   1.9 one single slash through the king, and nothing happens; the sword goes back into the mitre: click · 2.6 three drawings in black and white ·
   2.9 they break into coloured glass: the window bursts and the king, cut on the slant, slides apart · 4.6 back to the flat board. */
const INK=[0,.11,.29,.52],BREAK=.62;
const TL={up:.60,dash:1.74,land:1.89,draw:1.04,cut:1.935,cut2:2.065,back0:2.27,click:2.48,hit:2.60,ink:0,back:0,end:0};TL.ink=TL.hit+INK[3];TL.back=TL.ink+1.66;TL.end=TL.back+1.02;
/* time of the things after the drawings: it bursts, almost stops, and goes on */
const simC=curve([[0,0,1.5],[.09,.10,.6],[.22,.135,.17],[.80,.235,.17],[1.12,.50,1.15],[1.7,1.17,1]]),sim=a=>a<=0?0:a<1.7?simC(a):1.17+(a-1.7);
/* 1 = all the sparks and glass; less on a slow processor */let THIN=1;const few=a=>THIN<1?a.filter((_,i)=>(i*.618)%1<THIN):a;
let S=null;/* f,g,k squares [x,z]; me; pos [[piece,[x,z]]]; cap; the rest is worked out in plan() */
const near=(a,b)=>{while(a-b>Math.PI)a-=2*Math.PI;while(b-a>Math.PI)a+=2*Math.PI;return a;},az=(a,x,b,y)=>Math.atan2(a[0]*x+b[0]*y,a[1]*x+b[1]*y),ln=Math.log;
const onBoard=(x,z)=>Math.abs(x)<4&&Math.abs(z)<4,pulse=(x,w)=>Math.exp(-((x/w)**2));
function plan(){const{f,g,k}=S,D1=S.D1=Math.hypot(g[0]-f[0],g[1]-f[1]),D2=S.D2=Math.hypot(k[0]-g[0],k[1]-g[1]),d1=S.d1=[(g[0]-f[0])/D1,(g[1]-f[1])/D1],d2=S.d2=[(k[0]-g[0])/D2,(k[1]-g[1])/D2];
  let e=[-d2[1],d2[0]];if(e[1]<0)e=[-e[0],-e[1]];S.e=e;const aM=S.aM=az(e,1,e,0);S.dir=Math.sign(d2[0]*Math.cos(aM)-d2[1]*Math.sin(aM))||1;
  /* the line does not stop at the king: it goes on to the edge of the board */let far=D2;while(onBoard(g[0]+d2[0]*(far+.1),g[1]+d2[1]*(far+.1)))far+=.1;S.far=far+.02;S.out=[g[0]+d2[0]*S.far,g[1]+d2[1]*S.far];
  S.lane=[];for(let i=0;i<=Math.round(D1/1.4142);i++)S.lane.push([[f[0]+d1[0]*i*1.41421,f[1]+d1[1]*i*1.41421],i]);const n=S.lane.length-1;for(let i=1;i<=Math.round(S.far/1.4142);i++){const p=[g[0]+d2[0]*i*1.41421,g[1]+d2[1]*i*1.41421];if(onBoard(...p))S.lane.push([p,n+i]);}S.beat=i=>.30+.075*i;
  const white=S.me[0]==='w';S.th=white?0:1;S.acc=white?[1,.76,.42]:[.80,.34,1];S.acc2=white?[.36,.55,1]:[1,.22,.52];S.lite=white?[1,.93,.78]:[1,.80,.98];S.fill=white?[.46,.58,1.0]:[.52,.44,1.05];S.cool=white?[.16,.26,.80]:[.36,.12,.70];
  S.away=clamp(-(d1[0]*e[0]+d1[1]*e[1])*1.1);S.yaw=aM+(S.dir<0?Math.PI:0);/* the cut of the mitre looks at the lens and leans the way of the blow */
  S.cutn=[d2[0]*CUT.n[0],CUT.n[1],d2[1]*CUT.n[0]];S.yk=Math.atan2(-d2[1],d2[0]);
  S.y=curve([[TL.up,0,0],[1.18,1.18],[1.55,1.42,.16],[TL.dash-.02,1.45,0]]);S.go=curve([[TL.dash,0,.4],[TL.dash+.035,.10],[TL.land-.015,.97],[TL.land+.05,1,0]]);
  S.spin=curve([[TL.up,-5.2,0],[1.0,-2.6],[1.48,-.10],[1.66,0,0]]);S.lean=curve([[1.58,0,0],[1.68,-15],[TL.dash+.03,78],[TL.land-.035,70],[TL.land+.055,-9],[TL.land+.15,3],[TL.land+.26,0,0]]);
  S.slitC=curve([[.7,.0055,0],[1.3,.012],[1.66,.024],[1.75,.026],[TL.click-.02,.022],[TL.click+.015,.0055,0]]);
  /* camera. A: in front of the bishop, the window behind · C: low, behind the bishop, along the line · D: beside the king, and up */
  const r=S.dir,b=TL.back,z=TL.end-.16,j=TL.ink,m=TL.dash,l=TL.land,h=TL.hit;
  S.camA={az:curve([[0,0,0],[.10,0,0],[.80,aM-r*.34],[1.2,aM-r*.16],[1.64,aM+r*.02],[l+.1,aM+r*.10]]),el:curve([[0,1.5708,0],[.09,1.54],[.76,.10],[1.10,-.05],[1.60,-.075],[l+.1,.03]]),
    ld:curve([[0,ln(21),0],[.10,ln(20)],[.80,ln(4.2)],[1.2,ln(3.9)],[1.66,ln(3.0)],[l+.1,ln(4.4)]]),n:n0=>curve([[0,ln(n0),0],[.09,ln(n0*.99)],[.80,ln(3.0)],[1.18,ln(2.75)],[1.44,ln(2.55)],[1.68,ln(1.52)],[m+.03,ln(1.75)],[l+.1,ln(3.9)]]),
    fo:curve([[0,0,0],[.09,0,0],[.76,1,0]]),y:curve([[0,.4],[.8,.62],[1.3,.98],[1.45,1.06],[1.66,1.0],[m+.05,.7]]),roll:curve([[0,0,0],[.7,-.05*r],[1.3,.03*r],[1.66,-.03*r],[l,.10*r]])};
  const c0=near(az(d2,-1,e,.46),aM),c1=near(az(d2,-1,e,.36),aM);S.camC={az:curve([[l-.05,c0+.10*r],[h,c1]]),el:curve([[l-.05,.05],[h,.085]]),ld:curve([[l-.05,ln(D2*.62+2.3)],[h,ln(D2*.55+2.0)]]),n:curve([[l-.05,ln(D2*.34+2.15)],[h,ln(D2*.28+1.75)]]),roll:curve([[l-.05,.07*r],[l+.25,.0],[h,-.035*r]])};
  const e0=near(az(d2,-.20,e,1),aM),e1=near(az(d2,.12,e,1),aM);S.camD={az:curve([[j,e0],[j+.8,mix(e0,e1,.7)],[b-.1,e1],[z,0,0]]),el:curve([[j,.045],[j+.8,.075],[b-.1,.21],[z,1.5708,0]]),ld:curve([[j,ln(3.4),.9],[j+.8,ln(3.9)],[b-.1,ln(4.3)],[z,ln(21),0]]),n:n0=>curve([[j,ln(2.05),2.4],[j+.22,ln(2.5)],[j+.85,ln(2.75)],[b-.1,ln(3.3)],[z,ln(n0),0]]),roll:curve([[j,-.07*r],[j+.8,.02*r],[b,0],[z,0,0]]),to:curve([[b-.1,0,0],[z,1,0]])};
  S.nC=null;S.cf=null;
  /* where the head of the king comes to rest: a free place, on the board, in sight, as near the way of the blow as it can */
  let bs=-9;for(let i=0;i<48;i++)for(const R of[.72,.86,1.0]){const an=i/48*2*Math.PI,q=[Math.cos(an),Math.sin(an)],x=k[0]+q[0]*R,y=k[1]+q[1]*R;let cl=9;for(const[,p]of S.pos)if(p[0]!==k[0]||p[1]!==k[1])cl=Math.min(cl,Math.hypot(p[0]-x,p[1]-y));cl=Math.min(cl,Math.hypot(g[0]-x,g[1]-y));const v=Math.min(cl,.80)*3+(q[0]*d2[0]+q[1]*d2[1])*.40+(q[0]*e[0]+q[1]*e[1])*.45-(Math.max(Math.abs(x),Math.abs(y))>3.62?4:0);if(v>bs){bs=v;S.rest=[q[0]*R,q[1]*R];}}
  S.tw=near(Math.atan2(-S.rest[1],S.rest[0]),S.yk)-S.yk;bits();}
function base(t){const u=S.go(t),y=S.y(t)*(1-Math.pow(u,1.7));return[mix(S.f[0],S.g[0],u),y,mix(S.f[1],S.g[1],u)];}
function hero(t){const p=base(t),l0=S.lean(t),a=(l0>12?mix(l0,l0*.42,S.away):l0)*Math.PI/180,tr=(sm(t,1.35,1.66)*(t<TL.dash?1:0))*.007,yaw=S.yaw+S.spin(t),d=S.d1;let sy=1,sx=1;const b=t-TL.land-.02;if(b>0){const w=Math.exp(-b*11)*Math.cos(b*34);sy-=.10*w;sx+=.05*w;}if(t>TL.dash&&t<TL.land){sy=1.10;sx=.95;}
  const y0=t<TL.up?tileY(S.f,t):t>TL.land?tileY(S.g,t):0;
  const M=M34.of(M34.T(p[0]+Math.sin(t*171)*tr,p[1]+y0,p[2]+Math.cos(t*149)*tr),M34.T(0,.62,0),M34.RA([d[1],0,-d[0]],a),M34.T(0,-.62,0),M34.RY(yaw),M34.S(sx,sy,sx));return{M,p:[p[0],p[1]+y0,p[2]],mid:M34.ap(M,[0,.62,0]),top:M34.ap(M,[0,1.12,0]),slit:M34.ap(M,[.055,1.15,0])};}
/* ---- the sword ---- a pose = where its guard is, where the blade points, where its edge looks */
const SL=[.5736,.8192],vrot=(v,u,a)=>{const c=Math.cos(a),s=Math.sin(a),d=V3.dot(u,v)*(1-c),x=V3.cross(u,v);return[0,1,2].map(i=>v[i]*c+x[i]*s+u[i]*d);};
const turn=(a,b,k)=>{let x=V3.cross(a,b);const l=V3.len(x),an=Math.atan2(l,V3.dot(a,b));if(l<1e-4)return V3.norm(V3.mix(a,b,k));return vrot(a,x.map(v=>v/l),an*k);};
const pmix=(A,B,k,up=0)=>({p:V3.add(V3.mix(A.p,B.p,k),[0,1,0],up*Math.sin(k*Math.PI)),b:turn(A.b,B.b,k),x:V3.norm(V3.mix(A.x,B.x,k))});
const FULL=BL+.02,HID=-.40,DRAW=curve([[TL.draw,HID,0],[1.16,-.24],[1.30,.02],[1.44,FULL,3.5]]),PHI=curve([[TL.cut-.02,-2.15,0],[TL.cut+.012,-1.75],[TL.cut2-.03,1.25],[TL.cut2,1.62],[TL.back0,1.78,0]]);
/* the hand turns round a point behind the king, always inside the plane of the cut */
function slash(ph){const{k,d2,e}=S,cx=Math.cos(.42),sx=Math.sin(.42),A=[d2[0]*cx,-sx,d2[1]*cx],B=[e[0],0,e[1]],d=[0,1,2].map(i=>A[i]*Math.cos(ph)+B[i]*Math.sin(ph)),x=[0,1,2].map(i=>-A[i]*Math.sin(ph)+B[i]*Math.cos(ph)),h=V3.add([k[0],CUT.p[1],k[1]],A,-1.04);return{p:V3.add(h,d,.27),b:d,x};}
function sheath(h,v){/* v = how much of it is out */const o=M34.ap(h.M,[0,0,0]),D=q=>V3.norm(V3.sub(M34.ap(h.M,q),o)),s=.235+v;return{p:M34.ap(h.M,[-.012+SL[0]*s,1.075+SL[1]*s,0]),b:D([-SL[0],-SL[1],0]),x:D([SL[1],-SL[0],0])};}
function sword(t){if(t<TL.draw||t>TL.click)return null;const h=hero(t),{d1,e}=S,X=[Math.cos(S.yaw),0,-Math.sin(S.yaw)],F=[e[0],0,e[1]],at=(x,y,z)=>V3.add(V3.add([h.p[0],h.p[1]+y,h.p[2]],X,x),F,z);
  const rd=()=>({p:at(.60,.70,.36),b:V3.norm(V3.add([X[0]*-.90,.44,X[2]*-.90],F,.06)),x:V3.norm(V3.add([X[0]*.44,.90,X[2]*.44],F,0))}),run=()=>({p:V3.add(at(0,.62,.30),[d1[0],0,d1[1]],-.05),b:V3.norm([-d1[0]*.92+e[0]*.26,.22,-d1[1]*.92+e[1]*.26]),x:[0,-1,0]});
  let P,v=FULL;if(t<1.44){v=DRAW(t);P=sheath(h,v);}else if(t<1.63)P=pmix(sheath(h,FULL+.04),rd(),E.io(seg(t,1.44,1.63)),.05);else if(t<TL.dash+.045)P=pmix(rd(),run(),E.io(seg(t,TL.dash-.03,TL.dash+.045)));
  else if(t<TL.cut)P=pmix(run(),slash(PHI(t)),ss(seg(t,TL.land-.03,TL.cut)));else if(t<TL.back0)P=slash(PHI(t));else{const u=seg(t,TL.back0,TL.back0+.13);if(u<1)P=pmix(slash(PHI(TL.back0)),sheath(h,FULL),E.io(u),.25);else{v=mix(FULL,HID,E.i(seg(t,TL.back0+.13,TL.click))*.6+.4*seg(t,TL.back0+.13,TL.click));P=sheath(h,v);}}
  const b=P.b,z=V3.norm(V3.cross(P.x,b)),x=V3.cross(b,z);return{M:[x[0],b[0],z[0],P.p[0],x[1],b[1],z[1],P.p[1],x[2],b[2],z[2],P.p[2]],p:P.p,b,v,in_:t<1.44||t>=TL.back0+.13,h};}
/* the squares move like water */
function tileY(s,t){let y=0;const wv=(c,a,A,sp,dc)=>{if(a<=0)return;const D=Math.hypot(s[0]-c[0],s[1]-c[1]),x=a*sp-D;if(x>0)y+=A*Math.exp(-D*.30)*Math.exp(-x*dc)*Math.sin(x*2.5);};
  const cr=1-sm(t,TL.back+.1,TL.end-.4);wv(S.f,t-TL.up,.05,6,1.1);wv(S.g,t-TL.land,-.10,9,1.3);
  if(t>TL.ink){const a=sim(t-TL.ink);wv(S.k,a,-.20,8.5,.9);/* the board opens a little along the line */const q=[s[0]-S.g[0],s[1]-S.g[1]],u=q[0]*S.d2[0]+q[1]*S.d2[1],v=Math.abs(q[0]*-S.d2[1]+q[1]*S.d2[0]);if(u>-.3)y+=.10*Math.exp(-v*1.3)*Math.exp(-a*3.4)*Math.sin(Math.min(a*13,9.42));}return y*cr;}
/* a thrown thing: it falls, bounces twice and stays; over the edge it keeps falling */
function toss(p,v,a,g=9.5,fl=.05){let y=p[1]+v[1]*a-g/2*a*a,x=p[0]+v[0]*a,z=p[2]+v[2]*a;const t1=(v[1]+Math.sqrt(v[1]*v[1]+2*g*Math.max(0,p[1]-fl)))/g;let rot=1;
  if(a>t1){const X=p[0]+v[0]*t1,Z=p[2]+v[2]*t1;if(onBoard(X,Z)){let b=a-t1,vy=(g*t1-v[1])*.30,T=2*vy/g,q=.40;x=X+v[0]*q*Math.min(b,T);z=Z+v[2]*q*Math.min(b,T);y=fl+Math.max(0,vy*b-g/2*b*b);if(b>T){const c=Math.min(b-T,.5);x+=v[0]*.16*(c-c*c);z+=v[2]*.16*(c-c*c);y=fl;}rot=(t1+Math.min(b,T)*.7+Math.min(Math.max(0,b-T),.3)*.3)/Math.max(a,.001);if(!onBoard(x,z))y=fl-g/2*Math.max(0,b-T)**2;}}
  return{p:[x,y,z],r:rot*a};}
const WIN={D:10.5,s:6.0,h:3.45};/* the window: how far from the piece, half its size, height of the middle of the rose */
/* everything that flies is thrown once, here */
function bits(){const pa=S.pa=[],sp=S.sp=[],pu=S.pu=[];seedN=5;const r2=()=>rnd()*2-1,{k,d2,e}=S,w=[-e[0],-e[1]],x=[w[1],-w[0]];
  const pane=(p,v,z,c,ht)=>pa.push({p,v,z,c,ht,ax:V3.norm([r2(),r2(),r2()]),ws:3+rnd()*9,a:rnd()*6,q:[.6+rnd()*.8,.6+rnd()*.8]});
  /* the window comes down over the board */
  for(let i=0;i<230;i++){const an=rnd()*6.283,R=Math.sqrt(rnd())*3.5,X=Math.cos(an)*R,Y=WIN.h-.4+Math.sin(an)*R,q=9+rnd()*rnd()*26,P=[k[0]+w[0]*WIN.D+x[0]*X,Y,k[1]+w[1]*WIN.D+x[1]*X];pane(P,[-w[0]*q+x[0]*(X*1.1+r2()*2.2),1.2+rnd()*4.2+Y*.35,-w[1]*q+x[1]*(X*1.1+r2()*2.2)],.10+rnd()*rnd()*.26,rnd()*5.2|0,.25+rnd()*.5);}
  /* and from the cut of the king */
  for(let i=0;i<54;i++){const an=rnd()*6.283,q=.6+rnd()*2.6,f=rnd()*5;pane([k[0]+Math.cos(an)*.12,.80+r2()*.10,k[1]+Math.sin(an)*.12],[Math.cos(an)*q+d2[0]*f,.6+rnd()*4.2,Math.sin(an)*q+d2[1]*f],.025+rnd()*rnd()*.075,rnd()*5.9|0,.9);}
  for(let i=0;i<210;i++){const an=rnd()*6.283,q=.8+rnd()*rnd()*6,f=rnd()*rnd()*11*(rnd()<.8?1:-.5);sp.push({p:[k[0],.80+r2()*.08,k[1]],v:[Math.cos(an)*q+d2[0]*f,-.5+rnd()*6,Math.sin(an)*q+d2[1]*f],L:.35+rnd()*.9,w:.006+rnd()*.008,c:i%4});}
  for(let i=0;i<120;i++){const u=rnd()*S.far,s=r2();sp.push({p:[S.g[0]+d2[0]*u,.04,S.g[1]+d2[1]*u],v:[-d2[1]*s*2.2+d2[0]*1.5*rnd(),1.4+rnd()*4.6,d2[0]*s*2.2+d2[1]*1.5*rnd()],L:.25+rnd()*.6,w:.005+rnd()*.006,c:i%3});}
  for(let i=0;i<16;i++){const u=(i+rnd())/16*S.far;pu.push({p:[S.g[0]+d2[0]*u,.12,S.g[1]+d2[1]*u],v:[r2()*.9,.3+rnd()*.7,r2()*.9],z:.30+rnd()*.3,L:.8+rnd()*.7,a:.26,s:rnd()});}}
let W=1,H=1,q=40,OX=0,OY=0;/* the page: size, side of a square, how far the board is from the middle */
/* ts = the instant of the shaking: the same for both ends of the blur, or everything would be blurred */
function cameraAt(t,ts=t){const m=Math.min(W,H*.84),n0=m/q;if(!S.nC||S.n0!==n0){S.nC=S.camA.n(n0);S.nD=S.camD.n(n0);S.n0=n0;}
  const tall=W/H<.8,pw=1+(tall?.18:0),{g,k,d2,e}=S;let C,T,n,o=0,zoom=1;
  if(t<TL.land-.045){C=S.camA;const fo=C.fo(t),p=base(t-.028*sm(t,TL.dash-.02,TL.dash+.05)),u=sm(t,1.35,1.66)*(1-sm(t,TL.dash-.03,TL.dash+.05)),X=[Math.cos(S.aM),-Math.sin(S.aM)];T=V3.mix([0,0,0],[p[0]+X[0]*S.dir*.05*u,p[1]+C.y(t),p[2]+X[1]*S.dir*.05*u],fo);n=S.nC(t);o=1-fo;zoom=mix(1,pw,fo);}
  else if(t<TL.ink){C=S.camC;const u=mix(.42,.50,sm(t,TL.land,TL.hit));T=[mix(g[0],k[0],u)+e[0]*.06,mix(.60,.66,sm(t,TL.land,TL.hit)),mix(g[1],k[1],u)+e[1]*.06];n=C.n(t);zoom=tall?1.28:1;}
  else{C=S.camD;const j=C.to(t),w=clamp(.34-.05*S.D2,.05,.34);T=V3.mix([mix(k[0],g[0],w)+d2[0]*.10,.80,mix(k[1],g[1],w)+d2[1]*.10],[0,0,0],j);n=S.nD(t);o=j;zoom=mix(pw,1,j);}
  const D=Math.exp(C.ld(t)),s=m/Math.exp(n)/zoom,a=C.az(t),el=C.el(t),ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(a),ca=Math.cos(a);let X=[ca,0,-sa],Y=[-se*sa,ce,-se*ca];const Z=[-ce*sa,-se,-ce*ca];
  let sh=0,r=C.roll(t);const ex=(t0,A,j)=>{if(ts>t0)sh+=A*Math.exp(-(ts-t0)*j);};sh+=.010*sm(ts,1.35,1.70)*(ts<TL.dash?1:0);if(ts<TL.hit){ex(TL.land,.07,12);ex(TL.cut+.05,.10,11);}if(ts>=TL.ink)ex(TL.ink,.15,5.5);
  const nx=Math.sin(ts*71)+.6*Math.sin(ts*113+1),ny=Math.cos(ts*83)+.6*Math.sin(ts*127+2);T=V3.add(V3.add(T,X,nx*sh*.5),Y,ny*sh*.5);r+=sh*.16*Math.sin(ts*61);
  const cr=Math.cos(r),sr=Math.sin(r);[X,Y]=[V3.add(X.map(v=>v*cr),Y,sr),V3.add(Y.map(v=>v*cr),X,-sr)];let eye=V3.add(T,Z,-D);if(eye[1]<.12)eye=[eye[0],.12,eye[2]];
  return{eye,X,Y,Z,F:s*D,W,H,cx:OX*o,cy:OY*o+(1-o)*H*(tall?.03:.02),T,D};}
/* a camera of its own for the drawings: it looks at p from the front; u = how much of the short side is one square */
function shotCam(p,a,el,D,u){const ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(a),ca=Math.cos(a),Z=[-ce*sa,-se,-ce*ca];return{eye:V3.add(p,Z,-D),X:[ca,0,-sa],Y:[-se*sa,ce,-se*ca],Z,F:Math.min(W,H)*u*D,W,H,cx:0,cy:0};}
/* the drawing of the instant b after the blow. In the picture the blow always goes to the right; the shader turns it over */
function inkAt(E3,b,to){let n=0;while(n<2&&b>=INK[n+1])n++;const u=clamp((b-INK[n])/(INK[n+1]-INK[n])),blk=S.me[0]==='b'?1:0,m=Math.min(W,H),as=[W/m,H/m],tall=W/H<.8,s={n,k:u,dir:S.dir,key:[-.5,.75,.45]};
  const P=v=>{const q=E3.fx.clip(v);return[q[0]/q[3]*.5*as[0],q[1]/q[3]*.5*as[1]];},on=(p,b,x)=>{b=V3.norm(b);const z=V3.norm(V3.cross(x,b));x=V3.cross(b,z);return[x[0],b[0],z[0],p[0],x[1],b[1],z[1],p[1],x[2],b[2],z[2],p[2]];};
  if(n===0){const z=1.25*(1+.08*u)*(tall?.80:1),w=E.o(u);E3.camera(shotCam([.02,1.02,0],0,.02,5,z));E3.put('H',M34.id(),[blk,1,0,2]);const b=[-.93,.36,0],o=[.02,.90,.5],k=.70;E3.put('W',M34.mul(on(V3.add(o,b,-.30-.10*w),b,[.3,1,.5]),M34.S(k)),[0,1,0,1]);const a=P([-.012,1.075,.17]),d=P([.13,1.277,.15]);s.eye=[(a[0]+d[0])/2,(a[1]+d[1])/2,(d[0]-a[0])*.62,(d[1]-a[1])*.62];const q=P(o);s.cut=[q[0],q[1],-b[0]*-1,b[1]];s.key=[-.2,-1,-.2];}
  if(n===1){const z=(tall?.36:Math.min(.46,.385*as[0]))*(1+.05*u),x=.80;E3.camera(shotCam([0,.74,0],0,.0,8,z));
    /* it has gone past: it leans forward, with the sword still open behind it */const B=M34.of(M34.T(x+.10*u,0,0),M34.RZ(-.24));E3.put('H',B,[blk,1,0,2]);const g=[x-.36+.10*u,.60,.3],b=[-.80,-.42,.0];E3.put('W',M34.mul(on(g,b,[-.4,-.8,.8]),M34.S(.95)),[0,1,0,1]);
    E3.put('K',M34.of(M34.T(-x,0,0),M34.RY(.5)),[1-blk,1,0,0]);const a=P([-x,.86,0]),c0=P([0,.98,-.5]),gr=P([0,.02,0]);s.cut=[a[0],a[1],.94,-.34];s.eye=[c0[0],c0[1],z*1.17,gr[1]];s.key=[-.75,.55,.45];}
  if(n===2){const z=(tall?.34:.40)*(1+.07*u);E3.camera(shotCam([0,.86,0],0,-.02,7,z));E3.put('K',M34.RY(.35),[1-blk,1,0,1]);s.cut=[0,.01,.90,-.42];s.key=[-.7,.45,.55];}
  E3.ink(s,to);}
function draw(E3,t){const T=TL;E3.theme(S.th);
  if(t>=T.hit&&t<T.ink){/* the drawing that will break is kept ahead of time, while this cheap one is on screen */if(!S.snap&&t>T.hit+INK[3]-.12){S.snap=1;inkAt(E3,INK[3]-1e-4,1);}inkAt(E3,t-T.hit);return;}const e0=t-T.ink,brk=e0>=0&&e0<BREAK;if(brk&&!S.snap){S.snap=1;inkAt(E3,INK[3]-1e-4,1);}
  const cs=t<T.land-.045?0:t<T.ink?T.land-.045:T.ink,cd=cameraAt(t),c=E3.camera(cd),h=hero(t),{f,g,k,d1,d2,e,acc,acc2,lite}=S,hit=e0>=0,back=t>T.back+.22,a=hit?sim(e0):0;
  const L=sm(t,.02,.58)*(1-sm(t,T.end-.60,T.end-.13)),n=sm(t,.0,.46)*(1-sm(t,T.end-.55,T.end-.02)),heal=1-sm(t,T.back+.0,T.back+.6);
  const R1=E.i(seg(t,.03,.74))*3+seg(t,.03,.74)*9.5,R2=seg(t,T.back+.34,T.end-.20)*11.5;
  const rev=p=>back?1-ss((R2-Math.hypot(p[0]-g[0],p[1]-g[1]))/1.5):ss((R1-Math.hypot(p[0]-f[0],p[1]-f[1]))/1.7);
  /* light: at first a plain studio; then only what comes through the window */
  const chapel=sm(t,.50,1.10)*(1-sm(t,T.back,T.back+.55)),inC=t>=T.land-.045&&t<T.hit,power=sm(t,.75,1.66)*(1-.55*sm(t,1.47,1.60)*(t<T.dash?1:0))*(1-sm(t,T.land+.02,T.land+.24)),A=Math.atan2(c.eye[0]-c.T[0],c.eye[2]-c.T[2]);
  const line=t>T.cut?E.o(clamp((t-T.cut-.05)/.06)):0,sw=hit?null:sword(t),dashK=sm(t,T.dash,T.dash+.03)*(1-sm(t,T.land,T.land+.12)),ting=t>T.land?pulse(t-T.click-.012,.040):0,wait=hit?0:sm(t,T.cut2+.02,T.cut2+.16),ready=hit?0:sm(t,T.hit-.13,T.hit);
  /* squares */
  for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=i-3.5,z=r-3.5,p=[x,z],y=tileY(p,t),d=.1;let gx=0,gz=0;if(t>T.up){gx=(tileY([x+d,z],t)-y)/d;gz=(tileY([x,z+d],t)-y)/d;}
    let gl=0,up=0;for(const[p2,s]of S.lane)if(Math.abs(p2[0]-x)<.1&&Math.abs(p2[1]-z)<.1){const b=t-S.beat(s);if(b>0){gl=(1.2*Math.exp(-b*6)+.34+.16*Math.sin(t*7-s*.9))*(1-sm(t,T.dash+.02,T.land))+(hit?0:.20*line);up=.08*Math.exp(-b*8)*Math.sin(Math.min(b*17,3.14));}}
    E3.put('tile',M34.of(M34.T(x,y+up-.26,z),M34.RZ(clamp(gx,-.4,.4)*.7),M34.RX(-clamp(gz,-.4,.4)*.7),M34.S(1+.0032*(1-L),1,1+.0032*(1-L))),[x,z,gl*L,0]);}
  /* what is between the lens and the scene fades away; once the way back starts, the flat board brings it back */
  const RV=new Map(),tf=T.back+.10,cv=t>tf?(S.cf||(S.cf=cameraAt(tf))):cd,aims=[h.mid,h.top,[h.p[0],h.p[1]+.12,h.p[2]]];if(t>T.land-.05)aims.push([k[0],.85,k[1]],[k[0],.2,k[1]],[mix(g[0],k[0],.5),.1,mix(g[1],k[1],.5)]);if(hit)aims.push([k[0]+S.rest[0],.25,k[1]+S.rest[1]]);const clear=sm(t,.42,.68);
  S.pos.sort((a,b)=>(a[1][0]-b[1][0])*c.Z[0]+(a[1][1]-b[1][1])*c.Z[2]);
  for(const[pc,p]of S.pos){const isK=p[0]===k[0]&&p[1]===k[1];if(isK&&hit)continue;
    let rv=rev(p),gone=0,y=tileY(p,t),A2=[1,0,0],tilt=0,P=[p[0],p[1]];const N=pc[1]==='N',ya=N?(pc[0]===S.me[0]?1.5708:-1.5708):0,Dk=Math.hypot(p[0]-k[0],p[1]-k[1]);
    if(isK){const w=sm(t,.6,1.0)*(1-line);P[0]+=Math.sin(t*150)*.005*w;P[1]+=Math.cos(t*131)*.005*w;}
    /* the wind of the pass, and the jump of the blow */
    if(!isK&&t>T.dash){const q=[p[0]-f[0],p[1]-f[1]],u=q[0]*d1[0]+q[1]*d1[1],v=q[0]*-d1[1]+q[1]*d1[0],b=t-T.dash-clamp(u/S.D1)*.13;if(b>0&&b<1&&Math.abs(v)<2.2&&u>-.5&&u<S.D1+.5){A2=[d1[0]*Math.sign(v),0,d1[1]*Math.sign(v)];tilt=.24*Math.exp(-Math.abs(v)*.7)*Math.exp(-b*5)*Math.sin(b*15);if(!v)tilt=0;}}
    if(!isK&&a>0){const b=(a-Dk*.05)/.40;if(b>0&&b<1){y+=Math.sin(b*Math.PI)*.34*Math.exp(-Dk*.28);const x=p[0]-k[0],z=p[1]-k[1],l=Math.hypot(x,z)||1;A2=[z/l,0,-x/l];tilt=Math.sin(b*6.283)*.22*Math.exp(-Dk*.2);}}
    if(!isK){const V=[P[0],y+.5,P[1]];for(const q of aims){const dir=V3.sub(q,cv.eye),dl=V3.len(dir),du=V3.norm(dir),r=V3.sub(V,cv.eye),al=V3.dot(r,du),of=V3.sub(r,du.map(v=>v*al)),off=Math.hypot(V3.dot(of,cv.X),V3.dot(of,cv.Y)*.55);if(al<dl-.35)gone=Math.max(gone,clear*(1-ss((off-.42)/.30)));}const nr=Math.hypot(V[0]-cv.eye[0],V[2]-cv.eye[2]);gone=Math.max(gone,clear*(1-ss((nr-1.35)/.6)));}
    RV.set(p,rv*(1-gone));if(rv<=.01||gone>.985)continue;if(gone<.012)gone=0;
    E3.put(pc[1],M34.of(M34.T(P[0],y,P[1]),M34.RA(A2,tilt),M34.RY(ya)),[pc[0]==='b'?1:0,rv,isK?0:gone,isK?1:0]);}
  if(S.cap&&t<T.land){const p=S.cap[1],rv=rev(p),gone=sm(t,T.land-.06,T.land-.02);if(rv>.01&&gone<.98)E3.put(S.cap[0][1],M34.T(p[0],tileY(p,t),p[1]),[S.cap[0][0]==='b'?1:0,rv,gone,0]);}
  {const rv=t<.8?rev(f):back?rev(g):1;if(rv>.005)E3.put('H',h.M,[S.me[0]==='b'?1:0,rv,Math.min(2.2,(.10*chapel+power+1.4*dashK+.8*ting)*(1-sm(t,T.back,T.back+.4))),2]);}
  if(sw)E3.put('W',sw.M,[0,(sw.v+.02)/2.1,t<1.44?1.1:.08+.9*pulse(t-T.cut2+.05,.05)+.2*pulse(t-1.66,.05),1]);
  /* the king in two: the top slides down the slope of the cut, turns over and falls */
  if(hit){const fd=back?sm(t,T.back+.22,T.back+.62):0,kb=S.me[0]==='w'?1:0,ht=Math.exp(-a*2.6)*(1-fd),yk=tileY(k,t);if(fd<.985){const K=[kb,1,fd>.01?fd:ht,fd>.01?0:1],B=M34.of(M34.T(k[0],yk,k[1]),M34.RY(S.yk));E3.put('Kd',M34.mul(B,M34.RZ(-.03*Math.exp(-a*6)*Math.sin(a*40))),K);const o=topOf(a),sl=Math.min(o[0],.20),u=clamp((o[0]-.20)/.83),tw=S.tw*sm(a,.16,.50),top=M34.of(M34.T(k[0]+mix(d2[0]*sl,S.rest[0],u),yk+o[1],k[1]+mix(d2[1]*sl,S.rest[1],u)),M34.RY(S.yk+tw),M34.RZ(-o[2]),M34.RY(-tw),M34.T(0,-1.18,0));S.topP=M34.ap(top,[0,1.2,0]);E3.put('Ku',top,K);}}
  /* coloured glass in the air and on the floor */
  if(a>0&&heal>.01)for(const s of few(S.pa)){const o=toss(s.p,s.v,a,8.5,.02);if(o.p[1]<-5)continue;const nr=Math.hypot(...V3.sub(o.p,c.eye)),z=s.z*(.2+.8*heal)*heal*sm(a,0,.04)*ss((nr-.5)/.9);if(z<.004)continue;const flat=o.p[1]<.03&&onBoard(o.p[0],o.p[2]);E3.put('pane',M34.of(M34.T(...o.p),flat?M34.RX(1.5708):M34.id(),flat?M34.RZ(s.a):M34.RA(s.ax,s.ws*o.r+s.a),M34.S(z*s.q[0],z*s.q[1],z)),[s.c,1,s.ht*(.12+.88*Math.exp(-a*2)),1]);}
  /* where the light comes from */
  const wdir=inC?[d2[0]*.94-e[0]*.34,d2[1]*.94-e[1]*.34]:[-e[0],-e[1]],wl=Math.hypot(...wdir),wd=[wdir[0]/wl,wdir[1]/wl],ct=t<T.land-.045?[mix(f[0],h.p[0],.5),mix(f[1],h.p[2],.5)]:k,wc=[ct[0]+wd[0]*WIN.D,inC?WIN.h-.6:hit?WIN.h-.75:WIN.h,ct[1]+wd[1]*WIN.D];
  const wkey=V3.norm([wd[0]*.80,.66,wd[1]*.80]),stu=V3.norm([Math.sin(A-.95)*.80,1.0,Math.cos(A-.95)*.80]),key=V3.norm(V3.mix(stu,wkey,chapel)),fz=t<T.land-.045?[h.p[0],.0,h.p[2]]:inC?[mix(g[0],k[0],.6),0,mix(g[1],k[1],.6)]:[k[0],0,k[1]];
  const hr=WIN.D-((fz[0]-ct[0])*wd[0]+(fz[2]-ct[1])*wd[1]),hy=key[1]/Math.max(.2,key[0]*wd[0]+key[2]*wd[1])*hr;/* the rose falls just where we look */
  const wi=(inC?mix(.95,.34,wait)+.5*ready:hit?1.15*Math.exp(-a*1.0):(.75+.55*power+.12*Math.sin(t*3)))*chapel,burst=hit?Math.exp(-a*5):0,win={c:[wc[0],wc[1]-.32*WIN.s,wc[2]],d:[wd[0],0,wd[1]],s:WIN.s,k:4.1,o:hy-.32*4.1,r:inC||hit?9:sm(t,.62,1.42)*1.45,i:wi,b:hit?sm(a,-.02,.42):0,l:hit?.35+2.6*Math.exp(-a*7):0,g:chapel*.94};
  const sun=[wc[0],wc[1],wc[2]],after=hit?1-sm(t,T.back,T.back+.5):0,kb=hit?Math.exp(-a*3.2):0;
  const focus=t<T.land-.045?h.mid:[k[0],.75,k[1]],keyI=mix(1,1.55*(inC?mix(1,.36,wait):hit?.75+.5*burst:1),chapel),hs=h.slit;
  const pt=[{p:[hs[0]+e[0]*.35,hs[1],hs[2]+e[1]*.35],k:1.5,c:acc.map((v,i)=>(v*.8+lite[i]*.2)*(.42*power+1.0*dashK+2.2*ting))},{p:hit?[k[0]-d2[0]*.1,.86,k[1]-d2[1]*.1]:[mix(g[0],k[0],line*.9),.10,mix(g[1],k[1],line*.9)],k:hit?.8:1.8,c:acc.map(v=>v*(hit?3.4*kb+.22*after:(1.3*line*(1-.7*wait)+1.6*ready)))},{p:[c.eye[0]*.5+focus[0]*.5+Math.sin(A+1)*1.4,1.9,c.eye[2]*.5+focus[2]*.5+Math.cos(A+1)*1.4],k:.16,c:S.fill.map(v=>v*chapel*(inC?.20:.42))}];
  const mx=t<T.land-.045?[h.p[0],h.p[2]]:inC?[mix(g[0],k[0],.5),mix(g[1],k[1],.5)]:[k[0],k[1]],nw=Math.exp(S.nC&&t<T.land-.045?S.nC(t):t<T.ink?1.2:S.nD(t)),ln3=hit?[S.far,(.10+1.5*Math.exp(-a*3))*heal,sm(a,0,.05)*heal]:[S.far*line,line*(.75-.55*wait+.9*ready),0];
  E3.frame({t,L,n,fast:t>T.dash-.02&&t<T.land+.05||hit&&e0<.16||t>T.back+.05,a:back?'empty':'start',b:t>T.back+.30?'end':'empty',slit:S.slitC(t),cutl:hit?0:Math.max(0,.55*line*(1-wait)+.10*wait+1.2*ready),cutn:hit?CUT.n:S.cutn,win,key,keyC:V3.mix([1.9,1.70,1.45],[2.05,1.92,1.72],chapel).map(v=>v*keyI),
    rim:V3.mix([Math.sin(A+2.65)*.95,.40,Math.cos(A+2.65)*.95],[wd[0]*.75+Math.sin(A+1.57)*.62,.30,wd[1]*.75+Math.cos(A+1.57)*.62],chapel),rimC:V3.mix(S.fill.map(v=>v*1.4),lite.map((v,i)=>v*.75+acc[i]*.35),chapel).map(v=>v*(1.0+.5*power+(hit?1.6*burst:0))*(inC?mix(1,.75,wait):1)),acc,hotC:acc,cool:S.cool,sky:acc2.map(v=>v*(.30+.25*chapel)),amb:mix(.58,inC?.24:.30,chapel),pt,
    spot:[mx[0],mx[1],mix(60,mix(14,26,chapel),sm(t,.1,.8)*(1-sm(t,T.back+.1,T.end-.3)))],shC:V3.mix([0,0,0],[mx[0],0,mx[1]],sm(t,.4,.85)*(1-sm(t,T.back,T.back+.5))),shR:clamp(nw*1.6,3.2,6),
    wave:t>T.back+.30?[g[0],g[1],R2,1-seg(t,T.end-.6,T.end-.25)]:[f[0],f[1],R1,t<1?1-seg(t,.58,.78):0],ring:hit?[k[0],k[1],a*9,1.1*Math.exp(-a*5)]:t>T.land?[g[0],g[1],(t-T.land)*9,.25*Math.exp(-(t-T.land)*8)]:t>T.up?[f[0],f[1],(t-T.up)*5,.55*Math.exp(-(t-T.up)*5)]:[0,0,0,0],
    king:[k[0],k[1],t>T.back+.30||hit?0:.30*sm(t,.62,.9)*(1-line)],pic:t<T.up+.2||t>T.back+.30,way:[...g,...S.out],ln:ln3,focus,sun,shaft:chapel*(inC?.34*(1-.5*wait):hit?.50+1.0*burst:.55+.15*power),
    prev:t>.06&&t<T.end-.25?cameraAt(Math.max(cs+.0001,t-.0075),t):null,heroV:(()=>{const b=base(Math.max(cs+.0001,t-.0075)),q=base(t);return[q[0]-b[0],q[1]-b[1],q[2]-b[2]];})(),
    radial:.11*dashK*(inC?.25:1)+(hit?.16*Math.exp(-e0*9):0),chroma:.0014*dashK+(hit?.0030*Math.exp(-e0*6):0)+.0012*ting,flash:(hit?.55*Math.exp(-e0*16):0)+.20*pulse(t-T.dash-.03,.03),shock:hit&&e0<.6?[e0*2.0+.02,.016*(1-e0/.6),170]:t>T.land&&t<T.land+.4?[(t-T.land)*2.2,.010*(1-(t-T.land)/.4),260]:[0,0,1],
    under(fx){const ao=(x,z,r,al,y0)=>{if(al>.01)fx.floor(x,y0+.007,z,r,[0,0,0],al*L,2);};for(const[,p]of S.pos){const v=RV.get(p);if(!v||hit&&p[0]===k[0]&&p[1]===k[1])continue;ao(p[0],p[1],.56,.62*v,tileY(p,t));}if(S.cap&&t<T.land-.03)ao(...S.cap[1],.56,.6*rev(S.cap[1]),0);ao(h.p[0],h.p[2],.64+h.p[1]*.25,.75*(t<1?rev(f):back?rev(g):1)*Math.exp(-h.p[1]*1.1),0);if(hit){ao(k[0],k[1],.58,.62*heal,0);if(S.topP&&S.topP[1]<.7&&onBoard(S.topP[0],S.topP[2]))ao(S.topP[0],S.topP[2],.40,.55*heal*(1-S.topP[1]/.7),0);}},
    over(fx){const z=(v,j)=>V3.mix(v,c.eye,j),up3=(o,x,y)=>V3.add(V3.add(o,c.X,x),c.Y,y);
      if(hit)for(const s of S.pu){const x=a/s.L;if(x>=1)continue;const j=1-Math.exp(-a*3.2);fx.glow([s.p[0]+s.v[0]*j*.45,s.p[1]+s.v[1]*j*.6,s.p[2]+s.v[2]*j*.45],s.z*(.6+1.1*j),V3.mix([.07,.075,.10],[.13,.12,.14],s.s),s.a*Math.min(1,a*18)*(1-x)**1.4*heal,1);}
      /* it rises: light climbs with it, in a slow spiral */
      if(t>T.up-.12&&t<T.dash+.1){seedN=9;const fd=1-sm(t,T.dash-.02,T.dash+.08);for(let i=0;i<150;i++){const b0=.48+rnd()*1.05,Lf=.45+rnd()*.55,r=.30+rnd()*.75,an=rnd()*6.283,hh=.7+rnd()*2.1,x=(t-b0)/Lf;if(x<0||x>1)continue;const at=x=>{const B=an+x*2.6;return[f[0]+Math.cos(B)*r*(1-.45*x),x*hh*(.6+.6*x),f[1]+Math.sin(B)*r*(1-.45*x)];};fx.streak(at(x),at(Math.max(0,x-.09)),.0065,i%4?acc:i%8?acc2:lite,3.0*Math.sin(x*3.14)*fd,1);}
        fx.glow([f[0],.03,f[1]],.55+.5*(t-T.up),acc,.45*Math.exp(-Math.max(0,t-T.up)*3)*fd);}
      /* the halo: a thin ring of light behind the mitre, with rays */
      const hl=sm(t,1.02,1.45)*(1-sm(t,T.dash-.03,T.dash+.02));if(hl>.01){const o=z(h.top,-.035),R=.40+.05*hl+.10*sm(t,1.50,1.70),ring=(R,w,al,from,to)=>{const q=[];for(let i=0;i<=64;i++){const B=mix(from,to,i/64);q.push(up3(o,Math.cos(B)*R,Math.sin(B)*R));}fx.ribbon(q,()=>w,acc,()=>al);},g0=1.5708,sp=3.1416*sm(t,1.02,1.36);ring(R,.014,2.6*hl,g0-sp,g0+sp);ring(R*1.15,.006,1.6*hl,g0-sp,g0+sp);for(let i=0;i<32;i++){const B=i/32*6.2832+t*.25,r0=R*1.19,r1=r0+(i%2?.05:.15)*hl*(1+.7*sm(t,1.5,1.7));fx.streak(up3(o,Math.cos(B)*r1,Math.sin(B)*r1),up3(o,Math.cos(B)*r0,Math.sin(B)*r0),.0055,acc,1.6*hl,1);}fx.glow(o,.75,acc,.14*hl);}
      /* the cut of the mitre opens: light gets out along it */
      const ps=power*(1-sm(t,T.dash+.02,T.land));if(ps>.05&&t<T.land-.045){const o=z(hs,.05),dr=V3.norm(V3.sub(M34.ap(h.M,[.5616,1.8942,0]),M34.ap(h.M,[-.012,1.075,0]))),j=sm(t,1.42,1.70);fx.glow(o,.26+.14*j,acc,.20*ps*(.4+j));fx.streak(V3.add(o,dr,.25+1.7*j),V3.add(o,dr,-.10-1.1*j),.009+.006*j,lite,2.4*j*ps,1);fx.streak(V3.add(o,dr,.2+.9*j),V3.add(o,dr,-.1-.5*j),.030*j+.01,acc,.55*j*ps,1);fx.flare(o,.55*j,.008,acc,.9*j*j);}
      /* the sword: light where it comes out and goes in, and a gleam that runs along the blade */
      if(sw){const tip=V3.add(sw.p,sw.b,Math.min(sw.v,BL));if(sw.in_&&sw.v>-.36){const o=z(M34.ap(h.M,[-.012+SL[0]*.235,1.075+SL[1]*.235,0]),.05);fx.glow(o,.34,acc,.55);fx.glow(o,.12,lite,1.5);}
        for(const[a,b]of[[1.60,1.76],[2.09,2.25]])if(t>a&&t<b){const u=seg(t,a,b),o=z(V3.add(sw.p,sw.b,BL*u),.04);fx.flare(o,.34*Math.sin(u*3.14),.010,lite,2.2*Math.sin(u*3.14));fx.glow(o,.20,lite,1.1*Math.sin(u*3.14));}
        if(t>1.43&&t<1.66||t>TL.back0&&t<TL.back0+.16){const q=[],n=12;for(let i=0;i<n;i++){const s=sword(Math.max(1.44,t-i*.006));q.push(V3.add(s.p,s.b,BL*.96));}fx.ribbon(q,x=>.035*(1-x),acc,x=>1.3*(1-x));fx.ribbon(q,x=>.010,lite,x=>2.4*(1-x));}}
      /* the lance: it leaves a path of light, and glass in the air */
      if(t>T.dash&&t<T.land+.20){const N=26,tm=Math.min(t,T.land+.02),q=[],age=Math.max(0,t-T.land);for(let i=0;i<N;i++)q.push(hero(mix(tm,T.dash-.01,i/(N-1))).mid);const fd=Math.exp(-age*30);fx.ribbon(q,x=>(.17*(1-x*.65))*(.35+.65*fd),acc,x=>1.15*fd*(1-x*.75));fx.ribbon(q,x=>.045*(1-x*.6)*(.4+.6*fd),lite,x=>3.6*fd*(1-x*.7));for(const s of[1,-1]){const r=q.map((p,i)=>[p[0]-d1[1]*s*(.16+.012*i),p[1]+.10*Math.sin(i*.55+s),p[2]+d1[0]*s*(.16+.012*i)]);fx.ribbon(r,()=>.010,acc2,x=>1.9*fd*(1-x));}
        seedN=77;for(let i=0;i<110;i++){const u=rnd(),b=t-mix(T.dash+.02,T.land,u),Lf=.18+rnd()*.42,x=b/Lf,o=[mix(f[0],g[0],u),mix(2.0,.5,u**1.7)+(rnd()-.5)*.4,mix(f[1],g[1],u)],v=[(rnd()-.5)*2.2+d1[0]*2.5,(rnd()-.4)*2.4,(rnd()-.5)*2.2+d1[1]*2.5];if(x<0||x>1)continue;const P=b=>[o[0]+v[0]*b,o[1]+v[1]*b-2*b*b,o[2]+v[2]*b];fx.streak(P(b),P(Math.max(0,b-.03)),.008,i%3?acc:i%2?acc2:lite,3.4*(1-x));}}
      if(S.cap&&t>T.land-.03&&t<T.land+.5){/* who was there turns into light */seedN=71;const b=t-T.land+.03,p=S.cap[1];for(let i=0;i<120;i++){const an=rnd()*6.283,y0=rnd()*.9,q=.5+rnd()*2.4,Lf=.2+rnd()*.33,v=[Math.cos(an)*q+d1[0]*2.6*rnd(),.3+rnd()*2.4,Math.sin(an)*q+d1[1]*2.6*rnd()];if(b>Lf)continue;const P=b=>[p[0]+Math.cos(an)*.16+v[0]*b,y0+v[1]*b-3*b*b,p[1]+Math.sin(an)*.16+v[2]*b];fx.streak(P(b),P(Math.max(0,b-.03)),.010,i%3?acc:acc2,3.6*(1-b/Lf));}}
      if(t>T.land&&!hit){const b=t-T.land;fx.glow([g[0],.06,g[1]],.7+b*3,acc,1.2*Math.exp(-b*13));fx.flare([g[0],.10,g[1]],.8,.010,acc,1.3*Math.exp(-b*12));
        /* the line goes on along the diagonal and through the king; the blade itself is only seen for an instant */
        const u=S.far*line,G=(s,y)=>[g[0]+d2[0]*s,y,g[1]+d2[1]*s],al=1.5-1.05*wait+1.6*ready,q=[];for(let i=0;i<14;i++)q.push(G(.05+(u-.05)*i/13,.025));if(u>.2)fx.ribbon(q,()=>.016,lite,x=>al*(.5+.5*x));
        /* the slash: a crescent, thick in the middle, that thins out and stays in the air for a moment */if(t>T.cut){const c1=t-T.cut2,fd=Math.exp(-Math.max(0,c1)*11),p1=PHI(Math.min(t,T.cut2+.01)),p0=mix(-1.95,p1,clamp(Math.max(0,c1)*2.2)*.6),A=(r,o)=>{const q=[];for(let i=0;i<=30;i++){const s=slash(mix(p1,p0,i/30));q.push(V3.add(s.p,s.b,r+o));}return q;};if(p1>p0+.05&&fd>.01){const O=A(BL+.03,0),I=O.map((_,i)=>{const s=slash(mix(p1,p0,i/30)),w=.95*Math.sin(Math.min(1,.10+i/30*.90)*3.14)**.8*(.25+.75*fd);return V3.add(s.p,s.b,BL+.03-w);});fx.band(I,O,V3.mix(lite,[1,1,1],.4),x=>3.4*fd*(1-x*x));fx.band(I,O,acc,x=>1.6*fd);}}
        if(t>T.cut&&t<T.cut+.5){const c=t-T.cut-.055,o=z([k[0],CUT.p[1],k[1]],.05);if(c>0){fx.glow(o,.5,lite,1.5*Math.exp(-c*16));fx.flare(o,.8,.012,lite,2.4*Math.exp(-c*12));}}
        /* ting: the mitre closes */if(ting>.01){const o=z(hs,.06);fx.flare(o,.50*ting,.012,lite,2.4*ting);fx.glow(o,.16,lite,1.6*ting);fx.streak(V3.add(o,c.Y,.42*ting),V3.add(o,c.Y,-.42*ting),.010,lite,2.2*ting,1);}
        if(ready>.01){const o=z([k[0],CUT.p[1],k[1]],.05);fx.glow(o,.35,acc,.8*ready*ready);fx.flare(o,.5*ready,.008,lite,1.6*ready*ready);}}
      if(hit){const o=[k[0],CUT.p[1],k[1]],b=Math.exp(-a*6.5);fx.glow(o,1.0+a*3,acc,1.0*b*Math.exp(-a*5));fx.glow(o,.40,lite,1.6*Math.exp(-a*14));fx.flare(o,1.2,.012,lite,1.6*Math.exp(-a*8));const q=[];for(let i=0;i<16;i++){const s=S.far*i/15;q.push([g[0]+d2[0]*s,.03,g[1]+d2[1]*s]);}fx.ribbon(q,()=>.05*b+.008,acc,()=>1.6*b*heal);
        for(const s of few(S.sp)){const x=a/s.L;if(x<=0||x>=1)continue;const p=toss(s.p,s.v,a).p,o=toss(s.p,s.v,Math.max(0,a-.026)).p;fx.streak(p,o,s.w,x<.2?lite:s.c?acc:acc2,5.2*(1-x)**1.2);}
        /* the king goes: what was heavy turns into light */
        if(t>T.back+.05){seedN=171;for(let i=0;i<90;i++){const b=t-T.back-.05-rnd()*.35,Lf=.35+rnd()*.35,x=b/Lf,an=rnd()*6.283,r=rnd()*.24,tp=i%2&&S.topP,y0=tp?rnd()*.3:rnd()*.8;if(x<0||x>1)continue;const o=tp?S.topP:[k[0],0,k[1]];fx.streak([o[0]+Math.cos(an)*r,y0+x*.9,o[2]+Math.sin(an)*r],[o[0]+Math.cos(an)*r,y0+x*.9-.06,o[2]+Math.sin(an)*r],.007,i%3?acc:lite,2.6*Math.sin(x*3.14)*(1-sm(t,T.end-.5,T.end-.3)),1);}}}
      /* dust in the light of the window */
      const dz=sm(t,.55,1.1)*(1-sm(t,T.back,T.back+.5));if(dz>.01){seedN=23;const m=t<T.land-.045?h.p:[mix(g[0],k[0],.6),0,mix(g[1],k[1],.6)],T2=t<T.ink?t:T.ink+a;for(let i=0;i<120;i++){const p=[m[0]+(rnd()-.5)*8,rnd()*4.2-.1,m[2]+(rnd()-.5)*8],s=.03+rnd()*.08,r=.005+rnd()*.010;fx.glow([p[0]+Math.sin(T2*.9+i)*.12,p[1]+T2*s,p[2]+Math.cos(T2*.8+i*2)*.12],r*1.7,i%3?acc:i%2?acc2:lite,.85*dz*(.5+.5*Math.sin(T2*3+i*1.7)));}}
      const wv=(C,R,j)=>{if(j<=0)return;seedN=151;for(let i=0;i<64;i++){const an=i/64*6.283+rnd()*.1,x=C[0]+Math.cos(an)*R,zz=C[1]+Math.sin(an)*R,y=rnd()*.5;if(onBoard(x,zz)&&R>.2)fx.streak([x,y+.25*rnd(),zz],[x,y*.4,zz],.008,lite,1.8*j*rnd());}};if(t<1)wv(f,R1,(1-seg(t,.56,.76))*seg(t,.03,.12));if(t>T.back+.3)wv(g,R2,1-seg(t,T.end-.6,T.end-.3));}});
  if(brk)E3.shatter([.5,.51],e0,BREAK);}
/* the top half of the king at the time a: how far it slid (x), how high its middle is, how much it turned */
const TOPX=curve([[0,0,.9],[.05,.06,.5],[.24,.19,.9],[.45,.52,1.5],[.66,.86,1.0],[.90,1.0,.1],[1.3,1.03,0]]),TOPY=curve([[0,1.18,-.3],[.05,1.165,-.2],[.24,1.10,-.5],[.45,.83,-2.3],[.63,.22,-3.4]]),TOPR=curve([[0,0,0],[.05,.02,.1],[.24,.10,1.0],[.45,.72,4.4],[.64,1.72,3.5],[.72,1.90,0],[.84,1.80,0],[1.0,1.84,0]]);
function topOf(a){const b=a-.63;return[TOPX(a),a<.63?TOPY(a):.22+Math.max(0,1.0*b-4.6*b*b),TOPR(a)];}
