/* A small 3D engine for the mate scenes: raw WebGL2, no libraries.
   World in squares: x right, y up, z towards the player; the top of the board is y = 0 and its centre is the origin.
   A frame: shadows -> reflection -> scene (HDR, antialiased) -> sparks -> bloom -> final picture -> enlarged to the real pixels of the screen, sharp.
   The scene is stored squeezed to 0..1 (Z), in 32 bits, while its edges are smoothed: if not, one very bright sample eats the others and the edge has steps.
   What all the shaders share (camera, lights) goes in one block (CO), sent once per frame. */
const Z=`vec3 Zq(vec3 c){c=clamp(c,0.,60.);return sqrt(c/(1.+max(c.r,max(c.g,c.b))));}`;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>clamp((t-a)/(b-a)),ss=x=>{x=clamp(x);return x*x*(3-2*x);},sm=(t,a,b)=>ss((t-a)/(b-a));
const E={i:x=>x*x*x,o:x=>1-(1-x)**3,io:x=>x<.5?4*x*x*x:1-(2-2*x)**3/2,o5:x=>1-(1-x)**5};
/* a smooth curve through points that never goes past them; extra slopes can be given: [t, value, slope] */
function curve(K){const n=K.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((K[i+1][1]-K[i][1])/(K[i+1][0]-K[i][0]));
  for(let i=0;i<n;i++){if(K[i][2]!=null){m.push(K[i][2]);continue;}if(i===0||i===n-1||d[i-1]*d[i]<=0){m.push(0);continue;}const h0=K[i][0]-K[i-1][0],h1=K[i+1][0]-K[i][0],w1=2*h1+h0,w2=h1+2*h0;m.push((w1+w2)/(w1/d[i-1]+w2/d[i]));}
  return t=>{if(t<=K[0][0])return K[0][1];if(t>=K[n-1][0])return K[n-1][1];let i=0;while(t>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],s=(t-K[i][0])/h,s2=s*s,s3=s2*s;return(2*s3-3*s2+1)*K[i][1]+(s3-2*s2+s)*h*m[i]+(3*s2-2*s3)*K[i+1][1]+(s3-s2)*h*m[i+1];};}
let seedN=1;const rnd=()=>{seedN=(seedN*16807)%2147483647;return seedN/2147483647;};
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},mix:(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]};
/* transforms: 3 rows of 4 */
const M34={id:()=>[1,0,0,0,0,1,0,0,0,0,1,0],mul(a,b){const r=new Array(12);for(let i=0;i<3;i++)for(let j=0;j<4;j++)r[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j]+(j===3?a[i*4+3]:0);return r;},
  T:(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],S:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0],
  RX:a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,-s,0,0,s,c,0];},RY:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,0,1,0,0,-s,0,c,0];},RZ:a=>{const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,0,s,c,0,0,0,0,1,0];},
  RA:(u,a)=>{const c=Math.cos(a),s=Math.sin(a),k=1-c,[x,y,z]=u;return[c+x*x*k,x*y*k-z*s,x*z*k+y*s,0,y*x*k+z*s,c+y*y*k,y*z*k-x*s,0,z*x*k-y*s,z*y*k+x*s,c+z*z*k,0];},
  ap:(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2]+m[3],m[4]*v[0]+m[5]*v[1]+m[6]*v[2]+m[7],m[8]*v[0]+m[9]*v[1]+m[10]*v[2]+m[11]],
  of:(...a)=>a.reduce((x,y)=>M34.mul(x,y))};
/* ---- shapes ---- */
const geo=()=>({p:[],n:[],m:[],i:[]});
function join(g,h,M){const o=g.p.length/3;for(let i=0;i<h.p.length;i+=3){const a=M?M34.ap(M,[h.p[i],h.p[i+1],h.p[i+2]]):[h.p[i],h.p[i+1],h.p[i+2]];g.p.push(...a);const z=M?M34.ap(M,[0,0,0]):[0,0,0],b=M?V3.norm(V3.sub(M34.ap(M,[h.n[i],h.n[i+1],h.n[i+2]]),z)):[h.n[i],h.n[i+1],h.n[i+2]];g.n.push(...b);}for(const x of h.m)g.m.push(x);for(const x of h.i)g.i.push(x+o);return g;}
/* turned on a lathe: each piece of the outline is a smooth curve, with an edge where two meet. mt = material (1 gold) */
/* LQ: 1 as seen, below 1 simpler: for shadows, reflections and depth nobody sees the difference */let LQ=1;function lathe(g,cs,N=32){N=Math.max(8,Math.round(N*LQ));const sub=LQ<.6?1:3;for(const c0 of cs){const mt=c0.mt||0,c=c0.c||c0,pts=[];const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    if(c.length===2)pts.push(...c);else for(let i=0;i<c.length-1;i++){const P=[c[Math.max(0,i-1)],c[i],c[i+1],c[Math.min(c.length-1,i+2)]];for(let k=0;k<sub;k++)pts.push([cr(...P.map(v=>v[0]),k/sub),cr(...P.map(v=>v[1]),k/sub)]);}if(c.length>2)pts.push(c[c.length-1]);
    const o=g.p.length/3;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nr=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;for(let j=0;j<=N;j++){const t=j/N*6.28318,cs=Math.cos(t),sn=Math.sin(t);g.p.push(Math.max(0,p[0])*cs,p[1],Math.max(0,p[0])*sn);g.n.push(nr*cs,ny,nr*sn);g.m.push(mt);}});
    for(let i=0;i<pts.length-1;i++)for(let j=0;j<N;j++){const a=o+i*(N+1)+j,b=a+N+1;g.i.push(a,b,a+1,a+1,b,b+1);}}return g;}
function box(g,x,y,z,mt=0,b=.012){/* with cut edges, so they catch the light */
  const q=(P)=>{const n=V3.norm(V3.cross(V3.sub(P[1],P[0]),V3.sub(P[2],P[0]))),c=P.reduce((a,v)=>V3.add(a,v),[0,0,0]),s=V3.dot(n,c)<0?-1:1,o=g.p.length/3;for(const v of P){g.p.push(...v);g.n.push(n[0]*s,n[1]*s,n[2]*s);g.m.push(mt);}for(let i=2;i<P.length;i++)g.i.push(o,o+i-1,o+i);};
  const h=[x,y,z],ax=[0,1,2];for(const a of ax)for(const s of[-1,1]){const u=(a+1)%3,v=(a+2)%3,P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const w=[0,0,0];w[a]=s*h[a];w[u]=i*(h[u]-b);w[v]=j*(h[v]-b);return w;});q(P);}
  for(const a of ax){const u=(a+1)%3,v=(a+2)%3;for(const i of[-1,1])for(const j of[-1,1]){const w=(x,y,z)=>{const r=[0,0,0];r[a]=x;r[u]=y;r[v]=z;return r;};q([w(-h[a]+b,i*h[u],j*(h[v]-b)),w(h[a]-b,i*h[u],j*(h[v]-b)),w(h[a]-b,i*(h[u]-b),j*h[v]),w(-h[a]+b,i*(h[u]-b),j*h[v])]);}}
  for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1])q([[i*h[0],j*(h[1]-b),k*(h[2]-b)],[i*(h[0]-b),j*h[1],k*(h[2]-b)],[i*(h[0]-b),j*(h[1]-b),k*h[2]]]);return g;}
function arc(g,r0,r1,y0,y1,a0,a1,mt=0,N=6){const quad=(P,n)=>{const o=g.p.length/3;P.forEach((v,i)=>{g.p.push(...v);g.n.push(...(typeof n==='function'?n(v):n));g.m.push(mt);});g.i.push(o,o+1,o+2,o,o+2,o+3);},pt=(r,y,a)=>[r*Math.cos(a),y,r*Math.sin(a)];
  for(let i=0;i<N;i++){const a=mix(a0,a1,i/N),b=mix(a0,a1,(i+1)/N);quad([pt(r1,y0,a),pt(r1,y1,a),pt(r1,y1,b),pt(r1,y0,b)],v=>V3.norm([v[0],0,v[2]]));quad([pt(r0,y0,a),pt(r0,y1,a),pt(r0,y1,b),pt(r0,y0,b)],v=>V3.norm([-v[0],0,-v[2]]));quad([pt(r0,y1,a),pt(r1,y1,a),pt(r1,y1,b),pt(r0,y1,b)],[0,1,0]);}
  for(const[a,s]of[[a0,-1],[a1,1]])quad([pt(r0,y0,a),pt(r1,y0,a),pt(r1,y1,a),pt(r0,y1,a)],[-Math.sin(a)*s,0,Math.cos(a)*s]);return g;}
