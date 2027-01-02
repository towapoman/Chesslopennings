# Second set of pictures for the blotter sheet. Printed on paper by: python make_paper.py 2
import math
from make import *
from make_blotter import R,C,dense
B={}
KN=['M22 10C32.5 11 38.5 18 38 39L15 39C15 30 25 32.5 23 18Z','M24 18C24.38 20.91 18.45 25.37 16 27C13 29 13.18 31.34 11 31C9.958 30.06 12.41 27.96 11 28C10 28 11.19 29.23 10 30C9 30 5.997 31 6 26C6 24 12 14 12 14C12 14 13.89 12.1 14 10.5C13.27 9.506 13.5 8.5 13.5 7.5C14.5 6.5 16.5 10 16.5 10L18.5 10C18.5 10 19.28 8.008 21 7C22 7 22 10 22 10Z']
def queen(x,y,s,c):
    l=bez((-30,-262),(-30,-170),(-50,-90),(-84,-34))
    q=[rrect(-104,-44,104,0,18),l+[(-a,b) for a,b in l[::-1]],rrect(-62,-284,62,-256,13),[(-52,-280),(-88,-382),(-46,-336),(-30,-402),(0,-344),(30,-402),(46,-336),(88,-382),(52,-280)],circ(-88,-388,13),circ(-30,-410,13),circ(30,-410,13),circ(88,-388,13)]
    return shape(at(q,x,y,s),c)
def floor(hz,a,b,vx=256,w=30,sp=.62):
    o='';ds=[0,12,30,58,100,165,260]
    for j in range(6):
        for i in range(-12,12):
            f=lambda i,d:vx+i*(w+d*sp)
            o+=poly([(f(i,ds[j]),hz+ds[j]),(f(i+1,ds[j]),hz+ds[j]),(f(i+1,ds[j+1]),hz+ds[j+1]),(f(i,ds[j+1]),hz+ds[j+1])],(a,b)[(i+j)%2])
    return o
def mane():
    o=R('#f0e2c3')+C(196,226,168,'#e9b44c')
    for i,c in enumerate(['#7b3b52','#c9543f','#e58a3c','#efc25a','#5f9486','#2f5f6e','#2a3354']):
        y=70+i*33;o+=f'<path d="M{262+i*5} {y+14}C320 {y-60} 350 {y+120} 430 {y+34}S500 {y-10} 560 {y+40}" fill="none" stroke="{c}" stroke-width="35"/>'
    k='#231c33'
    return o+f'<g transform="translate(22 28) scale(10.4)">'+''.join(f'<path d="{d}" fill="{k}" stroke="{k}" stroke-width="1.2" stroke-linejoin="round"/>' for d in KN)+f'<rect x="11.5" y="37" width="29.5" height="5" rx="1.8" fill="{k}"/><circle cx="14.6" cy="16.6" r="1.05" fill="#f0e2c3"/></g>'
B['A-mane']=('Knight',mane,4)
def rabbit():
    o=R('#5a7f86')+C(256,214,178,'#f0d08a')
    o+=f'<clipPath id="hl"><path d="M0 420Q256 300 512 420V512H0Z"/></clipPath><g clip-path="url(#hl)">{floor(340,"#efe2c4","#8f3f45",256,34,.7)}</g>'
    w='#f7efdc';ear=lambda m,rot:f'<g transform="translate({256+m*26} 190) rotate({rot})"><path d="M-17 0C-42 -60 -30 -140 0 -152C30 -140 42 -60 17 0Z" fill="{w}"/><path d="M-7 -20C-20 -66 -14 -112 0 -122C14 -112 20 -66 7 -20Z" fill="#d98a80"/></g>'
    o+='<ellipse cx="256" cy="442" rx="150" ry="30" fill="#2c1c2c"/>'+ear(-1,-10)
    o+=f'<g transform="translate(284 190) rotate(16)"><path d="M-17 0C-42 -50 -34 -84 -14 -92C20 -104 66 -84 78 -52C50 -58 28 -40 17 0Z" fill="{w}"/><path d="M-12 -84C16 -96 60 -80 74 -54C50 -72 18 -72 -12 -84Z" fill="#d98a80"/></g>'
    return o+shape(at(pawn(),256,446,.94),w)+C(236,218,7,'#8f3f45')+C(276,218,7,'#8f3f45')+'<path d="M250 238L262 238L256 245Z" fill="#d98a80"/>'
