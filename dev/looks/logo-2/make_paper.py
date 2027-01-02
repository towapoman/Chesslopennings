# Prints the blotter pictures on simulated paper. Output: blotter/paper/*.png (1024) + sheet.html
import os,re,numpy as np
from io import BytesIO
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G,map_coordinates
from playwright.sync_api import sync_playwright
from make_blotter import B,O,H
import sys
TWO=sys.argv[1:2]==['2'];ONLY=sys.argv[2:]  # python make_paper.py 2 M K = only those
if TWO:from make_art2 import B
import os as _o
PAD=float(_o.environ.get('PAD','1'));TAG='' if PAD==1 else f'-pad{round(PAD*100)}'
N=1024;Q=O+('/paper2' if TWO else '/paper');os.makedirs(Q,exist_ok=True)
rng=np.random.default_rng(7)
def noise(s):
    n=G(rng.standard_normal((N,N)),s,mode='wrap');return n/n.std()
def fibres(n,l0,l1,w):
    S=2;im=Image.new('L',(N*S,N*S),0);d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=rng.uniform(-40,N+40,2);a=rng.uniform(0,6.283);b=rng.normal(0,.09);L=rng.uniform(l0,l1);p=[]
        for k in range(12):p.append((x*S,y*S));x+=np.cos(a)*L/12;y+=np.sin(a)*L/12;a+=b
        d.line(p,fill=int(rng.uniform(90,255)),width=w)
    return np.asarray(im.resize((N,N),Image.LANCZOS),float)/255
# paper relief: felt lumps, tooth, pressed fibres
fib=fibres(26000,8,34,1);long=fibres(900,30,90,2)
relief=.16*noise(6)+.20*noise(2.4)+.42*noise(1.15)+.30*noise(.7)+1.5*G(fib,.55)+1.2*G(long,.7)
wave=noise(90)*26+noise(45)*5          # the sheet is not perfectly flat
fleck=fibres(260,5,20,2)               # stray darker fibres in the pulp
def light(h,k):
    gy,gx=np.gradient(h);return k*(gx*.6+gy*.8)   # lamp at top left
tooth=light(relief,1.0);tooth/=tooth.std()
cloud=noise(38);speck=noise(1.0);mott=noise(3.2)
dx,dy=noise(1.6)*.38,noise(1.6)*.38
yy,xx=np.mgrid[0:N,0:N].astype(float)
lamp=1.05-.12*((xx+yy)/(2*N))+np.clip(light(wave,.075),-.07,.07)
K=3  # holes are drawn 3x larger, then reduced
def holes(n):
    """punched holes: each one a little different, bare paper at the torn edge, thickness, shadow, loose fibres"""
    rg=np.random.default_rng(n);M=N*K;T=N/n;m=round(T/17.07);st=T/m;r0=st*.285
    sdf=np.full((M,M),99.,'f4');col=np.zeros((M,M,3),'f4');al=np.zeros((M,M),'f4')
    core=np.array([.93,.895,.82]);back=np.array([.40,.335,.29]);dark=np.array([.17,.135,.125])
    pts={(k*T,j*st) for k in range(1,n) for j in range(n*m+1)}|{(j*st,k*T) for k in range(1,n) for j in range(n*m+1)}
    pts={(round(x,2),round(y,2)) for x,y in pts};W=int(13*K)
    for x,y in sorted(pts):
        x+=rg.normal(0,.32);y+=rg.normal(0,.32);r=r0*rg.normal(1,.07)
        cx,cy=int(x*K),int(y*K);x0,x1,y0,y1=max(cx-W,0),min(cx+W,M),max(cy-W,0),min(cy+W,M)
        Y,X=np.mgrid[y0:y1,x0:x1];X=(X+.5)/K-x;Y=(Y+.5)/K-y
        am=rg.normal(0,1,7)*[.06,.032,.026,.035,.03,.025,.02];ph=rg.uniform(0,6.283,7);fr=[2,3,4,5,7,9,13]
        wob=lambda t:1+sum(A*np.cos(f*t+q) for A,f,q in zip(am,fr,ph))
        sd=lambda u,v:np.hypot(u,v)-r*wob(np.arctan2(v,u))
        d=sd(X,Y);t=np.arctan2(Y,X)
        w=.42+.5*np.cos(2*t+ph[0])+.35*np.cos(5*t+ph[1])+.25*np.cos(11*t+ph[2])      # torn, unprinted edge
        S=lambda v:np.clip(v*K+.5,0,1)[...,None]
        c=np.broadcast_to(back*rg.normal(1,.06),X.shape+(3,)).copy()
        c+=(dark-c)*np.clip(sd(X-1.7,Y-2.1)/1.6+.55,0,1)[...,None]                     # shadow of the top-left edge
        wall=S(sd(X+.75,Y+.95));c+=(core*.86-c)*wall                                     # lit thickness, bottom right
        for _ in range(rg.choice([0,0,1,1,2,3])):                                        # loose fibres
            q=rg.uniform(0,6.283);o=rg.uniform(-.75,.75)*r;l=rg.uniform(-.4,1.2)*r;u=X*np.cos(q)+Y*np.sin(q);v=-X*np.sin(q)+Y*np.cos(q)
            f=np.clip((.32-abs(v-o-.05*u*u*rg.normal()))*K+.5,0,1)*(u<l);c+=(core*.9-c)*(f*.75)[...,None]
        if rg.random()<.05:                                                              # not fully punched
            q=rg.uniform(0,6.283);f=S(X*np.cos(q)+Y*np.sin(q)-rg.uniform(-.1,.5)*r);c+=(core*.78-c)*f
        ring=np.clip((w-d)*K*.6+.5,0,1)*np.clip(w*2,0,1)
        inn=S(-d);c=core*(1-inn)+c*inn;A=np.maximum(inn[...,0],ring*.7)
        o=d<sdf[y0:y1,x0:x1]
        sdf[y0:y1,x0:x1]=np.where(o,d,sdf[y0:y1,x0:x1]);col[y0:y1,x0:x1]=np.where(o[...,None],c,col[y0:y1,x0:x1]);al[y0:y1,x0:x1]=np.where(o,A,al[y0:y1,x0:x1])
    red=lambda v:v.reshape(N,K,N,K,*v.shape[2:]).mean((1,3))
    A=red(al);C=red(col*al[...,None])/np.maximum(A,1e-4)[...,None]
    sag=-np.exp(-np.clip(red(sdf),0,30)/2.6)*(1+.25*noise(5))                            # paper bends down around each hole
    return A[...,None],C,G(sag,.8)
