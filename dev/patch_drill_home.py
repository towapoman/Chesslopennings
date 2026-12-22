# Leaving "Drill from here" puts back the position where it was pressed. python patch_drill_home.py <repo> ...
import sys,os,time
for repo in sys.argv[1:]:
    p=repo+'/index.html';s=open(p,encoding='utf-8').read()
    def rep(a,b):
        global s;assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    rep("  round={ids:pool.map(l=>l.id),mode,from:from&&from.length?from.slice():null,","""  /* home: what the board shows when a drill from a position is left: where it was started, not the last position drilled */
  const F=from&&from.length?from.slice():null,home=!F?null:round&&round.home||(ply===F.length&&F.every((m,i)=>line[i]===m)?{line:line.slice(),ply,orient,vars:variations.slice()}:{line:F,ply:F.length,vars:[]});
  round={home,ids:pool.map(l=>l.id),mode,from:F,""")
    rep("  round=null;if(paused)endPause();\n  premoves=[];if(!drill)return;drill=null;","  const H=round&&round.home;round=null;if(paused)endPause();\n  premoves=[];if(!drill)return;drill=null;if(H&&rerender){setLine(H.line,H.ply);variations=H.vars;if(H.orient)orient=H.orient;sel=null;}")
    open(p+'.new','w',encoding='utf-8',newline='\r\n').write(s)
    for i in range(40):
        try:os.replace(p+'.new',p);break
        except OSError:time.sleep(.5)