B['B-rabbit']=('White rabbit',rabbit,4)
def lucy():
    o=R('#252a52')+'<path d="M0 512V392Q130 330 256 360T512 330V512Z" fill="#3d3f73"/><path d="M0 512V446Q150 400 300 428T512 410V512Z" fill="#6a4f80"/>'
    def dia(x,y,s,c,c2):return poly([(x-s,y-s*.35),(x-s*.55,y-s*.85),(x+s*.55,y-s*.85),(x+s,y-s*.35),(x,y+s)],c)+poly([(x-s*.36,y-s*.35),(x+s*.36,y-s*.35),(x,y+s)],c2)+f'<path d="M{x-s} {y-s*.35}H{x+s}" stroke="{c2}" stroke-width="{s*.1:.1f}"/>'
    for x,y,s in[(82,92,34),(430,84,40),(66,246,20),(446,236,26),(160,170,15),(356,176,14),(334,58,16),(176,48,20),(108,340,14),(410,336,16),(256,40,12)]:o+=dia(x,y,s,'#9fd0cf','#e9f0dc')
    return o+queen(256,464,.86,'#f0c667')
B['C-diamonds']=('Queen in the sky',lucy,4)
def grin():
    o=R('#1f3440')+''.join(C(x,y,r,'#e9dfb8') for x,y,r in[(70,80,4),(150,46,3),(330,70,3),(440,110,5),(396,40,3),(96,300,3),(452,300,4),(250,96,3)])
    d='M84 150Q256 262 428 150Q398 344 256 344T84 150Z'
    o+=f'<path d="{d}" fill="#f2d88f" stroke="#f2d88f" stroke-width="30" stroke-linejoin="round"/><clipPath id="gn"><path d="{d}"/></clipPath><g clip-path="url(#gn)">'
    f=lambda i,t:(84+i*43,150+0+ (1-((i-4)/4)**2)*56+t*(1-((i-4)/4)**2)*138)
    for i in range(8):
        for j in range(3):
            a,b=j/3,(j+1)/3;P4=[f(i+k/6,a) for k in range(7)]+[f(i+k/6,b) for k in range(6,-1,-1)];o+=poly(P4,('#fff6df','#1f3440')[(i+j)%2])
    return o+'</g><path d="M0 512V452Q256 404 512 452V512Z" fill="#101d26"/>'+shape(at(pawn(),256,452,.22),'#101d26')
B['D-grin']=('Grin',grin,4)
def mol():
    r3=3**.5;h=r3/2
    a=dict(C3a=(-h,-.5),C3=(0,-1),C4=(h,-.5),C5=(h,.5),C10=(0,1),C11=(-h,.5),A1=(-r3,1),A2=(-r3-h,.5),A3=(-r3-h,-.5),C7a=(-r3,-1),N1=(-1.41,-1.96),C2=(-.33,-1.96),N6=(r3,1),C7=(r3,2),C8=(h,2.5),C9=(0,2),Me=(r3+h,.5),CO=(h,3.5),O=(0,4),N=(r3,4),e1=(r3,5),e2=(r3+h,5.5),e3=(r3+h,3.5),e4=(r3*2,4))
    E='C3a-C3 C3-C4 C4-C5 C5-C10 C10-C11 C11-C3a C11-A1 A1-A2 A2-A3 A3-C7a C7a-C3a C7a-N1 N1-C2 C2-C3 C5-N6 N6-C7 C7-C8 C8-C9 C9-C10 N6-Me C8-CO CO-O CO-N N-e1 e1-e2 N-e3 e3-e4'.split()
    t=0;rot=lambda p:(p[0]*math.cos(t)+p[1]*math.sin(t),-p[0]*math.sin(t)+p[1]*math.cos(t))
    q={k:rot(v) for k,v in a.items()};xs=[v[0] for v in q.values()];ys=[v[1] for v in q.values()];s=424/max(max(xs)-min(xs),max(ys)-min(ys))
    mx,my=(max(xs)+min(xs))/2,(max(ys)+min(ys))/2;q={k:(256+(x-mx)*s,256-(y-my)*s) for k,(x,y) in q.items()}
    o=''.join(f'<rect x="{i*128}" y="{j*128}" width="128.5" height="128.5" fill="{("#f0e3c6","#e3d0a8")[(i+j)%2]}"/>' for i in range(4) for j in range(4));l=lambda u,v,w,c:f'<path d="M{u[0]:.1f} {u[1]:.1f}L{v[0]:.1f} {v[1]:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
    for e in E:
        u,v=e.split('-');o+=l(q[u],q[v],13,'#2f5d50')
    for e in 'C9-C10 CO-O C2-C3 C3a-C11 A1-A2 A3-C7a'.split():
        u,v=(q[z] for z in e.split('-'));o+=l(u,v,24,'#2f5d50')+l(u,v,7,'#f0e3c6')
    for k,(x,y) in q.items():
        het=k in('N1','N6','N','O');o+=C(x,y,23 if het else 15,'#d2583a' if het else '#2f5d50')
    return o
