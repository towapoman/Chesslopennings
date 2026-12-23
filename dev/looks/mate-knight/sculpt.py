# Sculpts the 3D knight as a distance field and saves half of it (the other half is its mirror) as a small mesh.
# python sculpt.py <out.bin> [cell] [triangles]. x = where it looks, y = up, z = its side. Needs numpy and fast-simplification.
# knight-hi.bin = .010 26000 · knight-lo.bin = .016 6000
import sys,numpy as np
out=sys.argv[1];h=float(sys.argv[2]) if len(sys.argv)>2 else .019
X=np.arange(-1.02,.98,h);Y=np.arange(-.04,2.3,h);Z=np.arange(-2*h,.72,h)
x,y,z=np.meshgrid(X,Y,Z,indexing='ij');x=x.astype('f4');y=y.astype('f4');z=z.astype('f4');az=np.abs(z)
def smin(a,b,k):q=np.clip(k-np.abs(a-b),0,None)/k;return np.minimum(a,b)-q*q*q*k/6
def smax(a,b,k):return -smin(-a,-b,k)
def cone(a,b,r1,r2,sz=1.,p=None):
    # round cone a->b, squashed sideways by sz (<1 = thinner)
    px,py,pz=p if p else (x,y,z/sz)
    a=np.array(a,'f4');b=np.array(b,'f4')
    if sz!=1:a=a*[1,1,1/sz];b=b*[1,1,1/sz]
    d=b-a;L=float(np.sqrt((d*d).sum()));t=np.clip(((px-a[0])*d[0]+(py-a[1])*d[1]+(pz-a[2])*d[2])/(L*L),0,1)
    s=np.sqrt((px-a[0]-t*d[0])**2+(py-a[1]-t*d[1])**2+(pz-a[2]-t*d[2])**2)-(r1+(r2-r1)*t)
    return s*(min(1,sz) if sz!=1 else 1)
def ell(c,r,rot=0):
    ux,uy=x-c[0],y-c[1];ca,sa=np.cos(rot),np.sin(rot);ux,uy=ux*ca+uy*sa,-ux*sa+uy*ca;uz=az-c[2]
    k0=np.sqrt((ux/r[0])**2+(uy/r[1])**2+(uz/r[2])**2);k1=np.sqrt((ux/r[0]**2)**2+(uy/r[1]**2)**2+(uz/r[2]**2)**2);return k0*(k0-1)/np.maximum(k1,1e-5)
def chain(P,sz,k=.12):
    d=None
    for (a,ra),(b,rb) in zip(P,P[1:]):
        c=cone((*a,0),(*b,0),ra,rb,sz);d=c if d is None else smin(d,c,k)
    return d
def lathe(pr):
    r=np.sqrt(x*x+z*z);P=np.array(pr,'f4');d=np.full(r.shape,9.,'f4');ins=np.zeros(r.shape,bool)
    n=len(P)
    for i in range(n):
        a,b=P[i],P[(i+1)%n];e=b-a;t=np.clip(((r-a[0])*e[0]+(y-a[1])*e[1])/max((e*e).sum(),1e-9),0,1)
        d=np.minimum(d,np.hypot(r-a[0]-t*e[0],y-a[1]-t*e[1]));c=(a[1]>y)!=(b[1]>y);ins^=c&(r<(b[0]-a[0])*(y-a[1])/((b[1]-a[1]) or 1e-9)+a[0])
    return np.where(ins,-d,d)
az_=(x,y,az)
# ---- base
arc=lambda cx,cy,r,a0,a1,n=9:[(cx+r*np.cos(t),cy+r*np.sin(t)) for t in np.linspace(np.radians(a0),np.radians(a1),n)]
base=lathe([(0,0),(.60,0)]+arc(.60,.085,.085,-90,90)+[(.60,.18),(.585,.215)]+[(.585-.17*np.sin(t),.225+.17*(1-np.cos(t))) for t in np.linspace(.15,1.5,9)]+[(.40,.42),(.40,.50),(0,.50)])
ring=lathe([(0,.415)]+[(.43,.415)]+arc(.43,.45,.035,-90,90)+[(0,.485)])
# ---- body: the neck rises in an S and the head comes down, chin in
neck=chain([((.08,.50),.39),((.075,.74),.335),((-.01,.99),.262),((-.10,1.24),.222),((-.125,1.45),.205),((-.085,1.60),.185)],.80,.16)
chest=ell((.235,.70,0),(.235,.27,.265),.35)
head=chain([((-.05,1.60),.20),((.16,1.50),.185),((.42,1.31),.125),((.60,1.165),.105)],.74,.1)
cheek=ell((.095,1.40,.075),(.205,.215,.105),-.5)
muz=ell((.605,1.155,.02),(.115,.10,.098),-.65)
chin=ell((.515,1.055,0),(.085,.055,.07),-.55)
body=smin(neck,chest,.18);head=smin(head,cheek,.06);head=smin(head,muz,.07);head=smin(head,chin,.05)
jaw=cone((.17,1.265,.075),(.47,1.085,.035),.05,.04,p=az_);head=smin(head,jaw,.07)
throat=ell((.33,1.03,0),(.16,.10,.5),-.55)
body=smax(body,-throat,.16)
d=smin(body,head,.09)
# ridges of the face and an angry brow
d=smin(d,cone((.10,1.575,.105),(.285,1.462,.108),.036,.020,p=az_),.035)
d=smin(d,cone((.20,1.40,.125),(.44,1.255,.085),.022,.012,p=az_),.05)
d=smax(d,-ell((.205,1.448,.160),(.078,.040,.055),-.62),.024)
d=smax(d,-ell((.665,1.185,.088),(.036,.022,.045),.5),.022)
d=smin(d,cone((.635,1.225,.075),(.70,1.195,.055),.016,.012,p=az_),.025)
d=smax(d,-cone((.655,1.085,.1),(.475,1.175,.12),.011,.007,p=az_),.022)
# the long muscle of the neck and the collar of the chest
def groove(P,r,zs,k):
    global d
    c=None
    for i in range(len(P)-1):
        e=cone((*P[i],zs[i]),(*P[i+1],zs[i+1]),r,r,p=az_);c=e if c is None else np.minimum(c,e)
    d=smax(d,-c,k)
