/* The blow. It is not a drawing that is shown: it is the same scene, still moving, inked over at the full size of the screen.
   Two of them. uM 0: from the side, her crown screws into the king and the air is dragged round with it, in eight arms.
   uM 1: from straight above, the board itself: the squares are wrung round the king and her eight ways tear it open, turning black into white.
   uS = the scene (light, and who: 1 the queen, .67 the king, .33 the board, 0 nothing). uC = where it hurts, uE = seconds since it touched, uP = how far in (0..1), uI = inverted, uBk = who is black, uG = how far the star has gone */
const FIM=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS,uNo;uniform vec2 uC,uAs,uBk,uKq;uniform float uE,uP,uI,uM,uG;uniform vec3 uEye,uX,uY,uZ;uniform vec4 uVw;out vec4 o;
const float PI=3.14159265;
float h1(float x){return fract(sin(x*127.1+31.7)*43758.5453);}
float h2(vec2 p){p=fract((p+3.)*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
/* the four corners of each cell come together in one texel: a quarter of the work */float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec4 h=texelFetch(uNo,ivec2(i)&255,0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3+1.)*.08;}
float aa(float e,float x){float w=min(fwidth(x),.25)*.7+1e-5;return smoothstep(e-w,e+w,x);}
/* noise with corners: what breaks, breaks in straight pieces */float jn(float x,float s){float i=floor(x),f=x-i;return mix(h2(vec2(i,s)),h2(vec2(i+1.,s)),f);}
float xo(float a,float b){return a+b-2.*a*b;}
float PW=.01;float bx(float e,float x){return smoothstep(e-PW,e+PW,x);}
float who(vec2 p){return textureLod(uS,p,0.).a;}
/* drops of ink thrown out from the middle: longer the further they go */
float drops(vec2 p,float n,float m,float sd,float mv){float r=length(p)+1e-4,th=atan(p.y,p.x)/(2.*PI)+.5;vec2 q=vec2(th*n,log(r)*m-mv),i=floor(q),f=fract(q);i.x=mod(i.x,n);float a=h2(i+sd),b=h2(i+sd+19.);vec2 c=vec2(.5+.35*(a-.5),.5+.3*(b-.5)),d=(f-c)*vec2(1.,.45+.4*b);float R=.04+.15*a*a;return step(.62,b)*(1.-aa(R,length(d)));}
void main(){vec2 p=(u-uC)*uAs;float r=length(p)+1e-4,bo=floor(uE*18.);vec2 n=p/r;
  vec4 s;float c;
  if(uM<.5){
    /* the wave runs through everything it meets, and the hand of who draws shakes */
    float rg=.04+uE*1.7,k=(r-rg)/.06;vec2 w=n*.020*exp(-k*k)*exp(-uE*2.)+(vec2(vn(p*11.+bo*3.7),vn(p*11.+40.+bo*5.1))-.5)*.0055;vec2 uv=u-w/uAs;s=textureLod(uS,uv,0.);
    float al=s.a,fig=smoothstep(.57,.62,al),hr=smoothstep(.80,.87,al),fl=smoothstep(.12,.20,al)*(1.-fig);vec3 e=s.rgb*s.rgb;e/=1.-min(max(e.r,max(e.g,e.b)),.97);float l=dot(e,vec3(.3,.55,.15));
    /* the whirl: the air seen as a funnel, a little flat, eight arms that open as they leave */
    vec2 q=vec2(p.x,(p.y-.01)*1.75);float R=length(q)+1e-4,lr=log(R),th=atan(q.y,q.x)/(2.*PI)*8.+lr*2.05+uE*7.5+.9*(vn(vec2(q*2.3+4.))-.5),id=mod(floor(th),8.),f=fract(th),T=uE*9.;
    float tn=vn(vec2(lr*2.6-T*.7,id*7.3)),wd=(.30+.62*h1(id+2.))*(.45+.75*tn)*smoothstep(-3.6,-1.2,lr)+.05,
      g1=vn(vec2(f*5.+id*11.,lr*2.4-T)),g2=vn(vec2(f*17.+id*31.,lr*3.6-T*1.5)),g3=vn(vec2(f*48.+id*57.,lr*4.4-T*2.)),br=g1*.46+g2*.34+g3*.20,x=abs(f-.5)*2.;
    c=(1.-aa(0.,x-wd-(g2-.5)*.45))*aa(.17+.30*smoothstep(-1.9,-.2,lr)*smoothstep(.0,wd,x)+.06*tn,br);
    /* thin threads between the arms, as thin as a hair */{float a2=fract(th*3.+vn(vec2(lr*3.,id))*.5),z=abs(a2-.5)*2.;c=max(c,(1.-aa(.02+.13*smoothstep(-2.2,.2,lr)*h1(floor(th*3.)),z))*step(.55,vn(vec2(floor(th*3.)*3.1,lr*2.-T)))*step(-2.,lr));}
    /* she fell from up there: a column of strokes over her, torn at its sides */{float y=max(p.y+.05,0.),W=(.13+.20*y)*(1.+.5*(vn(vec2(y*5.-T*2.,step(0.,p.x)*9.))-.5)),v=p.x/W,b=vn(vec2(v*3.+9.,y*1.6-T))*.45+vn(vec2(v*11.,y*2.4-T*1.6))*.35+vn(vec2(v*31.,y*3.-T*2.))*.2,on=step(0.,p.y+.05);float in_=(1.-aa(1.,abs(v)+(b-.5)*.5))*on;c=mix(c,aa(.44+.10*smoothstep(.3,.0,y),b),in_);c=mix(c,0.,(1.-aa(1.16,abs(v)+(b-.5)*.5))*on*(1.-in_));}
    /* the air pressed out flat between crown and crown: a torn ring in perspective */{vec2 v=vec2(p.x,p.y*4.4-.015);float R2=length(v),a=atan(v.y,v.x),t=vn(vec2(a*3.,bo))*.5+vn(vec2(a*13.,bo+5.))*.5,r0=.16+uE*2.6+.10*uP,wd=(.030+.085*t)*(1.-smoothstep(.0,1.5,r0)*.4),x=abs(R2-r0*(1.+.16*(t-.5)));float ink=1.-aa(wd,x),edge=1.-aa(wd+.020,x);c=mix(c,0.,edge*(1.-ink));c=mix(c,aa(.22,vn(vec2(a*34.,R2*7.))),ink);}
    c=max(c,drops(p*mat2(cos(.5),sin(.5),-sin(.5),cos(.5)),26.,3.2,bo+3.,uE*3.));c=max(c,drops(p,58.,5.,bo+31.,uE*3.));c=aa(.5,c);
    /* a few needles of light that leave from the wound, behind them */{float z=0.,zb=0.;for(int i=0;i<7;i++){float g=float(i)+13.*uI,A=(float(i)+.5)/7.*2.*PI+(h1(g+2.)-.5)*.7,L=(.16+.62*h1(g+21.)*h1(g+4.))*(.8+.6*uP);A=mix(A,A>PI?2.*PI-.18*(2.*PI-A):A*.18,.0);vec2 d=vec2(cos(A),sin(A)*.72);float a=dot(p,d),b=abs(dot(p,vec2(-d.y,d.x))),W=(.0030+.0070*h1(g+5.))*(1.-a/L);z=max(z,step(0.,a)*(1.-aa(0.,b-W)));zb=max(zb,step(0.,a)*(1.-aa(0.,b-W-.0040)));}
c=mix(c,0.,zb);c=max(c,z);}
    /* the board: black, lit only where the blow reaches, with rings of the pen round it */{float v=l*(1.+.7*(fb(p*7.)-.5)),hh=abs(fract(length(vec2(p.x,(p.y+.32)*3.1))*13.-uE*4.+(vn(p*9.)-.5)*.6)-.5)*2.;float g=max(aa(.95,v),aa(0.,(v-.30)*1.4-hh)*step(.30,v));c=mix(c,g,fl);}
    /* edges: black against the light, and round it white against the dark */float ln=.0060+.0065*vn(p*5.+bo),m1=0.,m2=0.,mh=0.;for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 d=vec2(cos(t),sin(t));float a=who(uv+d*ln/uAs);m1=max(m1,smoothstep(.57,.62,a));mh=max(mh,smoothstep(.80,.87,a));m2=max(m2,smoothstep(.57,.62,who(uv+d*ln*1.9/uAs)));}
    c=mix(c,1.,m2);c=mix(c,0.,m1);
    /* the bodies: light and shadow with a torn edge between them, and strokes of the pen that turn with the whirl */{float bk=mix(uBk.y,uBk.x,hr),t1=mix(.50,1.05,bk),v=l/t1*(1.+.35*(fb(p*13.)-.5)),ht=abs(fract((p.y*1.+p.x*.55)*44.+(vn(p*20.)-.5)*.4)-.5)*2.,b=aa(1.,v),st=aa(0.,(v-.36)*1.5-ht)*step(.36,v);c=mix(c,max(b,st),fig);}
    c=mix(c,0.,(mh-hr)*fig);
    /* a torn line of light, crown against crown */{float z=0.,zb=0.;
      float y=p.x,W=(.003+.011*vn(vec2(y*26.,bo)))*(1.-smoothstep(.05,.19,abs(y))),v=abs(p.y+.010*sin(y*40.+bo))-W;z=max(z,(1.-aa(0.,v))*step(.001,W));zb=max(zb,(1.-aa(0.,v-.007))*step(.002,W));c=mix(c,0.,zb);c=max(c,z);}
  }else{
    /* a point of the board under each point of the page */
    vec2 sc=u*2.-1.;vec3 ry=normalize(uZ+uX*(sc.x*uVw.x-uVw.z)+uY*(sc.y*uVw.y+uVw.w));vec2 B=uEye.xz+ry.xz*(-uEye.y/ry.y)-uKq;
    B+=(vec2(vn(B*3.+bo*3.7),vn(B*3.+40.+bo*5.1))-.5)*.05;float R=length(B)+1e-4,tw=(.35+1.0*uG)*exp(-R*.62),ca=cos(tw),sa=sin(tw);vec2 D=vec2(B.x*ca-B.y*sa,B.x*sa+B.y*ca)+uKq;
    PW=length(fwidth(B))*.6+1e-4;float ck=aa(0.,-sin(D.x*PI)*sin(D.y*PI)),ed=max(abs(D.x),abs(D.y)),in_=1.-aa(4.,ed),rim=(1.-aa(4.10,ed))-in_;
    /* outside, the light runs away in bunches */float an=atan(B.y,B.x),f=vn(vec2(an*31.,bo))*.62+vn(vec2(an*9.,bo+7.))*.38;float out_=aa(.60+.10*smoothstep(9.,4.,R),f);
    c=mix(out_,ck,in_);c=mix(c,1.,rim);
    /* the ring of the blow turns what it meets inside out */float t=vn(vec2(an*4.,bo))*.5+vn(vec2(an*15.,bo+3.))*.5,r0=uG*5.6,rw=(.55+.9*t)*(1.-.4*uG);float rg=(1.-bx(r0+.6*t,R))*bx(r0+.6*t-rw,R);c=xo(c,rg);
    /* the eight ways: each one is a tear, wide at the king and sharp at its point */float a8=an/(PI*.25),id=floor(a8+.5),L=uG*(7.5+4.*h1(id+4.)),jg=(jn(R*1.9+id*.37,id)-.5)*.62+(jn(R*5.3+id*.71,id+20.)-.5)*.22,la=R*sin((a8-id)*PI*.25)+jg*min(R*.42,.60),w=(.035+.44*pow(max(0.,1.-R/L),.9))*smoothstep(0.,.5,R)*(.62+.76*jn(R*3.7,id*3.+step(0.,la)*17.)),x=abs(la)-w;
    /* small ones that leave them */{float s2=fract(R*.85+h1(id)*.7),k=floor(R*.85+h1(id)*.7),sg=h1(k+id*7.)<.5?-1.:1.,y=la*sg-w-s2*.75,W=.085*(1.-s2)*step(s2,.95)*step(1.,k)*step(R,L*.8);x=min(x,abs(y+.10*(jn(R*7.,id+50.)-.5))-W+step(W,.002)*9.);}
    float ry_=1.-bx(0.,x),hl=(1.-bx(.060,x))-ry_;c=mix(c,1.-ck,ry_*in_);c=mix(c,1.,ry_*(1.-in_));c=mix(c,0.,hl*(1.-in_*0.)*step(R,L+.1));
    float ct=1.-bx(0.,x+.30*w+.02);c=mix(c,1.,ct*step(R,L));
    c=xo(c,drops(B,34.,2.6,3.,uG*2.)*step(.8,R));
    /* those two, seen from above */s=textureLod(uS,u,0.);float al=s.a,fig=smoothstep(.57,.62,al);vec3 e=s.rgb*s.rgb;e/=1.-min(max(e.r,max(e.g,e.b)),.97);float l=dot(e,vec3(.3,.55,.15));float m1=0.,m2=0.;for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 d=vec2(cos(t),sin(t));m1=max(m1,smoothstep(.57,.62,who(u+d*.0085/uAs)));m2=max(m2,smoothstep(.57,.62,who(u+d*.019/uAs)));}
    /* and the crown that turns in the middle, like the bit of a drill */float R3=length(uEye.xz+ry.xz*(-uEye.y/ry.y)-uKq),hrt=1.-aa(.80+.40*jn(a8*3.,bo),R);c=mix(c,0.,hrt);{float w8=fract(a8+log(R3+.02)*2.1-uE*9.),pw=(1.-aa(.62,R3))*aa(.50-.16*smoothstep(.1,.6,R3),abs(w8-.5)*2.);c=mix(c,1.,pw*aa(.055,R3));}c=mix(c,1.,m2);c=mix(c,0.,m1);{float hr=smoothstep(.80,.87,al),bk=mix(uBk.y,uBk.x,hr),v=l/mix(.50,1.05,bk);c=mix(c,aa(1.,v),fig);}
  }
  c=mix(c,1.-c,uI);o=vec4(vec3(mix(.010,1.,clamp(c,0.,1.))),1.);}`;
/* what is seen of the spirits: only their edge of light. K = colour (0 the army, 1 gold), up to what height, how strong */
const FSP=`#version 300 es
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;uniform vec3 uEye,uAcc,uHot;uniform float uT;uniform sampler2D uNo;out vec4 o;
void main(){vec3 n=normalize(N),v=normalize(uEye-W);float nz=texture(uNo,vec2(O.x*.9+O.z*.6,O.y*.7-uT*.22)).r,top=K.y*1.75+(nz-.5)*.22;if(O.y>top)discard;float nv=clamp(dot(n,v),0.,1.),r=1.-nv,rim=r*r*(.55+.45*r);
  float fl=smoothstep(.48,.80,nz),a=rim*(.75+1.0*fl)+.012+.03*fl+.40*smoothstep(.13,.0,top-O.y)*step(K.y,.99);a*=mix(smoothstep(-.05,.30,O.y)*.65+.35,smoothstep(.0,.75,O.y),K.x);
  vec3 c=mix(uAcc,uHot,K.x)*a*1.5+mix(uAcc,vec3(1.),.5)*rim*rim*rim*.35;c*=K.z;o=vec4(sqrt(c/(1.+max(c.r,max(c.g,c.b)))),0.);}`;
