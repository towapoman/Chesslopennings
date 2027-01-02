# Logo prototypes, round 2. Writes one SVG + PNG per idea and sheet.html. Nothing here is used by the app.
import math,os,re
H=os.path.dirname(os.path.abspath(__file__))
def P(pts):return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
def poly(pts,fill,ex=''):return f'<path d="{P(pts)}" fill="{fill}" {ex}/>'
def bez(a,b,c,d,n=24):
    return [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in(0,1)) for t in[k/n for k in range(n+1)]]
def rrect(x0,y0,x1,y1,r):
    o=[]
    for cx,cy,a in((x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)):
        o+=[(cx+r*math.cos(math.radians(a+k*15)),cy+r*math.sin(math.radians(a+k*15))) for k in range(7)]
    return o
def circ(x,y,r,n=60):return [(x+r*math.cos(2*math.pi*k/n),y+r*math.sin(2*math.pi*k/n)) for k in range(n)]
# pawn parts: centre x=0, foot y=0, 300 high
def pawn(base=True):
    l=bez((-31,-165),(-31,-105),(-52,-66),(-80,-30))
    if not base:l=bez((-34,-165),(-34,-105),(-50,-50),(-76,0))
    p=[circ(0,-236,64),rrect(-66,-184,66,-154,15),l+[(-x,y) for x,y in l[::-1]]]
    if base:p.append(rrect(-100,-42,100,0,18))
    return p
def at(parts,x,y,s=1):return [[(x+s*a,y+s*b) for a,b in q] for q in parts]
def D(parts):  # one path; same winding everywhere so overlaps stay filled
    o=''
    for q in parts:
        A=sum(q[i][0]*q[(i+1)%len(q)][1]-q[(i+1)%len(q)][0]*q[i][1] for i in range(len(q)))
        o+=P(q if A>0 else q[::-1])
    return o
def shape(parts,fill,ex=''):return f'<path d="{D(parts)}" fill="{fill}" {ex}/>'
def hull(pts):
    pts=sorted(set(pts))
    def half(ps):
        h=[]
        for p in ps:
            while len(h)>1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(p[0]-h[-2][0])<=0:h.pop()
            h.append(p)
        return h[:-1]
    return half(pts)+half(pts[::-1])
def lin(i,stops,x1=0,y1=0,x2=0,y2=1,ex=''):
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" {ex}>'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in stops)+'</linearGradient>'
def rad(i,stops,cx,cy,r):
    return f'<radialGradient id="{i}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{r}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o,c,a in stops)+'</radialGradient>'
def blur(i,s):return f'<filter id="{i}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{s}"/></filter>'
L={}

# 1 · doorway: the light on the floor is the real projection of the pawn opening
def door():
    cx,fy,hz,Z=212,322,218,500
    pr=lambda X,d:(256+(X-256)/(1-d/Z),hz+(fy-hz)/(1-d/Z))
    op=at(pawn(False),cx,fy,.86)
    lit=[]
    for q in op:
        o=[]
        for i in range(len(q)):
            a,b=q[i],q[(i+1)%len(q)]
            for k in range(6):
                x=a[0]+(b[0]-a[0])*k/6;h=fy-(a[1]+(b[1]-a[1])*k/6)
                o.append(pr(x+h*.40,min(h*1.18,Z*.8)))
        lit.append(o)
    T=54;til=lambda a,b:''.join(poly([pr(x,d),pr(x+T,d),pr(x+T,min(d+T,Z*.8)),pr(x,min(d+T,Z*.8))],(a,b)[(i+j)%2]) for i,x in enumerate(range(212-27-T*12,900,T)) for j,d in enumerate(range(0,400,T)) if d<Z*.8-1)
    slabs=''
    for r,y in enumerate(range(-20,fy,68)):
        for x in range(-150+(r%2)*75,512,150):
            slabs+=f'<rect x="{x+1.5}" y="{y+1.5}" width="147" height="65" rx="3" fill="#fff" opacity="{(.05,.085,.03,.07)[(x//75+r*3)%4]}"/>'
    beam=hull([p for q in op for p in q]+[p for q in lit for p in q])
    return ('<defs>'+rad('w1',[(0,'#2c5a44',1),(.45,'#16362a',1),(1,'#07130f',1)],cx,190,360)+lin('o1',[(0,'#fffbe6',1),(.6,'#ffe9a3',1),(1,'#ffc95c',1)])
      +lin('b1',[(0,'#ffe9a6',.55),(1,'#ffd98a',.0)],cx,150,430,500,'gradientUnits="userSpaceOnUse"')+blur('g1',22)+blur('s1',5)+blur('t1',2.2)
      +f'<clipPath id="c1"><rect y="{fy}" width="512" height="{512-fy}"/></clipPath><mask id="m1"><path d="{D(lit)}" fill="#fff" filter="url(#t1)"/></mask><clipPath id="p1"><path d="{D(op)}"/></clipPath>'
      +lin('v1',[(0,'#04100b',0),(1,'#04100b',.75)])+'</defs>'
      f'<rect width="512" height="512" fill="url(#w1)"/>{slabs}'
      f'<g clip-path="url(#c1)">{til("#1d3a2d","#0c1f17")}<rect y="{fy}" width="512" height="{512-fy}" fill="url(#v1)"/><g mask="url(#m1)">{til("#fff0bd","#6fae4a")}</g></g>'
      +shape(op,'#ffc44d','filter="url(#g1)" opacity=".85"')+poly(beam,'url(#b1)','filter="url(#s1)"')
      +shape(op,'#c9812b')+f'<g clip-path="url(#p1)">{shape(at(pawn(False),cx+9,fy+2,.86),"url(#o1)")}</g>')