const ball=(y,r,a0=-90,n=6)=>Array.from({length:n},(_,i)=>{const a=mix(a0,90,i/(n-1))*Math.PI/180;return[Math.cos(a)*r,y+Math.sin(a)*r];});
const foot=R=>[[[0,0],[R-.02,0]],[[R-.02,0],[R,.035],[R-.005,.075],[R-.03,.095]],[[R-.03,.095],[R-.055,.105]]];
const collar=(y,r,mt=1)=>({c:[[r*.72,y-.022],[r,y-.016],[r*1.05,y+.004],[r,y+.024],[r*.72,y+.03]],mt});
const SHAPES={
  P(){return lathe(geo(),[...foot(.335),[[.28,.105],[.262,.15],[.185,.215],[.128,.33],[.108,.47],[.112,.50]],collar(.515,.185),[[.13,.54],[.095,.565],[.085,.585]],ball(.71,.158,-62)]);},
  R(){const g=lathe(geo(),[...foot(.375),[[.32,.105],[.305,.16],[.235,.24],[.205,.40],[.198,.62],[.205,.70]],collar(.715,.245),[[.225,.745],[.245,.78],[.275,.80]],[[.275,.80],[.275,.92]],[[.275,.92],[.205,.92]],[[.205,.92],[.205,.86]],[[.205,.86],[0,.86]]]);for(let i=0;i<6;i++)arc(g,.205,.275,.92,1.02,i/6*6.283+.14,(i+1)/6*6.283-.14);return g;},
  B(){return lathe(geo(),[...foot(.36),[[.305,.105],[.285,.16],[.20,.24],[.138,.40],[.112,.66],[.118,.75]],collar(.77,.20),[[.14,.80],[.105,.83],[.10,.85]],[[.10,.85],[.165,.92],[.178,1.0],[.145,1.12],[.075,1.24],[.035,1.275]],{c:ball(1.30,.048,-60),mt:1}]);},
  Q(){const g=lathe(geo(),[...foot(.40),[[.345,.105],[.325,.17],[.225,.27],[.152,.46],[.124,.80],[.132,.94]],collar(.965,.225),[[.155,1.0],[.13,1.03],[.128,1.06]],[[.128,1.06],[.155,1.18],[.235,1.34]],[[.235,1.34],[.205,1.345]],[[.205,1.345],[.16,1.30],[.10,1.33],[.04,1.40]],{c:ball(1.43,.052,-60),mt:1}],36);const b=lathe(geo(),[{c:ball(0,.036,-90,4),mt:1}],8);for(let i=0;i<9;i++)join(g,b,M34.T(Math.cos(i/9*6.283)*.222,1.362,Math.sin(i/9*6.283)*.222));return g;},
  K(){const g=lathe(geo(),[...foot(.42),[[.365,.105],[.345,.175],[.24,.28],[.165,.48],[.136,.86],[.145,1.02]],collar(1.045,.245),[[.17,1.08],[.14,1.11],[.138,1.14]],[[.138,1.14],[.165,1.26],[.225,1.42]],[[.225,1.42],[.21,1.445],[.12,1.50],[.05,1.525],[0,1.53]]],36);join(g,box(geo(),.036,.115,.03,1),M34.T(0,1.63,0));join(g,box(geo(),.095,.036,.03,1),M34.T(0,1.655,0));return g;},
  crown(){const g=lathe(geo(),[[[0,0],[.138,0]],[[.138,0],[.165,.12],[.225,.28]],[[.225,.28],[.21,.305],[.12,.36],[.05,.385],[0,.39]]],40);join(g,box(geo(),.036,.115,.03,1),M34.T(0,.49,0));join(g,box(geo(),.095,.036,.03,1),M34.T(0,.515,0));return g;},
  tile(){return box(geo(),.4985,.26,.4985,0,.014);},
  shard(){const g=geo(),v=[[.5,.05,0],[-.42,.1,.1],[.05,.62,.05],[.0,-.5,.08],[.1,.1,.42],[-.05,-.05,-.38]],F=[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]];for(const f of F){const P=f.map(i=>v[i]);let n=V3.norm(V3.cross(V3.sub(P[1],P[0]),V3.sub(P[2],P[0])));if(V3.dot(n,P[0])<0)n=n.map(x=>-x);const o=g.p.length/3;for(const p of P){g.p.push(...p);g.n.push(...n);g.m.push(0);}g.i.push(o,o+1,o+2);}return g;}};
/* the sculpted knight: half of it comes in the file, packed (sculpt.py), the other half is its mirror */
async function unpack(b64){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
function horse(u,plain){const[n,m]=new Uint32Array(u.slice(0,8).buffer),g=geo(),k=.64,P=[],N=[];let o=8;
  for(let a=0;a<3;a++){const v=new Float32Array(n);let q=0;for(let i=0;i<n;i++){q=(q+u[o+i]+u[o+n+i]*256)&65535;v[i]=(q/65535*3.6-1.2)*k;}o+=2*n;P.push(v);}
  for(let a=0;a<4;a++){const v=new Float32Array(n);let q=0;for(let i=0;i<n;i++){q=(q+u[o+i])&255;v[i]=(q>127?q-256:q)/127;}o+=n;N.push(v);}
  for(const s of[1,-1])for(let i=0;i<n;i++){g.p.push(P[0][i],P[1][i],P[2][i]*s);g.n.push(N[0][i],N[1][i],N[2][i]*s);g.m.push(plain?0:N[3][i]*2);}
  const I=new Uint32Array(m);let hw=-1;for(let i=0;i<m;i++){const v=hw+1-(u[o+i]+u[o+m+i]*256);I[i]=v;if(v>hw)hw=v;}for(const o of[0,n])for(let i=0;i<m;i++)g.i.push(I[i]+o);return g;}
/* the same shape with far fewer triangles: points that are close become one */
function coarse(g,c){const m=new Map(),id=[],r=geo(),n=[];for(let i=0;i<g.m.length;i++){const p=[0,1,2].map(a=>g.p[i*3+a]),k=p.map(v=>Math.round(v/c)).join();let j=m.get(k);if(j===undefined){m.set(k,j=n.length);n.push(0);r.p.push(0,0,0);r.n.push(0,0,0);r.m.push(g.m[i]);}for(let a=0;a<3;a++){r.p[j*3+a]+=p[a];r.n[j*3+a]+=g.n[i*3+a];}n[j]++;id.push(j);}
  n.forEach((c,j)=>{const l=Math.hypot(r.n[j*3],r.n[j*3+1],r.n[j*3+2])||1;for(let a=0;a<3;a++){r.p[j*3+a]/=c;r.n[j*3+a]/=l;}});for(let i=0;i<g.i.length;i+=3){const[a,b,d]=[id[g.i[i]],id[g.i[i+1]],id[g.i[i+2]]];if(a!==b&&b!==d&&a!==d)r.i.push(a,b,d);}return r;}
/* ---- shaders ---- */
const LIGHT=`
`+CO+`uniform highp sampler2DShadow uShT;float gP=1.;
float shadow(vec3 w,vec3 n){vec4 c=uSM*vec4(w+n*.035,1.);vec3 p=c.xyz*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 1.;p.z-=.0012;float s=0.;const float r=2.2/2048.;
#ifdef PIECE
  return .5*(textureLod(uShT,p+vec3(-r*.6,-r*.5,0),0.)+textureLod(uShT,p+vec3(r*.6,r*.5,0),0.));
#endif
  s+=textureLod(uShT,p+vec3(-r*.4,-r,0),0.);s+=textureLod(uShT,p+vec3(r,-r*.4,0),0.);s+=textureLod(uShT,p+vec3(r*.4,r,0),0.);s+=textureLod(uShT,p+vec3(-r,r*.4,0),0.);return s*.25;}
/* a made-up photo studio: what shiny things reflect */
vec3 env(vec3 r,float ro){float w=.04+ro*.5;vec3 c=mix(vec3(.012,.014,.02),vec3(.05,.065,.11),smoothstep(-.3,.6,r.y));
  c+=vec3(1.25,1.2,1.1)*smoothstep(.80-w,.80+w,r.y)*(1.-ro*.5);
  c+=uKeyC*.55*smoothstep(.90-w,.90+w*.6,dot(r,uKeyH))*(1.-ro*.6);
  c+=uRimC*.8*smoothstep(.80-w,.80+w,dot(r,uRimH))*(1.-ro*.6);return c;}
float spot(vec3 w){vec2 d=w.xz-uSpot.xy;return .10+.95*exp(-dot(d,d)/uSpot.z);}
vec3 lit(vec3 w,vec3 n,vec3 v,vec3 al,float ro,vec3 f0,float sh){
  if(uCel>.5){float S=mix(1.,spot(w),.7),nl=dot(n,uKey),k=smoothstep(.10,.15,nl)*smoothstep(.35,.65,sh),nv=max(dot(n,v),0.),k2=smoothstep(.55,.60,nl)*k;al=max(al,vec3(.035,.037,.052));vec3 c=al*(uKeyC*S*(.20+.62*k+.22*k2)+vec3(.20,.24,.36)*uAmb*(1.-k*.6));
    c+=uKeyC*S*k*smoothstep(.0,.03,dot(n,normalize(uKey+v))-mix(.985,.94,ro*2.))*(.05+f0*1.6);c+=uRimC*smoothstep(.40,.47,max(dot(n,uRim),0.)*(1.-nv)*1.5)*(.10+al*.8);
    for(int i=0;i<3;i++){vec3 q=uPt[i].xyz-w;float l=length(q);q/=l;c+=uPtC[i].rgb*((i==0?gP:1.)/(1.+l*l*uPt[i].w))*al*(smoothstep(.12,.18,dot(n,q))*.85+.12);}return c;}
float nl=max(dot(n,uKey),0.),a=ro*ro;vec3 h=normalize(uKey+v);float nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.,D=a*a/(3.14*d*d),nv=max(dot(n,v),.05);
  float iv=1.-nv,iv2=iv*iv;vec3 F=f0+(1.-f0)*iv2*iv2*iv*(1.-ro*.7);float S=spot(w);
  vec3 c=al*uKeyC*nl*sh*S+min(D*.25/max(nv,.2),6.)*f0*4.*uKeyC*nl*sh*S*.35;
  c+=al*mix(vec3(.10,.10,.12),vec3(.34,.40,.55),n.y*.5+.5)*uAmb*(.4+.6*S);
  float rl=max(dot(n,uRim),0.);c+=(al*.5+.5*F)*uRimC*rl*1.1;
  for(int i=0;i<3;i++){vec3 q=uPt[i].xyz-w;float l=length(q);q/=l;float at=(i==0?gP:1.)/(1.+l*l*uPt[i].w);c+=uPtC[i].rgb*at*(al*(max(dot(n,q),0.)*.85+.15)
#ifndef PLAIN
    +f0*pow(max(dot(n,normalize(q+v)),0.),24.)*4.
#endif
    );}
  c+=env(reflect(-v,n),ro)*F*(.35+.65*S);return c;}`;
const VOBJ=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in float m;layout(location=3)in vec4 a;layout(location=4)in vec4 b;layout(location=5)in vec4 c;layout(location=6)in vec4 k;
`+CO+`out vec3 W,N,O;out float M;flat out vec4 K;out vec2 C;
void main(){vec4 q=vec4(p,1.);W=vec3(dot(a,q),dot(b,q),dot(c,q));N=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));O=p;M=m;K=k;C=k.xy+p.xz;gl_Position=uVP*vec4(W,1.);}`;
/* K = black or white, how much is already out of the board, glow, hero */
const FOBJ=d=>`#version 300 es
#define PIECE
${d.split(" ").map(x=>"#define "+x).join("\n")}
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;in vec2 C;`+LIGHT+`uniform sampler2D uNo;out vec4 o;`+Z+`
/* the reflection is seen blurred: a simple light is enough */
#ifdef MIR
void main(){if(W.y<.0||O.y>K.y*2.1-.02||(K.w<.5&&K.z>.5))discard;vec3 n=normalize(N),v=normalize(uEye-W);float g=step(.5,M)*step(M,1.5)*step(K.w,1.5);vec3 al=mix(K.x<.5?vec3(.76,.70,.60):vec3(.03,.032,.04),vec3(.45,.30,.12),g);
  vec3 c=al*(uKeyC*max(dot(n,uKey),0.)*.8*spot(W)+vec3(.24,.28,.38)*uAmb)+(al*.5+.06)*uRimC*max(dot(n,uRim),0.);for(int i=0;i<3;i++){vec3 q=uPt[i].xyz-W;float l=dot(q,q);c+=uPtC[i].rgb*(i==0&&K.w>1.5?.1:1.)/(1.+l*uPt[i].w)*al*(max(dot(n,q)*inversesqrt(l),0.)*.85+.15);}
  c+=env(reflect(-v,n),.3)*.07;if(K.w>1.5)c+=uAcc*K.z*smoothstep(.9,1.1,M)*.9;else if(K.w>.5)c+=vec3(1.,.07,.04)*K.z*K.z*1.2;o=vec4(c,1.);}
