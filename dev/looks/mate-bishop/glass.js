/* The stained glass: the window of the cathedral (painted once), the drawings of the hit in black and white, and the drawing that breaks.
   The light of the scene comes through this window: the squares and the pieces get its colours. */
const PAL=[[[.06,.20,1],[1,.05,.06],[1,.66,.14],[.05,.62,.34],[.50,.12,.95],[.95,.92,.80]],[[.42,.06,1],[1,.03,.10],[1,.12,.62],[.16,.10,.95],[.75,.05,.90],[1,.62,.70]]];
const FRW=`#version 300 es
precision highp float;in vec2 u;uniform vec3 uPal[6];out vec4 o;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float G=-1.,D=0.,I=0.;/* how far inside a pane, which kind, which one */
void add(float d,float k,float i){if(d>G){G=d;D=k;I=i;}}
vec3 sec(vec2 q,float n,float o){float s=6.28318/n,a=atan(q.y,q.x)+o*s+s*.5,i=floor(a/s),b=mod(a,s)-s*.5;return vec3(length(q)*cos(b),abs(length(q)*sin(b)),mod(i+n,n));}
float lan(vec2 p,float cx,float hw,float y0,float ys){float x=abs(p.x-cx),d=p.y>ys?2.*hw-length(vec2(x+hw,p.y-ys)):hw-x;return min(d,p.y-y0);}
void main(){vec2 p=u*2.-1.,q=(p-vec2(0,.32))/.86;float r=length(q);
  add(.092+.012*cos(8.*atan(q.y,q.x))-r,0.,0.);
  vec3 s=sec(q,12.,0.);add(max(.062-length(s.xy-vec2(.300,0)),min(min(s.x-.128,.300-s.x),mix(.020,.062,(s.x-.128)/.172)-s.y)),1.,s.z);
  s=sec(q,12.,.5);add(.037-length(s.xy-vec2(.362,0)),2.,s.z);
  s=sec(q,24.,.5);add(max(.057-length(s.xy-vec2(.532,0)),min(min(s.x-.418,.532-s.x),s.x*.1317-.0125-s.y)),3.,s.z);
  s=sec(q,24.,0.);add(.0255-length(s.xy-vec2(.622,0)),4.,s.z);
  for(int i=0;i<2;i++){float c=i==0?.715:.895;add(lan(vec2(abs(p.x),p.y),c,.070,-1.,i==0?.52:.34),5.,float(i)+step(0.,p.x)*2.);}
  for(int i=-2;i<3;i++){float c=float(i)*.215;add(lan(p,c,.078,-1.,-.52-(.6-abs(c))*.10),6.,float(i)+2.);}
  /* the pieces of glass inside each pane, held by lead */
  float sc=D<.5?26.:D<1.5?24.:D<2.5||D>3.5&&D<4.5?1.:19.;vec2 v=p*sc*vec2(1.,D>4.5?.8:1.),i=floor(v),f=fract(v),bi=vec2(0);float a=9.,b=9.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=g+vec2(h2(i+g),h2(i+g+17.))*.86-f;float d=dot(c,c);if(d<a){b=a;a=d;bi=i+g;}else if(d<b)b=d;}
  float ld=sc>1.?(sqrt(b)-sqrt(a))/sc:1.,h=sc>1.?h2(bi+D*7.):h2(vec2(D*13.+3.,I*3.+1.)),bo=smoothstep(.0135,.0115,G)*step(.5,D)*step(sc,99.)*(D==2.||D==4.?0.:1.);
  float k=D<.5?(h<.55?2.:5.):D<1.5?(mod(I,2.)<.5?(h<.74?0.:h<.90?4.:5.):(h<.72?1.:h<.88?2.:5.)):D<2.5?(mod(I,3.)<.5?2.:3.):D<3.5?(mod(I,2.)<.5?(h<.70?0.:h<.86?3.:2.):(h<.62?1.:h<.84?4.:2.)):D<4.5?(mod(I,2.)<.5?2.:1.):(h<.40?0.:h<.58?1.:h<.72?2.:h<.84?3.:h<.94?4.:5.);
  if(bo>.5)k=D<3.5&&D>2.5?5.:2.;vec3 c=uPal[int(k)];
  float e=.0022,m=smoothstep(0.,e,G),l=smoothstep(.0022,.0050,ld)*(1.-smoothstep(.0020,.0,abs(G-.0125))*step(.5,D)*(D==2.||D==4.?0.:1.));
  c*=(.46+.34*vn(p*70.+D)+.34*h)*(.72+.5*smoothstep(0.,.05,G));
  c=c*m*l+vec3(.020,.018,.024)*(1.-m)*smoothstep(-.016,-.002,G);o=vec4(min(c,1.),m*(.04+.96*h));}`;
