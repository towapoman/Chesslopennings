# Puts everything into one page: src.html + ink.js + engine.js + scene.js + sound.js + the knight + the letters (Reggae One, OFL) + the voice -> index.html. The knight comes from sculpt.py.
import re, base64, pathlib
h = pathlib.Path(__file__).resolve().parent
rd = lambda n: (h / n).read_text(encoding='utf-8')
css = (h.parent / 'pieces.css').read_text(encoding='utf-8')
def size(m):
    s = base64.b64decode(m[1]).decode()
    s = re.sub(r'(<svg[^>]*?) width="[^"]*"', r'\1', s, count=1); s = re.sub(r'(<svg[^>]*?) height="[^"]*"', r'\1', s, count=1)
    if 'viewBox' not in s[:400]: s = s.replace('<svg ', '<svg viewBox="0 0 45 45" ', 1)
    return 'base64,' + base64.b64encode(s.replace('<svg ', '<svg width="256" height="256" ', 1).encode()).decode()
css = re.sub(r'base64,([A-Za-z0-9+/=]+)', size, css)
b64 = lambda f: base64.b64encode((h / f).read_bytes()).decode()
p = rd('src.html')
for k, v in {'PIECES': css, 'INK': rd('ink.js'), 'FONT': b64('reggae.ttf'), 'VOICE': ','.join("'" + b64(f) + "'" for f in ('voice-1.mp3', 'voice-2.mp3') if (h / f).exists()), 'ENGINE': rd('engine.js'), 'SCENE': rd('scene.js'), 'SOUND': rd('sound.js'), 'HI': base64.b64encode((h / 'knight-hi.bin').read_bytes()).decode(), 'LO': base64.b64encode((h / 'knight-lo.bin').read_bytes()).decode()}.items():
    assert p.count(f'/*{k}*/') == 1, k
    p = p.replace(f'/*{k}*/', v)
(h / 'index.html').write_text(p, encoding='utf-8')
