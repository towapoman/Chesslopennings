# Records score.js into main.aac, ram.aac and chord.aac. It needs Microsoft Edge or Chrome (their encoder) and playwright. After it: build.py and build_app.py.
import base64, pathlib, re, sys
from playwright.sync_api import sync_playwright
h = pathlib.Path(__file__).resolve().parent
tl = re.search(r'const TL=\{.*?\}', (h / 'scene.js').read_text(encoding='utf-8'))[0]
JS = r'''async([part,len0,off,vol])=>{const SR=48000,c=new OfflineAudioContext(2,Math.ceil(SR*len0),SR);score(c,-off,1,part);const b=await c.startRendering(),len=b.length;
 let pk=0;for(let q=0;q<2;q++)for(const v of b.getChannelData(q))pk=Math.max(pk,Math.abs(v));
 const pre=Math.round(SR*.065),n=len+pre,out=new Float32Array(n*2);for(let q=0;q<2;q++){const x=b.getChannelData(q);for(let i=0;i<len;i++)out[q*n+pre+i]=x[i]*vol/pk*Math.min(1,(len-i)/(SR*.4));const k=Math.round(SR*.02);for(let i=-12;i<13;i++)out[q*n+k+i]=.6*Math.cos(i*.9)*(1-Math.abs(i)/13);}
 const P=[],e=new AudioEncoder({output:k=>{const u=new Uint8Array(k.byteLength);k.copyTo(u);P.push(u);},error:x=>console.log('ERR',x.message)});e.configure({codec:'mp4a.40.2',sampleRate:SR,numberOfChannels:2,bitrate:128000,aac:{format:'adts'}});
 for(let i=0;i<n;i+=4800){const m=Math.min(4800,n-i),d=new Float32Array(m*2);d.set(out.subarray(i,i+m));d.set(out.subarray(n+i,n+i+m),m);e.encode(new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:m,numberOfChannels:2,timestamp:i/SR*1e6,data:d}));}
 await e.flush();const all=new Uint8Array(P.reduce((a,x)=>a+x.length,0));let o=0;for(const x of P){all.set(x,o);o+=x.length;}let s='';for(let i=0;i<all.length;i+=32768)s+=String.fromCharCode(...all.subarray(i,i+32768));return btoa(s);}'''
with sync_playwright() as pw:
    b = pw.chromium.launch(channel=sys.argv[1] if len(sys.argv) > 1 else 'msedge'); p = b.new_page(); p.set_default_timeout(180000)
    p.on('console', lambda m: print(m.text[:300])); p.on('pageerror', lambda m: print('PE', m))
    (h / '_s.html').write_text('<!DOCTYPE html><meta charset="utf-8">', encoding='utf-8'); p.goto((h / '_s.html').as_uri()); (h / '_s.html').unlink()
    p.add_script_tag(content=tl + ';const S={};const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));'); p.add_script_tag(path=str(h / 'score.js')); T = p.evaluate('()=>[TL.ram-.02,TL.back-.02]')
    for name, *a in (('main', 1, 5.9, 0, .93), ('ram', 4, 2.2, T[0], .55), ('chord', 2, 2.6, T[1], .40)):
        d = base64.b64decode(p.evaluate(JS, a)); (h / (name + '.aac')).write_bytes(d); print(name, len(d), 'bytes')
    b.close()