B['E-tree']=('Opening tree',mol,4)
def clock():
    o=R('#c9a24e')+''.join(poly([(256,250),(256+500*math.cos(a),250+500*math.sin(a)),(256+500*math.cos(a+.131),250+500*math.sin(a+.131))],'#d9b665') for a in[k*math.pi/12 for k in range(24)])
    k='#2b2233';o+=f'<rect x="112" y="118" width="70" height="60" rx="12" fill="#b8483a"/><rect x="330" y="142" width="70" height="40" rx="12" fill="#b8483a"/><rect x="40" y="164" width="432" height="236" rx="34" fill="{k}"/><rect x="70" y="392" width="70" height="26" rx="8" fill="{k}"/><rect x="372" y="392" width="70" height="26" rx="8" fill="{k}"/>'
    def face(x,h,m,c):
        s=C(x,282,92,c)
        for i in range(12):
            a=i*math.pi/6;r=70 if i%3 else 64;s+=f'<path d="M{x+r*math.sin(a):.1f} {282-r*math.cos(a):.1f}L{x+80*math.sin(a):.1f} {282-80*math.cos(a):.1f}" stroke="{k}" stroke-width="{5 if i%3 else 9}"/>'
        for a,L,w,cc in((h,42,13,k),(m,68,7,'#b8483a')):
            a=math.radians(a);s+=f'<path d="M{x} 282L{x+L*math.sin(a):.1f} {282-L*math.cos(a):.1f}" stroke="{cc}" stroke-width="{w}" stroke-linecap="round"/>'
        return s+C(x,282,9,k)
    return o+face(150,130,120,'#f4e8cc')+face(362,130,120,'#8fb3a6')
B['F-clock']=('Clock',clock,4)
def flower():
    o=R('#33284a');rt=lambda s,a:f'<g transform="rotate({a} 256 256)">{s}</g>'
    for n,y,s,c,off in((16,18,.62,'#5b3f6e',11.25),(8,34,.66,'#d06a45',0),(8,70,.50,'#edbb58',22.5)):
        p=[[(256+s*u,y-s*v*-1+s*300) for u,v in q] for q in pawn()]
        o+=''.join(rt(shape(p,c,'stroke="#33284a" stroke-width="5"'),360/n*i+off) for i in range(n))
    o+=C(256,256,74,'#33284a')
    for j,(r0,r1) in enumerate(((0,22),(22,44),(44,66))):
        for i in range(16):
            a,b=i*math.pi/8,(i+1)*math.pi/8;o+=poly([(256+r0*math.cos(a),256+r0*math.sin(a)),(256+r1*math.cos(a),256+r1*math.sin(a)),(256+r1*math.cos(b),256+r1*math.sin(b)),(256+r0*math.cos(b),256+r0*math.sin(b))],('#f3e4c2','#4f8f88')[(i+j)%2])
    return o