groove([(.10,1.20),(.13,1.03),(.215,.86),(.34,.70)],.020,[.185,.235,.275,.27],.075)
groove([(-.05,1.22),(-.02,1.0),(.06,.80),(.13,.64)],.018,[.205,.245,.30,.335],.09)
# ears
for s in(1,):
    ear=cone((-.075,1.735,.095),(-.015,2.03,.135),.062,.008,p=az_);ear=smax(ear,-cone((-.02,1.80,.112),(.03,2.0,.145),.030,.006,p=az_),.02);d=smin(d,ear,.05)
# ---- mane: locks like flames that leave the crest backwards
crest=np.array([(-.02,1.80),(-.16,1.74),(-.27,1.61),(-.335,1.45),(-.365,1.28),(-.375,1.11),(-.375,.94),(-.36,.78),(-.32,.63)])
mane=np.full(x.shape,9.,'f4');n=13;ap=(x,y,az/.72)
for i in range(n):
    u=i/(n-1)*(len(crest)-1);j=min(int(u),len(crest)-2);c=crest[j]+(crest[j+1]-crest[j])*(u-j)
    an=np.radians(np.interp(i,[0,4,8,12],[128,160,188,214]));L=np.interp(i,[0,2,5,9,12],[.40,.52,.56,.46,.30])*(1,.84,.95)[i%3];zz=(.0,.055,.028)[i%3];di=lambda a:np.array([np.cos(a),np.sin(a)])
    p0=c-di(an)*.12;p1=c+di(an+.16)*L*.30;p2=p1+di(an+.30)*L*.30;p3=p2+di(an+.02)*L*.24;p4=p3+di(an-.42)*L*.20
    Q=[(p0,.115,zz*.4),(p1,.088,zz),(p2,.060,zz*1.35),(p3,.030,zz*1.5),(p4,.003,zz*1.4)];k=None
    for (a,ra,za),(b,rb,zb) in zip(Q,Q[1:]):
        e=cone((*a,za),(*b,zb),ra,rb,.72,p=ap);k=e if k is None else smin(k,e,.02)
    mane=smin(mane,k,.016)
fore=smin(cone((-.05,1.80,0),(.10,1.76,.012),.055,.05,p=az_),cone((.10,1.76,.012),(.245,1.625,.02),.05,.006,p=az_),.03);mane=smin(mane,fore,.03)
eye=np.sqrt((x-.208)**2+(y-1.450)**2+(az-.124)**2)-.036
tot=smin(d,base,.05);tot=np.minimum(tot,ring);tot=smin(tot,mane,.018);tot=np.minimum(tot,eye)
rest=np.minimum(np.minimum(smin(d,base,.05),ring),eye);mat=np.clip((rest-mane)/.05+.5,0,1)*127 # how much of the mane is here: it changes little by little, so its edge has no steps
# ---- surface nets on the half z>=0
V=tot;ins=V<0;nx,ny,nz=V.shape
S=np.zeros((nx-1,ny-1,nz-1),'i4');P=np.zeros(S.shape+(3,),'f4');C=np.zeros(S.shape,'f4')
cs=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
g=lambda A,c:A[c[0]:nx-1+c[0],c[1]:ny-1+c[1],c[2]:nz-1+c[2]]
for a in cs:
    for ax in range(3):
        if a[ax]:continue
        b=list(a);b[ax]=1;va,vb=g(V,a),g(V,b);x_=(va<0)!=(vb<0);t=np.where(x_,va/np.where(x_,va-vb,1),0)
        for q in range(3):P[...,q]+=np.where(x_,a[q]+(t if q==ax else 0),0)
        C+=x_