#else
void main(){float top=9.;
#ifdef CUT
  float nz=textureLod(uNo,O.xy*.9+O.zz*.7,1.).r;top=K.y*2.1-.1+nz*.16;if(O.y>top)discard;float bn=nz*.9+.05-K.z;if(K.w<.5&&K.z>.004&&bn<0.)discard;
#endif
  vec3 n=normalize(N),v=normalize(uEye-W);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.05);
  vec3 al,f0;float ro;
  float vein=texture(uNo,O.xy*vec2(.55,.35)+O.z*.4+.3).r;vein=smoothstep(.06,.0,abs(vein-.5));
  if(K.x<.5){al=vec3(.80,.735,.63)*(1.-.10*vein);f0=vec3(.045);ro=.30;}else{al=vec3(.020,.021,.027)+vec3(.03)*vein*.5;f0=vec3(.055);ro=.20;}
  
#ifdef HERO
  float R=length(O.xz)/.64,Y=O.y/.64,gold=smoothstep(.040,.034,abs(Y-.45))*smoothstep(.425,.44,R),mw=fwidth(M)*.7+.04,mane=smoothstep(1.-mw,1.+mw,M);gP=.10;
#else
  float gold=step(.5,M)*step(M,1.5);
#endif
  al=mix(al,vec3(.95,.62,.22),gold);f0=mix(f0,vec3(1.,.70,.32),gold);ro=mix(ro,.24,gold);al*=mix(1.,.35,gold);
  float sh=shadow(W,n);vec3 c=lit(W,n,v,al,ro,f0,sh);
#ifndef PLAIN
  float fr=pow(1.-max(dot(n,v),0.),2.5);
#endif
#ifdef HERO
  {float fl=textureLod(uNo,vec2(O.x*1.1+uT*1.3,O.y*1.4-uT*.35),0.).r,tip=smoothstep(-.12,-.52,O.x);c=mix(c,c*.28,mane*K.z);c+=uAcc*K.z*(mane*(.10+4.6*tip*fl*fl)+fr*.22);}
  {vec3 e=vec3(O.xy/.64-vec2(.208,1.450),abs(O.z)/.64-.124);float ey=1.-smoothstep(.034,.042,length(e));float so=smoothstep(.085,.035,length(e.xy*vec2(.8,1.3)))*step(length(e),.11);c*=1.-.75*so*K.z;c+=uAcc*so*K.z*.5;c=mix(c,uAcc*(1.+K.z*13.)+K.z*.8,ey);}
#endif
#ifdef CRK
  if(K.w>.5&&K.z>.0){float a=textureLod(uNo,vec2(atan(O.z,O.x)*.35,O.y*.62),0.).r,b=textureLod(uNo,vec2(atan(O.z,O.x)*.8+.4,O.y*1.5+.2),0.).r,w=.075*K.z;float ln=smoothstep(w,w*.2,abs(a-.5))+.7*smoothstep(w,w*.2,abs(b-.5))*K.z;c=c*(1.-.6*min(ln,1.))+vec3(1.,.09,.05)*ln*K.z*(3.+9.*K.z*K.z)+vec3(1.,.05,.03)*fr*K.z*1.6;}
#endif
#ifdef CUT
  c+=uAcc*smoothstep(.10,.0,top-O.y)*5.;if(K.w<.5&&K.z>.004)c+=uAcc*smoothstep(.07,.0,bn)*3.;
#endif
  o=vec4(Zq(c),1.);}
