/* Small helpers and the shapes: turned on a lathe, boxes with cut edges, the bishop that attacks, and the knight from the file. */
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
/* where the king is cut: a slope that goes down away from the bishop (its x) */
const CUT={n:[Math.sin(.42),Math.cos(.42),0],p:[0,.86,0]};
/* the sword: it slides out of the cut of the mitre. The blade goes up from 0 and looks at +x; the handle goes down */
const BL=1.15;
const SHAPES={
  W(){const g=geo(),n=22,q=(P,m)=>{const N=V3.norm(V3.cross(V3.sub(P[1],P[0]),V3.sub(P[3],P[0]).some(Math.abs)?V3.sub(P[3],P[0]):V3.sub(P[2],P[0]))),o=g.p.length/3,c=P.reduce((a,v)=>V3.add(a,v,.25),[0,0,0]),cx=X(c[1]),s=N[0]*(c[0]-cx)+N[2]*c[2]<0?-1:1;for(const v of P){g.p.push(...v);g.n.push(N[0]*s,N[1]*s,N[2]*s);g.m.push(m);}g.i.push(o,o+1,o+2,o,o+2,o+3);};
    const X=y=>-.085*(Math.max(0,y)/BL)**2,sec=i=>{const y=i/n*BL,v=i/n,w=.040-.010*v,t=clamp((v-.90)/.10),e=mix(w,-w*.92,t*t),r=mix(w*.10,-w*.93,t*t),x=X(y),z=.0105*(1-.35*v)*(1-t*.8);return{b:[[x-w,y,.007*(1-t*.8)],[x-w,y,-.007*(1-t*.8)]],r:[[x+r,y,z],[x+r,y,-z]],e:[x+e,y,0]};};
    for(let i=0;i<n;i++){const a=sec(i),b=sec(i+1);q([a.b[0],a.b[1],b.b[1],b.b[0]],0);for(const s of[0,1]){q([a.b[s],a.r[s],b.r[s],b.b[s]],0);q([a.r[s],a.e,b.e,b.r[s]],4);}}
    join(g,box(geo(),.046,.030,.017,1,.004),M34.T(0,.012,0));
    join(g,lathe(geo(),[{c:[[0,-.034],[.088,-.034]],mt:1},{c:[[.088,-.034],[.098,-.028],[.098,-.018],[.088,-.012]],mt:1},{c:[[.088,-.012],[0,-.012]],mt:1}],28));
    join(g,lathe(geo(),[{c:[[.026,-.034],[.029,-.06]],mt:1},{c:[[.029,-.06],[.027,-.19],[.029,-.33]],mt:2},{c:[[.031,-.33],[.036,-.345],[.034,-.370],[.018,-.384],[0,-.386]],mt:1}],16));return g;},
  /* the bishop of the scene: a robe like a tower of windows, a column, a tall mitre */
  H(){return lathe(geo(),[...foot(.375),{c:[[.320,.105],[.326,.113],[.318,.123]],mt:1},[[.318,.123],[.296,.17],[.262,.27],[.214,.37],[.168,.45]],{c:[[.168,.45],[.176,.458],[.166,.470]],mt:1},[[.166,.470],[.134,.55],[.116,.65],[.114,.72],[.122,.765]],collar(.79,.205),[[.148,.82],[.112,.845],[.106,.865]],{c:[[.106,.865],[.136,.874],[.136,.888],[.112,.898]],mt:1},[[.112,.898],[.152,.945],[.183,1.02],[.179,1.09],[.140,1.19],[.080,1.285],[.036,1.325]],{c:ball(1.352,.048,-60),mt:1}],72,3);},
  pane(){return rock([[-.5,-.35,.03],[.1,-.55,.03],[.55,-.05,.03],[.2,.5,.03],[-.4,.35,.03],[-.5,-.35,-.03],[.1,-.55,-.03],[.55,-.05,-.03],[.2,.5,-.03],[-.4,.35,-.03]],[[0,1,2],[0,2,3],[0,3,4],[5,6,7],[5,7,8],[5,8,9],[0,1,6],[0,6,5],[1,2,7],[1,7,6],[2,3,8],[2,8,7],[3,4,9],[3,9,8],[4,0,5],[4,5,9]]);},
  P(){return lathe(geo(),[...foot(.335),[[.28,.105],[.262,.15],[.185,.215],[.128,.33],[.108,.47],[.112,.50]],collar(.515,.185),[[.13,.54],[.095,.565],[.085,.585]],ball(.71,.158,-62)]);},
  /* the rook: foot, wall, brackets under the battlement, six merlons with cut edges. It looks towards +x */
  R(){const g=lathe(geo(),[[[0,0],[.385,0]],[[.385,0],[.405,.02],[.41,.05],[.405,.085],[.385,.10]],{c:[[.385,.10],[.372,.108],[.366,.125],[.352,.132]],mt:1},[[.352,.132],[.315,.148],[.285,.178],[.268,.215]],[[.268,.215],[.258,.34],[.250,.48],[.247,.62]],{c:[[.247,.62],[.262,.625],[.272,.640],[.262,.655],[.25,.66]],mt:1},[[.25,.66],[.262,.70],[.292,.735],[.322,.752]],[[.322,.752],[.334,.758]],[[.334,.758],[.334,.90]],[[.334,.90],[.240,.90]],[[.240,.90],[.240,.80]],[[.240,.80],[0,.80]]],56,3);
    const n=6,b=.010,N=7;for(let i=0;i<n;i++){const a0=(i+.5)/n*6.28318-.335,a1=a0+.67,c=b*3;
      arc(g,.240,.334,.895,1.075-b,a0+c,a1-c,0,N);arc(g,.240+b,.334-b,.895,1.075,a0+c,a1-c,0,N);arc(g,.240+b,.334-b,.895,1.075-b,a0,a1,0,N);
      for(const[r,r2,s]of[[.334,.334-b,1],[.240,.240+b,-1]])for(let j=0;j<N;j++){const u=mix(a0+c,a1-c,j/N),v=mix(a0+c,a1-c,(j+1)/N),o=g.p.length/3;for(const[q,y,t]of[[r,1.075-b,u],[r,1.075-b,v],[r2,1.075,v],[r2,1.075,u]]){g.p.push(q*Math.cos(t),y,q*Math.sin(t));g.n.push(Math.cos(t)*.707*s,.707,Math.sin(t)*.707*s);g.m.push(0);}g.i.push(o,o+1,o+2,o,o+2,o+3);}
      for(const[a,a2,s]of[[a0,a0+c,-1],[a1,a1-c,1]])for(const[y,y2]of[[.895,1.075-b]]){const o=g.p.length/3,q=[[.334-b,y,a],[.334-b,y2,a],[.334,y2,a2],[.334,y,a2]],nn=(a+a2)/2;for(const[r,h,t]of q){g.p.push(r*Math.cos(t),h,r*Math.sin(t));g.n.push(...V3.norm([Math.cos(nn)-Math.sin(nn)*s,0,Math.sin(nn)+Math.cos(nn)*s]));g.m.push(0);}g.i.push(o,o+1,o+2,o,o+2,o+3);}}
    return g;},
  B(){return lathe(geo(),[...foot(.36),[[.305,.105],[.285,.16],[.20,.24],[.138,.40],[.112,.66],[.118,.75]],collar(.77,.20),[[.14,.80],[.105,.83],[.10,.85]],[[.10,.85],[.165,.92],[.178,1.0],[.145,1.12],[.075,1.24],[.035,1.275]],{c:ball(1.30,.048,-60),mt:1}]);},
  Q(){const g=lathe(geo(),[...foot(.40),[[.345,.105],[.325,.17],[.225,.27],[.152,.46],[.124,.80],[.132,.94]],collar(.965,.225),[[.155,1.0],[.13,1.03],[.128,1.06]],[[.128,1.06],[.155,1.18],[.235,1.34]],[[.235,1.34],[.205,1.345]],[[.205,1.345],[.16,1.30],[.10,1.33],[.04,1.40]],{c:ball(1.43,.052,-60),mt:1}],44);const b=lathe(geo(),[{c:ball(0,.036,-90,4),mt:1}],8);for(let i=0;i<9;i++)join(g,b,M34.T(Math.cos(i/9*6.283)*.222,1.362,Math.sin(i/9*6.283)*.222));return g;},
  K(){const g=lathe(geo(),[...foot(.42),[[.365,.105],[.345,.175],[.24,.28],[.165,.48],[.136,.86],[.145,1.02]],collar(1.045,.245),[[.17,1.08],[.14,1.11],[.138,1.14]],[[.138,1.14],[.165,1.26],[.225,1.42]],[[.225,1.42],[.21,1.445],[.12,1.50],[.05,1.525],[0,1.53]]],44);join(g,box(geo(),.036,.115,.03,1),M34.T(0,1.63,0));join(g,box(geo(),.095,.036,.03,1),M34.T(0,1.655,0));return g;},
  tile(){return box(geo(),.4985,.26,.4985,0,.014);}};
