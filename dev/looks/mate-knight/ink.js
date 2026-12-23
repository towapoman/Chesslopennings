/* The hit, drawn in black and white. Nothing here is a colour: every pixel is ink or paper.
   Only one piece is modelled (its light and shade come from the 3D shape); the rest is brush, splash and lines made with numbers.
   Normal: 0 the L of the knight in one stroke · 1 the horse inside a splash · 2 the king alone, cut in two. Then it breaks like glass.
   Manga:  3 the horse on top of you · 4 the cut · 5 the word · 6 the strip with the eye, in the slow motion. */
/* the block all the shaders share (engine.js) */
const CO=`layout(std140)uniform Co{highp mat4 uVP;highp mat4 uSM;highp vec4 uPt[3];highp vec4 uPtC[3];highp vec4 uCA,uCB,uCC,uCD,uCE,uCF,uCG,uCH,uCI;};
#define uEye uCA.xyz
#define uT uCA.w
#define uKey uCB.xyz
#define uAmb uCB.w
#define uKeyC uCC.xyz
#define uCel uCC.w
#define uRim uCD.xyz
#define uRimC uCE.xyz
#define uAcc uCF.xyz
#define uKeyH uCG.xyz
#define uRimH uCH.xyz
#define uSpot uCI.xyz
`;
const FIK=`#version 300 es
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;in vec2 C;`+CO+`uniform float uHa,uRm;out vec4 o;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float aa(float e,float x){float w=fwidth(x)*.8+1e-5;return smoothstep(e-w,e+w,x);}
void main(){vec3 n=normalize(N),v=normalize(uEye-W);float he=step(1.5,K.w),l=dot(n,normalize(uKey)),nv=dot(n,v);
  /* the edge of the shade is a brush: it frays */
  float br=(vn(vec2(O.y*7.+O.x*5.,(O.x-O.y*.35)*46.))-.5)*.34*(.35+.65*he)+(vn(O.xy*19.)-.5)*.10*he,lt=aa(.16,l+br),x=abs(fract((gl_FragCoord.x*.8+gl_FragCoord.y)*uHa)-.5)*2.,md=uHa>0.?aa(-.22,l+br*.4)*(1.-lt)*smoothstep(.52-uHa*3.,.52+uHa*3.,x):0.,r=max(lt,md);
  if(he>.5){float mn=smoothstep(.85,1.15,M);float s=vn(vec2((O.x*.9+O.y*.2)*5.,(O.y-O.x*.28)*30.));r=mix(r,aa(.50,s*.75+.25*(l*.5+.5)),mn);
    /* an angry eye: a cut of light under a heavy brow */vec2 e=O.xy/.64-vec2(.205,1.447);e=vec2(e.x*.80-e.y*.60,e.x*.60+e.y*.80);float zf=step(.055,abs(O.z)/.64),li=e.y+.40*e.x,al=length(e/vec2(.092,.046)),wh=length((e-vec2(.004,-.010))/vec2(.066,.028)),bw=abs(li-.026)-.020*(1.-pow(min(abs(e.x+.01)/.125,1.),2.));
    r=mix(r,0.,zf*max(1.-aa(1.,al),(1.-aa(.0,bw))*step(abs(e.x+.01),.118)));r+=2.*zf*(1.-aa(1.,wh))*(1.-aa(.006,li));}
  r*=mix(1.,aa(.30,nv),uRm);o=vec4(r,he,1.-he,1.);}`;
