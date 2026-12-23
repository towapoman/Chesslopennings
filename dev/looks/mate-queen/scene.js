/* Mate with the queen. Everything is worked out from the time t, so any instant can be drawn alone.
   0 the board wakes up · .45 she rises and her eight ways light up: the whole board leans back · .92 she darts to her square · 1.24 she goes: five blows, each from another side, faster and faster, and her way
   draws a flower round the king · 1.74 up · 2.05 time holds its breath while she turns over, crown down · 2.24 she falls, spinning like a drill · 2.40 the blow: crown against crown, time almost stopped, the king is wrung
   like a cloth · 2.86 the board from above, torn in eight · 3.02 that drawing becomes the scene and everything bursts · 3.66 she lands on her square · the king's cross nails itself in the board · all bow · 4.40 back to the flat board. */
const TL={up:.92,ram:1.0,at:1.06,go:1.24,x:[1.315,1.425,1.525,1.615,1.695],rise:1.735,apex:1.98,dive:2.25,hit:2.40,top:2.86,ink:3.02,hop:3.13,land:3.68,stick:3.86,back:4.44,end:5.50};
/* the time inside the explosion: it bursts, hangs in the air and goes on */
const simC=curve([[0,0,2.4],[.12,.27,1.2],[.34,.42,.34],[.62,.57,.60],[.95,.95,1.05],[2.6,2.65,1.05]]),sim=a=>a<=0?0:a<2.6?simC(a):2.65+(a-2.6)*1.05;
/* how far in she is, 0..1: two shoves */
const ip=curve([[0,0,20],[.04,.30],[.13,.40],[.27,.50],[.33,.80],[.46,.90],[.62,1]]);
/* 1 = all the sparks and stones; less on a slow processor */let THIN=1;const few=a=>THIN<1?a.filter((_,i)=>(i*.618)%1<THIN):a;
let S=null;/* f,g,k squares [x,z]; me; pos [[piece,[x,z]]]; cap; the rest is worked out in plan() */
const near=(a,b)=>{while(a-b>Math.PI)a-=2*Math.PI;while(b-a>Math.PI)a+=2*Math.PI;return a;},ln=Math.log;
const onBoard=(x,z)=>Math.abs(x)<4&&Math.abs(z)<4,pulse=(x,w)=>Math.exp(-((x/w)**2)),STEPS=14;
let W=1,H=1,q=40,OX=0,OY=0;/* the page: size, side of a square, how far the board is from the middle */
/* a smooth way through points [time, [x,y,z]] */
function path(K){const n=K.length,m=K.map((k,i)=>{const a=K[Math.max(0,i-1)],b=K[Math.min(n-1,i+1)];return k[2]||V3.sub(b[1],a[1]).map(v=>v/(b[0]-a[0]));});
  return t=>{if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=0;while(t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],s=(t-K[i][0])/h,s2=s*s,s3=s2*s,A=2*s3-3*s2+1,B=(s3-2*s2+s)*h,C=3*s2-2*s3,D=(s3-s2)*h;return[0,1,2].map(j=>A*K[i][1][j]+B*m[i][j]+C*K[i+1][1][j]+D*m[i+1][j]);};}
const MID=.74,TIP=1.50;
function plan(){const{f,g,k}=S,T=TL,D=S.D=Math.hypot(k[0]-g[0],k[1]-g[1])||1,u=S.u=[(k[0]-g[0])/D,(k[1]-g[1])/D];S.kc=S.kp[0]==='b'?1:0;const w=S.me[0]==='w';
  S.acc=w?[.50,.20,1.0]:[1.0,.09,.22];S.lite=w?[.84,.72,1]:[1,.64,.60];S.hot=[1,.50,.13];S.gold=[1,.78,.44];S.cool=w?[.20,.12,.60]:[.42,.08,.26];S.rim=w?[.72,.50,1.20]:[1.05,.46,.56];
  S.kC=[k[0],1.0,k[1]];
  /* which side the camera looks from: across her line, and as near to the player as it can */
  const cs=[1,-1].map(s=>near(Math.atan2(-s*u[1]*.97-u[0]*.24,s*u[0]*.97-u[1]*.24),0)).sort((a,b)=>Math.abs(a)-Math.abs(b)),aS=S.aS=cs[0],sg=S.sg=Math.sign(near(Math.atan2(-u[0],-u[1]),aS)-aS)||1;S.vw=[Math.sin(aS),0,Math.cos(aS)];
  /* the flower: in from one side, out by another, always through the king */
  const a0=Math.atan2(-u[1],-u[0]),K=[[T.go,[g[0]-u[0]*.16,.80,g[1]-u[1]*.16],[u[0]*3,1,u[1]*3]]];S.hits=[];let a=a0;
  T.x.forEach((x,i)=>{const b=a+Math.PI+Math.PI/4*sg,di=V3.norm([Math.cos(b)-Math.cos(a),0,Math.sin(b)-Math.sin(a)]),n=[-di[2],0,di[0]],o=(i%2?-1:1)*.16,y=[1.02,.84,1.16,.92,1.10][i];S.hits.push({t:x,d:di,y});K.push([x,[k[0]+n[0]*o,y,k[1]+n[2]*o]]);
    const last=i===T.x.length-1,tn=last?T.rise+.05:(x+T.x[i+1])/2,R=last?1.15:1.85;K.push([tn,[k[0]+Math.cos(b)*R,last?2.7:1.95+.12*(i%2),k[1]+Math.sin(b)*R]]);a=b;});
  K.push([T.apex,[k[0],3.95,k[1]],[0,1.6,0]],[T.dive,[k[0],4.18,k[1]],[0,0,0]]);S.way=path(K);
  S.cf=null;S.spin=curve([[.42,0,0],[T.up,2.4,6],[T.at,5.6],[T.go,7.0,12],[T.rise,27],[T.apex,33.5],[T.apex+.12,34.4,3],[T.dive,35.4,14],[T.hit,42,46],[T.hit+.05,42.5],[T.hit+.27,43.2],[T.hit+.34,44.1],[T.ink,45.2,26],[T.hop,47.6],[T.land,54.4,1.5],[T.land+.35,54.98]]);
  S.flp=curve([[T.apex-.13,0,0],[T.apex+.17,Math.PI,0],[T.hop,Math.PI,0],[T.land-.05,Math.PI*4+.10],[T.land,Math.PI*4,0]]);
  const z=T.end-.14,h=T.hit,j=T.ink,l=T.land,ab=aS*.42,aE=aS+sg*-.50,o2=aS+sg*.42;S.cut=near(aS*.5,0);
  S.camA={az:curve([[0,0,0],[.10,0,0],[.74,ab],[T.up,ab*1.12],[T.go,aS],[T.rise,o2],[T.apex,o2+sg*.05],[T.dive,o2],[h,aS+sg*.10],[h+.14,aS],[T.top,aE]]),
    el:curve([[0,1.5708,0],[.08,1.545],[.70,.20],[T.up,.13],[T.go,.09],[T.rise,.05],[T.apex-.02,-.52],[T.dive,-.58],[h,-.02],[h+.13,.02],[T.top,.13]]),
    ld:curve([[0,ln(21),0],[.10,ln(20)],[.70,ln(3.4)],[T.up,ln(3.1)],[T.go,ln(3.3)],[T.rise,ln(3.4)],[T.apex,ln(5.0)],[T.dive,ln(4.6)],[h,ln(2.6)],[T.top,ln(2.1)]]),
    n:n0=>curve([[0,ln(n0),0],[.08,ln(n0*.99)],[.70,ln(3.3)],[T.up,ln(2.9)],[T.go-.06,ln(3.2)],[1.36,ln(4.1)],[T.rise,ln(4.1)],[T.apex,ln(4.05)],[T.dive,ln(3.5)],[h-.02,ln(2.6)],[h+.05,ln(2.42)],[h+.13,ln(2.36)],[h+.16,ln(2.36)],[h+.27,ln(2.25)],[h+.33,ln(2.62)],[T.top,ln(2.30)]]),
    roll:curve([[0,0,0],[.60,-.05],[T.up,.03],[T.go,-.05],[1.5,.07],[T.rise,-.06],[T.apex,.05],[T.dive,.09],[h,-.10],[h+.05,-.22],[h+.13,-.20],[h+.20,.07],[h+.27,.07],[h+.33,.15],[T.top,.17]])};
  const zL=S.zL=aS*.72,z0=aS*.60;
  S.camD={az:curve([[j,S.cut],[j+.60,zL],[T.back,z0],[z,0,0]]),el:curve([[j,1.5708,0],[j+.05,1.53],[l-.06,.16],[T.back-.06,.12],[z,1.5708,0]]),ld:curve([[j,ln(9)],[j+.12,ln(8)],[l-.05,ln(3.6)],[T.back-.02,ln(3.1)],[z,ln(21),0]]),
    n:n0=>curve([[j,ln(7.6),.5],[j+.16,ln(8.3)],[l-.05,ln(3.7)],[l+.30,ln(3.1)],[T.back-.02,ln(2.85)],[z,ln(n0),0]]),roll:curve([[j,.22],[j+.5,-.05],[l,.03],[T.back,0],[z,0,0]]),to:curve([[T.back-.04,0,0],[z,1,0]]),w:curve([[j,1,0],[j+.18,1],[l,0,0]])};
  bits();}