cells='';cache={}
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':512,'height':512},device_scale_factor=2)
    for k,(name,f,n) in B.items():
        if ONLY and k[0] not in ONLY:continue
        g.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" style="display:block">{f()}</svg>')
        a=np.asarray(Image.open(BytesIO(g.screenshot())).convert('RGB'),float)/255
        if PAD<1:  # picture smaller, its edges continued: for icons that the phone crops to a circle
            m=round(N*PAD);q=np.asarray(Image.fromarray((a*255).astype('uint8')).resize((m,m),Image.LANCZOS),float)/255;t=(N-m)//2
            a=np.pad(q,((t,N-m-t),(t,N-m-t),(0,0)),mode='edge');a[t+m-2:]=a[-1,0]   # below the picture: plain water
        # ink soaks in: edges feather along the fibres
        a=np.stack([map_coordinates(a[...,c],[yy+dy,xx+dx],order=1,mode='nearest') for c in range(3)],-1)
        a=np.stack([G(a[...,c],.75) for c in range(3)],-1)
        paper=np.array([.955,.93,.875])
        dens=np.clip(.885+.012*mott+.02*cloud-.13*fib-.10*long-.035*np.clip(speck-1.1,0,2),.5,1)[...,None]   # uneven ink, fibres take less
        a=paper*(1-dens)+a*dens
        a=a*(1-.16*fleck[...,None]*np.array([.7,.9,1]))
        if n not in cache:cache[n]=holes(n)
        A,C,sag=cache[n]
        sh=1+.043*tooth+light(sag,.62)
        a=a*(1-A)+C*A
        a=a*(np.clip(sh,.6,1.3)*lamp)[...,None]
        im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));im.save(f'{Q}/{k}{TAG}.png')
        if PAD<1:continue
        for s,t in((680,'b'),(120,'m'),(60,'s')):im.resize((s,s),Image.LANCZOS).save(f'{Q}/{k}-{t}.jpg',quality=90)
        i=lambda c:f'<img class="{c}" alt="" src="{Q}/{k}-{c}.jpg">'
        cells+=f'<figure>{i("b")}<div>{i("m")}{i("s")}</div><figcaption>{k[0]} · {name}</figcaption></figure>'
    b.close()
css=re.search(r"css='''(.*?)'''",open(f'{H}/make.py',encoding='utf8').read(),re.S)[1]
PAD==1 and open(f'{Q}/sheet{"-"+"".join(ONLY) if ONLY else ""}.html','w',encoding='utf8').write(f'<!doctype html><meta charset="utf8"><style>{css}</style><main>{cells}</main>')
