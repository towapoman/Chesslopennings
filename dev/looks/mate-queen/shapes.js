/* Small helpers and the shapes: turned on a lathe, boxes with cut edges, the tower, and the knight from the file. */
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
function lathe(g,cs,N=28,q=2){for(const c0 of cs){const mt=c0.mt||0,c=c0.c||c0,pts=[];const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    if(c.length===2)pts.push(...c);else for(let i=0;i<c.length-1;i++){const P=[c[Math.max(0,i-1)],c[i],c[i+1],c[Math.min(c.length-1,i+2)]];for(let k=0;k<q;k++)pts.push([cr(...P.map(v=>v[0]),k/q),cr(...P.map(v=>v[1]),k/q)]);}if(c.length>2)pts.push(c[c.length-1]);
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
const KING=[...foot(.42),[[.365,.105],[.345,.175],[.24,.28],[.165,.48],[.136,.86],[.145,1.02]],collar(1.045,.245),[[.17,1.08],[.14,1.11],[.138,1.14]],[[.138,1.14],[.165,1.26],[.225,1.42]],[[.225,1.42],[.21,1.445],[.12,1.50],[.05,1.525],[0,1.53]]];
/* a surface r(y,angle) as a net, with its own normals. ys = its heights */
function net(g,ys,rf,N,mt=0){const M=ys.length,o=g.p.length/3,P=(i,j)=>{const a=j/N*6.28318,y=ys[i],r=rf(y,a);return[Math.cos(a)*r,y,Math.sin(a)*r];};
  for(let i=0;i<M;i++)for(let j=0;j<=N;j++){const y=ys[i],a=j/N*6.28318,e=.004,q=(y,a)=>{const r=rf(y,a);return[Math.cos(a)*r,y,Math.sin(a)*r];},n=V3.norm(V3.cross(V3.sub(q(y+e,a),q(y-e,a)),V3.sub(q(y,a+e),q(y,a-e))));g.p.push(...P(i,j));g.n.push(...n);g.m.push(typeof mt==='function'?mt(y,a):mt);}
  for(let i=0;i<M-1;i++)for(let j=0;j<N;j++){const a=o+i*(N+1)+j,b=a+N+1;g.i.push(a,b,a+1,a+1,b,b+1);}return g;}
/* a crown open at the top: n points, each with a ball */
function coronet(g,y0,R,lo,hi,n,N,th=.013){const a=i=>i/N*6.28318,top=i=>{const x=Math.abs((i/N*n)%1-.5)*2;return y0+lo+(hi-lo)*Math.pow(x,1.7);},V=(r,y,i,nr,ny)=>{const c=Math.cos(a(i)),s=Math.sin(a(i));g.p.push(r*c,y,r*s);g.n.push(nr*c,ny,nr*s);g.m.push(1);return g.m.length-1;},Q=(...q)=>g.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);
  for(let i=0;i<N;i++){for(const[o,sd]of[[0,1],[-th,-1]])Q(...[[0,i],[1,i],[1,i+1],[0,i+1]].map(([t,k])=>{const y=t?top(k):y0;return V(R(y)+o,y,k,.95*sd,-.31*sd);}));Q(V(R(top(i))-th,top(i),i,0,1),V(R(top(i)),top(i),i,0,1),V(R(top(i+1)),top(i+1),i+1,0,1),V(R(top(i+1))-th,top(i+1),i+1,0,1));}
  const b=lathe(geo(),[{c:ball(0,.030,-90,8),mt:1}],16);for(let i=0;i<n;i++){const t=i/n*6.28318,y=y0+hi+.012,r=R(y)-th/2;join(g,b,M34.T(Math.cos(t)*r,y,Math.sin(t)*r));}return g;}
const SHAPES={
  P(){return lathe(geo(),[...foot(.335),[[.28,.105],[.262,.15],[.185,.215],[.128,.33],[.108,.47],[.112,.50]],collar(.515,.185),[[.13,.54],[.095,.565],[.085,.585]],ball(.71,.158,-62)]);},
  R(){const g=lathe(geo(),[...foot(.375),[[.32,.105],[.305,.16],[.235,.24],[.205,.40],[.198,.62],[.205,.70]],collar(.715,.245),[[.225,.745],[.245,.78],[.275,.80]],[[.275,.80],[.275,.92]],[[.275,.92],[.205,.92]],[[.205,.92],[.205,.86]],[[.205,.86],[0,.86]]]);for(let i=0;i<6;i++)arc(g,.205,.275,.92,1.02,i/6*6.283+.14,(i+1)/6*6.283-.14);return g;},
  /* the queen that mates: much finer. Her gown has eight pleats, one for each way she can go, and they turn round her as in a drill: her spin is seen */
  H(){const g=lathe(geo(),[[[0,0],[.375,0]],[[.375,0],[.396,.014],[.402,.040],[.397,.066],[.380,.086]],{c:[[.380,.086],[.373,.097],[.360,.106],[.346,.110]],mt:1}],80,3);
    const R=curve([[.110,.346,-.3],[.17,.318],[.27,.226],[.46,.156],[.66,.130],[.80,.125],[.945,.137]]),A=y=>.115*sm(y,.125,.24)*(1-sm(y,.72,.90)),ys=[];for(let i=0;i<=44;i++){const u=i/44;ys.push(.110+.835*(u*.6+.4*u*u));}
    net(g,ys,(y,a)=>R(y)*(1+A(y)*(Math.pow(.5+.5*Math.cos(8*a+y*9.5),.8)*2-1.1)),112);
    lathe(g,[{c:[[.150,.940],[.205,.944],[.232,.956],[.236,.971],[.228,.986],[.160,.998]],mt:1},[[.160,.998],[.134,1.020],[.128,1.050]],{c:[[.128,1.050],[.150,1.056],[.153,1.068],[.146,1.078],[.128,1.083]],mt:1},[[.128,1.083],[.140,1.150],[.172,1.235],[.216,1.315]],[[.204,1.325],[.188,1.330],[.135,1.362],[.060,1.392],[.030,1.400]],{c:ball(1.435,.044,-60,9),mt:1}],80,3);
    return coronet(g,1.300,y=>.212+.30*(y-1.30),.070,.190,8,128);},
  B(){return lathe(geo(),[...foot(.36),[[.305,.105],[.285,.16],[.20,.24],[.138,.40],[.112,.66],[.118,.75]],collar(.77,.20),[[.14,.80],[.105,.83],[.10,.85]],[[.10,.85],[.165,.92],[.178,1.0],[.145,1.12],[.075,1.24],[.035,1.275]],{c:ball(1.30,.048,-60),mt:1}]);},
  Q(){const g=lathe(geo(),[...foot(.40),[[.345,.105],[.325,.17],[.225,.27],[.152,.46],[.124,.80],[.132,.94]],collar(.965,.225),[[.155,1.0],[.13,1.03],[.128,1.06]],[[.128,1.06],[.155,1.18],[.235,1.34]],[[.235,1.34],[.205,1.345]],[[.205,1.345],[.16,1.30],[.10,1.33],[.04,1.40]],{c:ball(1.43,.052,-60),mt:1}],44);const b=lathe(geo(),[{c:ball(0,.036,-90,4),mt:1}],8);for(let i=0;i<9;i++)join(g,b,M34.T(Math.cos(i/9*6.283)*.222,1.362,Math.sin(i/9*6.283)*.222));return g;},
  /* the king that takes the blow: rings enough to be wrung like a wet cloth. Its cross is apart, because it flies off */
  Kx(){return lathe(geo(),KING,80,9);},
  cross(){const g=box(geo(),.036,.115,.03,1,.009);const h=geo();join(h,g,M34.T(0,.115,0));join(h,box(geo(),.095,.036,.03,1,.009),M34.T(0,.140,0));return h;},
  K(){const g=lathe(geo(),KING,44,2);join(g,box(geo(),.036,.115,.03,1),M34.T(0,1.63,0));join(g,box(geo(),.095,.036,.03,1),M34.T(0,1.655,0));return g;},
  /* a real crown, open: a band, eight points with a ball, all of gold */
  crown(){const n=8,N=64,g=geo(),a=i=>i/N*6.28318,top=i=>{const x=Math.abs((i/N*n)%1-.5)*2;return .088+.115*Math.pow(x,1.5);},R=y=>.146+.24*y,V=(r,y,i,nr,ny)=>{const c=Math.cos(a(i)),s=Math.sin(a(i));g.p.push(r*c,y,r*s);g.n.push(nr*c,ny,nr*s);g.m.push(1);return g.m.length-1;};
    for(const[o,sd]of[[0,1],[-.014,-1]])for(let i=0;i<N;i++){const q=[[0,i],[1,i],[1,i+1],[0,i+1]].map(([t,k])=>{const y=t?top(k):0;return V(R(y)+o,y,k,.97*sd,-.23*sd);});g.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);}
    for(let i=0;i<N;i++){const q=[V(R(top(i))-.014,top(i),i,0,1),V(R(top(i)),top(i),i,0,1),V(R(top(i+1)),top(i+1),i+1,0,1),V(R(top(i+1))-.014,top(i+1),i+1,0,1)];g.i.push(q[0],q[1],q[2],q[0],q[2],q[3]);}
    for(const y of[.006,.066])join(g,lathe(geo(),[{c:[[R(y)-.018,y-.013],[R(y)+.008,y-.011],[R(y)+.013,y],[R(y)+.008,y+.011],[R(y)-.018,y+.013]],mt:1}],N));
    const b=lathe(geo(),[{c:ball(0,.021,-90,7),mt:1}],14),c=lathe(geo(),[{c:ball(0,.013,-90,5),mt:1}],10);for(let i=0;i<n;i++){const t=i/n*6.28318,r=R(.215)-.007;join(g,b,M34.T(Math.cos(t)*r,.215,Math.sin(t)*r));const u=t+3.14159/n;join(g,c,M34.T(Math.cos(u)*(R(.036)+.003),.036,Math.sin(u)*(R(.036)+.003)));}return g;},
  tile(){return box(geo(),.4985,.26,.4985,0,.014);},
  shard(){return rock([[.5,.05,0],[-.42,.1,.1],[.05,.62,.05],[.0,-.5,.08],[.1,.1,.42],[-.05,-.05,-.38]],[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]);},
  slab(){return rock([[-.5,-.16,-.34],[.44,-.2,-.40],[.52,-.14,.30],[-.38,-.18,.42],[-.40,.17,-.28],[.34,.12,-.30],[.36,.2,.22],[-.28,.14,.33]],[[0,1,2],[0,2,3],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]]);}};