/* how high the king's square is, and the points of her crown while she screws it in */
const kY=t=>tileY(S.k,t),tipY=t=>{const e=t-TL.hit;return e<0?1.60:kY(t)+mix(1.60,.62,ip(e))-(t>TL.ink?.42*sm(t,TL.ink,TL.ink+.07):0);};
/* where the queen is. C its middle, U where her crown points */
function hero(t){const{f,g,k,u}=S,T=TL,b=t-T.land;let C,U=null,ang=0,sq=0;
  if(t<T.up){const r=sm(t,.44,.80);C=[f[0],MID+.26*r+.02*Math.sin(t*7)*r,f[1]];sq=-.05*r+.10*sm(t,.80,.90);}
  else if(t<T.go){const x=clamp((t-T.up)/(T.at-T.up)),e=x<1?x*x*(3-2*x)*.4+.6*E.o(x):1,m=V3.norm([g[0]-f[0],0,g[1]-f[1]]),o=sm(t,T.at,T.go-.03);C=[mix(f[0],g[0],e)-u[0]*.16*o,MID+.26*(1-e)+.06*o,mix(f[1],g[1],e)-u[1]*.16*o];
    const L=.62*Math.sin(x*Math.PI)**.8,bk=.40*o,br=-.24*Math.sin(clamp((t-T.at+.02)/.12)*Math.PI);U=V3.norm([m[0]*(L+br)-u[0]*bk,1,m[2]*(L+br)-u[1]*bk]);sq=.16*o;}
  else if(t<T.dive){C=S.way(t);const v=V3.sub(S.way(t+.004),S.way(t-.004)),d=V3.norm(v),x=sm(t,T.go,T.go+.05),y=sm(t,T.rise+.02,T.apex-.12);U=V3.norm(V3.mix(V3.mix([-u[0]*.4,1,-u[1]*.4],d,x),[0,1,0],y));if(U[1]<-.92)U=V3.norm([U[0]+.1,U[1],U[2]]);sq=-.14*x*(1-y);}
  else if(t<T.hit){const x=seg(t,T.dive,T.hit),e=x*x*(.55+.45*x),c1=tipY(T.hit)+(TIP-MID);C=[k[0],mix(4.18,c1,e),k[1]];sq=-.22*sm(x,.2,.8);}
  else if(t<T.hop){const e=t-T.hit;C=[k[0],tipY(t)+(TIP-MID)*(1-.10*ip(e)),k[1]];sq=.10*ip(e)-.16*Math.exp(-e*40);}
  else if(t<T.land){const x=seg(t,T.hop,T.land),y0=tipY(T.hop)+(TIP-MID)*.9,e=x*.7+.3*ss(x);C=[mix(k[0],g[0],e),mix(y0,MID,x)+(4.6+.25*S.D)*x*(1-x),mix(k[1],g[1],e)];sq=-.08*Math.sin(x*3.14);}
  else{C=[g[0],MID+tileY(g,t),g[1]];sq=.24*Math.exp(-b*9)*Math.cos(b*23);U=V3.norm([-u[0]*.16*Math.exp(-b*7)*Math.sin(b*16),1,-u[1]*.16*Math.exp(-b*7)*Math.sin(b*16)]);}
  let R;if(t>T.apex-.13&&t<T.land){ang=S.flp(t);R=M34.RA(S.vw,ang*(t>T.hop?-1:1));}else{U=U||[0,1,0];const ax=V3.cross([0,1,0],U),s=V3.len(ax);R=s<1e-5?M34.id():M34.RA(ax.map(v=>v/s),Math.atan2(s,U[1]));}
  /* on the floor what gives is above her foot */const lo=t<T.go||t>=T.land?-MID*sq:0,M=M34.of(M34.T(C[0],C[1]+lo,C[2]),R,M34.RY(S.spin(t)),M34.S(1+sq*.5,1-sq,1+sq*.5),M34.T(0,-MID,0));
  return{M,C,U:[R[1],R[5],R[9]],mid:M34.ap(M,[0,MID,0]),top:M34.ap(M,[0,1.46,0]),foot:M34.ap(M,[0,0,0])};}
/* how fast something turned between two instants */
const turn=(A,B)=>{const l=Math.hypot(A[1],A[5],A[9])*Math.hypot(B[1],B[5],B[9])||1,r=(i,j)=>(A[i*4]*B[j*4]+A[i*4+1]*B[j*4+1]+A[i*4+2]*B[j*4+2])/l;return[.5*(r(2,1)-r(1,2)),.5*(r(0,2)-r(2,0)),.5*(r(1,0)-r(0,1))];};
/* the king: each blow throws its head to a side; then it is wrung */
function lean(t){let x=0,z=0,c=0;for(const h of S.hits){const a=t-h.t;if(a<-.012)continue;const A=.50*sm(a,-.012,.022)*Math.exp(-Math.max(0,a)*8.5)*Math.cos(Math.max(0,a)*13);x+=h.d[0]*A;z+=h.d[2]*A;c++;}return{x,z,A:Math.hypot(x,z),c};}
function bent(t){const e=t-TL.hit,P=ip(e),L=lean(t),l=L.A||1,ty=tipY(t)-kY(t);return e<0?{uB:[0,0,0,0],uBh:[L.x/l,L.z/l,0,L.A],uSo:[9,0,0]}:{uB:[2.9*P+.9*Math.max(0,e-.05),Math.max(0,1-(ty+.05)/1.53),Math.min(1,P*1.25),1.1*Math.exp(-e*5)+.35*P],uBh:[1,0,e*46,.05*Math.sin(e*31)],uSo:[ty+.02,0,0]};}
/* its cross: it breaks off, flies very high and nails itself in the board in front of her */
function crossAt(t){const{k,g,u,vw}=S,T=TL,e=t-T.hit,s=1.0;if(e<0){const L=lean(t),l=L.A||1;return M34.of(M34.T(k[0],kY(t),k[1]),M34.RA([L.z/l,0,-L.x/l],L.A),M34.T(0,1.515,0));}
  const sd=[u[0]*.35+vw[0]*.55-u[1]*.1,u[1]*.35+vw[2]*.55+u[0]*.1],p1=[k[0]+sd[0]*.95,2.15,k[1]+sd[1]*.95],G=S.nail;if(t<T.ink){const x=ip(e)*.55+.45*seg(e,0,T.ink-T.hit);return M34.of(M34.T(mix(k[0],p1[0],x),mix(1.60,p1[1],E.o(x)),mix(k[1],p1[2],x)),M34.RA(vw,-1.2*x-.2),M34.RY(1.4*x),M34.T(0,-.11,0));}
  const x=seg(t,T.ink,T.stick),b=t-T.stick,z=1+.75*sm(x,.1,.6);if(b<0)return M34.of(M34.T(mix(p1[0],G[0],x),mix(p1[1],-.045,x)+9.2*x*(1-x),mix(p1[2],G[1],x)),M34.RA(vw,-1.4+(1.4+.24-6.2832*3)*(1-(1-x)*(1-x)*.55-(1-x)*.45)),M34.RY(1.4*(1-x)+S.aS*x),M34.S(z,z,z),M34.T(0,-.11*(1-sm(x,.85,1)),0));
  return M34.of(M34.T(G[0],-.045+tileY(G,t),G[1]),M34.RA(vw,.24+.20*Math.exp(-b*8)*Math.sin(b*52)),M34.RY(S.aS),M34.S(z,z,z));}