/* the drawings of the hit: only ink and paper. 0 the eye and the sword · 1 two shadows in front of the moon · 2 the rose window behind the king, and all of it cut */
const FIN=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS,uNo,uWin;uniform vec2 uAs;uniform vec4 uCt,uEy;uniform float uF,uK,uPx,uDir,uEd;out vec4 o;
float h1(float x){return fract(sin(x*127.1+uF*31.7)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float no(vec2 p){return textureLod(uNo,p,0.).r;}
float st(float e,float x){return smoothstep(e-uPx,e+uPx,x);}
vec4 I(vec2 q){vec2 p=q/uAs+.5;vec4 m=textureLod(uS,p,0.);float a=max(m.a,.02);return vec4(smoothstep(.5-.2*uEd,.5+.2*uEd,m.r/a),m.g/a,smoothstep(.42,.58,m.b/a),smoothstep(.5-.5*uEd,.5+.5*uEd,m.a))*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);}
float lines(vec2 q,float r0,float r1,float dn,float sd){float r=length(q)+1e-4,an=atan(q.y,q.x)/6.28318,t=0.;for(int j=0;j<2;j++){float n=j==0?90.:210.,x=an*n,id=mod(floor(x+n*.5),n)+float(j)*200.+sd,f=abs(fract(x)-.5),k=h1(id),s0=mix(r0,r1,h1(id+77.)),w=max(0.,r-s0)*(j==0?.70:.55)*(.35+.65*k),e=n/(6.283*r)*uPx;t=max(t,step(1.-dn,k)*smoothstep(.0,.03,w)*(1.-smoothstep(w-e,w+e,f)));}return t;}
/* a blade of light: sharp at both ends, with hairs along it */
float blade(float l,float t,float L,float w){float x=clamp(1.-abs(l)/L,0.,1.),hr=no(vec2(l*.22,t*9.)),k=w*pow(x,.75)*(.86+.28*hr);return 1.-st(k,abs(t));}
void main(){vec2 p=(u-.5)*uAs;p.x*=uDir;float c=0.;vec2 D=normalize(uCt.zw),Q=vec2(-D.y,D.x);
  if(uF<.5){/* night. Only the edge of the mitre, its cut like an open eye, and the sword that crosses everything */
    float k=1.-pow(1.-uK,3.);vec4 m=I(p);float sw=step(.5,m.g)*step(m.g,.8)*m.a;vec2 w=p-uCt.xy;float l=dot(w,D),t=dot(w,Q);
    c=m.a*m.b*(1.-sw);vec2 e=p-uEy.xy,ed=normalize(uEy.zw);float el=dot(e,ed),et=dot(e,vec2(-ed.y,ed.x)),L=length(uEy.zw);c=max(c,(1.-st(.020*pow(clamp(1.-abs(el)/L,0.,1.),.6),abs(et)))*step(abs(el),L*.99));
    c=max(c,lines(e,.40,1.0,.5,3.)*(1.-m.a));
    /* what the sword leaves behind: hairs along its way, wider towards the back */
    float tr=smoothstep(.25,-.9,l);for(int j=0;j<13;j++){float J=float(j),o=(h1(J+90.)-.5)*.30,s=h1(J+40.)*.7,L2=.35+.8*h1(J+60.);c=mix(c,1.,(1.-st(.0065*h1(J+7.)*clamp(1.-abs(l+s+.15)/L2,0.,1.),abs(t-o*(.35+.65*tr))))*(1.-sw)*step(abs(l+s+.15),L2*.95));}
    /* a black gap round the blade, so it is read at once */float ha=0.;for(int j=0;j<8;j++){float a=float(j)*.7854;vec4 q=I(p+vec2(cos(a),sin(a))*.012);ha=max(ha,q.a*step(.5,q.g)*step(q.g,.8));}
    c=mix(c,0.,ha);c=mix(c,m.r,sw);c=mix(c,1.-c,step(uK,.20));}
  else if(uF<1.5){/* the moon. The two are only shadows: one has already gone past, the other does not know it yet */
    vec4 m=I(p);float fl=step(uK,.16),sw=step(.5,m.g)*step(m.g,.8)*m.a,hero=step(.8,m.g)*m.a;vec2 z=p-uEy.xy;float gy=uEy.w,R=uEy.z*(1.+.05*uK),r=length(z),mo=1.-st(R,r);
    /* thin clouds cross the moon */float cl=0.;for(int j=0;j<5;j++){float J=float(j),y=uEy.y+(h1(J+11.)*1.1-.95)*R*.9,x=(h1(J+21.)-.5)*R*1.6+uK*.05*(h1(J+31.)-.5),L=R*(.35+.8*h1(J+41.));cl=max(cl,(1.-st(.011*(.5+h1(J+51.))*pow(clamp(1.-abs(p.x-x)/L,0.,1.),.5),abs(p.y-y)))*step(abs(p.x-x),L*.99));}
    c=mo*(1.-cl);c=max(c,lines(z,R*1.18,R*2.3,.30,9.)*(1.-mo));
    /* the ground: the light of the moon on wet squares */float d=gy-p.y;if(d>0.){float q=.055/(d+.055),gx=(p.x-uEy.x)*q*9.,gz=q*13.;float ck=mod(floor(gx)+floor(gz),2.),n=no(vec2(p.x*1.2,d*14.));c=ck*step(abs(p.x-uEy.x),R*(.55+1.6*d)+(n-.5)*.35);}
    /* bodies: black on the moon; outside it, only the edge the moon touches */
    float rim=max(m.b,m.r*.0)*step(R*.98,r);c=mix(c,rim,m.a*(1.-sw));c=mix(c,mix(m.r,0.,mo*step(gy,p.y)),sw);
    /* the cut: one straight line, thinner than a hair, through the king */
    vec2 w=p-uCt.xy;float l=dot(w,D),t=dot(w,Q),k=1.-pow(1.-clamp(uK*1.6,0.,1.),3.),X=clamp(1.-abs(l)/(.95*k+.01),0.,1.),W=.0085*pow(X,.6);X=step(.02,X);c=mix(c,0.,(1.-st(W*2.2,abs(t)))*X);c=max(c,(1.-st(W,abs(t)))*X);
    c=mix(c,1.-c,fl);}
  else{/* the rose. The window itself, in ink, turning; the king in front of it; and the cut that goes through all */
    vec2 w=p-uCt.xy;float t0=dot(w,Q),l=dot(w,D),of=(uK<.13?0.:.020+.115*(1.-pow(1.-(uK-.13)/.87,3.)))*sign(t0);vec2 q=p-D*of;vec4 m=I(q);
    vec2 z=q-vec2(0.,.02);float an=.10*uK-.05,r=length(z);z=mat2(cos(an),-sin(an),sin(an),cos(an))*z;z/=(.98+.10*uK);
    vec2 tu=(z*1.10*.86+vec2(0,.32))*.5+.5;vec4 g=textureLod(uWin,tu,0.);float gl=smoothstep(.10,.26,max(g.r,max(g.g,g.b)))*step(r,.645*(.98+.10*uK));c=gl;
    c=max(c,lines(z,.63,1.05,.72,21.)*step(.62,r));c=mix(c,0.,smoothstep(.022,.012,abs(r-.625*(.98+.1*uK))-.004)*step(.9,1.-gl));
    /* a clear space round the king, so it is read at once */float ha=0.;for(int j=0;j<10;j++){float a=float(j)*.62832;ha=max(ha,I(q+vec2(cos(a),sin(a))*.020).a);}c=mix(c,0.,ha);c=mix(c,max(m.r,0.),m.a);
    float tp=pow(clamp(1.-abs(l)/1.6,0.,1.),.7);c=mix(c,0.,1.-st(.022*tp+.030*uK*tp,abs(t0)));c=max(c,blade(l,t0,1.7,uK<.13?.030:.006+.007*uK));
    for(int j=0;j<26;j++){float J=float(j),s=(h1(J+300.)-.5)*1.5,e=(h1(J+330.)-.5);e=e*abs(e)*(.35+.55*uK);float z2=.004+.016*pow(h1(J+350.),2.);vec2 v=vec2(l-s,t0-e);float a=h1(J+370.)*6.;v=mat2(cos(a),-sin(a),sin(a),cos(a))*v;float tr=max(abs(v.x)*1.4+v.y*.8,-v.y*1.3);float in_=1.-st(z2,tr);c=mix(c,1.-step(.5,c),in_);}}
  o=vec4(vec3(mix(.010,1.,clamp(c,0.,1.))),1.);}`;
/* the last drawing breaks. As it flies, each piece turns out to be coloured glass */
const VGL=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec4 b;layout(location=2)in vec4 c;out vec2 v;out vec4 k,q;void main(){v=p.zw;k=b;q=c;gl_Position=vec4(p.xy,0.,1.);}`;
const FGL=`#version 300 es
precision highp float;in vec2 v;in vec4 k,q;uniform sampler2D uS;out vec4 o;void main(){vec3 w=k.xyz/max(fwidth(k.xyz),vec3(1e-6));float e=min(w.x,min(w.y,w.z)),a=smoothstep(.2,1.4,e)*k.w;float l=texture(uS,v).r;vec3 g=q.rgb*(.10+1.15*l)+vec3(.55)*l*l*q.rgb*.4,c=mix(vec3(l),g,clamp(q.a,0.,1.));c+=max(q.a-1.,0.);c=mix(mix(vec3(1.)-l*.6,q.rgb*1.4+.35,clamp(q.a,0.,1.)),c,smoothstep(2.,3.6,e));float t=a*mix(1.,.62+.38*(1.-l),clamp(q.a,0.,1.));o=vec4(c*t,t);}`;
function glassPieces(){seedN=907;const n=22,R=[0,.08,.19,.34,.54,.80,1.2,2.1],P=R.map((r,j)=>Array.from({length:n},(_,i)=>{const a=(i+(j%2)*.5+(j?rnd()*.66-.33:0))/n*6.28318,q=j?r*(1+(rnd()-.5)*.30):0;return[Math.cos(a)*q,Math.sin(a)*q];})),T=[];
  for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,o=j%2,a=P[j][i],b=P[j][k],c=P[j+1][o?k:i],d=P[j+1][o?(k+1)%n:k];if(j)T.push([a,b,c]);T.push([b,d,c]);}
  return T.map(t=>({t,c:[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3],s:.55+rnd()*1.1,w:(rnd()-.5)*7,f:(rnd()-.5)*13,a:rnd()*3.14,d:rnd(),h:rnd()*6|0}));}