const FIN=d=>`#version 300 es
#define SHOT ${d}
precision highp float;in vec2 u;uniform sampler2D uS,uBl;uniform vec2 uAs;uniform float uU,uSd,uPx,uEd,uDir,uHd,uOf;uniform vec4 uTx;out vec4 o;
float h1(float x){return fract(sin(x*127.1+uSd*31.7)*43758.5453);}
float h2(vec2 p){p=fract((p+uSd)*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.26+vn(p*4.1+3.)*.15+vn(p*8.3+1.)*.09;}
float st(float e,float x){return smoothstep(e-uPx,e+uPx,x);}
float aa(float e,float x){float w=fwidth(x)*.75+1e-5;return smoothstep(e-w,e+w,x);}
float xo(float a,float b){return a+b-2.*a*b;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
/* what was drawn smaller gets its sharp edge back */
vec4 I(vec2 q){vec2 p=q/uAs+.5;vec4 m=textureLod(uS,p,0.);m.a=m.g+m.b;vec4 e=smoothstep(.5-uEd,.5+uEd,m);e.r+=smoothstep(1.5-uEd,1.5+uEd,m.r);return e*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);}
/* one stroke of a big flat brush: thick with ink at first, dry and streaky at the end */
float brush(vec2 p,vec2 a,vec2 b,float w,float sd,float d0,float d1,float hd){vec2 d=b-a;float L=length(d);d/=L;float s=dot(p-a,d),t=s/L,h=dot(p-a,vec2(-d.y,d.x));h+=(fb(vec2(s*2.6,sd))-.5)*w*.55;float v=h/w,b1=vn(vec2(s*2.2+sd,v*15.)),b2=vn(vec2(s*4.5+sd,v*48.)),b3=vn(vec2(s*13.,v*95.+sd));
  float body=aa(.0,1.-abs(v)+(b2-.5)*.22+(b1-.5)*.18),dry=mix(d0,d1,smoothstep(0.,1.,t)),gap=aa(dry,b1*.5+b2*.36+b3*.14+.12*(1.-abs(v)));
  return body*gap*st(-w*(.55+.5*b1),s)*(1.-st(min(L+w*(.2+1.1*b1),hd*L+w*b2),s));}
/* ink thrown on paper: a heart, long threads with a drop at the tip, loose drops */
float splash(vec2 q,float R,float th){float r=length(q)+1e-5;vec2 cs=q/r;float an=atan(q.y,q.x)/6.28318+(vn(q/R*1.7)-.5)*.035,b=R*(.55+.42*fb(cs*2.3+9.)+.16*vn(cs*9.)),t=1.-st(b,r);
  for(int j=0;j<2;j++){float n=j==0?38.:22.,x=an*n+float(j)*.37,id=floor(x+n*.5+1.);id=mod(id,n)+float(j)*60.;float f=abs(fract(x)-.5)*6.28318*r/n,k=h1(id),len=R*th*(.08+1.35*k*k*k*k),y=clamp((r-b*.86)/len,0.,1.),w=(.050*(1.-y)*(1.-y)*(1.-y)+.010*k*(1.-y*.75))*R*(.7+.6*vn(vec2(r/R*6.,id)));
    if(k>.25)t=max(t,(1.-st(w,f))*(1.-st(b*.86+len,r)));float dr=.006+.020*h1(id+7.)*k,c=b*.86+len*(1.+.10*h1(id+3.));t=max(t,1.-st(dr*R*1.6,length(vec2(f,(r-c)*.62))));}
  for(int j=0;j<2;j++){float n=j==0?54.:90.,lr=log(r/R)*(j==0?6.:10.)-uU*.35;vec2 g=vec2(an*n,lr),i=floor(g);i.x=mod(i.x+n*2.,n);float k=h2(i+float(j)*31.),z=.46*pow(k,4.)*smoothstep(2.6*th,.7,r/R);vec2 c=vec2(h2(i+5.),h2(i+11.))*.4+.3,e=(g-floor(g)-c)*vec2(1.5,.8);t=max(t,(1.-smoothstep(z-uPx*n/(6.283*r),z+uPx*n/(6.283*r),length(e)+.015))*step(.06,z));}
  return t;}
/* lines that run to a point */
float lines(vec2 q,float r0,float r1,float dn){float r=length(q)+1e-4,an=atan(q.y,q.x)/6.28318,t=0.;for(int j=0;j<2;j++){float n=j==0?84.:190.,x=an*n,id=mod(floor(x+n*.5),n)+float(j)*200.,f=abs(fract(x)-.5),k=h1(id),s0=mix(r0,r1,h1(id+77.)),w=max(0.,r-s0)*(j==0?.70:.55)*(.35+.65*k),e=n/(6.283*r)*uPx;t=max(t,step(1.-dn,k)*smoothstep(.0,.03,w)*(1.-smoothstep(w-e,w+e,f)));}return t;}
/* dots of a printed page: a = how dark */
float dots(vec2 q,float a){vec2 g=ro(.785)*q*62.,f=fract(g)-.5;float r=sqrt(clamp(a,0.,1.))*.72;return (1.-smoothstep(r-uPx*62.,r+uPx*62.,length(f)))*step(.02,a);}
vec4 T(vec2 p,float row){vec2 z=vec2(p.x*.5+.5,p.y*.5+.5);if(z.x<0.||z.x>1.||z.y<0.||z.y>1.)return vec4(0);return textureLod(uBl,vec2(z.x,(row+1.-z.y)/3.),0.);}
void main(){vec2 p=(u-.5)*uAs;float c=0.,a=1.;
#if SHOT==0
  /* the L: it falls, and it turns */
  p.x*=uDir;vec2 q=ro(-.13)*(p+vec2(.03,.0))/(1.10+.05*uU);vec2 A=vec2(-.20,.66),B=vec2(-.20,-.20),D=vec2(.235,-.20);
  float s=uHd*3.;c=brush(q,A,B,.098,3.,.10,.42,s/2.);if(s>1.9)c=max(c,brush(q,B+vec2(-.035,.004),D,.092,11.,.02,.60,s-2.));
  if(s>1.75){vec2 z=q-B;c=max(c,splash(z,.150,1.9));}
  if(s>2.6){vec2 z=q-D-vec2(.09,0);c=max(c,splash(z*vec2(.62,1.35)*ro(.1),.060,2.0));}
#elif SHOT==1
  /* everything turns over: white paper, a burst of ink, and the horse is the paper left inside it */
  vec2 q=p-vec2(uDir*-.02,-.02);float k=splash(q,.53*(1.+.07*uU),1.35);vec4 m=I(p);c=1.-k;c=mix(c,min(m.r,1.),m.a);
#elif SHOT==2
  /* silence. The king alone; it has not noticed yet */
  float an=.36;vec2 d=vec2(cos(an)*uDir,sin(an)),w=p-vec2(0.,.045);float h=dot(w,vec2(-d.y,d.x)*uDir),s=dot(w,d);vec4 m=I(p-d*sign(h)*uOf);
  float r=length(w)+1e-5;vec2 cs=w/r;for(int i=0;i<6;i++){float I=float(i),ri=(.20+.115*I+.012*I*I)*(.80+.34*uU),wd=.0016+.0011*I,br=vn(cs*(2.+I*.6)+I*9.);c=max(c,(1.-st(wd*smoothstep(.36,.62,br),abs(r-ri+(vn(cs*5.+I)-.5)*.004)))*step(.37,br));}
  c=mix(c,min(m.r,1.),m.a);c=mix(c,0.,(1.-st(.0085,abs(h)))*step(abs(s),.5));
  float tp=1.-pow(clamp(abs(s)/1.35,0.,1.),1.6);c=max(c,1.-st(.0030*tp,abs(h)));
  {vec2 g=vec2(s*26.,h*30.),i=floor(g);float k=h2(i+3.);vec2 e=fract(g)-.5-(vec2(h2(i+8.),h2(i+15.))-.5)*.5;float z=.34*k*k*k*smoothstep(.30,.02,abs(h))*smoothstep(.62,.1,abs(s));e=ro(k*9.)*e;float tr=max(abs(e.x)*1.3+e.y*.7,-e.y);c=xo(c,(1.-smoothstep(z-uPx*28.,z+uPx*28.,tr+.02))*step(.05,z));}
#elif SHOT==3
  vec2 f=vec2(uDir*.10,.05),q=p-f;float r=length(q);c=1.-lines(q,.34,.95,.62);c*=1.-dots(p,smoothstep(.42,1.05,length(p))*.9);vec4 m=I(p);float mk=I(p+vec2(.006,0)).a+I(p-vec2(.006,0)).a+I(p+vec2(0,.006)).a+I(p-vec2(0,.006)).a;c=mix(c,0.,clamp(mk,0.,1.)*(1.-m.a));c=mix(c,min(m.r,1.),m.a);
#elif SHOT==4
  float an=.42;vec2 d=vec2(cos(an)*uDir,sin(an));float h=dot(p,vec2(-d.y,d.x)),s=dot(p,d);vec2 q=p-d*sign(h)*uOf;vec4 m=I(q);c=lines(q-vec2(0,.02),.40,1.05,.50);c=max(c,dots(q,.55*smoothstep(.55,.0,abs(q.y+.42)))*(1.-c));c=mix(c,min(m.r,1.),m.a);
  float x=clamp(abs(s)/1.5,0.,1.),w=.060*(1.-x*x);float k=brush(vec2(h,s),vec2(0,-1.35),vec2(0,1.35),max(.004,w),2.,.05,.40,2.);c=mix(c,0.,1.-st(w+.013,abs(h)));c=max(c,k);
  for(int j=0;j<5;j++){float J=float(j),oj=(h1(J+900.)-.5)*.34,sj=(h1(J+920.)-.5)*1.2,lj=.2+.5*h1(J+940.),y=clamp(abs(s-sj)/lj,0.,1.);c=xo(c,(1.-st(.0045*(1.-y*y),abs(h-oj)))*step(y,.999));}
#elif SHOT==5
  /* 詰み: mate */
  vec2 q=p;float r=length(q),an=atan(q.y,q.x)/6.28318,n=34.,x=an*n,id=mod(floor(x+n*.5),n),f=1.-2.*abs(fract(x)-.5),R=(.30+.30*pow(h1(id+500.),1.6)*pow(f,1.4))*(1.05+.10*uU);R*=mix(1.,1.45,abs(q.x)/max(r,.001)*step(1.,uAs.x));
  float bu=1.-st(R,r);c=lines(q,.55,1.2,.66);c=max(c,dots(q,.75*smoothstep(.95,.35,r))*(1.-c));c=mix(c,1.,bu);
  vec2 z=ro(.10)*q/uTx.x;z.x+=z.y*.14;vec4 t=T(z*vec2(1.,2.),0.);float fi=smoothstep(.42,.58,t.r),ou=smoothstep(.42,.58,t.g);c=mix(c,1.,ou);c=mix(c,0.,fi);
#elif SHOT==6
  float an=.20*uDir;vec2 q=ro(an)*(p-vec2(0,.10));float hw=.155*uHd,h=abs(q.y);a=1.-st(hw+.016,h);c=0.;
  float ln=step(.60,h2(vec2(floor(q.y*150.),3.)))*aa(.45,vn(vec2(q.x*2.2*uDir+uU*26.,floor(q.y*150.)*3.7)));c=ln*.0+ln;vec4 m=I(p);float mk=I(p+vec2(.007,0)).a+I(p-vec2(.007,0)).a+I(p+vec2(0,.007)).a+I(p-vec2(0,.007)).a;c=mix(c,0.,clamp(mk,0.,1.));c=mix(c,min(m.r,1.),m.a);
  if(uTx.w>0.){vec2 z=(q-vec2(uDir*uTx.y,0.))/uTx.x;vec4 t=T(z*vec2(1.,2.),1.);c=mix(c,0.,smoothstep(.42,.58,t.g)*uTx.w);c=mix(c,1.,smoothstep(.42,.58,t.r)*uTx.w);}
  c=mix(c,1.,st(hw,h));c=mix(c,0.,st(hw+.009,h));if(uHd<.02)a=0.;
#elif SHOT==7
  /* ドン: the noise, written */
  vec2 z=ro(uDir*.16)*(p-uTx.xy)/uTx.z;z.x+=z.y*.16;vec4 t=T(z*vec2(1.,2.),2.);float fi=smoothstep(.42,.58,t.r),ou=smoothstep(.42,.58,t.g);c=fi;a=ou*uTx.w;
#endif
  o=vec4(vec3(mix(.012,1.,clamp(c,0.,1.)))*a,a);}`;
