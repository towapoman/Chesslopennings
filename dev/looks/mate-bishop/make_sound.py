# Turns score.js into sound.aac. It needs Microsoft Edge or Chrome (their encoder) and playwright; index.html must be built with the times of now.
import base64, pathlib, sys
from playwright.sync_api import sync_playwright
h = pathlib.Path(__file__).resolve().parent
JS = r'''async()=>{const SR=48000,PRE=.045+.02,len=Math.ceil(SR*(TL.end+2.1)),c=new OfflineAudioContext(2,len,SR);
 state(0);await score(c,0,1,{lane:[0,1,2,3,4],beat:S.beat,dir:1,cap:null});const b=await c.startRendering();
 let pk=0;for(let q=0;q<2;q++)for(const v of b.getChannelData(q))pk=Math.max(pk,Math.abs(v));
 const pre=Math.round(SR*PRE),n=len+pre,out=new Float32Array(n*2);for(let q=0;q<2;q++){const x=b.getChannelData(q),g=1.5/pk,f=SR*.7;for(let i=0;i<len;i++)out[q*n+pre+i]=.93*Math.tanh(x[i]*g)/Math.tanh(1.5)*Math.min(1,(len-i)/f);const k=Math.round(SR*.02);for(let i=-12;i<13;i++)out[q*n+k+i]=.6*Math.cos(i*.9)*(1-Math.abs(i)/13);}
 const P=[],e=new AudioEncoder({output:k=>{const u=new Uint8Array(k.byteLength);k.copyTo(u);P.push(u);},error:x=>console.log('ERR',x.message)});e.configure({codec:'mp4a.40.2',sampleRate:SR,numberOfChannels:2,bitrate:128000,aac:{format:'adts'}});
 for(let i=0;i<n;i+=4800){const m=Math.min(4800,n-i),d=new Float32Array(m*2);d.set(out.subarray(i,i+m));d.set(out.subarray(n+i,n+i+m),m);e.encode(new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:m,numberOfChannels:2,timestamp:i/SR*1e6,data:d}));}
 await e.flush();const all=new Uint8Array(P.reduce((a,x)=>a+x.length,0));let o=0;for(const x of P){all.set(x,o);o+=x.length;}let s='';for(let i=0;i<all.length;i+=32768)s+=String.fromCharCode(...all.subarray(i,i+32768));return btoa(s);}'''
with sync_playwright() as pw:
    b = pw.chromium.launch(channel=sys.argv[1] if len(sys.argv) > 1 else 'msedge', args=['--enable-gpu', '--use-angle=d3d11'])
    p = b.new_page(); p.set_default_timeout(180000); p.on('console', lambda m: print(m.text[:300]) if 'GL Driver' not in m.text else None); p.on('pageerror', lambda m: print('PE', m))
    p.goto((h / 'index.html').as_uri() + '#still'); p.evaluate('()=>window.__ready'); p.add_script_tag(path=str(h / 'score.js'))
    d = base64.b64decode(p.evaluate(JS)); (h / 'sound.aac').write_bytes(d); print(len(d), 'bytes'); b.close()