function rock(v,F){const g=geo();for(const f of F){const P=f.map(i=>v[i]);let n=V3.norm(V3.cross(V3.sub(P[1],P[0]),V3.sub(P[2],P[0])));if(V3.dot(n,V3.add(V3.add(P[0],P[1]),P[2]))<0)n=n.map(x=>-x);const o=g.p.length/3;for(const p of P){g.p.push(...p);g.n.push(...n);g.m.push(0);}g.i.push(o,o+1,o+2);}return g;}
/* the sculpted knight: half of it comes in the file (sculpt.py), the other half is its mirror */
function horse(b64,plain){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const b=u.buffer,[n,m]=new Uint32Array(b,0,2),N=new Int8Array(b,8,n*4),P=new Uint16Array(b,8+n*4,n*3),I=new Uint16Array(b,8+n*4+n*6,m),g=geo(),k=.64;
  for(const s of[1,-1])for(let i=0;i<n;i++){g.p.push((P[i*3]/65535*3.6-1.2)*k,(P[i*3+1]/65535*3.6-1.2)*k,(P[i*3+2]/65535*3.6-1.2)*k*s);g.n.push(N[i*4]/127,N[i*4+1]/127,N[i*4+2]/127*s);g.m.push(!plain&&N[i*4+3]>60?2:0);}
  for(const o of[0,n])for(let i=0;i<m;i++)g.i.push(I[i]+o);return g;}