/* a shape cut in two by a plane: two real halves, each closed with a face of its own (material 3) */
function split(g,n,c){const mk=s=>{const r=geo(),S=[],dist=i=>((g.p[i*3]-c[0])*n[0]+(g.p[i*3+1]-c[1])*n[1]+(g.p[i*3+2]-c[2])*n[2])*s,vert=i=>[g.p[i*3],g.p[i*3+1],g.p[i*3+2],g.n[i*3],g.n[i*3+1],g.n[i*3+2],g.m[i]];
    const push=v=>{r.p.push(v[0],v[1],v[2]);r.n.push(v[3],v[4],v[5]);r.m.push(v[6]);return r.m.length-1;};
    for(let i=0;i<g.i.length;i+=3){const T=[g.i[i],g.i[i+1],g.i[i+2]],V=T.map(vert),d=T.map(dist),O=[],X=[];for(let j=0;j<3;j++){const k=(j+1)%3;if(d[j]>=0)O.push(V[j]);if(d[j]>=0!==d[k]>=0){const u=d[j]/(d[j]-d[k]),x=V[j].map((a,q)=>a+(V[k][q]-a)*u);x[6]=V[j][6];O.push(x);X.push(x);}}
      if(O.length>2){const o=O.map(push);for(let j=2;j<o.length;j++)r.i.push(o[0],o[j-1],o[j]);}if(X.length===2)S.push(X);}
    const m=[0,1,2].map(q=>S.reduce((a,x)=>a+x[0][q]+x[1][q],0)/(2*S.length)),N=n.map(x=>-x*s);for(const[a,b]of S){const o=[m,a,b].map(v=>push([v[0],v[1],v[2],...N,3]));r.i.push(...o);}return r;};return[mk(1),mk(-1)];}
