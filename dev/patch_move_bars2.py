# Time bars in the review: thicker, squarer, white for White and black for Black. python patch_move_bars2.py <repo> ...
import sys,os,time
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b):
        global s;assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    rep("#moves .mvT{flex:1;min-width:0;height:3px;margin-right:8px}#moves .mvT i{display:block;height:100%;min-width:2px;border-radius:2px;background:#8b8987}#moves .on .mvT i{background:var(--acc)}","#moves .mvT{flex:1;min-width:0;height:9px;margin-right:8px}#moves .mvT i{display:block;box-sizing:border-box;height:100%;min-width:3px;border-radius:1px;background:#f0f0f0}/* black on a dark page: a thin edge so it can be seen */#moves .blackMove .mvT i{background:#000;border:1px solid #77736e}")
    open(p+'.new','w',encoding='utf-8',newline='\r\n').write(s)
    for i in range(40):
        try:os.replace(p+'.new',p);break
        except OSError:time.sleep(.5)
