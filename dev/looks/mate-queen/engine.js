/* The 3D engine of the queen mate (it comes from the one of the pawn): raw WebGL2, no libraries.
   World in squares: x right, y up, z towards the player; the top of the board is y = 0 and its centre is the origin.
   A frame: shadows -> reflection -> scene (4 samples, with the light squeezed first so bright edges stay smooth) -> sparks
   -> bloom -> film (blur of what really moves, tone) -> screen, sharpened. The impact frames are ink, drawn at the full size of the screen. */
const ENC=`
vec3 enc(vec3 c){c=max(c,0.);return sqrt(c/(1.+max(c.r,max(c.g,c.b))));}
vec3 dec(vec3 e){vec3 q=e*e;return q/(1.-min(max(q.r,max(q.g,q.b)),.972));}
float ign(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}`;
const LIGHT=`
uniform vec3 uEye,uKey,uKeyC,uRim,uRimC,uAcc,uHot;uniform vec4 uPt[3];uniform vec3 uPtC[3];uniform mat4 uSM;uniform highp sampler2DShadow uShT;uniform vec3 uSpot,uKeyH,uRimH;uniform float uAmb;float gP=1.;
float shadow(vec3 w,vec3 n){vec4 c=uSM*vec4(w+n*.028,1.);vec3 p=c.xyz*.5+.5;vec2 q=abs(p.xy-.5);float e=smoothstep(.5,.44,max(q.x,q.y));if(e<=0.)return 1.;p.z-=.0010;float s=0.;const float r=1.5/1536.;
#ifdef PIECE
  s=.5*(textureLod(uShT,p+vec3(-r*.6,-r*.5,0),0.)+textureLod(uShT,p+vec3(r*.6,r*.5,0),0.));
#else
  s+=textureLod(uShT,p+vec3(-r*.4,-r,0),0.);s+=textureLod(uShT,p+vec3(r,-r*.4,0),0.);s+=textureLod(uShT,p+vec3(r*.4,r,0),0.);s+=textureLod(uShT,p+vec3(-r,r*.4,0),0.);s*=.25;
#endif
  return mix(1.,s,e);}
/* a made-up photo studio: what shiny things reflect */
vec3 env(vec3 r,float ro){float w=.04+ro*.5;vec3 c=mix(vec3(.012,.014,.02),vec3(.05,.065,.11),smoothstep(-.3,.6,r.y));
  c+=vec3(1.25,1.2,1.1)*smoothstep(.80-w,.80+w,r.y)*(1.-ro*.5);
  c+=uKeyC*.55*smoothstep(.90-w,.90+w*.6,dot(r,uKeyH))*(1.-ro*.6);
  c+=uRimC*.8*smoothstep(.80-w,.80+w,dot(r,uRimH))*(1.-ro*.6);return c;}
float spot(vec3 w){vec2 d=w.xz-uSpot.xy;return .10+.95*exp(-dot(d,d)/uSpot.z);}
vec3 lit(vec3 w,vec3 n,vec3 v,vec3 al,float ro,vec3 f0,float sh){float nl=max(dot(n,uKey),0.),a=ro*ro;vec3 h=normalize(uKey+v);float nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.,D=a*a/(3.14*d*d),nv=max(dot(n,v),.05);
  float iv=1.-nv,iv2=iv*iv;vec3 F=f0+(1.-f0)*iv2*iv2*iv*(1.-ro*.7);float S=spot(w);
  vec3 c=al*uKeyC*nl*sh*S+min(D*.25/max(nv,.2),6.)*f0*4.*uKeyC*nl*sh*S*.35;
  c+=al*mix(vec3(.10,.10,.12),vec3(.34,.40,.55),n.y*.5+.5)*uAmb*(.4+.6*S);
  float rl=max(dot(n,uRim),0.);c+=(al*.5+.5*F)*uRimC*rl*1.1;
  for(int i=0;i<3;i++){vec3 q=uPt[i].xyz-w;float l=length(q);q/=l;float at=(i==0?gP:1.)/(1.+l*l*uPt[i].w);c+=uPtC[i]*at*(al*(max(dot(n,q),0.)*.85+.15)
#ifndef PLAIN
    +f0*pow(max(dot(n,normalize(q+v)),0.),24.)*4.
#endif
    );}
  c+=env(reflect(-v,n),ro)*F*(.35+.65*S);return c;}`;
const VOBJ=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float m;layout(location=3)in vec4 a;layout(location=4)in vec4 b;layout(location=5)in vec4 c;layout(location=6)in vec4 k;
uniform mat4 uVP;uniform vec4 uB,uBh;uniform vec3 uSo;out vec3 W,N,O;out float M;flat out vec4 K;out vec2 C;flat out vec3 U;
/* the king while it is hit, wrung like a cloth between her crown and the floor. uB: twist, squash, folds, ripple. uBh: where it leans (x,z), phase, how much. uSo.x: the height of what crushes it */
vec3 df(vec3 p){float y=p.y,s1=smoothstep(.04,1.36,y),an=atan(p.z,p.x),mid=smoothstep(.10,.34,y)*(1.-smoothstep(1.02,1.12,y))+.6*smoothstep(1.10,1.24,y);
  p.xz*=1.+uB.z*mid*(.17*cos(5.*an+.7)+.05*cos(11.*an))-uB.z*.20*exp(-pow((y-.98)/.20,2.))+uB.w*.020*sin(y*34.-uBh.z);
  float A=uB.x*s1,c=cos(A),s=sin(A);p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);
  p.y=y*(1.-uB.y*smoothstep(0.,.48,y));p.xz*=1.+uB.y*(.95*exp(-pow((y-.60)/.32,2.))+.55*exp(-pow((y-1.36)/.17,2.)));
  float o=p.y-uSo.x;if(o>0.&&uB.y>0.){p.y=uSo.x+o*.10;p.xz*=1.+o*1.5;}
  vec3 h=vec3(uBh.x,0.,uBh.y),X=vec3(h.z,0.,-h.x);A=uBh.w*smoothstep(.0,1.45,y);c=cos(A);p=p*c+cross(X,p)*sin(A)+X*dot(X,p)*(1.-c);return p;}
void main(){vec3 p=p,n=n;if(k.w>1.2&&k.w<1.7){vec3 P=df(p),t=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b2=cross(n,t);n=normalize(cross(df(p+t*.008)-P,df(p+b2*.008)-P));p=P;}vec4 q=vec4(p,1.);W=vec3(dot(a,q),dot(b,q),dot(c,q));N=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));U=vec3(a.y,b.y,c.y);O=p;M=m;K=k;C=k.xy+p.xz;gl_Position=uVP*vec4(W,1.);}`;
/* K = black or white, how much is already out of the board, glow (or how faded), kind: 0 piece, 1 it breaks, 2 the tower that attacks */
const FOBJ=d=>`#version 300 es
#define PIECE
${d.split(' ').map(x=>'#define '+x).join('\n')}
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;in vec2 C;flat in vec3 U;uniform float uT,uHeat;`+ENC+LIGHT+`uniform sampler2D uNo;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
/* the reflection is seen blurred: a simple light is enough */
#ifdef MIR
void main(){if(W.y<.0||O.y>K.y*2.1-.02||(K.w<.5&&K.z>.5))discard;vec3 n=normalize(N),v=normalize(uEye-W);float g=step(.5,M)*step(M,1.5);vec3 al=mix(K.x<.5?vec3(.76,.70,.60):vec3(.03,.032,.04),vec3(.45,.30,.12),g);
  vec3 c=al*(uKeyC*max(dot(n,uKey),0.)*.8*spot(W)+vec3(.24,.28,.38)*uAmb)+(al*.5+.06)*uRimC*max(dot(n,uRim),0.);for(int i=0;i<3;i++){vec3 q=uPt[i].xyz-W;float l=dot(q,q);c+=uPtC[i]/(1.+l*uPt[i].w)*al*(max(dot(n,q)*inversesqrt(l),0.)*.85+.15);}
  c+=env(reflect(-v,n),.3)*.07;if(K.w>.5&&K.w<1.5)c+=uHot*K.z*K.z*1.2;o=vec4(c,1.);}