act=C>0;idx=-np.ones(S.shape,'i4');idx[act]=np.arange(act.sum());I=np.argwhere(act)
pv=(P[act]/C[act][:,None]+I)*h+[X[0],Y[0],Z[0]]
G=np.stack(np.gradient(V,h),-1)
def samp(A,p):
    f=(p-[X[0],Y[0],Z[0]])/h;i=np.floor(f).astype(int);i=np.clip(i,0,np.array(V.shape)-2);f=f-i;r=0
    for c in cs:
        w=np.prod(np.where(np.array(c),f,1-f),1);r=r+A[i[:,0]+c[0],i[:,1]+c[1],i[:,2]+c[2]]*(w[:,None] if A.ndim>3 else w)
    return r
for _ in range(2):  # onto the exact surface
    nn=samp(G,pv);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;pv=pv-nn*np.clip(samp(V,pv),-h*.5,h*.5)[:,None]
nn=samp(G,pv);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
mv=samp(mat.astype('f4'),pv)
F=[]
for ax in range(3):
    o=[1 if q!=ax else 0 for q in range(3)];sl=tuple(slice(o[q],V.shape[q]-1) for q in range(3));A=V[sl];s2=list(sl);s2[ax]=slice(1,V.shape[ax]);B=V[tuple(s2)] if ax==ax else 0
    n0=tuple(min(a,b) for a,b in zip(A.shape,B.shape));A=A[:n0[0],:n0[1],:n0[2]];B=B[:n0[0],:n0[1],:n0[2]];ch=np.argwhere((A<0)!=(B<0));neg=(A<0)[tuple(ch.T)]
    e=ch+np.array(o);u,v=[q for q in range(3) if q!=ax];q4=[]
    for du,dv in((1,1),(0,1),(0,0),(1,0)):
        w=e.copy();w[:,u]-=du;w[:,v]-=dv;q4.append(idx[tuple(w.T)])
    q4=np.stack(q4,1);f=neg^(ax==1);q4=np.where(f[:,None],q4,q4[:,::-1]);F.append(q4)
F=np.concatenate(F);F=F[(F>=0).all(1)]
# only the half with z>=0; what touches the middle is put on it
zc=pv[F][:,:,2].max(1);F=F[zc>1e-4];used=np.unique(F);mp=-np.ones(len(pv),'i4');mp[used]=np.arange(len(used));F=mp[F];pv=pv[used];nn=nn[used];mv=mv[used]
lo=pv[:,2]<h*.35;pv[lo,2]=0;nn[lo,2]=0;nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
tri=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);ar=np.linalg.norm(np.cross(pv[tri[:,1]]-pv[tri[:,0]],pv[tri[:,2]]-pv[tri[:,0]]),axis=1);tri=tri[ar>1e-9]
fn=np.cross(pv[tri[:,1]]-pv[tri[:,0]],pv[tri[:,2]]-pv[tri[:,0]]);bad=((fn*nn[tri[:,0]]).sum(1)<0).mean()
if bad>.5:tri=tri[:,::-1]
print('full',len(pv),len(tri))
# fewer triangles where it is flat; the shape and the light are taken again from the exact sculpture
import fast_simplification as fs
want=int(sys.argv[3]) if len(sys.argv)>3 else 28000
pt,tr=fs.simplify(pv.astype('f4'),tri.astype('i4'),target_count=want,agg=3);pv=pt.astype('f8');tri=tr
edge=pv[:,2]<h*.4;nn=samp(G,pv);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;pv=pv-nn*np.clip(samp(V,pv),-h,h)[:,None];pv[edge,2]=0;nn=samp(G,pv);nn[edge,2]=0;nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;mv=np.clip(samp(mat.astype('f4'),pv),0,127)
# order: near things together, points in the order they are used, so the file packs well
c=np.round((pv[tri].mean(1)+1.2)/.09).astype(int);tri=tri[np.lexsort((c[:,0],c[:,2],c[:,1]))]
seen={};o=[]
for v in tri.ravel():
    if v not in seen:seen[v]=len(seen)
o=np.array(list(seen));tri=np.vectorize(seen.get)(tri);pv=pv[o];nn=nn[o];mv=mv[o]
print('vertices',len(pv),'triangles',len(tri),'box',pv.min(0).round(2),pv.max(0).round(2));assert len(pv)<65536
q=np.round((pv+1.2)/3.6*65535).astype('i8');dq=np.diff(q,axis=0,prepend=0)&65535;N=np.concatenate([np.round(nn*127),mv[:,None]],1).astype('i8');dn=np.diff(N,axis=0,prepend=0)&255
hw=-1;cd=[]
for v in tri.ravel():
    cd.append(hw+1-v);hw=max(hw,v)
cd=np.array(cd)
import gzip
b=np.array([len(pv),len(tri)*3],'<u4').tobytes()+b''.join((dq[:,k]>>8*l&255).astype('u1').tobytes() for k in range(3) for l in(0,1))+b''.join(dn[:,k].astype('u1').tobytes() for k in range(4))+(cd&255).astype('u1').tobytes()+(cd>>8).astype('u1').tobytes()
z=gzip.compress(b,9);open(out,'wb').write(z);print('file',len(z))