#endif`;
/* the outline of a drawing: the same shape a bit fatter, seen from behind */
const VOL=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=3)in vec4 a;layout(location=4)in vec4 b;layout(location=5)in vec4 c;layout(location=6)in vec4 k;`+CO+`uniform float uOl;out vec3 W,N,O;flat out vec4 K;
void main(){vec4 q=vec4(p,1.);W=vec3(dot(a,q),dot(b,q),dot(c,q));N=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n)));O=p;K=k;vec4 z=uVP*vec4(W,1.);gl_Position=uVP*vec4(W+N*uOl*z.w,1.);}`;
const FOL=`#version 300 es
precision highp float;in vec3 W,N,O;flat in vec4 K;`+CO+`out vec4 o;void main(){if(dot(N,uEye-W)>0.||O.y>K.y*2.1-.12||(K.w<.5&&K.z>.25))discard;o=vec4(vec3(.004,.004,.008),1.);}`;
/* the squares. uWv = the wave that changes flat pieces into real ones: centre, radius, width */
const FTIL=`#version 300 es
precision highp float;in vec3 W,N,O;in float M;flat in vec4 K;in vec2 C;uniform float uL,uCr,uSk,uRg;uniform vec4 uWv;uniform vec3 uHit;uniform vec2 uRes;`+LIGHT+`uniform sampler2D uNo,uA,uB,uRf,uVo;uniform vec3 uKg;out vec4 o;`+Z+`
float crack(vec2 p){return textureLod(uVo,p/8.,0.).r*.35;}
void main(){vec3 n=normalize(N),v=normalize(uEye-W);float top=smoothstep(.255,.2595,O.y);vec2 uv=(C+4.)/8.;
  float wr=length(C-uWv.xy),in_=smoothstep(uWv.z+.05,uWv.z-.05,wr);
  vec2 dx=dFdx(uv),dy=dFdy(uv);vec3 al=vec3(0);if(in_<1.)al+=textureGrad(uA,uv,dx,dy).rgb*(1.-in_);if(in_>0.)al+=textureGrad(uB,uv,dx,dy).rgb*in_;al=pow(al,vec3(2.2));
  vec3 flat_=al;float gr=texture(uNo,C*.6).r;
  vec3 side=vec3(.035,.036,.045)*(.7+.6*gr);vec3 a2=mix(side,al*(.86+.2*gr),top);
  float sh=shadow(W,n),ro=mix(.6,.16+.12*gr,top);vec3 c=lit(W,n,v,a2*.52,ro,vec3(.04),sh);
  if(top>.5){float nv=max(dot(n,v),0.),F=.05+.75*pow(1.-nv,4.);vec2 s=gl_FragCoord.xy/uRes+(gr-.5)*.012+n.xz*.12;c+=(textureLod(uRf,s,.5).rgb*.55+textureLod(uRf,s,2.).rgb*.45)*F*uL;}
  c+=uAcc*K.z*(top>.5?(.10+1.1*pow(max(abs(O.x),abs(O.z))*2.,9.)):.9);
  /* the edge of the wave */
  float w=wr-uWv.z;c+=uAcc*uWv.w*(exp(-abs(w)*7.)*2.2+exp(-max(-w,0.)*1.3)*step(w,0.)*.18)*(.35+top);
  /* the hit: cracks full of fire, and a ring of light that runs away */
  if(uCr>.001){float r=length(C-uHit.xy);float k=crack(C*1.55+gr*.3),k2=crack(C*3.4+7.);float re=smoothstep(uHit.z,uHit.z*.35,r);float ln=smoothstep(.05,.0,k)+.55*smoothstep(.05,.0,k2)*smoothstep(1.7,.4,r);
    c*=1.-.75*clamp(ln*re,0.,1.)*min(1.,uCr*3.);c+=vec3(1.,.27,.035)*ln*re*uCr*(4.5+12.*exp(-r*1.1));c+=vec3(1.,.36,.07)*uCr*.42*exp(-r*r*.7)*top;}
  if(uSk>.001){float r=length(C-uHit.xy)-uRg;c+=mix(vec3(1.,.55,.2),uAcc,uCr>.001?.15:.9)*uSk*exp(-r*r*16.)*3.;}
  float kr=length(C-uKg.xy);c+=vec3(1.,.03,.02)*uKg.z*exp(-kr*kr*5.)*top*.9;
  o=vec4(Zq(mix(flat_,c,uL)),1.);}`;
/* how far it is to the nearest crack: a cell pattern that repeats every 8, drawn only once */
const FVO=`#version 300 es
precision highp float;in vec2 u;out vec4 o;vec2 hs(vec2 p){p=mod(p,8.);p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
void main(){vec2 p=u*8.,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=g+hs(i+g)-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}o=vec4((sqrt(b)-sqrt(a))/.35,0.,0.,1.);}`;
const FSH=`#version 300 es
precision highp float;in vec3 O;flat in vec4 K;void main(){if(O.y>K.y*2.1-.02||(K.w<.5&&K.z>.5))discard;}`;
const FDP=`#version 300 es
precision mediump float;void main(){}`;
/* what is around: night, a horizon of light, and a floor as dark as glass under the board */
const VQ=`#version 300 es
layout(location=0)in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;
const FBG=`#version 300 es
precision highp float;in vec2 u;uniform vec3 uEye,uX,uY,uZ,uAcc,uGl;uniform vec4 uVw;uniform float uT,uRay;uniform sampler2D uNo;out vec4 o;`+Z+`
void main(){vec2 s=(u*2.-1.);vec3 r=normalize(uZ+uX*(s.x*uVw.x-uVw.z)+uY*(s.y*uVw.y+uVw.w));vec3 c;float hz=exp(-abs(r.y)*5.5),az=atan(r.x,-r.z);
  float fog=texture(uNo,vec2(az*.32+uT*.008,r.y*.7)).r*.6+texture(uNo,vec2(az*.9-uT*.014,r.y*1.9+.4)).r*.4;
  vec3 sky=mix(vec3(.010,.013,.026),vec3(.002,.003,.007),smoothstep(0.,.8,r.y));sky+=uAcc*hz*(.015+.15*fog*fog)+vec3(.08,.10,.18)*hz*.09;
  float dr=dot(normalize(uGl-uEye),r);sky+=uAcc*pow(max(dr,0.),40.)*.055*uRay;
  vec3 gd=normalize(uGl-uEye);vec2 q=vec2(dot(r,uX)-dot(gd,uX),dot(r,uY)-dot(gd,uY));float an=atan(q.y,q.x),ra=texture(uNo,vec2(an*.8,uT*.03)).r*texture(uNo,vec2(an*2.1+.3,-uT*.05)).r;sky+=(uAcc*.6+.25)*ra*ra*ra*.55*exp(-length(q)*2.6)*uRay;
  c=sky;if(r.y<-.002){float t=(-1.1-uEye.y)/r.y;if(t>0.){vec3 p=uEye+r*t;vec2 e=max(abs(p.xz)-4.,0.);float d=length(e);vec3 fl=vec3(.004,.005,.009)+uAcc*(exp(-d*1.8)*.045+exp(-d*.45)*.016);float g=texture(uNo,p.xz*.11).r;fl*=.6+.8*g;float f=exp(-t*.045);
    vec3 rr=vec3(r.x,-r.y,r.z);fl+=(uAcc*exp(-abs(rr.y)*7.)*.10);c=mix(sky,fl,f);}}
  o=vec4(Zq(c),0.);}`;