#else
void main(){float top=9.;
#ifdef CUT
  float nz=textureLod(uNo,O.xy*.9+O.zz*.7,1.).r;top=K.y*2.1-.1+nz*.16;if(O.y>top)discard;
#endif
  vec3 n=normalize(N),v=normalize(uEye-W);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.05);
  vec3 al,f0;float ro,vein=texture(uNo,O.xy*vec2(.55,.35)+O.z*.4+.3).r;float mott=texture(uNo,O.xy*1.7+O.z*1.3).r;vein=smoothstep(.06,.0,abs(vein-.5));
  if(K.x<.5){al=vec3(.80,.735,.63)*(1.-.10*vein);f0=vec3(.045);ro=.30;}else{al=vec3(.020,.021,.027)+vec3(.03)*vein*.5;f0=vec3(.055);ro=.20;}
  float gold=max(step(.5,M)*step(M,1.5),K.w<.5?clamp(K.x-1.+(mott-.5)*.0,0.,1.):0.),hot=0.;
  al=mix(al,vec3(.95,.62,.22),gold);f0=mix(f0,vec3(1.,.70,.32),gold);ro=mix(ro,.24,gold);al*=mix(1.,.35,gold);
  if(K.w>1.5)gP=.10;float sh=shadow(W,n);vec3 c=lit(W,n,v,al,ro,f0,sh);float fr=pow(1.-max(dot(n,v),0.),2.5);
#ifdef HERO
  c+=uAcc*K.z*(fr*.55+.35*smoothstep(.16,.0,O.y)*fr)+uHot*gold*K.z*1.1;
#endif
#ifdef CRK
  if(K.w>.5&&K.z>.0){float an=atan(O.z,O.x)*.31831,a=textureLod(uNo,vec2(an*1.,O.y*.62),0.).r,b=textureLod(uNo,vec2(an*2.+.4,O.y*1.5+.2),0.).r,w=.075*K.z;float ln=smoothstep(w,w*.2,abs(a-.5))+.7*smoothstep(w,w*.2,abs(b-.5))*K.z;c=c*(1.-.6*min(ln,1.))+uHot*ln*K.z*(3.+9.*K.z*K.z)+uHot*fr*K.z*1.4;}
#endif
#ifdef STONE
  {float a=textureLod(uNo,O.xy*.22+O.zz*.17+K.xx*.3+gl_FragCoord.w*0.,0.).r,ln=smoothstep(.055,.010,abs(a-.5));c+=uHot*K.z*(ln*5.+.10+fr*.9);}
#endif
#ifdef CUT
  c+=uAcc*smoothstep(.10,.0,top-O.y)*5.;
#endif
#ifdef GHOST
  o=vec4(enc(c),1.-K.z);
#else
  o=vec4(enc(c),K.w>1.7?1.:K.w>1.2?.667:.334);
#endif
}
#endif`;
/* the squares. uWv = the wave that changes flat pieces into real ones: centre, radius, width.
   uPa = the way of the tower: from, corner, end. uTs = when it went over each point of the way: the furrows cool down by it */
const FTIL=d=>`#version 300 es
#define PLAIN
${d.split(' ').map(x=>'#define '+x).join('\n')}
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;in vec2 C;flat in vec3 U;uniform float uT,uL,uSk,uRg,uNow,uFur,uWho;uniform vec4 uSt;uniform vec3 uStC;uniform vec3 uSq[2];uniform vec4 uWv,uHt[2],uPa[2];uniform vec2 uPl;uniform vec3 uSkP;uniform float uTs[32];uniform vec2 uRes;`+ENC+LIGHT+`uniform sampler2D uNo,uA,uRf,uVo;uniform vec3 uKg;out vec4 o;
float crack(vec2 p){return textureLod(uVo,p/8.,0.).r*.35;}
void main(){vec3 n=normalize(N),v=normalize(uEye-W);float top=smoothstep(.255,.2595,O.y);vec2 uv=(C+4.)/8.;
  float wr=length(C-uWv.xy),in_=smoothstep(uWv.z+.05,uWv.z-.05,wr);
  vec3 ck=mod(floor(K.x+4.)+floor(K.y+4.),2.)<.5?uSq[0]:uSq[1],al=ck;
#ifdef FLAT
  {vec3 pc=texture(uA,uv).rgb;al=uWho>.5?mix(ck,pc,in_):mix(pc,ck,in_);}
#endif
  al=pow(al,vec3(2.2));
  vec3 flat_=al;float gr=texture(uNo,C*.6).r,g2=texture(uNo,C*2.3+.4).r;
  /* the furrows: two lines along the way */
  float heat=0.,cut=0.,burn=0.;vec2 gn=vec2(0);
#ifdef HOT
  if(uFur>.001){float bd=9.,bs=0.,bo=0.;vec2 bv=vec2(0);for(int i=0;i<2;i++){vec2 a=i==0?uPa[0].xy:uPa[0].zw,b=i==0?uPa[0].zw:uPa[1].xy,d=b-a;float l=max(length(d),1e-3);d/=l;vec2 q=C-a;float s=clamp(dot(q,d),0.,l);float ds=length(q-d*s);if(ds<bd){bd=ds;bs=s+(i==0?0.:uPl.x);bv=vec2(-d.y,d.x);bo=dot(q,bv);}}
    float id=bs/uPl.y*31.;int i0=int(id);float tp=mix(uTs[i0],uTs[min(31,i0+1)],fract(id)),age=uNow-tp;float on=smoothstep(0.,.02,age)*step(bs,uPl.y-.01);
    float wob=(gr-.5)*.045+(g2-.5)*.02,d1=abs(abs(bo+wob*.6)-.205),wd=.030+.022*g2;cut=smoothstep(wd,wd*.45,d1)*on*uFur;burn=smoothstep(.40,.12,abs(bo)+wob*2.)*on*uFur;
    heat=(exp(-age*2.2)*1.5+.16*exp(-age*.35))*(cut*(.5+1.1*g2)+.05*smoothstep(.34,.1,abs(abs(bo)-.205))*exp(-age*3.))*uFur*on;gn=bv*sign(bo)*sign(abs(bo)-.205)*smoothstep(wd*1.8,wd*.5,d1)*on*uFur;}
#endif
  
  vec3 side=vec3(.035,.036,.045)*(.7+.6*gr);vec3 a2=mix(side,al*(.82+.24*gr+.06*g2),top);
  n=normalize(n+vec3(gn.x,0.,gn.y)*.8*top);a2*=1.-top*(.86*cut+.42*burn*(.5+gr));
  float sh=shadow(W,n),ro=mix(.6,.15+.14*gr+.4*cut+.2*burn,top);vec3 c=lit(W,n,v,a2*.52,ro,vec3(.04),sh);
  if(top>.5){float nv=max(dot(n,v),0.),F=(.05+.75*pow(1.-nv,4.))*(1.-.7*burn);vec2 s=gl_FragCoord.xy/uRes+(gr-.5)*.012+n.xz*.12;c+=textureLod(uRf,s,1.1).rgb*F*uL;}
  c+=mix(uAcc,uHot,.35)*K.z*(top>.5?(.10+1.25*pow(max(abs(O.x),abs(O.z))*2.,9.)):.9);
  c+=(uHot*heat*5.+vec3(1.,.62,.25)*max(heat-.75,0.)*2.2)*top;
  float w=wr-uWv.z;c+=uAcc*uWv.w*(exp(-abs(w)*7.)*2.2+exp(-max(-w,0.)*1.3)*step(w,0.)*.18)*(.35+top);
  /* the blows: cracks full of fire. centre, how far, how hot */
#ifdef HOT
  for(int i=0;i<2;i++){vec4 h=uHt[i];if(h.w<.001)continue;float r=length(C-h.xy);if(r>h.z)continue;float k=crack(C*1.45+gr*.55+g2*.10+float(i)*3.),k2=crack(C*2.9+vec2(gr,g2)*.9+7.);float re=smoothstep(h.z,h.z*.35,r);float ln=smoothstep(.05,.0,k)+.30*smoothstep(.040,.0,k2)*smoothstep(1.9,.3,r)*step(.38,g2);
    c*=1.-.75*clamp(ln*re,0.,1.)*min(1.,h.w*3.);c+=(uHot*(2.6+5.*exp(-r*1.1))+vec3(1.,.62,.25)*1.3*exp(-r*1.6))*ln*re*h.w;c+=uHot*h.w*.22*exp(-r*r*.7)*top;}
#endif
  /* her star: eight cracks from one point, one for each way she moves. uSt = centre, how far, how hot */
  if(uSt.w>.001){vec2 b=C-uSt.xy;float r=length(b),an=atan(b.y,b.x)/.785398,id=floor(an+.5),la=r*sin((an-id)*.785398)+(gr-.5)*.10*min(r,1.)+(g2-.5)*.035,e=uSt.z-r,wd=(.020+.050*exp(-r*.55))*smoothstep(0.,1.2,e),ln=smoothstep(wd,wd*.35,abs(la))*step(0.,e);float tip=exp(-max(e,0.)*2.2)*step(0.,e);
    c=c*(1.-.7*ln*top*min(1.,uSt.w))+uStC*uSt.w*(ln*(2.6+4.*tip)+exp(-abs(la)*13.)*step(0.,e)*smoothstep(0.,.5,e)*(.16+.5*tip))*top+vec3(1.)*ln*tip*uSt.w*1.6*top;}
  if(uSk>.001){float r=length(C-uSkP.xy)-uRg;c+=mix(uHot,vec3(1.,.85,.65),.4)*uSk*exp(-r*r*20.)*(.12+1.9*top);}
  float kr=length(C-uKg.xy);c+=vec3(1.,.03,.02)*uKg.z*exp(-kr*kr*5.)*top*.9;
  o=vec4(enc(mix(flat_,c,uL)),.334);}`;