L['1-puerta']=('La puerta',door())

# 2 · pawn hidden in the board
def hidden():
    n=6;s=512/n;g=lambda a,b:''.join(f'<rect x="{i*s:.2f}" y="{j*s:.2f}" width="{s+.4:.2f}" height="{s+.4:.2f}" fill="{(a,b)[(i+j)%2]}"/>' for i in range(n) for j in range(n))
    return f'<defs><clipPath id="c2"><path d="{D(at(pawn(),256,458,1.36))}"/></clipPath></defs>{g("#fff6e0","#17131f")}<g clip-path="url(#c2)">{g("#ff3d7f","#ffd02e")}</g>'
L['2-escondido']=('El peón escondido',hidden())

# 3 · sunset blotter
def sunset():
    x0,y0,x1,y1=44,44,468,468;t=86
    holes=''.join(f'<circle cx="{a}" cy="{b}" r="9"/>' for k in range(17) for a,b in((x0+k*26.5,y0),(x0+k*26.5,y1),(x0,y0+k*26.5),(x1,y0+k*26.5)))
    cut=''.join(f'<circle cx="{a}" cy="{b}" r="9"/>' for k in range(4) for a,b in((x1-t+k*26.5,y1-t+6),(x1-t+6,y1-t+k*26.5)))
    hz=318;fl=''
    ds=[0,14,34,64,108,170]
    for j in range(5):
        for i in range(-9,9):
            f=lambda i,d:256+i*(26+d*.62)
            a,b=ds[j],ds[j+1];fl+=poly([(f(i,a),hz+a),(f(i+1,a),hz+a),(f(i+1,b),hz+b),(f(i,b),hz+b)],('#2de0c8','#2a15a8')[(i+j)%2])
    cuts=''.join(f'<rect x="80" y="{y}" width="352" height="{h}" fill="#ff2f86"/>' for y,h in((222,5),(247,8),(274,11),(302,14)))
    art=f'<rect width="512" height="512" fill="#ff2f86"/><circle cx="256" cy="206" r="142" fill="#ffd21f"/>{cuts}{fl}'+shape(at(pawn(),244,428,1.1),'#190a26')
    return (f'<defs><mask id="m3"><rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#fff"/><g>{holes}</g><rect x="{x1-t+6}" y="{y1-t+6}" width="140" height="140"/>{cut}</mask>'
      f'<mask id="n3"><rect x="{x1-t+6}" y="{y1-t+6}" width="{t-6}" height="{t-6}" fill="#fff"/>{holes}{cut}</mask></defs><rect width="512" height="512" fill="#fff3d6"/>'
      f'<g mask="url(#m3)">{art}</g><g transform="translate(14 12) rotate(14 428 428)"><g mask="url(#n3)">{art}</g></g>')
L['3-atardecer']=('Atardecer',sunset())