/* the squares move like water: a ring from each blow */
function tileY(s,t){const T=TL;if(t<.44)return 0;let y=0;const wv=(c,a,A,sp,dc)=>{if(a<=0)return;const D=Math.hypot(s[0]-c[0],s[1]-c[1]),x=a*sp-D;if(x>0)y+=A*Math.exp(-D*.24)*Math.exp(-x*dc)*Math.sin(x*2.4);};
  wv(S.f,t-.46,-.09,9,1.2);wv(S.f,t-T.up,-.14,8,1.1);wv(S.g,t-T.go,-.16,9,1.1);for(const h of S.hits)wv(S.k,t-h.t,-.07,10,1.5);
  const e=t-T.hit,j=t-T.ink,cr=1-sm(t,T.back-.05,T.end-.42);if(e>0){const s0=j>0?sim(j):0,P=ip(e),E0=Math.hypot(s[0]-S.k[0],s[1]-S.k[1]);wv(S.k,.06+.16*P+e*.10+s0,-.42,8,.8);y+=-.17*P*Math.exp(-E0*E0*1.3)+.10*P*Math.exp(-((E0-1.25)**2)*2.2)*(j>0?Math.exp(-j*2):1);if(j>0){wv(S.k,s0,-.72,8,.72);y-=.13*Math.exp(-E0*E0*.9)*sm(j,0,.06);}}
  wv(S.g,t-T.land,-.28,7.5,1.0);wv(S.nail,t-T.stick,-.07,8,1.2);return y*cr;}
/* a thrown thing: it falls, bounces twice and stays; over the edge it keeps falling */
function toss(p,v,a,g=9.5){let y=p[1]+v[1]*a-g/2*a*a,x=p[0]+v[0]*a,z=p[2]+v[2]*a;const t1=(v[1]+Math.sqrt(v[1]*v[1]+2*g*Math.max(0,p[1]-.05)))/g;let rot=1;
  if(a>t1){const X=p[0]+v[0]*t1,Z=p[2]+v[2]*t1;if(onBoard(X,Z)){let b=a-t1,vy=(g*t1-v[1])*.38,T=2*vy/g,q=.55;x=X+v[0]*q*Math.min(b,T);z=Z+v[2]*q*Math.min(b,T);y=.05+Math.max(0,vy*b-g/2*b*b);if(b>T){const c=Math.min(b-T,.5);x+=v[0]*.25*(c-c*c);z+=v[2]*.25*(c-c*c);y=.05;}rot=(t1+Math.min(b,T)*.7+Math.min(Math.max(0,b-T),.3)*.3)/Math.max(a,.001);if(!onBoard(x,z))y=.05-g/2*Math.max(0,b-T)**2;}}
  return{p:[x,y,z],r:rot*a};}
/* sparks, stones and smoke are thrown once, here. b = with which clock: 0 everything bursts, 2 the piece it takes, 3.. each of the five blows */
function bits(){const sp=S.sp=[],st=S.st=[],pu=S.pu=[],{g,k,u}=S,r2=()=>rnd()*2-1;seedN=5;const kb=S.kc;
  S.nail=[g[0]+u[0]*.98+S.vw[0]*.10,g[1]+u[1]*.98+S.vw[2]*.10];
  const S1=(b,p,v,L,w,c)=>sp.push({b,p,v,L,w,c}),stone=(b,p,v,z,blk,ht,sh)=>st.push({b,p,v,z,blk,ht,sh,ax:V3.norm([r2(),r2(),r2()]),ws:3+rnd()*10,a:rnd()*6,q:[.7+rnd()*.8,.5+rnd()*.9]}),puff=(b,p,v,z,L,a,h)=>pu.push({b,p,v,z,L,a,h,s:rnd()});
  /* chips that turn round the wound during the blow */S.ic=[];for(let i=0;i<46;i++)S.ic.push({a:rnd()*6.283,q:.14+rnd()*1.1,y:r2()*.5+.05,z:.02+rnd()*rnd()*.085,sh:i%3?'shard':'slab',ax:V3.norm([r2(),r2(),r2()]),r:rnd()*6,ws:1+rnd()*3});
  S.hits.forEach((h,i)=>{for(let n=0;n<26;n++){const q=2+rnd()*8;S1(3+i,[k[0],h.y,k[1]],[h.d[0]*q+r2()*q*.5,r2()*q*.45+1,h.d[2]*q+r2()*q*.5],.14+rnd()*.35,.006+rnd()*.008,n%3);}for(let n=0;n<7;n++){const q=1.5+rnd()*4;stone(3+i,[k[0]+h.d[0]*.15,h.y,k[1]+h.d[2]*.15],[h.d[0]*q+r2()*1.4,1+rnd()*3,h.d[2]*q+r2()*1.4],.025+rnd()*rnd()*.07,kb,.8,n%3?'shard':'slab');}});
  /* it bursts: most of it along her eight ways */for(let i=0;i<300;i++){const w=i%5<3,an=w?((i*7)%8)*.7854+r2()*.10:rnd()*6.283,q=2+rnd()*(w?11:6);S1(0,[k[0]+Math.cos(an)*.2,.15+rnd()*.6,k[1]+Math.sin(an)*.2],[Math.cos(an)*q,w?.6+rnd()*3.4:1+rnd()*8,Math.sin(an)*q],.35+rnd()*.9,.007+rnd()*.010,i%4);}
  for(let i=0;i<150;i++){const w=i%5<3,an=w?((i*3)%8)*.7854+r2()*.16:rnd()*6.283,q=1+rnd()*(w?6:3);stone(0,[k[0]+Math.cos(an)*(.1+rnd()*.3),.1+rnd()*.7,k[1]+Math.sin(an)*(.1+rnd()*.3)],[Math.cos(an)*q,1.6+rnd()*6,Math.sin(an)*q],.045+rnd()*rnd()*.17,kb,1,i%3?'shard':'slab');}
  for(let i=0;i<46;i++){const an=rnd()*6.283,r=rnd()*1.1,q=1+rnd()*2.6;stone(0,[k[0]+Math.cos(an)*r,.06,k[1]+Math.sin(an)*r],[Math.cos(an)*q,2.4+rnd()*5,Math.sin(an)*q],.05+rnd()*rnd()*.13,i%2,.4,'slab');}
  for(let i=0;i<30;i++){const an=i/30*6.283+rnd()*.2,q=2.6+rnd()*1.6;puff(0,[k[0]+Math.cos(an)*.40,.10,k[1]+Math.sin(an)*.40],[Math.cos(an)*q,.3+rnd()*.7,Math.sin(an)*q],.38+rnd()*.32,.8+rnd()*.5,.42,.6);}
  /* she lands */for(let i=0;i<20;i++){const an=i/20*6.283+rnd()*.25,q=2.2+rnd()*1.4;puff(1,[g[0]+Math.cos(an)*.40,.08,g[1]+Math.sin(an)*.40],[Math.cos(an)*q,.2+rnd()*.3,Math.sin(an)*q],.24+rnd()*.2,.6+rnd()*.3,.36,0);}
  for(let i=0;i<40;i++){const an=rnd()*6.283,q=1.5+rnd()*3.5;S1(1,[g[0]+Math.cos(an)*.38,.05,g[1]+Math.sin(an)*.38],[Math.cos(an)*q,.6+rnd()*3.5,Math.sin(an)*q],.25+rnd()*.4,.006+rnd()*.007,i%3);}
  /* the piece it takes */if(S.cap){const blk=S.cap[0][0]==='b'?1:0,m=V3.norm([g[0]-S.f[0],0,g[1]-S.f[1]]);for(let i=0;i<70;i++){const an=rnd()*6.283,y=rnd()*.9,q=.6+rnd()*2.6,f=1+rnd()*6;stone(2,[g[0]+Math.cos(an)*.2,y+.06,g[1]+Math.sin(an)*.2],[Math.cos(an)*q+m[0]*f,.8+rnd()*4.5,Math.sin(an)*q+m[2]*f],.035+rnd()*rnd()*.10,blk,.7,i%3?'shard':'slab');}
    for(let i=0;i<70;i++){const an=rnd()*6.283,q=1+rnd()*4,f=1+rnd()*6;S1(2,[g[0],.2+rnd()*.5,g[1]],[Math.cos(an)*q+m[0]*f,rnd()*5,Math.sin(an)*q+m[2]*f],.2+rnd()*.5,.006+rnd()*.008,i%3);}}}
