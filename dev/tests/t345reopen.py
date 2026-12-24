# The installed app closed by Android and opened again, or opened on top of older copies of itself: it must load once
# (twice at most when an older copy lies beneath), never page after page with the loading bar jumping.
# python t345reopen.py <repo folder>     expect FAILS 0
import sys,threading,http.server,functools,tempfile,shutil,time
from playwright.sync_api import sync_playwright
REPO=sys.argv[1];hits=[];fails=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def do_GET(s):
        if s.path.split('?')[0]=='/':
            hits.append(s.path)
            # as the installed app (put in the page itself: a script added by Playwright comes too late for a page the browser reopens)
            b=open(REPO+'/index.html','rb').read().replace(b'<head>',b'<head><script>'+APP.encode()+b'</script>',1)
            s.send_response(200);s.send_header('Content-Type','text/html');s.send_header('Content-Length',str(len(b)));s.end_headers()
            try:s.wfile.write(b)
            except OSError:pass
            return
        try:super().do_GET()
        except OSError:pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=REPO));U=f'http://localhost:{srv.server_port}/'
threading.Thread(target=srv.serve_forever,daemon=True).start()
APP="""{const m=matchMedia.bind(window);window.matchMedia=q=>/display-mode: standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m(q);}"""
VIEW="()=>({menu:!!document.querySelector('#landing')?.open,vis:document.documentElement.style.visibility||'ok',idx:window.navigation?.currentEntry.index,len:navigation.entries().length,st:JSON.stringify(history.state),type:performance.getEntriesByType('navigation')[0].type,ready:!!window.APP_OK&&!document.querySelector('#boot')})"
def look(g):
    for i in range(30):
        try:return g.evaluate(VIEW)
        except Exception:g.wait_for_timeout(500)  # still loading
def view(g):
    """wait until nothing has loaded for 2 s"""
    n=-1;t=time.time()
    while time.time()-t<40:
        n=len(hits);g.wait_for_timeout(2000)
        if len(hits)==n:break
    return look(g)
def check(name,v,most,menu=True):
    ok=len(hits)<=most and v['vis']=='ok' and v['ready'] and v['menu']==menu
    print('ok  ' if ok else 'FAIL',name,'loads',len(hits),v)
    if not ok:fails.append(name)
with sync_playwright() as p:
    def open_(d,restore=False):
        c=p.chromium.launch_persistent_context(d,channel='chromium',timeout=60000,viewport={'width':390,'height':844},service_workers='block',ignore_default_args=['--no-startup-window'],args=['--restore-last-session'] if restore else [])
        return c
    def taps(g,n):
        g.locator('#landLinks button').first.click();g.wait_for_timeout(900)
        for i in range(n):g.mouse.click(190,700);g.wait_for_timeout(150)
        print('    ',look(g))
    for copies in (1,3):
        d=tempfile.mkdtemp()
        c=open_(d);g=c.pages[0]
        for i in range(copies):
            hits.clear();g.goto(U+(f'?l={i}' if i else ''));v=view(g);check(f'{copies} copies: launch {i+1}',v,1 if i==0 else 2)
            taps(g,5)
        g.wait_for_timeout(1500);c.close()
        hits.clear();c=open_(d,True);g=c.pages[0]
        for x in c.pages:
            if x.url.startswith(U):g=x
        v=view(g);check(f'{copies} copies: closed by the phone and opened again',v,2)
        # and the app still works, Back included
        taps(g,1);hits.clear();
        try:g.go_back(timeout=3000)
        except Exception:pass
        g.wait_for_timeout(1200);
        for i in range(3):
            if look(g)['menu']:break
            try:g.go_back(timeout=3000)
            except Exception:pass
            g.wait_for_timeout(1200)
        check(f'{copies} copies: Back to the menu',view(g),0)
        c.close();shutil.rmtree(d,ignore_errors=True)
    # Back from the menu onto an older copy
    d=tempfile.mkdtemp();c=open_(d);g=c.pages[0]
    for i in range(4):
        g.goto(U+'?p=ABCD1%d'%i if i<3 else U+'?fr=1');g.wait_for_timeout(1500)
    hits.clear()
    g.evaluate("navigation.traverseTo(navigation.entries().filter(e=>!e.sameDocument).pop().key).finished.catch(()=>{}),0");g.wait_for_timeout(500)
    check('Back onto an older copy',view(g),2);c.close();shutil.rmtree(d,ignore_errors=True)
print('FAILS',len(fails),fails)
