# Blotter logos: one perforated sheet, eight printed pictures. Writes blotter/*.svg|png and sheets. Not used by the app.
import math,os,re
from make import *
O=os.path.join(H,'blotter').replace('\\','/')
R=lambda c:f'<rect width="512" height="512" fill="{c}"/>'
C=lambda x,y,r,c,ex='':f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}" {ex}/>'
def perf(n,r=3.3,m=None,ink='#1b1020',a=.62,hi=.5):
    T=512/n;m=m or round(T/12.8);dk=lt=''
    ln=''.join(f'<path d="M{k*T:.1f} 0V512M0 {k*T:.1f}H512" stroke="{ink}" stroke-opacity=".13" stroke-width="2"/>' for k in range(1,n))
    for k in range(1,n):
        for j in range(n*m):
            p=(j+.5)*T/m
            for x,y in((k*T,p),(p,k*T)):
                dk+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}"/>';lt+=f'<circle cx="{x+1:.1f}" cy="{y+1.3:.1f}" r="{r}"/>'
    return f'{ln}<g fill="#fff" opacity="{hi}">{lt}</g><g fill="{ink}" opacity="{a}">{dk}</g>'
GRAIN='<filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .12  0 0 0 0 .1  0 0 0 1.1 -.5"/></filter><rect width="512" height="512" filter="url(#gr)" opacity=".28"/>'
def dense(q,st=4):
    o=[]
    for i in range(len(q)):
        a,b=q[i],q[(i+1)%len(q)];n=max(1,int(math.dist(a,b)/st));o+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(n)]
    return o
B={}
# A bicycle ride home
def bike():
    ink='#2b1d33';s=f'fill="none" stroke="{ink}" stroke-linecap="round" stroke-linejoin="round"'
    o=R('#efe0bd')+C(256,214,158,'#e9a23b')+C(256,214,118,'#e2803a')+C(256,214,78,'#cf5a3c')
    o+='<path d="M0 352L70 268L120 318L196 232L262 322L330 256L396 330L450 282L512 340V512H0Z" fill="#6d8f8a"/><path d="M0 398Q130 352 256 382T512 372V512H0Z" fill="#3f6466"/>'
    o+=''.join(poly([(x,440),(x+32,440),(x+32,456),(x,456)],('#efe0bd',ink)[i%2])+poly([(x,456),(x+32,456),(x+32,472),(x,472)],('#efe0bd',ink)[(i+1)%2]) for i,x in enumerate(range(0,512,32)))
    for x in(146,366):
        o+=f'<circle cx="{x}" cy="372" r="66" {s} stroke-width="11"/>'+''.join(f'<path d="M{x} 372L{x+62*math.cos(k*math.pi/4+.2):.1f} {372+62*math.sin(k*math.pi/4+.2):.1f}" {s} stroke-width="3"/>' for k in range(8))+C(x,372,9,ink)
    o+=f'<path d="M146 372L204 286L322 286L246 372ZM246 372L196 268M366 372L316 250L352 236M172 266L222 266" {s} stroke-width="12"/><circle cx="246" cy="372" r="17" fill="#cf5a3c" stroke="{ink}" stroke-width="8"/>'
    body=[[(x*math.cos(.16)-y*math.sin(.16),x*math.sin(.16)+y*math.cos(.16)) for x,y in q] for q in pawn()]
    return o+shape(at(body,202,262,.72),ink)+f'<path d="M232 162Q276 226 334 244" {s} stroke-width="13"/>'
B['A-bicycle']=('Bicycle ride',bike,4)
# B rye and one dark grain
def rye():
    o=R('#23392f');g='';
    for m in(-1,1):
        pts=bez((256,452),(256+m*120,440),(256+m*196,330),(256+m*150,112),22)
        o+=f'<path d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'" fill="none" stroke="#d9ad55" stroke-width="7" stroke-linecap="round"/>'
        for i in range(7,23):
            x,y=pts[i];px,py=pts[i-1];a=math.degrees(math.atan2(y-py,x-px))
            for sd in(-1,1):
                dark=m==1 and i==14 and sd==1
                t=a+sd*28
                G=f'<g transform="translate({x:.1f} {y:.1f}) rotate({t:.1f})"><path d="M20 0L74 {-sd*9}" stroke="#d9ad55" stroke-width="2.4" stroke-linecap="round"/>'+(f'<path d="M0 0C14 -16 48 -15 66 -4C48 9 14 12 0 0Z" fill="#7a4a8c"/>' if dark else '<path d="M0 0C9 -12 28 -11 38 0C28 11 9 12 0 0Z" fill="#eac876" stroke="#23392f" stroke-width="2"/>')+'</g>'
                if dark:last=G
                else:g+=G
    return o+g+last+shape(at(pawn(),256,408,.96),'#f3e6c6')
B['B-rye']=('Rye',rye,4)
# C the board breathes, the perforation does not
def warp():
    f=lambda x,y:(x+15*math.sin(y/54+.6)+7*math.sin(x/70+y/90),y+15*math.sin(x/58+1.2)+6*math.sin(y/66))
    o=R('#ecdcc0')
    for i in range(-1,9):
        for j in range(-1,9):
            if (i+j)%2:o+=poly([f(*p) for p in dense([(i*64,j*64),(i*64+64,j*64),(i*64+64,j*64+64),(i*64,j*64+64)],8)],'#4d7a72')
    return o+shape(at(pawn(),256,440,1.2),'#2a1b30')