/* the clock of what flew before the blow goes slow with it, and then on */
const slowT=t=>t<TL.dive-.2?t:t<TL.ink?TL.dive-.2+(t-TL.dive+.2)*.35:TL.dive-.2+(TL.ink-TL.dive+.2)*.35+sim(t-TL.ink);
const clock=(b,t)=>b===0?sim(t-TL.ink):b===1?t-TL.land:slowT(t)-(b===2?TL.ram:TL.x[b-3]);
/* ts = the instant of the shaking: the same for both ends of the blur, or everything would be blurred */
function cameraAt(t,ts=t){const m=Math.min(W,H*.84),n0=m/q;if(S.n0!==n0||!S.nC){S.nC=S.camA.n(n0);S.nD=S.camD.n(n0);S.n0=n0;}
  const T0=TL,tall=W/H<.8,{g,k,u}=S;let C,T,n,o,zoom;const pw=tall?1.20-.18*sm(t,T0.rise,T0.apex)+.10*sm(t,T0.dive,T0.hit):1;
  if(t<T0.top){C=S.camA;const h=hero(Math.min(t,T0.go)),fo=sm(t,.08,.68),wk=sm(t,T0.go-.10,T0.go+.13),wa=sm(t,T0.rise-.03,T0.apex-.02)*(1-sm(t,T0.dive+.02,T0.hit)),cy=mix(1.0,tipY(Math.max(t,T0.hit))-.10+.14*sm(t,T0.hit+.13,T0.top),sm(t,T0.dive,T0.hit)),gk=S.D>1.5?sm(t,T0.at-.05,T0.go)*.30:.30*sm(t,T0.at-.05,T0.go);
    T=[h.C[0]*fo,(h.C[1]-.06)*fo,h.C[2]*fo];T=V3.mix(T,[mix(g[0],k[0],.5),.78,mix(g[1],k[1],.5)],gk);T=V3.mix(T,[k[0],mix(cy,3.24,wa),k[1]],wk);n=S.nC(t);o=1-fo;zoom=mix(1,pw,fo);}
  else if(t<T0.ink){C={az:()=>S.cut,el:()=>1.5707,ld:()=>ln(9),roll:()=>.22};n=mix(ln(5.4),ln(7.6),E.o(seg(t,T0.top,T0.ink)));T=[k[0],0,k[1]];o=0;zoom=tall?1.1:1;}
  else{C=S.camD;const e=C.to(t),w=C.w(t),h=hero(t),y=mix(.70,0,w),sd=.34*sm(t,T0.land-.3,T0.stick);T=[mix(g[0],k[0],w),y,mix(g[1],k[1],w)];/* it follows her down */const f=sm(t,T0.hop,T0.hop+.2)*(1-sm(t,T0.land-.12,T0.land+.10))*.45;T=V3.mix(T,h.C,f);T=V3.add(T,[u[0],0,u[1]],sd);T=V3.mix(T,[0,0,0],e);n=S.nD(t);o=e;zoom=mix(tall?mix(1.1,1.22,1-w):1,1,e);}
  const D=Math.exp(C.ld(t)),s=m/Math.exp(n)/zoom,a=C.az(t),el=C.el(t),ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(a),ca=Math.cos(a);let X=[ca,0,-sa],Y=[-se*sa,ce,-se*ca],Z=[-ce*sa,-se,-ce*ca];
  let sh=0,r=C.roll(t);const ex=(t0,A,d)=>{if(ts>t0)sh+=A*Math.exp(-(ts-t0)*d);};if(ts<T0.hit){ex(T0.up,.045,9);ex(T0.go,.06,9);T0.x.forEach((x,i)=>ex(x,.050+.010*i,12));}else if(ts<T0.ink){ex(T0.hit,.085,9);ex(T0.hit+.28,.085,8);ex(T0.top,.05,6);sh+=.004;}else{ex(T0.ink,.22,5.5);ex(T0.land,.12,8);ex(T0.stick,.055,10);}
  const nx=Math.sin(ts*67)+.6*Math.sin(ts*107+1),ny=Math.cos(ts*79)+.6*Math.sin(ts*119+2);T=V3.add(V3.add(T,X,nx*sh*.5),Y,ny*sh*.5);r+=sh*.14*Math.sin(ts*57);
  const cr=Math.cos(r),sr=Math.sin(r);[X,Y]=[V3.add(X.map(v=>v*cr),Y,sr),V3.add(Y.map(v=>v*cr),X,-sr)];let eye=V3.add(T,Z,-D);if(eye[1]<.12)eye=[eye[0],.12,eye[2]];
  return{eye,X,Y,Z,F:s*D,W,H,cx:OX*o,cy:OY*o+(1-o)*H*(tall?.04:.03),T,D};}
const COL={hot:[1,.86,.62]};
/* the drawings, as short as a blink: two at the touch, one from above. Between them, the scene itself with time almost stopped. [from, to, which, inverted] */
const INKS=[[0,.045,0,1],[.045,.125,0,0],[TL.top-TL.hit,TL.ink-TL.hit,1,0]];
function draw(E3,t){const e=t-TL.hit,i=INKS.find(i=>e>=i[0]&&e<i[1]);if(!i){S.held=null;scene(E3,t);return;}
  /* as in films drawn by hand, each drawing stays for .05 s: the graphics card has time to do it well, and nothing after it comes late */const n=Math.floor((e-i[0])/.05+1e-6),key=[i[0],n,W,H,E3.gl.canvas.width].join();if(S.held===key)return;S.held=key;blow(E3,TL.hit+i[0]+n*.05+.004,i[2],i[3]);}
const chips=(E3,t,K)=>{const e=t-TL.hit,P=ip(e),y=tipY(t);for(const o of S.ic){const a=o.a+(1.5*P+e*1.2)/(.4+o.q),r=.16+o.q*(.25+.95*P);E3.put(o.sh,M34.of(M34.T(S.k[0]+Math.cos(a)*r,y+o.y*(.4+P)+.10*P,S.k[1]-Math.sin(a)*r),M34.RA(o.ax,o.r+o.ws*P),M34.S(o.z,o.z,o.z)),K);}};
/* the blow. The same place, the same camera, time almost stopped: only the two of them, the board and what flies off */
function blow(E3,t,top,inv){const T=TL,e=t-T.hit,P=ip(e),cd=cameraAt(t);E3.camera(cd);const h=hero(t),{k}=S,w=S.me[0]==='b'?1:0,z=[0,0,0],y=tipY(t),c=[k[0],y+.04,k[1]],to=V3.norm(V3.sub(cd.eye,c));
  for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=i-3.5,q=r-3.5;E3.put('tile',M34.T(x,tileY([x,q],t)-.26,q),[x,q,0,0]);}
  if(!top){E3.put('Kx',M34.T(k[0],kY(t),k[1]),[0,1,0,1.4]);E3.put('H',h.M,[0,1,0,2]);E3.put('cross',crossAt(t),[0,1,0,1.9]);}
  const p1=V3.add(V3.add(c,to,.6),cd.X,.55),p2=V3.add(V3.add(c,cd.X,-1.0),to,.4);
  E3.frame({t,L:1,n:1,fast:false,b:'start',key:V3.norm(V3.add(V3.add(to,cd.X,.8),[0,.45,0])),keyC:[.75,.75,.75],rim:V3.norm(V3.add(cd.X,to,-.5)),rimC:[1.5,1.5,1.5],acc:z,hotC:z,cool:z,sky:z,amb:.05,pt:[{p:p1,k:2.2,c:z},{p:p1,k:1.6,c:[1.7,1.7,1.7]},{p:p2,k:1.2,c:[.35,.35,.35]}],spot:[k[0],k[1],6],shC:[k[0],.6,k[1]],shR:2.8,wave:[0,0,99,0],hits:[[0,0,0,0],[0,0,0,0]],star:[0,0,0,0],starC:z,ring:[0,0,0,0],king:z,pic:false,glow:c,ray:0,
    focus:top?[k[0],0,k[1]]:c,blur:0,prev:null,heroV:z,heroW:z,heroC:c,radial:0,chroma:0,flash:0,shock:[0,0,1],df:bent(t),im:{u:{uE:e,uP:P,uI:inv,uM:top,uG:E.o(seg(t,T.top-.02,T.ink+.03)),uKq:k,uBk:[w,S.kc]}}});}
