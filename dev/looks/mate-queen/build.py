# Puts everything into one page: src.html + shapes.js + ink.js + engine.js + scene.js + sound.js + the knight -> index.html
import re, base64, pathlib
h = pathlib.Path(__file__).resolve().parent
rd = lambda n: (h / n).read_text(encoding='utf-8')
css = (h.parent / 'pieces.css').read_text(encoding='utf-8')
def size(m):
    s = base64.b64decode(m[1]).decode()
    s = re.sub(r'(<svg[^>]*?) width="[^"]*"', r'\1', s, count=1); s = re.sub(r'(<svg[^>]*?) height="[^"]*"', r'\1', s, count=1)
    if 'viewBox' not in s[:400]: s = s.replace('<svg ', '<svg viewBox="0 0 45 45" ', 1)
    return 'base64,' + base64.b64encode(s.replace('<svg ', '<svg width="512" height="512" ', 1).encode()).decode()
css = re.sub(r'base64,([A-Za-z0-9+/=]+)', size, css)
p = rd('src.html')
for k, v in {'PIECES': css, 'SHAPES': rd('shapes.js'), 'INK': rd('ink.js'), 'ENGINE': rd('engine.js'), 'SCENE': rd('scene.js'), 'TAPES': 'const TAPES={%s};\n' % ','.join("%s:'%s'" % (k, base64.b64encode((h / (k + '.aac')).read_bytes()).decode() if (h / (k + '.aac')).exists() else '') for k in ('main', 'ram', 'chord')), 'SOUND': rd('sound.js'), 'LO': base64.b64encode((h / 'knight-lo.bin').read_bytes()).decode()}.items():
    assert p.count(f'/*{k}*/') == 1, k
    p = p.replace(f'/*{k}*/', v)
(h / 'index.html').write_text(p, encoding='utf-8')
