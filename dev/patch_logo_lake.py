# New logo (sunset lake, queen below) in both apps. New file names, so installed phones notice and change the icon by themselves.
import sys,os,re,shutil
src=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));dst=sys.argv[1]
N=['icon-192','icon-512','icon-maskable-192','icon-maskable-512','favicon-32','apple-touch-icon']
TEST=os.path.abspath(dst)!=src   # the test app keeps its own icon, to tell them apart; only its menu changes
if TEST:N=[];shutil.copy(f'{src}/icon-192-lake.png',dst)
for n in N:
    if os.path.abspath(dst)!=src:shutil.copy(f'{src}/{n}-lake.png',dst)
    if os.path.exists(f'{dst}/{n}-k.png'):os.remove(f'{dst}/{n}-k.png')
for f in('index.html','privacy.html','sw.js','manifest.webmanifest','manifest-test.webmanifest'):
    p=f'{dst}/{f}'
    if not os.path.exists(p):continue
    s=open(p,encoding='utf8',newline='').read();o=s
    for n in N:s=s.replace(n+'-k.png',n+'-lake.png')
    if f=='index.html':
        for a,b in(('<i class="wN" aria-hidden="true"></i><span></span></div>','<img src="icon-192-lake.png" alt="" width="192" height="192"><span></span></div>'),
            ('#landTitle i{width:1.55em;height:1.55em;background-size:contain;background-repeat:no-repeat;transform:rotate(-10deg);filter:drop-shadow(0 4px 0 #27241e)}','#landTitle img{width:1.7em;height:1.7em;filter:drop-shadow(0 2px 5px #0007)}')):
            assert s.count(a)==1,a;s=s.replace(a,b)
    if f=='sw.js':
        if TEST:s=s.replace("'icon-192-k.png',","'icon-192-k.png','icon-192-lake.png',",1);assert 'lake' in s
        m=re.search(r"const C='(ot-[vt])(\d+)'",s);s=s.replace(m[0],f"const C='{m[1]}{int(m[2])+1}'");print(m[0],'->',int(m[2])+1)
    assert s!=o or TEST,f
    if s==o:continue
    open(p,'w',encoding='utf8',newline='').write(s)