# 4 · one square of the board is a door
def square():
    s=512/3;b=''.join(f'<rect x="{i*s:.1f}" y="{j*s:.1f}" width="{s+.5:.1f}" height="{s+.5:.1f}" fill="{("#e9dcc0","#33473d")[(i+j)%2]}"/>' for i in range(3) for j in range(3))
    a,c=s,2*s
    return ('<defs>'+lin('d4',[(0,'#a8482c',1),(1,'#d9694a',1)],0,0,1,0)+lin('l4',[(0,'#ffcf4a',.95),(1,'#ffcf4a',0)],a,c,300,512,'gradientUnits="userSpaceOnUse"')+blur('g4',9)+'</defs>'
      f'{b}{poly([(a,c),(c,c),(c+60,530),(a+50,530)],"url(#l4)")}<rect x="{a}" y="{a}" width="{s}" height="{s}" fill="#ffcf4a"/>'
      +shape(at(pawn(),268,c,.46),'#1d2a24')+poly([(a,a),(a,c),(a-96,c+52),(a-96,a-52)],'#000','opacity=".28" filter="url(#g4)" transform="translate(-10 12)"')
      +poly([(a,a),(a,c),(a-96,c+52),(a-96,a-52)],'url(#d4)')+poly([(a-18,a+16),(a-18,c-16),(a-78,c+14),(a-78,a-14)],'none','stroke="#7d321d" stroke-width="7" stroke-linejoin="round"')+f'<circle cx="{a-84}" cy="262" r="8" fill="#ffe08a"/>')
L['4-casilla']=('La casilla que se abre',square())

# 5 · opening tree growing out of a pawn
def tree():
    st='fill="none" stroke-linecap="round" stroke-linejoin="round"'
    g=[('M256 300C256 250 150 262 128 188',(128,176)),('M256 300C256 250 362 262 384 188',(384,176)),('M256 312C220 300 120 330 72 282',(66,274)),('M256 312C292 300 392 330 440 282',(446,274)),('M256 210C250 160 196 150 190 92',(190,84))]
    o='<rect width="512" height="512" fill="#f3e7cb"/>'
    for d,_ in g:o+=f'<path d="{d}" {st} stroke="#2f5d47" stroke-width="20"/>'
    o+=f'<path d="M256 330L256 226C256 160 318 160 322 92" {st} stroke="#e0572f" stroke-width="26"/>'
    for _,(x,y) in g:o+=f'<circle cx="{x}" cy="{y}" r="27" fill="#2f5d47"/>'
    return o+'<circle cx="322" cy="84" r="38" fill="#e0572f"/>'+shape(at(pawn(),256,482,.72),'#1c2c24')
L['5-arbol']=('El árbol',tree())

# 6 · first move: pawn jumps two squares
def move():
    s=512/3;b=''.join(f'<rect x="{(i-.0)*s:.1f}" y="{j*s:.1f}" width="{s+.5:.1f}" height="{s+.5:.1f}" fill="{("#f0d9b0","#b5482f")[(i+j)%2]}"/>' for i in range(3) for j in range(3))
    o=b
    for k in range(4,0,-1):o+=shape(at(pawn(),256,300+k*52,.86),('#d98d62','#e3a67c','#edc199','#f6dcb9')[4-k])
    return o+shape(at(pawn(),256,300,.86),'#2a1512','stroke="#2a1512" stroke-width="22" stroke-linejoin="round"')+shape(at(pawn(),256,300,.86),'#fffaf0')
L['6-salida']=('La primera jugada',move())

# 7 · today's logo (gold, crooked crown, tears) as a pawn
def king():
    rays=''
    cs=['#ff2e93','#ffb21c','#8be01f','#ffb21c']
    for k in range(24):
        a,b=[math.radians(k*15+q-4) for q in(0,15)];rays+=poly([(256,270),(256+520*math.cos(a),270+520*math.sin(a)),(256+520*math.cos(b),270+520*math.sin(b))],cs[k%4])
    ink='#3a1a06';w=f'stroke="{ink}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"'
    body='M196 420C196 470 170 500 150 540L362 540C342 500 316 470 316 420Z'
    eye=lambda x:f'<ellipse cx="{x}" cy="272" rx="35" ry="38" fill="#fffdf3" stroke="{ink}" stroke-width="11"/><circle cx="{x}" cy="274" r="13" fill="{ink}"/>'
    tear=lambda x,d:f'<path d="M{x-15} 310C{x-19} 345 {x-17} 380 {x-17+d} 398A17 17 0 0 0 {x+17+d} 398C{x+17} 380 {x+17} 345 {x+15} 310Z" fill="#35b6ff" stroke="{ink}" stroke-width="8" stroke-linejoin="round"/>'
    return ('<defs>'+rad('h7',[(0,'#fff0a0',1),(.45,'#ffc928',1),(1,'#d98a08',1)],215,225,260)+'</defs>'+rays+f'<path d="{body}" fill="url(#h7)" {w}/>'
      f'<rect x="132" y="398" width="248" height="50" rx="25" fill="url(#h7)" {w}/><circle cx="256" cy="280" r="138" fill="url(#h7)" {w}/>'
      +tear(196,-3)+tear(316,3)+eye(200)+eye(312)
      +f'<path d="M160 222Q186 200 222 214M352 222Q326 200 290 214" fill="none" {w}/><path d="M226 366Q256 342 286 366" fill="none" {w}/>'
      f'<g transform="rotate(-13 250 150)"><path d="M142 172L122 58L188 106L250 28L312 106L378 58L358 172Q250 200 142 172Z" fill="#ffd940" {w}/><circle cx="250" cy="138" r="15" fill="#ff2e93" stroke="{ink}" stroke-width="7"/><circle cx="190" cy="142" r="10" fill="#35b6ff" stroke="{ink}" stroke-width="6"/><circle cx="310" cy="142" r="10" fill="#8be01f" stroke="{ink}" stroke-width="6"/></g>')