B['C-breathing']=('Breathing board',warp,8)
# D 25 tabs, 25 pawns
def rep():
    T=512/5;o=''
    for i in range(5):
        for j in range(5):
            odd=(i,j)==(3,1);bg=('#f0e2c4','#c9583d')[(i+j)%2];fg=('#c9583d','#f0e2c4')[(i+j)%2]
            if odd:bg,fg='#e9a93a','#3a2150'
            o+=f'<rect x="{i*T:.1f}" y="{j*T:.1f}" width="{T+.5:.1f}" height="{T+.5:.1f}" fill="{bg}"/>'
            p=at(pawn(),0,0,.235);p=[[(x*(-1 if odd else 1),y*(-1 if odd else 1)) for x,y in q] for q in p]
            o+=shape(at(p,(i+.5)*T,(j+.5)*T+(-36 if odd else 36)),fg)
    return o
B['D-25']=('Twenty-five',rep,5)
# E echoes
def echo():
    p=at(pawn(),256,420,.98);cs=['#2f2146','#5b3357','#a24a4c','#d9793f','#ebb04f','#f1dfb4']
    o=R(cs[0])
    k=0
    for w in range(520,0,-40):
        o+=shape(p,cs[k%6],f'stroke="{cs[k%6]}" stroke-width="{w}" stroke-linejoin="round"');k+=1
    return o+shape(p,'#1f1530')
B['E-echo']=('Echo',echo,4)
# F the reflection
def lake():
    hz=300;o=R('#f0cfa0')+f'<rect width="512" height="150" fill="#e9b98d"/>'+C(352,190,66,'#f8ecd0')
    o+=f'<path d="M0 {hz}V236L84 170L150 232L214 186L300 {hz-30}L392 226L512 {hz-52}V{hz}Z" fill="#8d6a83"/><rect y="{hz}" width="512" height="{512-hz}" fill="#3f4a6b"/>'
    for k in range(7):
        y=hz+16+k*28;w=74+14*math.sin(k*2.1)-k*4;x=352+13*math.sin(k*1.7);o+=f'<rect x="{x-w/2:.1f}" y="{y}" width="{w:.1f}" height="{7+k*.8:.1f}" rx="5" fill="#f3d9a8"/>'
    up=at(pawn(),188,hz+8,.82);dn=[]
    for q in up:dn.append([(x+(4+(hz+8-y)*.085)*math.sin((hz+8-y)/12.5),2*(hz+8)-y-(hz+8-y)*.1) for x,y in dense(q,2)])
    return o+shape(dn,'#2b2f55')+shape(up,'#1e1a35')
B['F-lake']=('Lake',lake,4)
# G sun
def sun():
    o=R('#2d4a63');r=lambda n,a,b,ph,c:''.join(shape([[(256+rr*math.cos(t+w),250+rr*math.sin(t+w)) for rr,w in
        [(a+(b-a)*k/14,-.15*(1-k/14)+.12*math.sin(k/14*6.3)) for k in range(15)]+[(a+(b-a)*k/14,.15*(1-k/14)+.12*math.sin(k/14*6.3)) for k in range(14,-1,-1)]]],c) for t in[2*math.pi*i/n+ph for i in range(n)])
    o+=r(12,120,236,math.pi/12,'#d4683f')+r(12,120,214,0,'#efbf5a')+C(256,250,138,'#efbf5a')+C(256,250,122,'#f6e7c3')
    return o+shape(at(pawn(),256,342,.62),'#2d4a63')
B['G-sun']=('Sun',sun,4)
# H just the sheet: 64 tabs, a pawn made of ink that is one shade away
def quiet():
    T=64;g=lambda a,b:''.join(f'<rect x="{i*T}" y="{j*T}" width="64.5" height="64.5" fill="{(a,b)[(i+j)%2]}"/>' for i in range(8) for j in range(8))
    return f'<clipPath id="q"><path d="{D(at(pawn(),256,446,1.28))}"/></clipPath>{g("#efe2c6","#7d9a86")}<g clip-path="url(#q)">{g("#e2a65a","#8c4a55")}</g>'
B['H-sheet']=('The sheet',quiet,8)
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    cells=''
    for k,(name,f,n) in B.items():
        s=f()+GRAIN+(perf(n) if n<8 else perf(n,2.7,6))
        open(f'{O}/{k}.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{s}</svg>')
        im=lambda c:f'<img class="{c}" alt="" src="{O}/{k}.png">'
        cells+=f'<figure>{im("b")}<div>{im("m")}{im("s")}</div><figcaption>{k[0]} · {name}</figcaption></figure>'
    css=re.search(r"css='''(.*?)'''",open(f'{H}/make.py',encoding='utf8').read(),re.S)[1]
    open(f'{O}/sheet.html','w',encoding='utf8').write(f'<!doctype html><meta charset="utf8"><style>{css}</style><main>{cells}</main>')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':512,'height':512})
        for k in B:g.goto(f'file:///{O}/{k}.svg');g.screenshot(path=f'{O}/{k}.png')
        b.close()