/* the drawing breaks: each piece carries its bit of the picture */
const VGL=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec4 b;out vec2 v;out vec4 k;void main(){v=p.zw;k=b;gl_Position=vec4(p.xy,0.,1.);}`;
const FGL=`#version 300 es
precision highp float;in vec2 v;in vec4 k;uniform sampler2D uS;out vec4 o;void main(){vec3 w=k.xyz/max(fwidth(k.xyz),vec3(1e-6));float e=min(w.x,min(w.y,w.z)),a=smoothstep(.2,1.4,e)*k.w;vec3 c=texture(uS,v).rgb;c=mix(vec3(1.)-c*.6,c,smoothstep(2.,3.4,e));o=vec4(c*a,a);}`;
function glass(){seedN=907;const n=20,R=[0,.10,.24,.44,.74,1.2,2.1],P=R.map((r,j)=>Array.from({length:n},(_,i)=>{const a=(i+(j%2)*.5+(j?rnd()*.62-.31:0))/n*6.28318,q=j?r*(1+(rnd()-.5)*.28):0;return[Math.cos(a)*q,Math.sin(a)*q];})),T=[];
  for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,o=j%2,a=P[j][i],b=P[j][k],c=P[j+1][o?k:i],d=P[j+1][o?(k+1)%n:k];if(j)T.push([a,b,c]);T.push(o?[b,d,c]:[b,d,c]);}
  return T.map(t=>({t,c:[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3],s:.55+rnd()*1.1,w:(rnd()-.5)*9,f:(rnd()-.5)*16,a:rnd()*3.14,d:rnd()}));}

/* the Japanese words of the manga version, painted once into a texture n wide */
async function words(E3,n){const ff=new FontFace('Mate',`url(data:font/ttf;base64,${FONT})`);await ff.load();document.fonts.add(ff);const h=n/2,k=n/2048,c=document.createElement('canvas');c.width=n;c.height=h*3;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,n,h*3);x.scale(k,k);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.globalCompositeOperation='lighter';
  ['詰み！','終わりだ…','ドン！！'].forEach((s,i)=>{x.save();x.beginPath();x.rect(0,i*1024,2048,1024);x.clip();x.font='800px Mate';const m=x.measureText(s),z=Math.min(820,800*1880/m.width);x.font=z+'px Mate';const l=x.measureText(s),y=i*1024+512+(l.actualBoundingBoxAscent-l.actualBoundingBoxDescent)/2,X=1024+(l.actualBoundingBoxLeft-l.actualBoundingBoxRight)/2;x.strokeStyle=x.fillStyle='#0f0';x.lineWidth=i===1?56:64;x.strokeText(s,X,y);x.globalCompositeOperation='source-over';x.strokeText(s,X,y);x.fillText(s,X,y);x.fillStyle='#ff0';x.fillText(s,X,y);x.restore();});E3.setWords(c);document.fonts.delete(ff);}