B['G-flower']=('Flower',flower,4)
def doors():
    o=R('#e7a977')+'<rect width="512" height="120" fill="#dd9468"/><path d="M0 330L90 262H190L236 330H330L380 286H470L512 320V360H0Z" fill="#a9584d"/><rect y="330" width="512" height="182" fill="#d9a066"/>'
    o+=f'<clipPath id="pt"><path d="M176 390H336L430 512H60Z"/></clipPath><g clip-path="url(#pt)">{floor(390,"#f2e2bf","#57344f",256,27,.62)}</g>'
    o+='<rect x="160" y="84" width="192" height="312" fill="#57344f"/><rect x="178" y="102" width="156" height="290" fill="#1f2b52"/><clipPath id="dr"><rect x="178" y="102" width="156" height="290"/></clipPath><g clip-path="url(#dr)">'
    for r,c in((150,'#2f4a72'),(116,'#4f8290'),(84,'#8fbca6'),(52,'#f0dc9c')):o+=C(256,300,r,c)
    o+=''.join(C(x,y,r,'#f3e8c8') for x,y,r in((200,130,3.5),(236,118,2.5),(300,136,4),(318,170,2.5),(212,166,2.5)))+shape(at(pawn(),256,392,.5),'#1f2b52')+'</g>'
    return o+poly([(334,102),(334,392),(430,430),(430,70)],'#b8483a')+poly([(350,124),(350,236),(414,232),(414,102)],'none','stroke="#8a3030" stroke-width="7"')+poly([(350,258),(350,376),(414,398),(414,256)],'none','stroke="#8a3030" stroke-width="7"')+C(418,246,7,'#f0c667')
B['H-door']=('Door',doors,4)

# four more lakes
def qparts():
    l=bez((-30,-262),(-30,-170),(-50,-90),(-84,-34))
    return [rrect(-104,-44,104,0,18),l+[(-a,b) for a,b in l[::-1]],rrect(-62,-284,62,-256,13),[(-52,-280),(-88,-382),(-46,-336),(-30,-402),(0,-344),(30,-402),(46,-336),(88,-382),(52,-280)],circ(-88,-388,13),circ(-30,-410,13),circ(30,-410,13),circ(88,-388,13)]
def mirror(parts,y0,c,amp=.085,sq=.9,wl=12.5):
    return shape([[(x+(3+(y0-y)*amp)*math.sin((y0-y)/wl),y0+(y0-y)*sq) for x,y in dense(q,2)] for q in parts],c)
def glint(x,hz,w,c,n=7,step=27,g=0):
    o=''
    for k in range(n):
        ww=w+g*k+14*math.sin(k*2.1);o+=f'<rect x="{x+12*math.sin(k*1.7)-ww/2:.1f}" y="{hz+14+k*step}" width="{ww:.1f}" height="{6+k*.9:.1f}" rx="5" fill="{c}"/>'
    return o
def ridge(pts,hz,c):return f'<path d="M0 {hz}L'+'L'.join(f'{x} {y}' for x,y in pts)+f'L512 {hz}Z" fill="{c}"/>'
def lake_queen():
    hz=276;o=R('#f2c48d')+'<rect width="512" height="96" fill="#e79a6c"/><rect y="96" width="512" height="70" fill="#eeb07a"/>'+C(376,hz,78,'#fbeec9')
    o+=ridge([(0,206),(70,166),(140,222),(206,190),(300,hz)],hz,'#a7617a')+f'<rect y="{hz}" width="512" height="236" fill="#4a4773"/>'+glint(376,hz,120,'#f6d79c',8,27,-9)
    p=at(pawn(),176,hz+8,.74);return o+mirror(at(qparts(),176,hz+8,.55),hz+8,'#2c284f',.022,.98,15)+shape(p,'#231b38')