const VFX=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec3 u;layout(location=2)in vec4 c;out vec3 v;out vec4 k;void main(){v=u;k=c;gl_Position=p;}`;
/* u.z: 0 = soft light, 1 = smoke, 2 = shadow on the floor, 3 = a ribbon */
const FFX=`#version 300 es
precision highp float;in vec3 v;in vec4 k;uniform sampler2D uNo;uniform highp sampler2DShadow uDp;uniform float uSo;out vec4 o;
void main(){float r=length(v.xy);if(v.z<.5){float a=max(0.,1.-r);a=a*a*(.35+.65*a)+.9*smoothstep(.34,.0,r);o=k*a;}
  else if(v.z<1.5){float n=texture(uNo,v.xy*.22+k.a*3.1+v.z).r;float a=smoothstep(1.,.1,r+(n-.5)*1.1)*(.4+.9*n);o=vec4(k.rgb*(.55+.7*n),1.)*a*k.a;}
  else if(v.z<2.5){float a=smoothstep(1.,.15,r);o=vec4(0.,0.,0.,1.-sqrt(1.-min(1.,a*k.a)));}
  else{float a=1.-abs(v.y);o=k*(a*a*.6+1.6*smoothstep(.72,1.,a));}
  if(uSo>.5){vec2 z=vec2(textureSize(uDp,0));vec3 q=vec3(gl_FragCoord.xy/z,gl_FragCoord.z-1e-6);vec2 e=vec2(.45,.2)/z;o*=.5*(textureLod(uDp,q+vec3(e,0),0.)+textureLod(uDp,q-vec3(e,0),0.));}}`;
const FDN=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform vec2 uP;uniform float uTh;out vec4 o;vec3 g(vec2 d){return textureLod(uS,u+d*uP,0.).rgb;}
void main(){vec3 c=g(vec2(0))*4.+g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1));c+=(g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)))*.5;c/=10.;if(uTh>0.){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=max(0.,l-uTh)/max(l,1e-3);}o=vec4(c,1.);}`;
const FUP=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform vec2 uP;uniform float uTh;out vec4 o;vec3 g(vec2 d){return texture(uS,u+d*uP).rgb;}
void main(){o=vec4((g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1))+2.*(g(vec2(-1,0))+g(vec2(1,0))+g(vec2(0,1))+g(vec2(0,-1)))+4.*g(vec2(0)))/16.*uTh,1.);}`;
const FFN=n=>`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS,uBl;uniform vec2 uC,uAs;uniform float uL,uB,uRad,uCa,uFl,uT,uVg,uN,uOf,uSg,uCel,uLn;uniform vec4 uSp;uniform vec3 uSw;uniform vec3 uAcc;out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 p=u,d=(u-uC)*uAs;float r=length(d);
  if(uSw.y>.001){float w=r-uSw.x;p-=normalize(d+1e-5)/uAs*uSw.y*exp(-w*w*uSw.z)*sign(w+.02);}
  float sh=0.;if(uSg>.001||abs(uOf)>1e-4){vec2 a=(u-.5)*uAs-uSp.xy;sh=dot(a,vec2(-uSp.w,uSp.z));p-=uSp.zw*sign(sh)*uOf/uAs;}
  vec4 s=vec4(0);if(uRad>.001||uCa>.0005){vec2 q=(p-uC)*smoothstep(.0,.45,r);float lo=clamp(log2(length(q*(uRad+uCa)*vec2(textureSize(uS,0)))/24.)+.5,0.,2.);float ns=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));const int N=${n};vec4 wt=vec4(0);for(int i=0;i<N;i++){float k=(float(i)+ns)/float(N),h=(float((i*5)%N)+.5)/float(N)*2.-1.;vec4 m=vec4(max(h,0.)*2.,1.-abs(h)*.98,max(-h,0.)*2.,1.);if(uCa<=.0005)m=vec4(1.);s+=min(textureLod(uS,p-q*(uRad*k+uCa*h*1.5),lo),vec4(40.))*m;wt+=m;}s/=wt;}else s=textureLod(uS,p,0.);
  vec3 b=texture(uBl,p).rgb,c=s.rgb+b*uB;c=c*(1.+uFl*2.2)+uFl*vec3(1.,.72,.42)*(1.6*exp(-r*r*7.)+.10);
  /* what is left of the cut */if(uSg>.001){float h=abs(sh);c+=uSg*(vec3(1.)*4.*smoothstep(.0045*uSg+.0008,.0,h)+uAcc*(2.2*exp(-h*90.)+.5*exp(-h*16.)));}
  vec3 g=sqrt(max(c,0.));g=mix(pow(max(c,0.),vec3(1./2.2)),pow(aces(c*.92),vec3(1./2.2)),uL);
  if(uCel>.5){g=mix(vec3(dot(g,vec3(.3,.59,.11))),g,mix(1.,1.22,uL));if(uLn>.01){float an=atan(d.y,d.x)/6.28318,sd=floor(uT*24.),x=an*150.,id=mod(floor(x+75.),150.),k=fract(sin(id*127.1+sd*31.7)*43758.5453),r0=mix(1.05,.42,uLn)+.35*fract(k*17.3),w=max(0.,r-r0)*.8*k,e=150./(6.283*max(r,.01))*.0012;g=mix(g,vec3(1.),step(.45,k)*smoothstep(0.,.04,w)*(1.-smoothstep(w-e,w+e,abs(fract(x)-.5)))*.85*min(1.,uLn*2.));}}
  vec2 vv=u-.5;g*=1.-uVg*smoothstep(.22,.92,length(vv*vec2(1.,1.05)))*.88;
  float a=clamp(max(s.a,max(b.r,max(b.g,b.b))*uB*.6+uFl),0.,1.);o=vec4(max(g,0.)*mix(1.,a,step(a,.999)),a);}`;
/* back to real light */
const FUZ=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform float uN;out vec4 o;void main(){vec4 c=texelFetch(uS,ivec2(gl_FragCoord.xy),0);c.rgb*=c.rgb;float a=mix(uN,1.,c.a);o=vec4(c.rgb*a/max(1.-max(c.r,max(c.g,c.b)),.012),a);}`;
/* enlarges to the pixels of the screen with a sharp curve (Catmull-Rom in five readings) */
const FEA=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uS;uniform float uGr,uT;out vec4 o;
void main(){vec2 z=vec2(textureSize(uS,0)),p=u*z,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)/z,b=(c+w2/w)/z,d=(c+2.)/z;
  float k0=w.x*w0.y,k1=w0.x*w.y,k2=w.x*w.y,k3=w3.x*w.y,k4=w.x*w3.y;vec4 m=textureLod(uS,b,0.);
  o=(textureLod(uS,vec2(b.x,a.y),0.)*k0+textureLod(uS,vec2(a.x,b.y),0.)*k1+m*k2+textureLod(uS,vec2(d.x,b.y),0.)*k3+textureLod(uS,vec2(b.x,d.y),0.)*k4)/(k0+k1+k2+k3+k4);if(uGr>0.)o.rgb+=(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*uGr;o=clamp(o,0.,1.);}`;
/* and sharpens without halos (RCAS), with a little film grain in real pixels */
const FRC=`#version 300 es
precision highp float;uniform sampler2D uS;uniform float uGr,uT,uSh;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(uS,0)-1;vec4 e=texelFetch(uS,i,0);vec3 b=texelFetch(uS,clamp(i+ivec2(0,-1),ivec2(0),m),0).rgb,d=texelFetch(uS,clamp(i+ivec2(-1,0),ivec2(0),m),0).rgb,f=texelFetch(uS,clamp(i+ivec2(1,0),ivec2(0),m),0).rgb,h=texelFetch(uS,clamp(i+ivec2(0,1),ivec2(0),m),0).rgb;
  vec3 n=min(min(b,d),min(f,h)),x=max(max(b,d),max(f,h)),lo=min(n,e.rgb)/max(4.*x,1e-4),hi=(1.-max(x,e.rgb))/min(4.*n-4.,-1e-4),k=max(-lo,hi);float l=max(-.1875,min(max(k.r,max(k.g,k.b)),0.))*uSh;vec3 c=(l*(b+d+f+h)+e.rgb)/(4.*l+1.);
  c+=(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*uGr;o=vec4(clamp(c,0.,1.),e.a);}`;
/* ---- the machine ---- */
/* lets the page breathe while everything is made ready */
const rest=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(()=>r(),{timeout:300}):setTimeout(r,16));
async function Engine(cvs,horses,lite){
  const gl=cvs.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw new Error('no WebGL2');
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw new Error('no HDR');
  const F11=gl.getExtension('EXT_color_buffer_float')?gl.R11F_G11F_B10F:gl.RGBA16F,sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);return x;},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p;};
  const src={pl:[VOBJ,FOBJ("PLAIN")],plC:[VOBJ,FOBJ("PLAIN CUT")],kg:[VOBJ,FOBJ("CUT CRK")],he:[VOBJ,FOBJ("HERO")],heC:[VOBJ,FOBJ("HERO CUT")],mi:[VOBJ,FOBJ("MIR")],til:[VOBJ,FTIL],shd:[VOBJ,FSH],dp:[VOBJ,FDP],bg:[VQ,FBG],fx:[VFX,FFX],dn:[VQ,FDN],up:[VQ,FUP],fn:[VQ,FFN(lite?12:18)],vo:[VQ,FVO],ik:[VOBJ,FIK],...Object.fromEntries([0,1,2,3,4,5,6,7].map(i=>['i'+i,[VQ,FIN(i)]])),gl:[VGL,FGL],ol:[VOL,FOL],uz:[VQ,FUZ],ea:[VQ,FEA],rc:[VQ,FRC]},P={};for(const k in src){P[k]={p:prog(...src[k])};await rest();}
  {const x=gl.getExtension('KHR_parallel_shader_compile');if(x)for(const k in P)while(!gl.getProgramParameter(P[k].p,x.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,30));}
  for(const k in P){const p=P[k].p;if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(k+': '+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(p));for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);if(a.name.startsWith('Co.')||/^u(VP|SM|C[A-I]|Pt|PtC)(\[0\])?$/.test(a.name)&&!gl.getUniformLocation(p,a.name))continue;P[k][a.name.replace('[0]','')]={l:gl.getUniformLocation(p,a.name),t:a.type};}const b=gl.getUniformBlockIndex(p,'Co');if(b!==gl.INVALID_INDEX)gl.uniformBlockBinding(p,b,0);await rest();}
  /* the shared block: one for the scene, one for the reflection, one for the shadows */
  const CB=[0,1,2].map(()=>{const b=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,b);gl.bufferData(gl.UNIFORM_BUFFER,368,gl.DYNAMIC_DRAW);return b;}),CA=new Float32Array(92);
  const share=(i,c)=>{CA.set(c.uVP,0);if(c.uSM)CA.set(c.uSM,16);if(c.uPt)c.uPt.forEach((p,j)=>{CA.set(p.p,32+j*4);CA[35+j*4]=p.k;CA.set(p.c,44+j*4);});[['uEye','uT'],['uKey','uAmb'],['uKeyC','uCel'],['uRim'],['uRimC'],['uAcc'],['uKeyH'],['uRimH'],['uSpot']].forEach(([a,b],j)=>{if(c[a])CA.set(c[a],56+j*4);if(b)CA[59+j*4]=c[b]||0;});gl.bindBuffer(gl.UNIFORM_BUFFER,CB[i]);gl.bufferSubData(gl.UNIFORM_BUFFER,0,CA);},use=i=>gl.bindBufferBase(gl.UNIFORM_BUFFER,0,CB[i]);
  const api={gl,smp:4,scale:1,fast:.8};const set=(o,v)=>{for(const k in v){const u=o[k];if(!u)continue;const x=v[k];switch(u.t){case gl.FLOAT:gl.uniform1fv(u.l,typeof x==='number'?[x]:x);break;case gl.FLOAT_VEC2:gl.uniform2fv(u.l,x);break;case gl.FLOAT_VEC3:gl.uniform3fv(u.l,x);break;case gl.FLOAT_VEC4:gl.uniform4fv(u.l,x);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(u.l,false,x);break;default:gl.uniform1i(u.l,x);}}};
  const tex=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);};
  /* shapes in one buffer each, with room for the copies */
  /* each shape has its own places in the buffer of the copies, so nothing has to be pointed at again in every frame */const ROOM={P:18,N:11,R:11,B:11,Q:19,K:2,crown:1,tile:64,shard:150,H:1},G={},IB=gl.createBuffer(),IA=new Float32Array(16*300);let room=0;gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,IA.byteLength,gl.DYNAMIC_DRAW);
  const add=(k,g,as)=>{/* every triangle faces outwards, so what looks away is not painted */for(let i=0;i<g.i.length;i+=3){const a=g.i[i]*3,b=g.i[i+1]*3,c=g.i[i+2]*3,p=g.p,n=g.n,x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2];if((y*Z-z*Y)*(n[a]+n[b]+n[c])+(z*X-x*Z)*(n[a+1]+n[b+1]+n[c+1])+(x*Y-y*X)*(n[a+2]+n[b+2]+n[c+2])<0){const t=g.i[i+1];g.i[i+1]=g.i[i+2];g.i[i+2]=t;}}const at=as?G[as].at:room;if(!as)room+=ROOM[k];const v=gl.createVertexArray();gl.bindVertexArray(v);const a=new Float32Array(g.m.length*7);for(let i=0;i<g.m.length;i++){a.set([g.p[i*3],g.p[i*3+1],g.p[i*3+2],g.n[i*3],g.n[i*3+1],g.n[i*3+2],g.m[i]],i*7);}
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,1,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o);});
    gl.bindBuffer(gl.ARRAY_BUFFER,IB);for(let i=0;i<4;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribDivisor(3+i,1);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,64,at*64+i*16);}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());const big=g.m.length>65535;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(g.i):new Uint16Array(g.i),gl.STATIC_DRAW);G[k]={v,n:g.i.length,t:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,L:[],at,c:0,of:as||k};gl.bindVertexArray(null);};
  for(const k in SHAPES){LQ=lite?.82:1;add(k,SHAPES[k]());if(k!=='tile'&&k!=='shard'){LQ=.5;add('_'+k,SHAPES[k](),k);}LQ=1;await rest();}const lo=horse(horses.lo,1),lo2=coarse(lo,.045);await rest();add('N',lo);add('_N',lo2,'N');await rest();add('H',horse(horses.hi));add('_H',coarse(lo,.03),'H');await rest();api.tris=()=>Object.entries(G).map(([k,g])=>k+' '+g.n/3).join(', ');
  const qv=gl.createVertexArray();gl.bindVertexArray(qv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  /* the sparks go by turns to several buffers, so the graphics card is never waited for */const FA=new Float32Array(11*6*1800),FR=Array.from({length:6},()=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,FA.byteLength,gl.STREAM_DRAW);[[0,4,0],[1,3,16],[2,4,28]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o);});gl.bindVertexArray(null);return{v,b};});let fn=0,fr=0;
  /* smooth noise that repeats */
  const noise=gl.createTexture();{const n=256,a=new Uint8Array(n*n),oct=[[8,.5],[16,.27],[32,.15],[64,.08]].map(([f,w])=>{seedN=f*77+5;return{f,w,v:Float32Array.from({length:f*f},rnd)};});for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(const{f,w,v}of oct){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0,a=ss(X-i),b=ss(Y-j),g=(i,j)=>v[(j%f)*f+i%f];s+=w*mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b);}a[y*n+x]=clamp((s-.5)*1.7+.5)*255;}
    tex(0,noise);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic'),pics={};
  const picture=(k,c)=>{const t=pics[k]||(pics[k]=gl.createTexture());tex(0,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);};
  /* where it is drawn */
  const fbT=(w,h,mip,fm=gl.RGBA16F)=>{const t=gl.createTexture();tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,mip||1,fm,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};};
  const depth=(f,w,h,s)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);return r;};
  const SW=lite?1280:1536,SM={w:SW};{const t=gl.createTexture();tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SW,SW);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);SM.t=t;SM.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,SM.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);}
  let R=null;const most=Math.min(4,...[(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGB10_A2,gl.SAMPLES)||[0])[0]||0]);
  const sets=[];let snap=null;const drop=R=>{gl.deleteTexture(R.dt);gl.deleteFramebuffer(R.df);for(const o of[R.res,R.sq,R.ldr,R.rf,...(R.big?[R.big]:[]),...R.bl]){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);}gl.deleteFramebuffer(R.ms);R.rb.forEach(x=>gl.deleteRenderbuffer(x));};
  /* gives the memory back while nothing is played */api.free=()=>{while(sets.length)drop(sets.pop());R=null;if(snap){gl.deleteTexture(snap.t);gl.deleteFramebuffer(snap.f);snap=null;}for(const k in psz){gl.deleteTexture(pics[k]);delete pics[k];delete psz[k];}};
  /* two sizes are ready at once: the sharp one, and a lighter one for what moves so fast that nobody sees the difference */
  function size(w,h){const smp=Math.min(most,api.smp),cw=cvs.width,ch=cvs.height;const same=r=>r.w===w&&r.h===h&&r.smp===smp&&r.cw===cw&&r.ch===ch;if(R&&same(R))return;R=sets.find(same);if(R)return;while(sets.length>1)drop(sets.shift());
    R={w,h,smp,cw,ch,rb:[],bl:[]};sets.push(R);R.res=fbT(w,h,4);R.sq=fbT(w,h,1,gl.RGB10_A2);R.ldr=fbT(w,h,1,gl.RGBA8);R.big=!lite&&(cw!==w||ch!==h)?fbT(cw,ch,1,gl.RGBA8):null;
    /* the depth of the scene, to hide the sparks */{const t=R.dt=gl.createTexture();tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);R.df=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.df);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);}
    R.ms=gl.createFramebuffer();const c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,smp,gl.RGB10_A2,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);R.rb.push(c,depth(R.ms,w,h,smp));
    const rw=Math.max(8,w/3|0),rh=Math.max(8,h/3|0);R.rf=fbT(rw,rh,3);R.rb.push(depth(R.rf.f,rw,rh));let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);R.bl.push(fbT(a,b,1,F11));}}
  /* camera: eye, x, y, z (where it looks), F in pixels, centre moved by cx, cy; sizes in css pixels */
  let cam=null;function camera(c){const n=.25,f=90,A=2*c.F/c.W,B=2*c.F/c.H,ox=2*c.cx/c.W,oy=-2*c.cy/c.H,{eye:e,X,Y,Z}=c,a=(f+n)/(f-n),b=-2*f*n/(f-n);
    const row=(v,k)=>[v[0]*k,v[1]*k,v[2]*k,-V3.dot(v,e)*k],x=row(X,A),y=row(Y,B),z=row(Z,1);const r0=x.map((v,i)=>v+z[i]*ox),r1=y.map((v,i)=>v+z[i]*oy),r2=z.map((v,i)=>v*a+(i===3?b:0));
    const m=new Float32Array(16);for(let j=0;j<4;j++){m[j*4]=r0[j];m[j*4+1]=r1[j];m[j*4+2]=r2[j];m[j*4+3]=z[j];}const mr=m.slice();for(let i=0;i<4;i++)mr[4+i]=-m[4+i];cam={...c,m,mr};return cam;}
  const clip=v=>{const m=cam.m;return[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14],m[3]*v[0]+m[7]*v[1]+m[11]*v[2]+m[15]];};
  /* lights and sparks go to one buffer, in the order they are asked for */
  const vx=(p,u,v,k,c,a)=>{vw(p[0],p[1],p[2],p[3],u,v,k,c,a);},vw=(x,y,z,w,u,v,k,c,a)=>{let i=fn*11;if(i>=FA.length-66)return;const m=k===1?1:a;FA[i++]=x;FA[i++]=y;FA[i++]=z;FA[i++]=w;FA[i++]=u;FA[i++]=v;FA[i++]=k;FA[i++]=c[0]*m;FA[i++]=c[1]*m;FA[i++]=c[2]*m;FA[i]=k===1||k===2?a:0;fn++;};
  const quad=(P,k,c,a)=>{const U=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const i of[0,1,2,0,2,3])vx(P[i],U[i][0],U[i][1],k,c,a);};
  const fx={/* a round light, r in squares */
    glow(v,r,c,a,k=0){if(a<=.002||fn>10700)return;const p=clip(v);if(p[3]<.3)return;const x=r*2*cam.F/cam.W,y=r*2*cam.F/cam.H;const X=p[0],Y=p[1],Z=p[2],w=p[3];vw(X-x,Y-y,Z,w,-1,-1,k,c,a);vw(X+x,Y-y,Z,w,1,-1,k,c,a);vw(X+x,Y+y,Z,w,1,1,k,c,a);vw(X-x,Y-y,Z,w,-1,-1,k,c,a);vw(X+x,Y+y,Z,w,1,1,k,c,a);vw(X-x,Y+y,Z,w,-1,1,k,c,a);},
    /* a light with a tail, from a (head) to b */
    streak(a,b,r,c,al){if(al<=.002||fn>10700)return;const p=clip(a),q=clip(b);if(p[3]<.3||q[3]<.3)return;const w=cam.W/2,h=cam.H/2;let dx=(p[0]/p[3]-q[0]/q[3])*w,dy=(p[1]/p[3]-q[1]/q[3])*h,l=Math.hypot(dx,dy);if(l<1e-3){dx=1;dy=0;l=1;}dx/=l;dy/=l;const R=r*cam.F,o=(P,s,e,u,v)=>vw(P[0]+(-dy*s+dx*e)*R/w,P[1]+(dx*s+dy*e)*R/h,P[2],P[3],u,v,0,c,al);o(q,-1,-1,-1,-1);o(p,-1,1,1,-1);o(p,1,1,1,1);o(q,-1,-1,-1,-1);o(p,1,1,1,1);o(q,1,-1,-1,1);},
    floor(x,y,z,r,c,a,k){quad([clip([x-r,y,z-r]),clip([x+r,y,z-r]),clip([x+r,y,z+r]),clip([x-r,y,z+r])],k,c,a);},
    /* a ribbon through points [x,y,z], w and al = functions of 0..1 */
    ribbon(pts,wf,c,af){const n=pts.length,Q=pts.map(clip),w=cam.W/2,h=cam.H/2,L=[];for(let i=0;i<n;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(n-1,i+1)],p=Q[i];if(a[3]<.3||b[3]<.3||p[3]<.3){L.push(null);continue;}let dx=(b[0]/b[3]-a[0]/a[3])*w,dy=(b[1]/b[3]-a[1]/a[3])*h,l=Math.hypot(dx,dy)||1;const R=wf(i/(n-1))*cam.F,X=-dy/l*R/w,Y=dx/l*R/h;L.push([[p[0]-X,p[1]-Y,p[2],p[3]],[p[0]+X,p[1]+Y,p[2],p[3]],af(i/(n-1))]);}
      for(let i=0;i<n-1;i++){const a=L[i],b=L[i+1];if(!a||!b)continue;vx(a[0],0,-1,3,c,a[2]);vx(b[0],0,-1,3,c,b[2]);vx(b[1],0,1,3,c,b[2]);vx(a[0],0,-1,3,c,a[2]);vx(b[1],0,1,3,c,b[2]);vx(a[1],0,1,3,c,a[2]);}},
    clip};
  const fxFlush=so=>{if(!fn)return;gl.useProgram(P.fx.p);tex(0,noise);tex(6,so?R.dt:SM.t);set(P.fx,{uNo:0,uDp:6,uSo:so?1:0});const q=FR[fr++%6];gl.bindVertexArray(q.v);gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,FA,0,fn*11);gl.drawArrays(gl.TRIANGLES,0,fn);fn=0;};
  /* k = shape, M = where, K = 4 numbers for the shader */
  const put=(k,M,K)=>{G[k].L.push([M,K]);};
  let cut={};function load(){cut={};let hi=0;for(const k in ROOM){const g=G[k],L=g.L,n=Math.min(L.length,ROOM[k]);g.c=n;for(let j=0;j<n;j++){const M=L[j][0],K=L[j][1],o=(g.at+j)*16;for(let i=0;i<12;i++)IA[o+i]=M[i];for(let i=0;i<4;i++)IA[o+12+i]=K[i];if(K[1]<1||K[3]<.5&&K[2]>.004)cut[k]=1;}if(n)hi=Math.max(hi,g.at+n);}gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferSubData(gl.ARRAY_BUFFER,0,IA,0,hi*16);}
  const draw=k=>{const g=G[k],n=G[g.of].c;if(!n)return;gl.bindVertexArray(g.v);gl.drawElementsInstanced(gl.TRIANGLES,g.n,g.t,0,n);};
  const PCS=['P','N','B','R','Q','K','crown','shard'],LOW=['_P','_N','_B','_R','_Q','_K','_crown','shard','_H'];const pass=(p,rt,x)=>{gl.useProgram(P[p].p);tex(0,x.a||noise);tex(1,x.b||noise);set(P[p],{uP:x.px,uTh:x.th||0,...x.u,uS:0,uBl:1});gl.bindFramebuffer(gl.FRAMEBUFFER,rt?rt.f:null);gl.viewport(0,0,rt?rt.w:cvs.width,rt?rt.h:cvs.height);gl.bindVertexArray(qv);gl.drawArrays(gl.TRIANGLES,0,3);};
  const voro=gl.createTexture();{tex(0,voro);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,1024,1024);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,voro,0);pass('vo',{f,w:1024,h:1024},{a:noise});gl.deleteFramebuffer(f);}
  /* a picture of the board to paint on (Painter in glue.js) */const psz={},board=(k,n)=>{if(psz[k]===n)return pics[k];if(pics[k])gl.deleteTexture(pics[k]);const t=pics[k]=gl.createTexture();psz[k]=n;tex(0,t);gl.texStorage2D(gl.TEXTURE_2D,Math.log2(n)+1,gl.RGBA8,n,n);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,lite?4:8);return t;};
  Object.assign(api,{put,camera,picture,board,fx,frame});
  /* the picture goes to the screen, pixel by pixel */
  const show=(gr,sh,t)=>{let a=R.ldr;if(lite&&(R.w!==R.cw||R.h!==R.ch)){pass('ea',null,{a:a.t,u:{uGr:gr,uT:t%7}});for(const k in G)G[k].L=[];return;}if(R.big){pass('ea',R.big,{a:a.t,px:[R.w/R.cw,R.h/R.ch]});a=R.big;}pass('rc',null,{a:a.t,u:{uGr:gr,uT:t%7,uSh:sh}});for(const k in G)G[k].L=[];};
  const inner=f=>{const k=api.scale*(f?api.fast:1);size(Math.round(cvs.width*k/2)*2,Math.round(cvs.height*k/2)*2);};
  /* black and white. put() first the piece it needs, with camera(); s: shot, key, the numbers of the drawing. to = 'snap' keeps it to break it later */
  const mask=s=>{const w=R.w,h=R.h;gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);share(0,{uVP:cam.m,uEye:cam.eye,uKey:V3.norm(s.key)});use(0);gl.useProgram(P.ik.p);set(P.ik,{uHa:s.hatch?1/(Math.min(w,h)*.013):0,uRm:s.line||0});for(const k of['K','H'])draw(k);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.sq.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);for(const k in G)G[k].L=[];};
  function ink(s,to){inner();load();if(s.key)mask(s);const as=R.cw/R.ch,over=s.shot>5;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);if(over){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}if(to&&(!snap||snap.w!==R.cw||snap.h!==R.ch)){if(snap){gl.deleteTexture(snap.t);gl.deleteFramebuffer(snap.f);}snap=fbT(R.cw,R.ch,1,gl.RGBA8);}
    pass('i'+s.shot,to?snap:null,{a:R.sq.t,b:words,u:{uAs:[as>1?as:1,as>1?1:1/as],uPx:.8/Math.min(R.cw,R.ch),uEd:.5*Math.min(1,R.w/R.cw),uU:s.u,uSd:s.seed||0,uDir:s.dir,uHd:s.head||0,uOf:s.off||0,uTx:s.tx||[1,0,0,0]}});gl.disable(gl.BLEND);for(const k in G)G[k].L=[];}
  /* the word textures: 詰み！ · 終わりだ… · ドン！！ (red = the letter, green = with its outline) */
  const words=gl.createTexture();const setWords=c=>{tex(0,words);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);};{tex(0,words);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));}
  /* the kept drawing breaks from the point c (0..1), e seconds ago */
  const GS=glass(),gv=gl.createVertexArray(),GB=gl.createBuffer(),GA=new Float32Array(GS.length*24);gl.bindVertexArray(gv);gl.bindBuffer(gl.ARRAY_BUFFER,GB);gl.bufferData(gl.ARRAY_BUFFER,GA.byteLength,gl.DYNAMIC_DRAW);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);}gl.bindVertexArray(null);
  function shatter(c,e,len){if(!snap)return;const as=R.cw/R.ch,A=[as>1?as:1,as>1?1:1/as],ox=(c[0]-.5)*A[0],oy=(c[1]-.5)*A[1];let n=0;for(const g of GS){const l=Math.hypot(...g.c)+.05,k=e*g.s*(1.5+.9/(l+.35)),q=1+e*g.s*(2.2+1.5*g.d),mx=g.c[0]*(1+k*1.5)+ox,my=g.c[1]*(1+k*1.5)+oy-e*e*1.6,ca=Math.cos(g.w*e),sa=Math.sin(g.w*e),fl=Math.cos(g.f*e),ax=Math.cos(g.a),ay=Math.sin(g.a),al=1-sm(e,len*(.35+.35*g.d),len*(.7+.3*g.d));if(al<=0)continue;
      g.t.forEach((v,i)=>{let x=v[0]-g.c[0],y=v[1]-g.c[1];const d=x*ax+y*ay;x+=ax*d*(fl-1);y+=ay*d*(fl-1);const X=(x*ca-y*sa)*q+mx,Y=(x*sa+y*ca)*q+my;GA.set([X/A[0]*2,Y/A[1]*2,(v[0]+ox)/A[0]+.5,(v[1]+oy)/A[1]+.5,i===0?1:0,i===1?1:0,i===2?1:0,al],n);n+=8;});}
    if(!n)return;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,R.cw,R.ch);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P.gl.p);tex(0,snap.t);set(P.gl,{uS:0});gl.bindVertexArray(gv);gl.bindBuffer(gl.ARRAY_BUFFER,GB);gl.bufferSubData(gl.ARRAY_BUFFER,0,GA,0,n);gl.drawArrays(gl.TRIANGLES,0,n/8);gl.disable(gl.BLEND);}
  Object.assign(api,{ink,shatter,setWords});
  /* s = everything of this instant: lights, waves, post. under/over = functions that ask for sparks */
  function frame(s){inner(s.fast);const w=R.w,h=R.h;load();const c=cam;
    /* shadows */
    const L=V3.norm(s.key),lx=V3.norm(V3.cross([0,1,0],L)),ly=V3.cross(L,lx),r=s.shR||5.4,ct=s.shC||[0,0,0];const sm=new Float32Array(16),rr=[lx,ly,L];for(let j=0;j<3;j++){sm[j*4]=lx[j]/r;sm[j*4+1]=ly[j]/r;sm[j*4+2]=-L[j]/12;}sm[12]=-V3.dot(lx,ct)/r;sm[13]=-V3.dot(ly,ct)/r;sm[14]=V3.dot(L,ct)/12;sm[15]=1;
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.bindFramebuffer(gl.FRAMEBUFFER,SM.f);gl.viewport(0,0,SW,SW);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P.shd.p);if(s.L>.01){share(2,{uVP:sm});use(2);for(const k of LOW)draw(k);}
    const common={uEye:c.eye,uKey:L,uKeyH:V3.norm([L[0],.25,L[2]]),uRimH:(r=>V3.norm([r[0],.15,r[2]]))(V3.norm(s.rim)),uKeyC:s.keyC,uRim:V3.norm(s.rim),uRimC:s.rimC,uAcc:s.acc,uPt:s.pt,uSM:sm,uSpot:s.spot,uAmb:s.amb,uCel:s.cel?1:0,uT:s.t},own={uShT:4,uNo:0};share(1,{...common,uVP:c.mr,uEye:[c.eye[0],-c.eye[1],c.eye[2]]});share(0,{...common,uVP:c.m});
    /* how far everything is, to hide the sparks: on its own it is cheaper than taking it from the four samples */
    gl.useProgram(P.shd.p);gl.bindFramebuffer(gl.FRAMEBUFFER,R.df);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);use(0);for(const k of LOW)draw(k);gl.useProgram(P.dp.p);draw('tile');
    /* reflection of the pieces on the squares */
    gl.bindFramebuffer(gl.FRAMEBUFFER,R.rf.f);gl.viewport(0,0,R.rf.w,R.rf.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);tex(4,SM.t);tex(0,noise);
    gl.enable(gl.CULL_FACE);if(s.L>.01){gl.cullFace(gl.FRONT);use(1);gl.useProgram(P.mi.p);set(P.mi,own);for(const k of LOW)if(k!=='shard')draw(k);}gl.cullFace(gl.BACK);use(0);
    tex(3,R.rf.t);gl.generateMipmap(gl.TEXTURE_2D);
    /* the scene */
    gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);tex(0,noise);const on=new Set();for(const k of['H',...PCS]){if(!G[k].c)continue;const p=k==='H'?cut.H?'heC':'he':k==='K'||k==='shard'?'kg':cut[k]?'plC':'pl';gl.useProgram(P[p].p);if(!on.has(p)){on.add(p);set(P[p],own);}(cut[k]?gl.disable:gl.enable).call(gl,gl.CULL_FACE);draw(k);}gl.disable(gl.CULL_FACE);
    if(s.cel){gl.useProgram(P.ol.p);set(P.ol,{uOl:.0034*Math.min(c.W,c.H)/c.F*1.35});for(const k of['H',...PCS])if(k!=='shard')draw(k);}
    gl.enable(gl.CULL_FACE);gl.useProgram(P.til.p);tex(1,pics[s.a]);tex(2,pics[s.b]);tex(5,voro);set(P.til,{...own,uVo:5,uA:1,uB:2,uRf:3,uRes:[w,h],uL:s.L,uCr:s.crack,uSk:s.ring,uRg:s.ringR,uWv:s.wave,uHit:s.hit,uKg:s.king});draw('tile');gl.disable(gl.CULL_FACE);
    gl.useProgram(P.bg.p);tex(0,noise);set(P.bg,{uNo:0,uEye:c.eye,uT:s.t,uAcc:s.sky,uX:c.X,uY:c.Y,uZ:c.Z,uVw:[c.W/2/c.F,c.H/2/c.F,c.cx/c.F,c.cy/c.F],uGl:s.glow,uRay:s.ray});gl.bindVertexArray(qv);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);s.under(fx);fxFlush();gl.disable(gl.BLEND);gl.depthMask(true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.sq.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST);pass('uz',R.res,{a:R.sq.t,u:{uN:s.n}});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);s.over(fx);fxFlush(1);gl.disable(gl.BLEND);
    /* bloom */
    const B=R.bl;if(s.L>.01||s.flash>0){let a=R.res;B.forEach((b,i)=>{pass('dn',b,{a:a.t,px:[1/a.w,1/a.h],th:i?0:1.05});a=b;});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=B.length-1;i>0;i--)pass('up',B[i-1],{a:B[i].t,px:[1/B[i].w,1/B[i].h],th:[1,1,1,.95,.9,.8][i]});gl.disable(gl.BLEND);}
    else{gl.bindFramebuffer(gl.FRAMEBUFFER,B[0].f);gl.clear(gl.COLOR_BUFFER_BIT);}
    if(s.radial>.004||s.chroma>.0006){tex(0,R.res.t);gl.generateMipmap(gl.TEXTURE_2D);}
    const q=clip(s.focus),as=c.W/c.H;pass('fn',R.ldr,{a:R.res.t,b:B[0].t,u:{uC:[q[0]/q[3]*.5+.5,q[1]/q[3]*.5+.5],uAs:[as>1?as:1,as>1?1:1/as],uL:s.L,uB:.085*s.L,uRad:s.radial>.004?s.radial:0,uCa:s.chroma>.0006?s.chroma:0,uFl:s.flash,uSp:s.cut,uOf:s.off,uSg:s.gash,uCel:s.cel?1:0,uLn:s.lines||0,uT:s.t%7,uVg:s.L,uSw:s.shock,uAcc:s.acc,uN:s.n}});
    show(.018*s.L,.6*s.L*(1.-Math.min(1,s.radial*14)),s.t);}
  api.wait=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));};return api;}