/* how far it is to the nearest crack: a cell pattern that repeats every 8, drawn only once */
const FVO=`#version 300 es
precision highp float;in vec2 u;out vec4 o;vec2 hs(vec2 p){p=mod(p,8.);p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){vec2 p=u*8.,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=g+hs(i+g)-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}o=vec4((sqrt(b)-sqrt(a))/.35,0.,0.,1.);}`;
const FSH=`#version 300 es
precision highp float;in vec3 O;flat in vec4 K;void main(){if(O.y>K.y*2.1-.02||(K.w<.5&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<K.z))discard;}`;
const FDP=x=>`#version 300 es
precision highp float;in vec3 O;flat in vec4 K;void main(){${x}}`;
const VQ=`#version 300 es
layout(location=0)in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;
/* what is around: night, a horizon of light, smoke lit from below, and a floor as dark as glass under the board */
const FBG=`#version 300 es
precision highp float;in vec2 u;`+ENC+`uniform vec3 uEye,uX,uY,uZ,uAcc,uGl,uCool;uniform vec4 uVw;uniform float uT,uRay;uniform sampler2D uNo;out vec4 o;
void main(){vec2 s=(u*2.-1.);vec3 r=normalize(uZ+uX*(s.x*uVw.x-uVw.z)+uY*(s.y*uVw.y+uVw.w));float hz=exp(-abs(r.y)*5.),az=atan(r.x,-r.z);
  float a=texture(uNo,vec2(az*.318+uT*.010,r.y*.7)).r,b=texture(uNo,vec2(az*.955-uT*.017,r.y*1.9+.4+a*.12)).r,fog=a*.6+b*.4,cl=smoothstep(.42,.80,fog);
  vec3 sky=mix(vec3(.011,.014,.027),vec3(.002,.003,.007),smoothstep(0.,.8,r.y));sky+=uAcc*hz*hz*(.014+.24*cl*cl)+uCool*(.055*hz*fog*fog+.050*cl*cl*smoothstep(-.1,.5,r.y));
  vec3 gd=normalize(uGl-uEye);float dr=dot(gd,r);sky+=uAcc*pow(max(dr,0.),30.)*.07*uRay;
  vec2 q=vec2(dot(r,uX)-dot(gd,uX),dot(r,uY)-dot(gd,uY));float an=atan(q.y,q.x),ra=texture(uNo,vec2(an*.7958,uT*.03)).r*texture(uNo,vec2(an*2.0690+.3,-uT*.05)).r;sky+=(uAcc*.6+.25)*ra*ra*ra*.55*exp(-length(q)*2.6)*uRay;
  vec3 c=sky;if(r.y<-.002){float t=(-1.1-uEye.y)/r.y;if(t>0.){vec3 p=uEye+r*t;vec2 e=max(abs(p.xz)-4.,0.);float d=length(e);vec3 fl=vec3(.004,.005,.009)+uAcc*(exp(-d*1.8)*.045+exp(-d*.45)*.016);float g=texture(uNo,p.xz*.11).r;fl*=.6+.8*g;fl+=uAcc*exp(-abs(r.y)*7.)*.10;c=mix(sky,fl,exp(-t*.045));}}
  o=vec4(enc(c+(ign(gl_FragCoord.xy)-.5)*.0012),0.);}`;
/* from the squeezed picture back to real light. The empty sky keeps how much of the page it hides */
const FDE=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform float uN;`+ENC+`out vec4 o;void main(){vec4 e=texelFetch(uS,ivec2(gl_FragCoord.xy),0);float a=mix(uN,1.,smoothstep(0.,.32,e.a));o=vec4(dec(e.rgb)*a,a);}`;
const VFX=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec3 u;layout(location=2)in vec4 c;out vec3 v;out vec4 k;void main(){v=u;k=c;gl_Position=p;}`;
/* u.z: 0 = soft light, 1 = smoke, 2 = shadow on the floor, 3 = a ribbon, 4 = a thin flare. What touches something solid fades into it */
const FFX=`#version 300 es
precision highp float;in vec3 v;in vec4 k;uniform sampler2D uNo,uDp;uniform vec2 uNF;uniform vec3 uHot;out vec4 o;
void main(){float z=texelFetch(uDp,ivec2(gl_FragCoord.xy),0).r*2.-1.,ds=2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)),df=1./gl_FragCoord.w,g=ds-df;if(g<(v.z>1.5&&v.z<2.5?-.02:0.))discard;
  float r=length(v.xy);if(v.z<.5){float a=max(0.,1.-r);a=a*a*(.35+.65*a)+.9*smoothstep(.34,.0,r);o=k*a*smoothstep(0.,.06,g);}
  else if(v.z<1.5){float n=texture(uNo,v.xy*.21+k.a*3.1+k.rg*5.).r,n2=texture(uNo,v.xy*.55-k.a*1.7).r;float a=smoothstep(1.,.05,r+(n-.5)*1.25+(n2-.5)*.4)*smoothstep(1.,.62,r);float lt=.45+.75*n+.35*n2-.25*v.y;o=vec4(k.rgb*lt,1.)*a*k.a*smoothstep(0.,.55,g);}
  else if(v.z<2.5){float a=smoothstep(1.,.15,r);o=vec4(0.,0.,0.,a*k.a);}
  else if(v.z<3.5){float a=1.-abs(v.y);o=k*(a*a*.6+1.6*smoothstep(.72,1.,a))*smoothstep(0.,.05,g);}
  else{float a=max(0.,1.-abs(v.x)),b=max(0.,1.-abs(v.y));o=k*a*a*a*b*b;}}`;
const FDN=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform vec2 uP;uniform float uTh;out vec4 o;vec3 g(vec2 d){return texture(uS,u+d*uP).rgb;}
void main(){vec3 c=g(vec2(0))*4.+g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1));c+=(g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)))*.5;c/=10.;if(uTh>0.){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=max(0.,l-uTh)/max(l,1e-3);}o=vec4(c,1.);}`;
const FUP=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform vec2 uP;uniform float uTh;out vec4 o;vec3 g(vec2 d){return texture(uS,u+d*uP).rgb;}
void main(){o=vec4((g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1))+2.*(g(vec2(-1,0))+g(vec2(1,0))+g(vec2(0,1))+g(vec2(0,-1)))+4.*g(vec2(0)))/16.*uTh,1.);}`;
/* the blur follows what really moved: where each point was an instant ago is worked out from its depth. The tower keeps its own movement.
   Two passes, the second between the steps of the first: 49 samples for the price of 14, with no dots or steps */
const FMB=d=>`#version 300 es
#define ${d}
precision highp float;in vec2 u;uniform sampler2D uS,uDp,uId;uniform vec2 uC,uAs,uRes;uniform float uN,uRad,uStr;uniform vec3 uHv,uHw,uHc;uniform mat4 uIv,uPv;`+ENC+`out vec4 o;
#ifdef ONE
vec4 gm(vec2 p,out float m){vec4 e=textureLod(uS,p,0.);m=step(.8,e.a);float a=mix(uN,1.,smoothstep(0.,.32,e.a));return vec4(dec(e.rgb)*a,a);}
#else
vec4 gm(vec2 p,out float m){m=step(.8,textureLod(uId,p,0.).a);return textureLod(uS,p,0.);}
#endif
void main(){float m=step(.8,textureLod(uId,u,0.).a);vec4 w=uIv*vec4(vec3(u,textureLod(uDp,u,0.).r)*2.-1.,1.);w.xyz/=w.w;w.xyz-=(uHv+cross(uHw,w.xyz-uHc))*m;vec4 q=uPv*vec4(w.xyz,1.);vec2 ve=q.w>.05?u-(q.xy/q.w*.5+.5):vec2(0);
  ve+=(u-uC)*uRad*smoothstep(.02,.5,length((u-uC)*uAs));ve*=uStr;float l=length(ve*uRes),mx=.050*uRes.x;ve*=min(1.,mx/max(l,1.));float mm;if(l<1.2){o=gm(u,mm);return;}
#ifndef ONE
  ve/=7.;
#endif
  vec4 s=vec4(0);float n=0.;for(int i=0;i<7;i++){vec2 t=u+ve*((float(i)-3.)/7.);vec4 c=gm(t,mm);float k=abs(mm-m)>.5?0.:1.;s+=c*k;n+=k;}o=s/max(n,1.);}`;
/* film: the wave of the blow in the air, light, tone, colour */
const FFM=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS,uBl;uniform vec2 uC,uAs;uniform float uL,uB,uCa,uFl,uVg;uniform vec3 uSw,uAcc;out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=u,d=(u-uC)*uAs;float r=length(d);
  if(uSw.y>.0005){float w=r-uSw.x;p-=normalize(d+1e-5)/uAs*uSw.y*w*sqrt(uSw.z)*2.2*exp(-w*w*uSw.z);}
  vec4 s=textureLod(uS,p,0.);if(uCa>.0004){vec2 k=(p-uC)*smoothstep(.05,.6,r)*uCa*2.;s.r=.5*(textureLod(uS,p+k,0.).r+textureLod(uS,p+k*.5,0.).r);s.b=.5*(textureLod(uS,p-k,0.).b+textureLod(uS,p-k*.5,0.).b);}
  vec3 b=texture(uBl,p).rgb,c=s.rgb+b*uB;c=c*(1.+uFl*2.)+uFl*mix(uAcc,vec3(1.,.8,.55),.6)*(1.6*exp(-r*r*7.)+.10);
  vec3 g=mix(pow(max(c,0.),vec3(1./2.2)),pow(aces(c*.92),vec3(1./2.2)),uL);
  /* a little colour in the grade: cold shadows, warm lights */float lu=dot(g,vec3(.3,.6,.1));g=mix(g,g*mix(vec3(.90,.98,1.12),vec3(1.05,1.0,.93),smoothstep(.0,.6,lu)),uL*.8);g=mix(g,smoothstep(0.,1.,g),.26*uL);
  vec2 vv=u-.5;g*=1.-uVg*smoothstep(.22,.92,length(vv*vec2(1.,1.05)))*.85;
  float a=clamp(max(s.a,max(b.r,max(b.g,b.b))*uB*.6+uFl),0.,1.);o=vec4(max(g,0.)*mix(1.,a,step(a,.999)),a);}`;