B['I-lake-queen']=('Lake, queen below',lake_queen,4)
def lake_night():
    hz=300;o=R('#1d2947')+'<rect y="150" width="512" height="150" fill="#2b3c60"/>'+C(364,128,52,'#f1e6c4')+C(364,128,74,'#f1e6c4','opacity=".13"')
    o+=''.join(C(x,y,r,'#e8dfc0') for x,y,r in((60,60,3),(120,120,2.5),(250,46,3),(300,200,2.5),(450,60,3),(468,190,2.5),(40,190,2.5),(420,226,2)))
    o+=ridge([(0,240),(90,196),(170,262),(270,214),(372,268),(450,226),(512,250)],hz,'#3f5c7a')+f'<rect y="{hz}" width="512" height="212" fill="#16203b"/>'+glint(364,hz,66,'#d9d3b4')
    k=lambda c,t:f'<g transform="{t}">'+''.join(f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width="1.2" stroke-linejoin="round"/>' for d in KN)+f'<rect x="11.5" y="37" width="29.5" height="5" rx="1.8" fill="{c}"/></g>'
    y0=hz+8;rf='<defs>'+f'<g id="kr">{k("#33496b",f"translate(18 {y0+42*5.4:.1f}) scale(6.2 -5.4)")}</g>'
    us=''
    for i in range(84):
        y=y0+i*2.5;rf+=f'<clipPath id="k{i}"><rect x="-60" y="{y}" width="640" height="2.9"/></clipPath>'
        us+=f'<g clip-path="url(#k{i})"><use href="#kr" x="{(3+i*.13)*math.sin(i*2.5/12.5):.1f}"/></g>'
    return o+rf+'</defs>'+us+k('#0b1022',f'translate(18 {hz+8-42*6.2:.1f}) scale(6.2)')
B['J-lake-night']=('Lake, night',lake_night,4)
def lake_board():
    hz=290;o=R('#f3d7a2')+''.join(f'<rect y="{y}" width="512" height="{h}" fill="{c}"/>' for y,h,c in((0,70,'#d9705a'),(70,60,'#e58d62'),(130,60,'#eeb077')))+C(256,hz-20,112,'#fff0c4')
    o+=ridge([(0,214),(60,184),(132,250),(180,232),(236,hz)],hz,'#7e4a6b')+ridge([(286,hz),(350,226),(400,246),(462,178),(512,206)],hz,'#7e4a6b')+f'<rect y="{hz}" width="512" height="222" fill="#39406b"/>'
    ds=[0,8,20,37,60,92,136,222]
    for j in range(7):
        for i in range(-14,14):
            if (i+j)%2:continue
            f=lambda i,d:(256+i*(20+d*.42)+ (2+d*.05)*math.sin(d/9+i*.9),hz+d+(1+d*.03)*math.sin(i*1.3+d/20))
            a,b=ds[j],ds[j+1];o+=poly([f(i,a+(b-a)*k/40) for k in range(41)]+[f(i+1,b-(b-a)*k/40) for k in range(41)],'#e9a878' if abs(i+.5)<3.2 else '#5b5f8c')
    p=at(pawn(),256,hz+10,.80);return o+mirror(p,hz+10,'#2a2a50')+shape(p,'#221a37')
B['K-lake-board']=('Lake, board water',lake_board,4)
def lake_mist():
    hz=310;o=R('#dfe0c6')+C(256,150,60,'#f6edcf')+ridge([(0,190),(80,120),(160,196),(250,150),(330,206),(430,110),(512,180)],hz,'#b3c4b0')+ridge([(0,250),(110,196),(200,262),(300,216),(400,268),(512,214)],hz,'#86a49b')+ridge([(0,286),(90,262),(190,296),(330,268),(440,298),(512,272)],hz,'#5b807e')
    o+=f'<rect y="{hz}" width="512" height="202" fill="#8fb0a6"/>'+glint(256,hz,58,'#eef0d4')
    a=at(pawn(),132,hz+8,.72);b=at(pawn(),380,hz+8,.72);return o+mirror(a,hz+8,'#5d8583')+mirror(b,hz+8,'#c9d6bd')+shape(a,'#23403f')+shape(b,'#f8f1da')
B['L-lake-mist']=('Lake, morning mist',lake_mist,4)
def lake_queen_night():
    hz=262;o=R('#1b2748')+'<rect y="92" width="512" height="80" fill="#263a63"/><rect y="172" width="512" height="92" fill="#35527c"/>'
    o+=C(372,112,78,'#f3e8c6','opacity=".12"')+C(372,112,54,'#f3e8c6')
    o+=''.join(C(x,y,r,'#ebe2c4') for x,y,r in((48,54,3),(96,128,2.5),(262,40,3),(300,150,2.5),(466,46,3),(478,168,2.5),(34,186,2.5),(270,206,2),(440,214,2)))
    o+=ridge([(0,196),(70,158),(140,212),(206,182),(300,240),(392,206),(460,232),(512,214)],hz,'#4d5f8c')+f'<rect y="{hz}" width="512" height="250" fill="#141d3a"/>'+glint(372,hz,112,'#e6dcb8',8,28,-8)
    return o+mirror(at(qparts(),170,hz+8,.56),hz+8,'#4a6394',.006,.98,13).replace('/>',' stroke="#4a6394" stroke-width="5" stroke-linejoin="round"/>')+shape(at(pawn(),170,hz+8,.76),'#0a0e20')
B['M-lake-queen-night']=('Lake, queen below, night',lake_queen_night,4)