function rock(v,F){const g=geo();for(const f of F){const P=f.map(i=>v[i]);let n=V3.norm(V3.cross(V3.sub(P[1],P[0]),V3.sub(P[2],P[0])));if(V3.dot(n,V3.add(V3.add(P[0],P[1]),P[2]))<0)n=n.map(x=>-x);const o=g.p.length/3;for(const p of P){g.p.push(...p);g.n.push(...n);g.m.push(0);}g.i.push(o,o+1,o+2);}return g;}
/* the sculpted knight: half of it comes in the file (sculpt.py), the other half is its mirror */
function horse(b64,plain){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const b=u.buffer,[n,m]=new Uint32Array(b,0,2),N=new Int8Array(b,8,n*4),P=new Uint16Array(b,8+n*4,n*3),I=new Uint16Array(b,8+n*4+n*6,m),g=geo(),k=.64;
  for(const s of[1,-1])for(let i=0;i<n;i++){g.p.push((P[i*3]/65535*3.6-1.2)*k,(P[i*3+1]/65535*3.6-1.2)*k,(P[i*3+2]/65535*3.6-1.2)*k*s);g.n.push(N[i*4]/127,N[i*4+1]/127,N[i*4+2]/127*s);g.m.push(!plain&&N[i*4+3]>60?2:0);}
  for(const o of[0,n])for(let i=0;i<m;i++)g.i.push(I[i]+o);return g;}