/* to the size of the screen: a sharper way of enlarging, and the grain at full size */
const FSC=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform vec2 uRes,uOut;uniform float uT,uL;out vec4 o;
void main(){vec2 p=u*uRes,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,a=(c-1.)/uRes,b=(c+w2/w12)/uRes,d=(c+2.)/uRes;
  vec4 s=texture(uS,vec2(b.x,a.y))*w12.x*w0.y+texture(uS,vec2(a.x,b.y))*w0.x*w12.y+texture(uS,b)*w12.x*w12.y+texture(uS,vec2(d.x,b.y))*w3.x*w12.y+texture(uS,vec2(b.x,d.y))*w12.x*w3.y;
  s/=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;s=clamp(s,0.,1.);
  s.rgb+=(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.020*uL*s.a;o=vec4(clamp(s.rgb,0.,s.a),s.a);}`;
/* ---- the machine ---- */
function inv4(m){const r=new Float64Array(16),a=m;const b=[a[0]*a[5]-a[1]*a[4],a[0]*a[6]-a[2]*a[4],a[0]*a[7]-a[3]*a[4],a[1]*a[6]-a[2]*a[5],a[1]*a[7]-a[3]*a[5],a[2]*a[7]-a[3]*a[6],a[8]*a[13]-a[9]*a[12],a[8]*a[14]-a[10]*a[12],a[8]*a[15]-a[11]*a[12],a[9]*a[14]-a[10]*a[13],a[9]*a[15]-a[11]*a[13],a[10]*a[15]-a[11]*a[14]],d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
  r[0]=a[5]*b[11]-a[6]*b[10]+a[7]*b[9];r[1]=a[2]*b[10]-a[1]*b[11]-a[3]*b[9];r[2]=a[13]*b[5]-a[14]*b[4]+a[15]*b[3];r[3]=a[10]*b[4]-a[9]*b[5]-a[11]*b[3];r[4]=a[6]*b[8]-a[4]*b[11]-a[7]*b[7];r[5]=a[0]*b[11]-a[2]*b[8]+a[3]*b[7];r[6]=a[14]*b[2]-a[12]*b[5]-a[15]*b[1];r[7]=a[8]*b[5]-a[10]*b[2]+a[11]*b[1];r[8]=a[4]*b[10]-a[5]*b[8]+a[7]*b[6];r[9]=a[1]*b[8]-a[0]*b[10]-a[3]*b[6];r[10]=a[12]*b[4]-a[13]*b[2]+a[15]*b[0];r[11]=a[9]*b[2]-a[8]*b[4]-a[11]*b[0];r[12]=a[5]*b[7]-a[4]*b[9]-a[6]*b[6];r[13]=a[0]*b[9]-a[1]*b[7]+a[2]*b[6];r[14]=a[13]*b[1]-a[12]*b[3]-a[14]*b[0];r[15]=a[8]*b[3]-a[9]*b[1]+a[10]*b[0];return r.map(x=>x*d);}
/* rest = lets the app breathe between two pieces of work */
async function Engine(cvs,horse64,rest=async()=>{}){
  const gl=cvs.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw new Error('no WebGL2');
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw new Error('no HDR');
  const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);return x;},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p;};
  const src={pl:[VOBJ,FOBJ('PLAIN')],plC:[VOBJ,FOBJ('PLAIN CUT')],gh:[VOBJ,FOBJ('PLAIN CUT GHOST')],kg:[VOBJ,FOBJ('CUT CRK')],st:[VOBJ,FOBJ('PLAIN STONE')],he:[VOBJ,FOBJ('CUT HERO')],sp:[VOBJ,FSP],mi:[VOBJ,FOBJ('MIR')],tiF:[VOBJ,FTIL('FLAT')],tiH:[VOBJ,FTIL('HOT')],tiA:[VOBJ,FTIL('HOT FLAT')],shd:[VOBJ,FSH],dpP:[VOBJ,FDP('if(O.y>K.y*2.1-.02||(K.w<.5&&K.z>.5))discard;')],dpT:[VOBJ,FDP('')],bg:[VQ,FBG],de:[VQ,FDE],fx:[VFX,FFX],dn:[VQ,FDN],up:[VQ,FUP],m1:[VQ,FMB('ONE')],m2:[VQ,FMB('TWO')],fm:[VQ,FFM],sc:[VQ,FSC],im:[VQ,FIM],vo:[VQ,FVO]},P={};for(const k in src){P[k]={p:prog(...src[k])};await rest();}
  {const x=gl.getExtension('KHR_parallel_shader_compile');if(x)for(const k in P)while(!gl.getProgramParameter(P[k].p,x.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,30));}
  for(const k in P){const p=P[k].p;if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(k+': '+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(p));for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);P[k][a.name.replace('[0]','')]={l:gl.getUniformLocation(p,a.name),t:a.type};}}
  const api={gl,smp:4,PR:1};const set=(o,v)=>{for(const k in v){const u=o[k];if(!u)continue;const x=v[k];switch(u.t){case gl.FLOAT:gl.uniform1fv(u.l,typeof x==='number'?[x]:x);break;case gl.FLOAT_VEC2:gl.uniform2fv(u.l,x);break;case gl.FLOAT_VEC3:gl.uniform3fv(u.l,x);break;case gl.FLOAT_VEC4:gl.uniform4fv(u.l,x);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(u.l,false,x);break;default:gl.uniform1i(u.l,x);}}};
  const tex=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);};
  /* shapes in one buffer each, with room for the copies */
  const MAX=720,G={},IB=gl.createBuffer(),IA=new Float32Array(16*MAX);gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,IA.byteLength,gl.DYNAMIC_DRAW);
  /* every triangle is turned to face outwards, so what looks away is never painted */const add=(k,g)=>{for(let i=0;i<g.i.length;i+=3){const[a,b,c]=[g.i[i]*3,g.i[i+1]*3,g.i[i+2]*3],p=g.p,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2],n=g.n,N=q=>n[a+q]+n[b+q]+n[c+q];if((y*Z-z*Y)*N(0)+(z*X-x*Z)*N(1)+(x*Y-y*X)*N(2)<0){const t=g.i[i+1];g.i[i+1]=g.i[i+2];g.i[i+2]=t;}}const v=gl.createVertexArray();gl.bindVertexArray(v);const a=new Float32Array(g.m.length*7);for(let i=0;i<g.m.length;i++)a.set([g.p[i*3],g.p[i*3+1],g.p[i*3+2],g.n[i*3],g.n[i*3+1],g.n[i*3+2],g.m[i]],i*7);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,1,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o);});
    gl.bindBuffer(gl.ARRAY_BUFFER,IB);for(let i=0;i<4;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribDivisor(3+i,1);}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());const big=g.m.length>65535;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(g.i):new Uint16Array(g.i),gl.STATIC_DRAW);G[k]={v,n:g.i.length,t:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,L:[],F:[],S:[],o:0,c:0,fo:0,fc:0,so:0,sc:0};gl.bindVertexArray(null);};api.tris=()=>Object.entries(G).map(([k,g])=>k+' '+g.n/3).join(', ');
  for(const k in SHAPES){add(k,SHAPES[k]());await rest();}add('N',horse(horse64,1));await rest();
  const qv=gl.createVertexArray();gl.bindVertexArray(qv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const fv=gl.createVertexArray(),FB=gl.createBuffer(),FA=new Float32Array(11*6*2600);let fn=0;gl.bindVertexArray(fv);gl.bindBuffer(gl.ARRAY_BUFFER,FB);gl.bufferData(gl.ARRAY_BUFFER,FA.byteLength,gl.DYNAMIC_DRAW);[[0,4,0],[1,3,16],[2,4,28]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o);});gl.bindVertexArray(null);
  /* smooth noise that repeats */
  const noise=gl.createTexture();{const n=512,a=new Uint8Array(n*n),oct=[[8,.48],[16,.26],[32,.14],[64,.08],[128,.04]].map(([f,w])=>{seedN=f*77+5;return{f,w,v:Float32Array.from({length:f*f},rnd)};});for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(const{f,w,v}of oct){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0,a=ss(X-i),b=ss(Y-j),g=(i,j)=>v[(j%f)*f+i%f];s+=w*mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b);}a[y*n+x]=clamp((s-.5)*1.7+.5)*255;}
    tex(0,noise);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic'),pics={};
  const P2=(...a)=>{for(let i=0;i<a.length;i+=2)gl.texParameteri(gl.TEXTURE_2D,a[i],a[i+1]);},CLAMP=[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE];
  const picture=(k,c)=>{const t=pics[k]||(pics[k]=gl.createTexture());tex(0,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);P2(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR,...CLAMP);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);};
  /* a picture of the board to paint on (Painter in glue.js) */const psz={},board=(k,n)=>{if(psz[k]===n)return pics[k];if(pics[k])gl.deleteTexture(pics[k]);const t=pics[k]=gl.createTexture();psz[k]=n;tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,Math.log2(n)+1,gl.RGBA8,n,n);P2(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR,...CLAMP);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;};
  /* where it is drawn */
  const fbT=(w,h,f=gl.RGBA16F,mip=1)=>{const t=gl.createTexture();tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,mip,f,w,h);P2(gl.TEXTURE_MIN_FILTER,mip>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR,gl.TEXTURE_MAG_FILTER,gl.LINEAR,...CLAMP);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f:b,w,h};};
  const rbuf=(f,at,fmt,w,h,s)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,fmt,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);return r;};
  const dtex=(f,w,h,cmp)=>{const t=gl.createTexture();tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);const q=cmp?gl.LINEAR:gl.NEAREST;P2(gl.TEXTURE_MIN_FILTER,q,gl.TEXTURE_MAG_FILTER,q,...CLAMP);if(cmp)P2(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);return t;};
  const SW=1536,SMf=gl.createFramebuffer(),SMt=dtex(SMf,SW,SW,1);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  let R=null;const most=Math.min(4,...[(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGB10_A2,gl.SAMPLES)||[0])[0]||0]);
  /* two sizes can be ready at once: the sharp one for what is slow, the light one for what is fast */
  const sets=[];function drop(R){for(const o of[R.sc,R.hd,R.tm,R.po,R.rf,...R.bl]){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);}gl.deleteTexture(R.dt);gl.deleteFramebuffer(R.df);gl.deleteFramebuffer(R.ms);R.rb.forEach(x=>gl.deleteRenderbuffer(x));}
  function size(w,h){const smp=Math.min(most,api.smp);R=sets.find(r=>r.w===w&&r.h===h&&r.smp===smp);if(R)return;while(sets.length>1)drop(sets.shift());
    R={w,h,smp,rb:[],bl:[]};sets.push(R);R.sc=fbT(w,h,gl.RGB10_A2);R.hd=fbT(w,h);R.tm=fbT(w,h);R.po=fbT(w,h,gl.RGBA8);R.df=gl.createFramebuffer();R.dt=dtex(R.df,w,h);R.ms=gl.createFramebuffer();R.rb.push(rbuf(R.ms,gl.COLOR_ATTACHMENT0,gl.RGB10_A2,w,h,smp),rbuf(R.ms,gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,w,h,smp));
    const rw=Math.max(8,w/3|0),rh=Math.max(8,h/3|0);R.rf=fbT(rw,rh,gl.RGBA16F,3);R.rb.push(rbuf(R.rf.f,gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,rw,rh));let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);R.bl.push(fbT(a,b));}}
  /* camera: eye, x, y, z (where it looks), F in pixels, centre moved by cx, cy; sizes in css pixels */
  const NF=[.12,80];let cam=null;function matrix(c){const[n,f]=NF,A=2*c.F/c.W,B=2*c.F/c.H,ox=2*c.cx/c.W,oy=-2*c.cy/c.H,{eye:e,X,Y,Z}=c,a=(f+n)/(f-n),b=-2*f*n/(f-n);
    const row=(v,k)=>[v[0]*k,v[1]*k,v[2]*k,-V3.dot(v,e)*k],x=row(X,A),y=row(Y,B),z=row(Z,1);const r0=x.map((v,i)=>v+z[i]*ox),r1=y.map((v,i)=>v+z[i]*oy),r2=z.map((v,i)=>v*a+(i===3?b:0));
    const m=new Float32Array(16);for(let j=0;j<4;j++){m[j*4]=r0[j];m[j*4+1]=r1[j];m[j*4+2]=r2[j];m[j*4+3]=z[j];}return m;}
  function camera(c){const m=matrix(c),mr=m.slice();for(let i=0;i<4;i++)mr[4+i]=-m[4+i];return cam={...c,m,mr,pm:null};}
  const clip=(v,m=cam.m)=>{return[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14],m[3]*v[0]+m[7]*v[1]+m[11]*v[2]+m[15]];};
  /* lights and sparks go to one buffer, in the order they are asked for */
  const vw=(x,y,z,w,u,v,k,c,a)=>{let i=fn*11;if(i>=FA.length-66)return;const m=k===1?1:a;FA[i++]=x;FA[i++]=y;FA[i++]=z;FA[i++]=w;FA[i++]=u;FA[i++]=v;FA[i++]=k;FA[i++]=c[0]*m;FA[i++]=c[1]*m;FA[i++]=c[2]*m;FA[i]=k===1||k===2?a:0;fn++;},vx=(p,u,v,k,c,a)=>vw(p[0],p[1],p[2],p[3],u,v,k,c,a);
  const quad=(P,k,c,a)=>{const U=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const i of[0,1,2,0,2,3])vx(P[i],U[i][0],U[i][1],k,c,a);},CUTW=.2;
  const box2=(p,x,y,k,c,a)=>{const X=p[0],Y=p[1],Z=p[2],w=p[3];vw(X-x,Y-y,Z,w,-1,-1,k,c,a);vw(X+x,Y-y,Z,w,1,-1,k,c,a);vw(X+x,Y+y,Z,w,1,1,k,c,a);vw(X-x,Y-y,Z,w,-1,-1,k,c,a);vw(X+x,Y+y,Z,w,1,1,k,c,a);vw(X-x,Y+y,Z,w,-1,1,k,c,a);};
  const fx={/* a round light (k 0) or smoke (k 1), r in squares */
    glow(v,r,c,a,k=0){if(a<=.002)return;const p=clip(v);if(p[3]<CUTW)return;const x=r*2*cam.F/cam.W,y=r*2*cam.F/cam.H;if(p[0]-x>p[3]||p[0]+x<-p[3]||p[1]-y>p[3]||p[1]+y<-p[3])return;/* smoke in front of the lens thins out */box2(p,x,y,k,c,k===1?a*ss((p[3]-.35)/1.2):a);},
    /* a thin line of light across the lens: half length and half height in parts of the screen */
    flare(v,lx,ly,c,a){if(a<=.002)return;const p=clip(v);if(p[3]<CUTW)return;box2(p,lx*p[3],ly*p[3],4,c,a);},
    /* a light with a tail, from a (head) to b */
    streak(a,b,r,c,al,own){if(al<=.002)return;const p=clip(a),q=cam.pm&&!own?clip(b,cam.pm):clip(b);if(p[3]<CUTW||q[3]<CUTW)return;const w=cam.W/2,h=cam.H/2;let dx=(p[0]/p[3]-q[0]/q[3])*w,dy=(p[1]/p[3]-q[1]/q[3])*h,l=Math.hypot(dx,dy);if(l<1e-3){dx=1;dy=0;l=1;}dx/=l;dy/=l;/* never thinner than a pixel: it gets dimmer instead */let R=r*cam.F,mn=1.1*p[3]/api.PR;if(R<mn){al*=R/mn;R=mn;}const o=(P,s,e,u,v)=>vw(P[0]+(-dy*s+dx*e)*R/w,P[1]+(dx*s+dy*e)*R/h,P[2],P[3],u,v,0,c,al);o(q,-1,-1,-1,-1);o(p,-1,1,1,-1);o(p,1,1,1,1);o(q,-1,-1,-1,-1);o(p,1,1,1,1);o(q,1,-1,-1,1);},
    floor(x,y,z,r,c,a,k){quad([clip([x-r,y,z-r]),clip([x+r,y,z-r]),clip([x+r,y,z+r]),clip([x-r,y,z+r])],k,c,a);},
    /* a ribbon through points [x,y,z], w and al = functions of 0..1 */
    ribbon(pts,wf,c,af){const n=pts.length,Q=pts.map(p=>clip(p)),w=cam.W/2,h=cam.H/2,L=[];for(let i=0;i<n;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(n-1,i+1)],p=Q[i];if(a[3]<CUTW||b[3]<CUTW||p[3]<CUTW){L.push(null);continue;}let dx=(b[0]/b[3]-a[0]/a[3])*w,dy=(b[1]/b[3]-a[1]/a[3])*h,l=Math.hypot(dx,dy)||1;const R=wf(i/(n-1))*cam.F,X=-dy/l*R/w,Y=dx/l*R/h;L.push([[p[0]-X,p[1]-Y,p[2],p[3]],[p[0]+X,p[1]+Y,p[2],p[3]],af(i/(n-1))]);}
      for(let i=0;i<n-1;i++){const a=L[i],b=L[i+1];if(!a||!b||a[2]<.002&&b[2]<.002)continue;vx(a[0],0,-1,3,c,a[2]);vx(b[0],0,-1,3,c,b[2]);vx(b[1],0,1,3,c,b[2]);vx(a[0],0,-1,3,c,a[2]);vx(b[1],0,1,3,c,b[2]);vx(a[1],0,1,3,c,a[2]);}},
    clip};
  /* k = shape, M = where, K = 4 numbers for the shader. What is half faded is drawn later, over the rest */
  const put=(k,M,K)=>{(K[3]>8?G[k].S:K[3]<.5&&K[2]>.004&&k!=='tile'?G[k].F:G[k].L).push([M,K]);};
  function load(){let n=0;for(const k in G){const g=G[k];for(const[L,o,c]of[[g.L,'o','c'],[g.F,'fo','fc'],[g.S,'so','sc']]){g[o]=n;for(const[M,K]of L){if(n>=MAX)break;const q=n*16;for(let i=0;i<12;i++)IA[q+i]=M[i];for(let i=0;i<4;i++)IA[q+12+i]=K[i];n++;}g[c]=n-g[o];}g.cut=g.L.some(x=>x[1][1]<1);}gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferSubData(gl.ARRAY_BUFFER,0,IA,0,n*16);}
  const draw=(k,o,n)=>{if(!n)return;const g=G[k];gl.bindVertexArray(g.v);gl.bindBuffer(gl.ARRAY_BUFFER,IB);for(let i=0;i<4;i++)gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,64,o*64+i*16);gl.drawElementsInstanced(gl.TRIANGLES,g.n,g.t,0,n);};
  const PCS=['H','R','K','Kx','Q','B','N','P','cross','shard','slab'];
  const pass=(p,rt,u)=>{gl.useProgram(P[p].p);set(P[p],u);gl.bindFramebuffer(gl.FRAMEBUFFER,rt?rt.f:null);gl.viewport(0,0,rt?rt.w:cvs.width,rt?rt.h:cvs.height);gl.bindVertexArray(qv);gl.drawArrays(gl.TRIANGLES,0,3);};
  const voro=fbT(512,512,gl.RGBA8);pass('vo',voro,{});tex(0,voro.t);P2(gl.TEXTURE_WRAP_S,gl.REPEAT,gl.TEXTURE_WRAP_T,gl.REPEAT);
  /* gives the memory back while nothing is played */const free=()=>{while(sets.length)drop(sets.pop());R=null;for(const k in psz){gl.deleteTexture(pics[k]);delete pics[k];delete psz[k];}};
  Object.assign(api,{board,free,put,camera,matrix,picture,fx,frame,size:(a,b)=>{api.big=a;api.small=b;}});
  const clear=(f,w,h,b)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);if(b)gl.clear(b);};
  const resolve=(w,h)=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.sc.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);};
  let Qr=null;const tick=n=>{if(!api.prof)return;if(!Qr)Qr=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!Qr)return;if(api.q0)gl.endQuery(Qr.TIME_ELAPSED_EXT);api.q0=0;if(n){const q=gl.createQuery();gl.beginQuery(Qr.TIME_ELAPSED_EXT,q);api.prof.push([n,q]);api.q0=1;}};
  /* s = everything of this instant: lights, waves, film. under/over = functions that ask for shadows, sparks, smoke */
  function frame(s){const[w,h]=s.fast?api.small:api.big;api.now=[w,h];size(w,h);load();const c=cam,df=s.df||{};gl.clearColor(0,0,0,0);
    const L=V3.norm(s.key),lx=V3.norm(V3.cross([0,1,0],L)),ly=V3.cross(L,lx),r=s.shR,ct=s.shC;const sm=new Float32Array(16);for(let j=0;j<3;j++){sm[j*4]=lx[j]/r;sm[j*4+1]=ly[j]/r;sm[j*4+2]=-L[j]/12;}sm[12]=-V3.dot(lx,ct)/r;sm[13]=-V3.dot(ly,ct)/r;sm[14]=V3.dot(L,ct)/12;sm[15]=1;
    const q=clip(s.focus),as=c.W/c.H,uC=[q[0]/q[3]*.5+.5,q[1]/q[3]*.5+.5];
    const flatH=v=>V3.norm([v[0],.2,v[2]]),common={uEye:c.eye,uKey:L,uKeyH:flatH(L),uRimH:flatH(V3.norm(s.rim)),uKeyC:s.keyC,uRim:V3.norm(s.rim),uRimC:s.rimC,uAcc:s.acc,uHot:s.hotC,uHeat:s.heat,uPt:s.pt.flatMap(p=>[...p.p,p.k]),uPtC:s.pt.flatMap(p=>p.c),uSM:sm,uSpot:s.spot,uAmb:s.amb,uT:s.t,uShT:4,uNo:0,...df};
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
    tick('depth');/* the depth on its own: cheaper than taking it from the 4 samples */clear(R.df,w,h,gl.DEPTH_BUFFER_BIT);gl.useProgram(P.dpP.p);set(P.dpP,{uVP:c.m,...df});for(const k of PCS)draw(k,G[k].o,G[k].c+G[k].fc);gl.useProgram(P.dpT.p);set(P.dpT,{uVP:c.m});draw('tile',G.tile.o,G.tile.c);
    tick('shadow');clear(SMf,SW,SW,gl.DEPTH_BUFFER_BIT);
    if(s.L>.01){gl.useProgram(P.shd.p);set(P.shd,{uVP:sm,...df});for(const k of PCS)draw(k,G[k].o,G[k].c+G[k].fc);}
    /* reflection of the pieces on the squares */
    tick('mirror');clear(R.rf.f,R.rf.w,R.rf.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);tex(4,SMt);tex(0,noise);
    gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);if(s.L>.01){gl.useProgram(P.mi.p);set(P.mi,{...common,uVP:c.mr,uEye:[c.eye[0],-c.eye[1],c.eye[2]]});for(const k of PCS)if(k!=='shard'&&k!=='slab')draw(k,G[k].o,G[k].c+G[k].fc);}
    tex(3,R.rf.t);gl.generateMipmap(gl.TEXTURE_2D);gl.cullFace(gl.BACK);
    /* the scene */
    tick('pieces');clear(R.ms,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);tex(0,noise);const cm={...common,uVP:c.m},on=new Set(),use=p=>{gl.useProgram(P[p].p);if(!on.has(p)){on.add(p);set(P[p],cm);}};
    for(const k of PCS){const g=G[k];if(!g.c)continue;use(k==='H'?'he':k==='K'||k==='Kx'?'kg':k==='shard'||k==='slab'?'st':g.cut?'plC':'pl');draw(k,g.o,g.c);}
    tick('tiles');const tp=P[!s.pic?'tiH':s.hits[0][3]+s.hits[1][3]+s.star[3]>.001?'tiA':'tiF'];gl.useProgram(tp.p);tex(1,pics[s.b==='end'?'end':'start']);tex(5,voro.t);set(tp,{...cm,uVo:5,uA:1,uWho:s.b==='end'?1:0,uSq:api.sq,uRf:3,uRes:[w,h],uL:s.L,uHt:s.hits.flat(),uSt:s.star,uStC:s.starC,uSk:s.ring[3],uRg:s.ring[2],uSkP:[s.ring[0],s.ring[1],0],uWv:s.wave,uKg:s.king});draw('tile',G.tile.o,G.tile.c);
    tick('sky');gl.disable(gl.CULL_FACE);gl.useProgram(P.bg.p);set(P.bg,{...common,uAcc:s.sky,uCool:s.cool,uX:c.X,uY:c.Y,uZ:c.Z,uVw:[c.W/2/c.F,c.H/2/c.F,c.cx/c.F,c.cy/c.F],uGl:s.glow,uRay:s.ray});gl.bindVertexArray(qv);gl.drawArrays(gl.TRIANGLES,0,3);
    /* what is fading: first only its depth, so its inside is not seen */
    if(PCS.some(k=>G[k].fc)){gl.enable(gl.CULL_FACE);const each=()=>{for(const k of PCS)if(G[k].fc){use('gh');draw(k,G[k].fo,G[k].fc);}};gl.colorMask(false,false,false,false);each();gl.colorMask(true,true,true,false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);each();gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);}
    /* the spirits: light over light, never past white */
    if(PCS.some(k=>G[k].sc)){gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE);gl.depthMask(false);gl.colorMask(true,true,true,false);use('sp');for(const k of PCS)draw(k,G[k].so,G[k].sc);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);}
    tick('resolve');resolve(w,h);
    /* the blow is not a drawing: it is this same scene, inked by hand on top, at the full size of the screen */
    if(s.im){gl.disable(gl.DEPTH_TEST);gl.depthMask(false);tex(0,R.sc.t);tex(1,dice);pass('im',null,{uS:0,uNo:1,uC,uAs:[as>1?as:1,as>1?1:1/as],uEye:c.eye,uX:c.X,uY:c.Y,uZ:c.Z,uVw:[c.W/2/c.F,c.H/2/c.F,c.cx/c.F,c.cy/c.F],...s.im.u});gl.depthMask(true);tick();for(const k in G)G[k].L=[],G[k].F=[],G[k].S=[];return;}
    tick('blur');gl.disable(gl.DEPTH_TEST);gl.depthMask(false);tex(0,R.sc.t);const uAs=[as>1?as:1,as>1?1:1/as];
    const pm=cam.pm=s.prev?matrix(s.prev):null;let far=s.radial*w*.3;if(pm)for(const p of[...[[-3,0,-3],[3,0,-3],[-3,0,3],[3,0,3]],s.focus,V3.add(s.focus,c.X,1.5),V3.add(s.focus,c.X,-1.5),V3.add(c.eye,c.Z,30),[s.focus[0],0,s.focus[2]]]){const a=clip(p),b=clip(p,pm);if(a[3]>.2&&b[3]>.2)far=Math.max(far,Math.min(2,Math.abs(a[0]/a[3]-b[0]/b[3]))*w/2,Math.min(2,Math.abs(a[1]/a[3]-b[1]/b[3]))*h/2);}
    far=Math.max(far,(V3.len(s.heroV)+V3.len(s.heroW)*.4)*c.F/c.D*w/c.W);if(pm&&far>w*.0045){const v={uS:0,uDp:2,uId:3,uC,uAs,uRes:[w,h],uStr:clamp((far/w-.0045)*220)*s.blur,uN:s.n,uRad:s.radial,uHv:s.heroV,uHw:s.heroW,uHc:s.heroC,uIv:inv4(c.m),uPv:pm};tex(2,R.dt);tex(3,R.sc.t);pass('m1',R.tm,v);tex(0,R.tm.t);pass('m2',R.hd,v);}else pass('de',R.hd,{uS:0,uN:s.n});
    /* sparks, smoke and soft shadows, over the finished scene */
    tick('sparks');gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);s.under(fx);s.over(fx);if(fn){gl.useProgram(P.fx.p);tex(0,noise);tex(1,R.dt);set(P.fx,{uNo:0,uDp:1,uNF:NF,uHot:s.hotC});gl.bindFramebuffer(gl.FRAMEBUFFER,R.hd.f);gl.bindVertexArray(fv);gl.bindBuffer(gl.ARRAY_BUFFER,FB);gl.bufferSubData(gl.ARRAY_BUFFER,0,FA,0,fn*11);gl.drawArrays(gl.TRIANGLES,0,fn);api.fxN=fn;fn=0;}gl.disable(gl.BLEND);
    /* bloom */
    tick('bloom');const B=R.bl;if(s.L>.01||s.flash>0){let a=R.hd;B.forEach((b,i)=>{tex(0,a.t);pass('dn',b,{uS:0,uP:[1/a.w,1/a.h],uTh:i?0:1.05});a=b;});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=B.length-1;i>0;i--){tex(0,B[i].t);pass('up',B[i-1],{uS:0,uP:[1/B[i].w,1/B[i].h],uTh:[1,1,1,.95,.9,.8][i]});}gl.disable(gl.BLEND);}
    else clear(B[0].f,B[0].w,B[0].h,gl.COLOR_BUFFER_BIT);
    tick('film');tex(0,R.hd.t);tex(1,B[0].t);pass('fm',R.po,{uS:0,uBl:1,uC,uAs,uL:s.L,uB:.080*s.L,uCa:s.chroma,uFl:s.flash,uVg:s.L,uSw:s.shock,uAcc:s.hotC});
    tick('screen');tex(0,R.po.t);pass('sc',null,{uS:0,uRes:[w,h],uOut:[cvs.width,cvs.height],uT:s.t%7,uL:s.L});gl.depthMask(true);tick();
    for(const k in G)G[k].L=[],G[k].F=[],G[k].S=[];}
  /* chance numbers for the ink, the four corners of a cell in each texel */const dice=(()=>{const n=256,h=new Uint8Array(n*n),d=new Uint8Array(n*n*4);let v=7;for(let i=0;i<h.length;i++){v=(v*16807)%2147483647;h[i]=v>>>8&255;}for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,X=(x+1)%n,Y=(y+1)%n;d[i]=h[y*n+x];d[i+1]=h[y*n+X];d[i+2]=h[Y*n+x];d[i+3]=h[Y*n+X];}const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const[p,q]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]])gl.texParameteri(gl.TEXTURE_2D,p,q);return t;})();
  api.wait=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));};return api;}
