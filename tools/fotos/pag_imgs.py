"""Busca páginas de un producto (DuckDuckGo) y baja las imágenes grandes que tengan, para elegir la foto a mano.
Entrada: tools/fotos/altas/pag.json [{cod, q:[búsquedas], pages:[urls]}]   Salida: tools/fotos/altas/pag/<cod>/<n>.jpg + meta.json"""
import time, json, urllib.request, urllib.parse, re, html, os, io, ssl, shutil
from PIL import Image
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'es-AR,es;q=0.9'}
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
BAD = re.compile(r'facebook|instagram|pinterest|tiktok|youtube|logo|banner|icon|sprite|avatar|payment|flag|temu|aliexpress', re.I)
D = 'tools/fotos/altas/'
def get(u, raw=False, data=None, t=20):
    try:
        b = urllib.request.urlopen(urllib.request.Request(u, data=data, headers=H), timeout=t, context=C).read(9000000)
        return b if raw else b.decode('utf8', 'ignore')
    except Exception: return b'' if raw else ''
def ddg(q):
    b = get('https://lite.duckduckgo.com/lite/', data=urllib.parse.urlencode({'q': q, 'kl': 'ar-es'}).encode()); urls = []
    for m in re.finditer(r'href="([^"]+)"', b):
        u = html.unescape(m.group(1))
        if 'uddg=' in u: u = urllib.parse.unquote(re.search(r'uddg=([^&]+)', u).group(1))
        if u.startswith('http') and 'duckduckgo' not in u and not BAD.search(u) and u not in urls: urls.append(u)
    if not urls:
        b = get('https://html.duckduckgo.com/html/?q=' + urllib.parse.quote(q))
        for m in re.finditer(r'uddg=([^&"]+)', b):
            u = urllib.parse.unquote(m.group(1))
            if u.startswith('http') and not BAD.search(u) and u not in urls: urls.append(u)
    return urls[:6]
J = json.load(open(D + 'pag.json')); shutil.rmtree(D + 'pag', ignore_errors=True); meta = {}
for x in J:
    cod = x['cod']; pages = list(x.get('pages') or [])
    for q in x.get('q') or []:
        time.sleep(4)
        for u in ddg(q):
            if u not in pages: pages.append(u)
    os.makedirs(D + 'pag/' + cod, exist_ok=True); meta[cod] = []; seen = set(); n = 0
    for pg in pages[:10]:
        b = get(pg); t = re.search(r'<title>(.*?)</title>', b, re.S); t = html.unescape(re.sub(r'\s+', ' ', t.group(1))).strip()[:100] if t else ''
        imgs = re.findall(r'(?:src|data-src|data-zoom-image|data-image-large-src|href|content)=["\']([^"\']+\.(?:jpe?g|png|webp)(?:\?[^"\']*)?)["\']', b, re.I)
        k = 0
        for i in imgs:
            u = urllib.parse.urljoin(pg, html.unescape(i))
            if u in seen or BAD.search(u): continue
            seen.add(u)
            try:
                im = Image.open(io.BytesIO(get(u, True)))
                if im.mode in ('RGBA', 'LA', 'P'):
                    im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
                im = im.convert('RGB'); sz = im.size
                if min(sz) < 380 or max(sz) / min(sz) > 1.5: continue
                im.thumbnail((1100, 1100)); im.save(f'{D}pag/{cod}/{n}.jpg', quality=93)
                meta[cod].append({'n': n, 'sz': sz, 't': t, 'pg': pg[:150], 'u': u[:200]}); n += 1; k += 1
            except Exception: pass
            if k >= 5 or n >= 24: break
        if n >= 24: break
    print(cod, len(pages), '->', n, flush=True)
json.dump(meta, open(D + 'pag/meta.json', 'w'), ensure_ascii=False, indent=1)
