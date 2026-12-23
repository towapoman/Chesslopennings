/* The blow. It is not a drawing that is shown: it is the same scene, still moving, inked over.
   uS = the scene (light, and who: 1 the pawn, .67 the king, .33 the board, 0 nothing). uC = where it hurts, uD = where the force goes, uE = seconds since it touched, uP = how far in, uI = inverted, uBk = who is black */
const FIM=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS,uNo;uniform vec2 uC,uAs,uD,uBk;uniform float uE,uP,uI,uPx;uniform vec2 uK[12];out vec4 o;
float h1(float x){return fract(sin(x*127.1+31.7)*43758.5453);}
float h2(vec2 p){p=fract((p+3.)*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3+1.)*.08;}
float aa(float e,float x){float w=fwidth(x)*.7+1e-5;return smoothstep(e-w,e+w,x);}
float who(vec2 p){return textureLod(uS,p,0.).a;}
void main(){vec2 p=(u-uC)*uAs;float r=length(p)+1e-4,bo=floor(uE*16.);vec2 n=p/r;
  /* the wave runs through everything it meets, and the hand of who draws shakes */
  float rg=.05+uE*1.5,k=(r-rg)/.055,k2=(r-(uE-.30)*2.2)/.07;vec2 w=n*(.022*exp(-k*k)*exp(-uE*2.)+(uE>.30?.030*exp(-k2*k2):0.))+(vec2(vn(p*11.+bo*3.7),vn(p*11.+40.+bo*5.1))-.5)*.0055;vec2 uv=u-w/uAs;
  vec4 s=textureLod(uS,uv,0.);float al=s.a,fig=smoothstep(.42,.64,al),hr=smoothstep(.72,.95,al),fl=smoothstep(.12,.20,al)*(1.-fig);vec3 e=s.rgb*s.rgb;e/=1.-min(max(e.r,max(e.g,e.b)),.97);float l=dot(e,vec3(.3,.55,.15));
  /* where the force goes: x along it, y across */vec2 q=vec2(dot(p,uD),dot(p,vec2(-uD.y,uD.x)));float x=q.x+.05,X=max(x,0.),T=uE*1.0+uP*.5;
  float wd=(.085+.60*pow(X,.80))*(.62+.55*uP),tb=fb(vec2(X*2.6-T*4.6,q.y*3.4+7.))-.5,tg=vn(vec2(q.y/wd*3.6+9.,X*1.1-T*3.2))-.5,ed=(abs(q.y+tb*.30*(.15+X)))/wd+tg*.95*smoothstep(.05,.9,X);
  float rc=(.30+1.75*uP)*(1.+.9*tg),g1=vn(vec2(X*1.7-T*8.,q.y/wd*7.+tb*2.)),g2=vn(vec2(X*4.-T*13.,q.y/wd*27.+tb*5.)),g3=vn(vec2(X*7.-T*17.,q.y/wd*70.)),br=g1*.52+g2*.32+g3*.16;
  float on=step(0.,x),pl=on*(1.-aa(1.,ed))*(1.-aa(rc,X+(g2-.5)*.4))*aa(.10+.36*smoothstep(.10,1.25,X),br);
  /* a dark heart inside the light, with its own torn edge */float hd=ed+(g1-.5)*.7;pl*=1.-(1.-aa(.44,hd))*smoothstep(.26,.34,X)*aa(.30,.75-br+.12*X);
  float c=pl;
  /* the way the kick came: one stroke of a wide brush, from the floor to the chin */
  {float bd=9.,bt=0.,sd=0.;for(int i=0;i<11;i++){vec2 a=(uK[i]-uC)*uAs,b=(uK[i+1]-uC)*uAs,d=b-a;float m=max(dot(d,d),1e-7),t=clamp(dot(p-a,d)/m,0.,1.);vec2 z=p-a-d*t;float D=length(z);if(D<bd){bd=D;bt=(float(i)+t)/11.;sd=sign(z.x*d.y-z.y*d.x);}}
    float W=.012+.075*pow(bt,1.3),v=sd*bd/W,b1=vn(vec2(bt*5.-uE*3.,v*4.)),b2=vn(vec2(bt*9.-uE*6.,v*17.)),b3=vn(vec2(bt*16.,v*46.));c=max(c,(1.-aa(1.,abs(v)+(b1-.5)*.35))*aa(.72-.62*bt+.25*uP,b1*.5+b2*.33+b3*.17)*step(.02,bt));}
  /* the air runs away in bunches, never evenly */{float cl=smoothstep(.40,.50,vn(n*3.6+bo*1.7+4.)),f=vn(n*46.+bo*2.3)*.62+vn(n*17.+bo*4.1)*.38,r0=.36+.45*vn(n*7.+bo);c=max(c,aa(.0,f*step(.42,cl)-.56-.34*smoothstep(r0+.50,r0,r))*step(r0,r));}
  c=aa(.5,c);
  /* the board: black, lit only where the blow reaches, with the pen going round it */{float v=l*(1.+.7*(fb(p*7.)-.5)),hh=abs(fract((p.y*1.0+p.x*.22)*34.+tb*1.2)-.5)*2.;c=mix(c,max(aa(.75,v),aa(0.,(v-.46)*1.9-hh)*step(.46,v)),fl);}
  /* edges: black against the light, and round it white against the dark */float ln=.0055+.0065*vn(p*5.+bo),m1=0.,m2=0.,mh=0.;for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 d=vec2(cos(t),sin(t));float a=who(uv+d*ln/uAs);m1=max(m1,smoothstep(.42,.64,a));mh=max(mh,smoothstep(.72,.95,a));m2=max(m2,smoothstep(.42,.64,who(uv+d*ln*1.75/uAs)));}
  c=mix(c,1.,m2);c=mix(c,0.,m1);
  /* the bodies: light and shadow with a torn edge between them, and strokes of the pen that point to the wound */{float bk=mix(uBk.y,uBk.x,hr),t1=mix(.60,.42,bk),v=l/t1*(1.+.35*(fb(p*13.)-.5)),an=atan(p.y,p.x)*13.+r*9.,ht=abs(fract(an+(vn(p*20.)-.5)*.35)-.5)*2.;float b=aa(1.,v),st=aa(0.,(v-.38)*1.5-ht)*step(.38,v);c=mix(c,max(b,st),fig);}
  c=mix(c,0.,(mh-hr)*fig);
  /* where it hurts: a torn line of light along the sole, and a few needles as thin as a hair that cross the page */{float z=0.,zb=0.,ph=floor(uP*2.);for(int i=0;i<5;i++){float f=float(i)+ph*13.,A=atan(uD.y,uD.x)+1.571*(1.+2.*mod(float(i),2.))+(h1(f+2.)-.5)*1.1,L=(.30+.75*h1(f+21.))*(.6+.7*uP);vec2 d=vec2(cos(A),sin(A));float a=dot(p,d),b=abs(dot(p,vec2(-d.y,d.x))),W=(.0022+.0042*h1(f+5.))*(1.-a/L);z=max(z,step(0.,a)*(1.-aa(0.,b-W)));zb=max(zb,step(0.,a)*(1.-aa(0.,b-W-.0035)));}
    float y=q.y,xx=q.x+.012*sin(y*30.),W=(.006+.020*vn(vec2(y*22.,bo)))*(1.-smoothstep(.02,.17+.05*uP,abs(y)));z=max(z,(1.-aa(0.,abs(xx)-W))*step(.001,W));zb=max(zb,(1.-aa(0.,abs(xx)-W-.007))*step(.002,W));c=mix(c,0.,zb);c=max(c,z);}
  c=mix(c,1.-c,uI);o=vec4(vec3(clamp(c,0.,1.)),1.);}`;
/* what is seen of the spirits: only their edge of light. K = colour (0 the army, 1 gold), up to what height, how strong */
const FSP=`#version 300 es
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;uniform vec3 uEye,uAcc,uHot;uniform float uT;uniform sampler2D uNo;out vec4 o;
void main(){vec3 n=normalize(N),v=normalize(uEye-W);float nz=texture(uNo,vec2(O.x*.9+O.z*.6,O.y*.7-uT*.22)).r,top=K.y*1.75+(nz-.5)*.22;if(O.y>top)discard;float nv=clamp(dot(n,v),0.,1.),r=1.-nv,rim=r*r*(.55+.45*r);
  float fl=smoothstep(.48,.80,nz),a=rim*(.75+1.0*fl)+.012+.03*fl+.40*smoothstep(.13,.0,top-O.y)*step(K.y,.99);a*=mix(smoothstep(-.05,.30,O.y)*.65+.35,smoothstep(.0,.75,O.y),K.x);
  vec3 c=mix(uAcc,uHot,K.x)*a*1.5+mix(uAcc,vec3(1.),.5)*rim*rim*rim*.35;c*=K.z;o=vec4(sqrt(c/(1.+max(c.r,max(c.g,c.b)))),0.);}`;