L['7-rey-lloron']=('El de ahora, en peón',king())

# 8 · the pawn's shadow is a queen
def queen():
    l=bez((-30,-262),(-30,-170),(-50,-90),(-84,-34))
    q=[rrect(-104,-44,104,0,18),l+[(-x,y) for x,y in l[::-1]],rrect(-62,-284,62,-256,13),
       [(-52,-280),(-88,-382),(-46,-336),(-30,-402),(0,-344),(30,-402),(46,-336),(88,-382),(52,-280)],circ(-88,-388,13),circ(-30,-410,13),circ(30,-410,13),circ(88,-388,13)]
    fy=404
    return ('<defs>'+lin('w8',[(0,'#f7b05b',1),(1,'#ee7f45',1)],1,0,0,1)+lin('p8',[(0,'#fffaf0',1),(.5,'#fff1d8',1),(.52,'#e2b99a',1),(1,'#d7a587',1)],1,0,0,0)+'</defs>'
      f'<rect width="512" height="512" fill="url(#w8)"/><rect y="{fy}" width="512" height="{512-fy}" fill="#c65a34"/>'
      +poly([(96,452),(214,452),(416,fy),(236,fy)],'#54233a')+shape(at(q,326,fy+1,.88),'#54233a')
      +shape(at(pawn(),152,462,.76),'#fff1d8')
      +f'<clipPath id="c8"><path d="{D(at(pawn(),152,462,.76))}"/></clipPath>'+f'<g clip-path="url(#c8)">{shape(at(pawn(),188,462,.76),"#e0b092")}</g>')
L['8-sombra']=('La sombra de dama',queen())

if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    cells=''
    for k,(name,s) in L.items():
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{s}</svg>'
        open(f'{H}/{k}.svg','w',encoding='utf8').write(svg)
        im=lambda c:f'<img class="{c}" alt="" src="{k}.svg">'
        cells+=f'<figure>{im("b")}<div>{im("m")}{im("s")}</div><figcaption>{k[0]} · {name}</figcaption></figure>'
    css='''body{margin:0;font:600 15px var(--font-sans,system-ui);color:var(--foreground,#ddd)}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:26px 20px}
figure{margin:0;display:grid;grid-template-columns:1fr 60px;gap:8px 12px}img{display:block;border-radius:23%}.b{width:100%}.m{width:60px;margin-bottom:12px}.s{width:30px}figcaption{grid-column:1/-1}'''
    html=f'<!doctype html><meta charset="utf8"><style>{css}</style><main>{cells}</main>'
    open(f'{H}/sheet.html','w',encoding='utf8').write(html)
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':512,'height':512})
        for k in L:
            g.goto('file:///'+f'{H}/{k}.svg'.replace('\\','/'));g.screenshot(path=f'{H}/{k}.png')
        g.set_viewport_size({'width':1240,'height':560});g.goto('file:///'+f'{H}/sheet.html'.replace('\\','/'))
        g.add_style_tag(content='body{background:#22201d;padding:20px}');g.screenshot(path=f'{H}/sheet.png',full_page=True);b.close()
    inl=re.sub(r'src="([^"]+)\.svg"',lambda m:f'src="{H}/{m[1]}.png"'.replace('\\','/'),html)
    open(f'{H}/sheet-inline.html','w',encoding='utf8').write(inl)