function scene(E3,t){const T=TL,st=t>=T.hit&&t<T.ink,e=t-T.hit,P=ip(e),cd=cameraAt(t),c=E3.camera(cd),h=hero(t),{f,g,k,u,acc,hot,lite,gold}=S,hit=t>=T.ink,a=t-T.ink,s=sim(a),back=t>T.back+.24,b=t-T.land,bs=t-T.stick;
  const L=sm(t,.02,.62)*(1-sm(t,T.end-.56,T.end-.12)),n=sm(t,.0,.50)*(1-sm(t,T.end-.52,T.end-.02)),heal=1-sm(t,T.back-.05,T.back+.55);
  const R1=E.i(seg(t,.03,.80))*3+seg(t,.03,.80)*9.5,R2=seg(t,T.back+.30,T.end-.20)*11.5;
  const rev=p=>back?1-ss((R2-Math.hypot(p[0]-g[0],p[1]-g[1]))/1.5):ss((R1-Math.hypot(p[0]-f[0],p[1]-f[1]))/1.7);
  const sky=sm(t,T.rise,T.apex)*(1-sm(t,T.hit,T.hit+.1)),dive=sm(t,T.dive,T.hit)*(t<T.hit?1:0),rage=sm(t,T.go,T.go+.1)*(1-sm(t,T.hop,T.land)),power=sm(t,.40,.80)*(1-.40*sm(t,T.land,T.land+.4))*(1-sm(t,T.back,T.back+.5));
  let lh=0;for(const x of T.x)if(t>x)lh+=Math.exp(-(t-x)*20);
  for(let r=0;r<8;r++)for(let i=0;i<8;i++){const x=i-3.5,z=r-3.5,p=[x,z],y=tileY(p,t),e=.1;let gx=0,gz=0,gl=0;if(t>.44){gx=(tileY([x+e,z],t)-y)/e;gz=(tileY([x,z+e],t)-y)/e;}
    if(x===g[0]&&z===g[1]&&t<T.go+.3){const u=t-.45;if(u>0)gl=(1.2*Math.exp(-u*5)+.42+.12*Math.sin(t*8))*(1-sm(t,T.go,T.go+.3));}
    if(x===k[0]&&z===k[1]&&t>1.1&&t<T.hit)gl=1.1*sm(t,1.12,1.3);
    E3.put('tile',M34.of(M34.T(x,y-.26,z),M34.RZ(clamp(gx,-.4,.4)*.7),M34.RX(-clamp(gz,-.4,.4)*.7),M34.S(1+.0032*(1-L),1,1+.0032*(1-L))),[x,z,gl*L,0]);}
  /* what is between the lens and the scene fades away; once the way back starts, the flat board brings it back */
  const RV=new Map(),tf=T.back+.22,cv=t>tf?(S.cf||(S.cf=cameraAt(tf))):cd,aims=t<T.go?[h.mid,h.top]:t<T.ink?[[k[0],.9,k[1]],[k[0],1.5,k[1]]]:[h.mid,h.top,[k[0],.2,k[1]]];if(t>T.at-.05&&t<T.go)aims.push([k[0],.9,k[1]]);if(hit)aims.push([S.nail[0],.3,S.nail[1]]);const clear=sm(t,.45,.75)*(1-(hit?1-sm(t,T.ink+.25,T.ink+.5):0));
  S.pos.sort((a,b)=>(a[1][0]-b[1][0])*c.Z[0]+(a[1][1]-b[1][1])*c.Z[2]);
  for(const[pc,p]of S.pos){const isK=p[0]===k[0]&&p[1]===k[1];if(isK&&hit)continue;const rv=rev(p);
    if(isK){if(rv<=.01)continue;const crk=t<T.x[0]?0:Math.min(.40,.055*lean(t).c+.10*lh)+.16*P;E3.put('Kx',M34.T(k[0],tileY(p,t),k[1]),[S.kc,rv,crk,1.4]);RV.set(p,1);continue;}
    if(st&&(p[0]-k[0])*c.Z[0]+(p[1]-k[1])*c.Z[2]<.45){RV.set(p,0);continue;}
    let gone=0,y=tileY(p,t),A=[1,0,0],tilt=0;const N=pc[1]==='N',ya=N?(pc[0]==='w'?1.5708:-1.5708)*(S.wUp?1:-1):0,Df=Math.hypot(p[0]-f[0],p[1]-f[1])||1,Dg=Math.hypot(p[0]-g[0],p[1]-g[1])||1,Dk=Math.hypot(p[0]-k[0],p[1]-k[1])||1;
    /* leaning: it turns on the edge of its foot */let bx=0,bz=0;const lay=(d,x)=>{bx+=d[0]*x;bz+=d[1]*x;};
    if(t>.44&&t<1.3)lay([(p[0]-f[0])/Df,(p[1]-f[1])/Df],.32*sm(t,.47+Df*.040,.62+Df*.040)*(1-sm(t,.86+Df*.02,1.10+Df*.02)));
    if(t>T.hit&&t<T.ink)lay([(p[0]-k[0])/Dk,(p[1]-k[1])/Dk],.22*P*Math.exp(-Dk*.25));
    if(b>-.02)lay([(g[0]-p[0])/Dg,(g[1]-p[1])/Dg],(.46*sm(b,.10+Dg*.022,.40+Dg*.022)-.07*Math.exp(-(((b-.50-Dg*.022)/.08)**2)))*(1-sm(t,T.back+.02,T.back+.34)));
    if(hit){const x=(s-Dk*.040)/.50;if(x>0&&x<1){const w=Math.sin(x*Math.PI);y+=w*1.0*Math.exp(-Dk*.17);lay([(p[0]-k[0])/Dk,(p[1]-k[1])/Dk],Math.sin(x*6.283)*.30*Math.exp(-Dk*.17));}}
    tilt=Math.hypot(bx,bz);const dx=tilt?bx/tilt:0,dz=tilt?bz/tilt:0;A=tilt?[dz,0,-dx]:[1,0,0];
    {const V=[p[0],y+.5,p[1]],w0=.52;for(const q of aims){const dir=V3.sub(q,cv.eye),dl=V3.len(dir),du=V3.norm(dir),r=V3.sub(V,cv.eye),al=V3.dot(r,du),of=V3.sub(r,du.map(v=>v*al)),off=Math.hypot(V3.dot(of,cv.X),V3.dot(of,cv.Y)*.55);if(al<dl-.35)gone=Math.max(gone,clear*(1-ss((off-w0)/.34)));}const nr=Math.hypot(V[0]-cv.eye[0],V[2]-cv.eye[2],Math.max(0,cv.eye[1]-1.6));gone=Math.max(gone,clear*(1-ss((nr-.95)/.6)));}
    RV.set(p,rv*(1-gone));if(rv<=.01||gone>.985)continue;if(gone<.012)gone=0;const R=.34;
    E3.put(pc[1],M34.of(M34.T(p[0]+dx*R,y,p[1]+dz*R),M34.RA(A,tilt),M34.T(-dx*R,0,-dz*R),M34.RY(ya)),[pc[0]==='b'?1:0,rv,gone,0]);}
  if(S.cap&&t<T.ram){const p=S.cap[1],rv=rev(p);if(rv>.01)E3.put(S.cap[0][1],M34.T(p[0],tileY(p,t),p[1]),[S.cap[0][0]==='b'?1:0,rv,0,0]);}
  {const rv=t<1?rev(f):back?rev(g):1;if(rv>.005)E3.put('H',h.M,[S.me[0]==='b'?1:0,rv,power*(.50+.10*rage+.25*sky+.5*dive+.9*pulse(b-.04,.16)),2]);}
  {const rv=t<1?rev(k):1-sm(t,T.back+.02,T.back+.40);if(rv>.02)E3.put('cross',crossAt(t),[S.kc,hit||t>1?1:rv,t>T.back?1-rv:0,0]);}
  /* what she leaves behind in the air */
  if(t>T.up&&t<T.hit||hit&&t<T.land+.06){const v=(t<T.go?1-sm(t,T.at,T.at+.1):hit?.8:1)*(1-sky*(1-dive));if(v>.02)for(let i=1;i<6;i++){const tt=t-i*.013;if(tt>(hit?T.hop:t>T.go?T.go:T.up))E3.put('H',hero(tt).M,[0,1.02,.62*v*(1-i/6.5),9]);}}
  if(st)chips(E3,t,[S.kc,1,.5,1]);
  if(t>T.ram&&heal>.01)for(const o of few(S.st)){const x=clock(o.b,t);if(x<=0)continue;const j=toss(o.p,o.v,x);if(j.p[1]<-5)continue;const z=o.z*heal;if(z<.004)continue;E3.put(o.sh,M34.of(M34.T(...j.p),M34.RA(o.ax,o.ws*j.r+o.a),M34.S(z*o.q[0],z*o.q[1],z)),[o.blk,1,Math.max(.012,o.ht*Math.exp(-x*2.6)),1]);}
  /* light */
  const lg=t>T.go&&t<T.hit?Math.exp(-(t-T.go)*7):0,b0=a>=0?Math.exp(-a*4.6):0,ld=b>0?Math.exp(-b*3.4):0,after=sm(t,T.ink,T.ink+.2)*(1-sm(t,T.back,T.back+.45)),A=Math.atan2(cd.eye[0]-cd.T[0],cd.eye[2]-cd.T[2]),An=el=>Math.abs(el)>1.4?S.cut:A,Az=hit&&a<.3?mix(S.cut,A,sm(a,.05,.3)):An(Math.asin(clamp(-cd.Z[1],-1,1))),nw=Math.exp(t<T.top?S.nC(t):S.nD(t));
  const tc=[k[0],tipY(t)+.04,k[1]],focus=t<T.go?h.mid:t<T.rise?S.kC:t<T.dive?V3.mix(S.kC,h.mid,sm(t,T.rise,T.apex)):t<T.hit?V3.mix(h.mid,tc,sm(t,T.dive,T.hit)):st?tc:V3.mix([k[0],.3,k[1]],h.mid,sm(t,T.hop+.1,T.land));
  const sT=st?V3.norm(V3.sub(cd.eye,tc)):null,pu=st?.55+1.5*Math.exp(-Math.max(0,e-.125)*9)*(e<.28?1:0)+1.7*Math.exp(-Math.max(0,e-.28)*8)*(e>.28?1:0):0;
  const pt=[{p:st?V3.add(tc,sT,.5):[g[0],1.9,g[1]],k:st?1.6:.8,c:st?lite.map(v=>v*pu*1.7):gold.map(v=>v*3.0*ld)},{p:t<T.ink?[h.C[0],h.C[1]*.8+.1,h.C[2]]:[k[0],.5,k[1]],k:hit?.5:1.5,c:acc.map((v,i)=>(v*.7+lite[i]*.3)*((1.2-.8*rage)*power*(hit?.2:1)+1.2*lg+(st?.5:0)+3.0*b0))},{p:hit?[k[0],.7,k[1]]:S.kC,k:hit?.35:1.2,c:hit?hot.map((v,i)=>(v*.75+gold[i]*.25)*(3.6*b0+.30*after)):lite.map((v,i)=>(v*.6+gold[i]*.4)*(1.3*lh*(t<T.hit?1:0)+.4*dive))}];
  const mx=t<T.ink?V3.mix([h.C[0],0,h.C[2]],[k[0],0,k[1]],sm(t,T.at,T.go+.1)):V3.mix([k[0],0,k[1]],[g[0],0,g[1]],.7*sm(t,T.hop,T.land)),key=(st?.42:1)*(1-.40*sky-.34*after),wd=sm(t,.1,.8)*(1-sm(t,T.back+.1,T.end-.3));
  /* only what is fast is blurred: the slow part stays sharp */const bk=hit?1-.92*sm(a,.10,.24)*(1-sm(t,T.back+.05,T.back+.25)):1-sm(t,T.at,T.at+.06)*(1-sm(t,T.go-.02,T.go+.03))-sm(t,T.apex-.04,T.apex+.04)*(1-sm(t,T.dive,T.dive+.04));
  const pr=t>.06&&t<T.end-.22?Math.max(hit?T.ink+.0001:.0001,t-.0075):0,hp=pr?hero(pr):null;
  /* her star: first of light, then torn in the board */const s1=t<T.at?.85*sm(t,.44,.50)*(1-sm(t,.80,T.at)):0,star=hit||t>T.hit?[k[0],k[1],hit?mix(9.5,12,sm(a,0,.1)):P*1.6,(hit?.50+1.6*Math.exp(-a*3.0):.9*P)*heal]:[f[0],f[1],E.o(seg(t,.44,.86))*11,s1];
  E3.frame({t,L,n,fast:t>.10&&t<.62||t>T.up&&t<T.at||t>T.go&&t<T.apex-.08||t>T.dive&&t<T.hit||hit&&a<.10||t>T.back+.15,b:back&&t>T.back+.28?'end':'start',key:V3.norm([Math.sin(Az-1.0)*.85,.95,Math.cos(Az-1.0)*.85]),keyC:[1.85,1.70,1.52].map(v=>v*key),rim:[Math.sin(Az+2.6)*.95,.42,Math.cos(Az+2.6)*.95],rimC:S.rim.map(v=>v*(1.5+1.5*sky+.5*rage+.9*after)),acc,hotC:hot,cool:S.cool,sky:acc.map((v,i)=>mix(v,hot[i],.30*b0)*(.55+.80*sky+.35*rage+.35*after)),amb:(st?-.12:0)+.58-.26*sky-.24*after,pt,
    spot:[mx[0],mx[2],mix(60,t<T.hit?mix(14,5,sky):mix(9,6,sm(a,.4,1.2)),wd)],shC:V3.mix([0,0,0],mx,sm(t,.4,.85)*(1-sm(t,T.back,T.back+.5))),shR:clamp(nw*1.45,3.2,6),
    wave:t>T.back+.28?[g[0],g[1],R2,1-seg(t,T.end-.56,T.end-.22)]:[f[0],f[1],R1,t<1?1-seg(t,.62,.82):0],star,starC:hit||t>T.hit?hot.map((v,i)=>mix(v,acc[i],.25)):acc.map((v,i)=>mix(v,lite[i],.3)),
    hits:t<T.hit?[[0,0,0,0],[0,0,0,0]]:[[k[0],k[1],hit?E.o(clamp((s+.05)/.14))*2.0:1.0*P,(hit?.38+1.4*Math.exp(-s*3):.8*P)*heal],[g[0],g[1],b>0?E.o(clamp(b/.1))*1.0:0,b>0?(.16+.8*Math.exp(-b*5))*heal:0]],
    ring:b>0?[g[0],g[1],b*7,.9*Math.exp(-b*4.5)]:hit?[k[0],k[1],s*10,1.7*Math.exp(-s*3.2)]:t>T.hit?[k[0],k[1],.5+e*1.4,.8*Math.exp(-e*4)]:t>T.go?[g[0],g[1],(t-T.go)*9,.8*lg]:t>T.up?[f[0],f[1],(t-T.up)*8,.6*Math.exp(-(t-T.up)*6)]:t>.44?[f[0],f[1],(t-.44)*10,1.2*Math.exp(-(t-.44)*4)]:[0,0,0,0],
    king:[k[0],k[1],back?0:(hit?.3*b0:.45*sm(t,1.1,1.4)*(.8+.2*Math.sin(t*14)))*heal],pic:t<T.up||t>T.back+.28,
    glow:t<T.go?V3.add(h.mid,[0,.35,0]):t<T.rise?S.kC:st?tc:t<T.hit?h.mid:[mx[0],.9,mx[2]],ray:(st?.5:0)+.35*sm(t,.45,.8)+.8*sky+.8*b0+.7*ld,focus,blur:bk,df:hit?null:bent(t),prev:pr&&bk>.01&&!st?cameraAt(pr,t):null,heroV:hp?V3.sub(h.C,hp.C):[0,0,0],heroW:hp?turn(h.M,hp.M):[0,0,0],heroC:h.C,
    radial:.26*b0*b0+.05*Math.min(1,lh)+.14*dive*dive+.10*lg+(b>0?.10*Math.exp(-b*10):0),chroma:.0035*b0+.0014*Math.min(1,lh),flash:(st?.012*pu:0)+(hit?.55*Math.exp(-a*20):0)+(t<T.hit?.05*Math.min(1,lh):0)+(b>0?.14*Math.exp(-b*12):0),
    shock:st?[.06+(e<.28?e-.1:e-.28)*1.5,.010,150]:hit&&a<.40?[a*2.6+.03,.026*(1-a/.40),130]:b>0&&b<.45?[b*1.5,.008*(1-b/.45),300]:t>T.dive+.02&&t<T.hit?[.16*(1-sm(t,T.dive,T.hit))+.02,.014*dive,420]:[0,0,1],
    under(fx){const ao=(x,z,r,al,y0)=>{if(al>.01)fx.floor(x,y0+.007,z,r,[0,0,0],al*L,2);};for(const[pc,p]of S.pos){const v=RV.get(p);if(v)ao(p[0],p[1],.56,.62*v,tileY(p,t));}if(S.cap&&t<T.ram)ao(...S.cap[1],.56,.6*rev(S.cap[1]),0);const y=Math.max(0,h.C[1]-MID);if(!st&&t<T.go||hit)ao(h.C[0],h.C[2],.56+y*.22,.80*(t<1?rev(f):back?rev(g):1)*Math.exp(-y*.85),t<T.land?0:tileY(g,t));if(bs>0)ao(S.nail[0],S.nail[1],.20,.5*(1-sm(t,T.back,T.back+.3)),tileY(S.nail,t));},
    over(fx){const FT=heal,X=cd.X,Y=cd.Y;
      if(t>T.ink)for(const o of S.pu){const x0=clock(o.b,t);if(x0>o.L||x0<=0)continue;const x=x0/o.L,k2=1-Math.exp(-x0*3.2),p=[o.p[0]+o.v[0]*k2*.45,o.p[1]+o.v[1]*k2*.6+.10*x0,o.p[2]+o.v[2]*k2*.45],hw=o.h*Math.exp(-x0*4),wm=V3.mix([.060,.056,.080],[.15,.135,.16],o.s);fx.glow(p,o.z*(.55+1.15*k2),wm.map((v,i)=>v+hot[i]*hw*.5),o.a*Math.min(1,x0*18)*(1-x)**1.4*FT,1);}
      /* she gathers it all: threads of light come to her from her eight ways */
      if(t>.44&&t<T.up){const v=sm(t,.44,.56)*(1-sm(t,.86,T.up));seedN=9;for(let i=0;i<110;i++){const s0=.44+rnd()*.32,D=.24+rnd()*.18,an=i%3?((i*3)%8)*.7854+(rnd()-.5)*.16:rnd()*6.283,r=1+rnd()*2.0,y=rnd()*1.5,x=(t-s0)/D;if(x<0||x>1)continue;const p=x=>{const e=1-x*x,B=an+x*x*1.9;return[f[0]+Math.cos(B)*r*e,.9+(y-.9)*e,f[1]+Math.sin(B)*r*e];};fx.streak(p(x),p(Math.max(0,x-.16)),.009,i%4?lite:gold,2.6*Math.sin(x*3.14),1);}
        fx.glow(V3.add(h.top,[0,.02,0]),.75,acc,.55*v);fx.flare(h.top,.8,.010,lite,.9*v);
        for(let j=0;j<2;j++){const q=[],R=.52+.10*j,p0=t*5*(j?-1:1);for(let i=0;i<33;i++){const B=p0+i/32*4.4;q.push([h.C[0]+Math.cos(B)*R,h.C[1]-.55+.75*j+.10*Math.sin(B*2+t*4),h.C[2]+Math.sin(B)*R]);}fx.ribbon(q,x=>.030*(1-x*.8),acc,x=>1.5*v*(1-x)*Math.min(1,x*8));fx.ribbon(q,x=>.010,lite,x=>1.8*v*(1-x)*Math.min(1,x*8));}}
      /* the dash */
      if(t>T.up&&t<T.go){for(let i=0;i<14;i++){const u=t-T.up-i*.010;if(u<0||u>.6)continue;const x=u/.6,m=i/13,o=((i*37)%10)/10-.5;fx.glow([mix(f[0],g[0],m)+o*.5*(1+x),.10+.22*x,mix(f[1],g[1],m)+(((i*53)%10)/10-.5)*.5*(1+x)],.20+.34*x,V3.mix([.10,.10,.14],acc,.12),.40*(1-x)**1.5,1);}
        const v=1-sm(t,T.at,T.at+.12),q=[],q2=[];for(let i=0;i<24;i++){const o=hero(Math.max(T.up,t-i*.008));q.push(o.mid);q2.push(o.foot);}fx.ribbon(q,x=>.34*(1-x)**.6,acc,x=>1.1*v*(1-x)**1.3);fx.ribbon(q2,x=>.06*(1-x),lite,x=>1.6*v*(1-x));}
      if(t>T.go-.12&&t<T.go+.3){const v=t<T.go?sm(t,T.go-.12,T.go):lg*.8;fx.glow([g[0],.5,g[1]],.9,acc,.5*v);if(t>T.go){fx.flare([g[0],.5,g[1]],1.0,.014,lite,1.5*lg);}}
      /* the flower: each blow leaves its petal burning in the air */
      if(t>T.go&&t<T.hit){const N=74,pB=[],dt=.0072,v=1-sm(t,T.dive-.02,T.hit);for(let i=0;i<N;i++){const tt=t-i*dt;if(tt<T.go)break;pB.push(tt<T.dive?S.way(tt):hero(tt).C);}const M=pB.length;if(M>2){const m=(M-1)/(N-1),/* where she turns round the light runs out to a point, and so does its end */sp=pB.map((p,i)=>{const a=pB[Math.max(0,i-1)],b=pB[Math.min(M-1,i+1)];return V3.len(V3.add(b,a,-1))/((Math.min(M-1,i+1)-Math.max(0,i-1))*dt);}),pt=x=>{const i=Math.round(x*(M-1));return sm(sp[i],2,20)*sm(M-1-i,-.5,9);};fx.ribbon(pB,x=>(.20*(1-x*m)**1.4+.022)*pt(x),acc,x=>(1.5*(1-x*m)**1.6+.30*(1-x*m))*v);fx.ribbon(pB,x=>(.050*(1-x*m)+.007)*pt(x),lite,x=>(2.6*(1-x*m)**1.3+.5)*v*(1-(x*m)**4));}
        S.hits.forEach((o,i)=>{const x=t-o.t;if(x<0||x>.34)return;const y=1-x/.34,C=[k[0],o.y,k[1]],l=.5+E.o(x/.34)*2.6;/* the line of the blow, right through it */fx.streak(V3.add(C,o.d,l),V3.add(C,o.d,-l),.030*y+.004,lite,3.6*y*y,1);fx.glow(C,.9+x*3,acc,.9*y**3);fx.glow(V3.add(C,cd.Z,-.4),.34,COL.hot,2.6*Math.exp(-x*36));fx.flare(C,.75,.013,lite,1.9*Math.exp(-x*20));
          /* a ring of air across her way */if(x<.22){const U=V3.norm(V3.cross(o.d,[0,1,0])),q=[],R=.22+E.o(x/.22)*.95;for(let j=0;j<37;j++){const B=j/36*6.2832;q.push(V3.add(V3.add(V3.add(C,o.d,.3+x*2),U,Math.cos(B)*R),[0,Math.sin(B)*R,0]));}fx.ribbon(q,()=>.030,lite,()=>1.3*(1-x/.22)**2);}});}
      /* up there: her star behind her, slowly turning, and she gets ready */
      if(sky>.01&&t<T.hit){const v=sky*(1-dive),C=h.mid,ro=.30+(t-T.apex)*.55,gr=E.o5(seg(t,T.apex-.10,T.apex+.20));for(let i=0;i<8;i++){const B=ro+i*.7854,l=(i%2?1.5:2.5)*gr,d=V3.add(X.map(x=>x*Math.cos(B)),Y,Math.sin(B)),C2=V3.add(C,cd.Z,.6);fx.streak(V3.add(C2,d,.34),V3.add(C2,d,.34+l),.050,acc,2.2*v,1);fx.streak(V3.add(C2,d,.34),V3.add(C2,d,.34+l*.8),.016,lite,2.6*v,1);}
        for(let j=0;j<2;j++){const q=[],R=(.98+.34*j)*gr;for(let i=0;i<57;i++){const B=i/56*6.2832;q.push(V3.add(V3.add(V3.add(C,cd.Z,.6),X,Math.cos(B)*R),Y,Math.sin(B)*R));}fx.ribbon(q,()=>.024-.010*j,j?gold:lite,()=>1.1*v);}
        fx.glow(V3.add(C,cd.Z,.7),1.9,acc,.42*v);fx.flare(h.top,.9,.010,gold,1.2*v*sm(t,T.apex+.10,T.dive));fx.glow(h.top,.42,gold,.55*v*sm(t,T.apex+.06,T.dive));
        /* the air is sucked up into her */seedN=33;for(let i=0;i<90;i++){const s0=T.apex-.05+rnd()*.24,D=.14+rnd()*.12,x=(t-s0)/D,an=rnd()*6.283,r=.9+rnd()*1.8,yy=(rnd()-.5)*3;if(x<0||x>1)continue;const p=x=>{const e=1-x*x,B=an+x*2.2;return[C[0]+Math.cos(B)*r*e,C[1]+yy*e,C[2]+Math.sin(B)*r*e];};fx.streak(p(x),p(Math.max(0,x-.18)),.009,i%4?lite:gold,2.6*Math.sin(x*3.14),1);}}
      /* the fall */
      if(t>T.dive&&t<T.hit){const x=seg(t,T.dive,T.hit),q=[],yy=h.C[1];for(let i=0;i<14;i++)q.push([k[0],mix(yy+.2,4.6,i/13),k[1]]);fx.ribbon(q,x=>.34*(1-x*.6),acc,y=>1.5*x*(1-y));fx.ribbon(q,x=>.10*(1-x*.7),lite,y=>2.0*x*(1-y));
        /* the air winds round her like the thread of a screw */for(let j=0;j<4;j++){const q=[];for(let i=0;i<40;i++){const u=i/39,B=-S.spin(t)*1.0+j*1.5708+u*9;q.push([k[0]+Math.cos(B)*(.16+.42*u),h.top[1]-.05+u*2.3,k[1]+Math.sin(B)*(.16+.42*u)]);}fx.ribbon(q,x=>.022*(1-x*.5),j%2?gold:lite,y=>2.3*x*(1-y)*Math.min(1,y*9));}
        fx.glow(h.top,.45,COL.hot,1.3*x*x);seedN=61;for(let i=0;i<60;i++){const an=rnd()*6.283,rr=.5+rnd()*1.9,y=((rnd()+t*3)%1)*5;fx.streak([k[0]+Math.cos(an)*rr,y,k[1]+Math.sin(an)*rr],[k[0]+Math.cos(an)*rr,y+.9*x,k[1]+Math.sin(an)*rr],.007,i%3?lite:gold,1.6*x,1);}}
      /* the blow, nearly still: the air is thrown out flat, in rings, and turns with her */
      if(st){const u2=e<.28?e:e-.20;for(let i=0;i<3;i++){const q0=u2-.055*i;if(q0<=0)continue;const R=.30+.10*i+q0*4.4,pts=[],y0=tc[1]+.02;for(let j=0;j<65;j++){const B=j/64*6.2832,w=R*(1+.012*Math.sin(B*3+i*2));pts.push([k[0]+Math.cos(B)*w,y0,k[1]+Math.sin(B)*w]);}const al=1.5*Math.exp(-q0*4.2)*(1-i*.14);fx.ribbon(pts,()=>.05+.22*q0,acc,()=>al*.55);fx.ribbon(pts,()=>.013,lite,()=>al*1.6);}
        /* the air still turns with her: short curls of it, flat round the wound and steep along her body */seedN=41;for(let j=0;j<46;j++){const y=rnd(),low=j%3===0,r=low?.32+rnd()*1.5:.30+rnd()*.42+y*.35,h0=low?tc[1]+(rnd()-.5)*.30:tc[1]-.55+y*2.0,B0=rnd()*6.283-S.spin(t)*(.75+.35*rnd()),l=.45+rnd()*.95,v=.5+rnd(),q=[];for(let i=0;i<11;i++){const u=i/10,B=B0+u*l;q.push([k[0]+Math.cos(B)*r*(1+u*.10),h0+u*l*.22,k[1]+Math.sin(B)*r*(1+u*.10)]);}fx.ribbon(q,x=>.016*(1-x)+.004,j%4===0?gold:j%4===1?acc:lite,x=>1.5*v*(1-x)*Math.min(1,x*7)*(.45+.4*pu));}
        seedN=77;for(let i=0;i<170;i++){const an=rnd()*6.283+e*1.2,up=(rnd()-.42)*.9,q=.14+rnd()*(.4+1.7*P),l=.05+.32*rnd()*P,B=an+.5,d=V3.norm([Math.cos(B),up,Math.sin(B)]),A=[k[0]+Math.cos(an)*q,tc[1]+up*q,k[1]+Math.sin(an)*q];fx.streak(A,V3.add(A,d,-l),.004+rnd()*.007,i%3?lite:i%2?gold:COL.hot,3.2*(.3+rnd()),1);}
        fx.glow(V3.add(tc,sT,.25),.40,lite,.34*pu);fx.glow(tc,1.2,acc,.18*pu);fx.flare(V3.add(tc,sT,.2),1.0,.012,lite,.9*pu);}
      if(t>T.ram)for(const o of few(S.sp)){const x0=clock(o.b,t);if(x0>o.L||x0<=0)continue;const x=x0/o.L,p=toss(o.p,o.v,x0).p,q=toss(o.p,o.v,Math.max(0,x0-.026)).p;fx.streak(p,q,o.w,x<.2?COL.hot:o.c?V3.mix(gold,hot,clamp(x*1.5)):lite,(5+3*(o.c===0))*(1-x)**1.2);}
      if(hit){/* a column of light, and the eight ways stand up as walls of fire */if(a<.9){const v=Math.exp(-a*6),q=[];for(let i=0;i<12;i++)q.push([k[0],i/11*7,k[1]]);fx.ribbon(q,x=>.50*(1+a*2),hot,x=>1.2*v*(1-x));fx.ribbon(q,x=>.17,COL.hot,x=>2.4*v*(1-x));fx.glow([k[0],.5,k[1]],1.4+a*4,COL.hot,1.7*Math.exp(-a*13));fx.flare([k[0],.5,k[1]],1.3,.018,gold,2.0*Math.exp(-a*7));
          for(let i=0;i<8;i++){const B=i*.7854,l=2+E.o(clamp(a/.25))*7,Q=[];for(let j=0;j<22;j++){const r=.2+j/21*l;Q.push([k[0]+Math.cos(B)*r,.16+.10*Math.sin(r*7+a*30+i),k[1]+Math.sin(B)*r]);}fx.ribbon(Q,x=>.24*(1-x)+.03,hot,x=>1.5*Math.exp(-a*4.6)*(1-x)**.7);fx.ribbon(Q,x=>.06*(1-x)+.01,COL.hot,x=>2.2*Math.exp(-a*5.5)*(1-x)**.7);}}
        /* her way back */if(t>T.hop&&t<T.land+.22){const v=1-sm(t,T.land,T.land+.22),A=[],B=[];for(let i=0;i<30;i++){const o=hero(Math.max(T.hop,Math.min(t,T.land)-i*.011));A.push(o.top);B.push(o.foot);}fx.ribbon(A,x=>.10*(1-x)**.7,gold,x=>1.4*v*(1-x)**1.4);fx.ribbon(B,x=>.18*(1-x)**.7,acc,x=>1.4*v*(1-x)**1.4);fx.ribbon(B,x=>.05*(1-x)**.7,lite,x=>1.6*v*(1-x)**1.6);}
        /* the cross leaves a thread of gold, and rings when it nails itself */if(t<T.stick+.2){const q=[],m=Math.min(t,T.stick);for(let i=0;i<22;i++){const tt=Math.max(T.ink,m-i*.013);q.push(M34.ap(crossAt(tt),[0,.13,0]));}fx.ribbon(q,x=>.05*(1-x*.7),gold,x=>1.2*(1-x)**1.6*(1-sm(bs,0,.2)));}
        if(bs>0&&bs<.6){const N0=[S.nail[0],.12,S.nail[1]];fx.glow(N0,.6+bs,gold,1.1*Math.exp(-bs*11));fx.flare(V3.add(N0,[0,.25,0]),.7,.010,gold,1.6*Math.exp(-bs*9));seedN=171;for(let i=0;i<34;i++){const an=rnd()*6.283,v=1+rnd()*2.6,o=toss([N0[0],.06,N0[2]],[Math.cos(an)*v,1+rnd()*3,Math.sin(an)*v],bs).p,o2=toss([N0[0],.06,N0[2]],[Math.cos(an)*v,1+rnd()*0+2,Math.sin(an)*v],Math.max(0,bs-.02)).p;fx.streak(o,o2,.006,i%3?gold:COL.hot,3.4*(1-bs/.6));}}
        if(b>0){fx.glow([g[0],.1,g[1]],.7+b*3,lite,1.0*Math.exp(-b*9));fx.glow(V3.add(h.top,[0,.02,0]),.8,gold,.30*sm(b,.1,.35)*FT);fx.flare(h.top,.55,.008,gold,(.7*sm(b,.12,.30)*Math.exp(-Math.max(0,b-.3)*2.4)+.15)*FT);}
        seedN=131;for(let i=0;i<70;i++){const an=rnd()*6.283,r=rnd()*2.6,v=.35+rnd()*.7,ph=(rnd()+t*v*.40)%1;fx.glow([g[0]+Math.cos(an)*r+Math.sin(t*2+i)*.1,ph*2.2,g[1]+Math.sin(an)*r],.015*(1.2-ph),i%4?gold:lite,2.3*Math.sin(ph*3.14)*sm(a,.12,.5)*FT);}}
      /* the cross goes away as light */{const x=t-T.back;if(x>0&&x<.8){seedN=191;for(let i=0;i<50;i++){const s0=rnd()*.35,L0=.35+rnd()*.3,v=x-s0;if(v<0||v>L0)continue;const an=rnd()*6.283,r=.02+rnd()*.14;fx.glow([S.nail[0]+Math.cos(an)*r*(1+v*2),.05+rnd()*.38+v*1.2,S.nail[1]+Math.sin(an)*r*(1+v*2)],.014,i%3?gold:COL.hot,2.6*(1-v/L0));}}}
      /* dust that floats: it gives depth */
      const dz=sm(t,.5,1.1)*FT;if(dz>.01){seedN=23;for(let i=0;i<100;i++){const p=[(rnd()-.5)*9,rnd()*5.5-.1,(rnd()-.5)*9],v=.05+rnd()*.10,r=.005+rnd()*.012;fx.glow([p[0]+Math.sin(t*.9+i)*.12,p[1]+t*v,p[2]+Math.cos(t*.8+i*2)*.12],r*1.6,i%3?lite:gold,.8*dz*(.5+.5*Math.sin(t*2.4+i*1.7)));}}
      const wv=(C,R,k)=>{if(k<=0)return;seedN=151;for(let i=0;i<64;i++){const an=i/64*6.283+rnd()*.1,x=C[0]+Math.cos(an)*R,zz=C[1]+Math.sin(an)*R,y=rnd()*.5;if(onBoard(x,zz)&&R>.2)fx.streak([x,y+.25*rnd(),zz],[x,y*.4,zz],.008,lite,2.0*k*rnd());}};if(t<1)wv(f,R1,(1-seg(t,.6,.8))*seg(t,.03,.12));if(t>T.back+.28)wv(g,R2,1-seg(t,T.end-.56,T.end-.28));}});}
