"""Altas con revisión: busca fotos candidatas para los artículos nuevos pendientes.
Entrada:  tools/fotos/altas/pendientes.json  [{cod, marca, nombre, codigo, extra:[urls opcionales de imagen o de página]}]
Salida:   tools/fotos/altas/cand/<cod>/<n>.jpg  y  tools/fotos/altas/cand/meta.json
Busca en Bing imágenes (marca + código, marca + nombre) y, si no hay nada útil, en DuckDuckGo (og:image de las páginas)."""
import json, urllib.request, urllib.parse, re, time, html, os, io, ssl, shutil, unicodedata
from PIL import Image
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'es-AR,es;q=0.9', 'Referer': 'https://www.google.com/'}
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
BAD = re.compile(r'facebook|instagram|pinterest|tiktok|youtube|logo|banner|temu|aliexpress|alibaba|wikipedia|scribd|\.pdf', re.I)
D = 'tools/fotos/altas/'
def norm(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower())
def get(u, raw=False, data=None, t=25):
    try:
        b = urllib.request.urlopen(urllib.request.Request(u, data=data, headers=H), timeout=t, context=C).read(9000000)
        return b if raw else b.decode('utf8', 'ignore')
    except Exception: return b'' if raw else ''
def bing(q):
    b = get('https://www.bing.com/images/async?q=' + urllib.parse.quote(q) + '&first=0&count=35&mmasync=1&mkt=es-AR&setlang=es'); out = []
    for m in re.finditer(r'\bm="(\{[^"]+\})"', b):
        try: d = json.loads(html.unescape(m.group(1)))
        except Exception: continue
        if d.get('murl') and not BAD.search(d['murl'] + d.get('purl', '')):
            out.append({'i': d['murl'], 'th': d.get('turl', ''), 'u': d.get('purl', ''), 't': html.unescape(d.get('t', ''))[:140], 'via': 'bing'})
    return out[:10]
def ddg(q):
    b = get('https://lite.duckduckgo.com/lite/', data=urllib.parse.urlencode({'q': q, 'kl': 'ar-es'}).encode()); urls = []
    for m in re.finditer(r'href="([^"]+)"', b):
        u = html.unescape(m.group(1))
        if 'uddg=' in u: u = urllib.parse.unquote(re.search(r'uddg=([^&]+)', u).group(1))
        if u.startswith('http') and 'duckduckgo' not in u and not BAD.search(u) and u not in urls: urls.append(u)
    return [c for c in map(pagina, urls[:6]) if c]
def pagina(u):
    b = get(u, t=15)
    m = re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', b) or re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image', b)
    t = re.search(r'<title>(.*?)</title>', b, re.S)
    if not m: return None
    return {'i': urllib.parse.urljoin(u, html.unescape(m.group(1))), 'th': '', 'u': u, 't': html.unescape(re.sub(r'\s+', ' ', t.group(1))).strip()[:140] if t else '', 'via': 'pagina'}
def puntos(c, x):
    hay = norm(c['t'] + ' ' + c['u'] + ' ' + c['i']); k = norm(x.get('codigo')); s = 0
    if len(k) >= 4 and k in hay: s += 3
    if norm(x['marca']) and norm(x['marca']) in hay: s += 2
    pal = [norm(w) for w in x['nombre'].split() if len(norm(w)) >= 4]
    s += sum(1 for w in pal if w in hay) / max(1, len(pal)) * 2
    return round(s, 2)
# resultados de una búsqueda hecha en el navegador (tabla temporal tmp_img_busqueda, filas alta-<cod>), si existe
T = {}
try:
    K = 'sb_publishable_qJQBYucTCga_qpEh_g6yxQ_8oQf9VI6'
    for r in json.loads(urllib.request.urlopen(urllib.request.Request('https://pduvxjjvtedpykgwlews.supabase.co/rest/v1/tmp_img_busqueda?select=id,res&id=like.alta-*', headers={'apikey': K, 'Authorization': 'Bearer ' + K}), timeout=30).read()):
        T[r['id'][5:]] = r['res'] or []
except Exception: pass
P = json.load(open(D + 'pendientes.json')); shutil.rmtree(D + 'cand', ignore_errors=True); meta = {}
for x in P:
    cod = str(x['cod']); cs = [dict(c, via='extra') for c in T.get(str(x['cod']), [])]
    for u in x.get('extra') or []:
        cs.append({'i': u, 'th': '', 'u': u, 't': 'indicada', 'via': 'extra'} if re.search(r'\.(jpe?g|png|webp)(\?|$)', u, re.I) else (pagina(u) or {'i': u, 'th': '', 'u': u, 't': '', 'via': 'extra'}))
    qs = ([f"{x['marca']} {x['codigo']}"] if len(norm(x.get('codigo'))) >= 4 and not norm(x.get('codigo')).isdigit() else []) + [f"{x['marca']} {x['nombre']}"]
    for q in ([] if x.get('solo_extra') else qs):
        for c in bing(q):
            if c['i'] not in {y['i'] for y in cs}: cs.append(c)
        time.sleep(2)
    for c in cs: c['sc'] = 9 if c['via'] == 'extra' else puntos(c, x)
    if not x.get('solo_extra') and not [c for c in cs if c['sc'] >= 2]:
        for c in ddg(f"{x['marca']} {x['nombre']} {x.get('codigo') or ''}"):
            c['sc'] = puntos(c, x); cs.append(c)
    cs = sorted([c for c in cs if c['sc'] >= 2], key=lambda c: -c['sc'])[:10]
    os.makedirs(D + 'cand/' + cod, exist_ok=True); meta[cod] = []
    for n, c in enumerate(cs):
        for u in (c['i'], c['th']):
            if not u: continue
            try:
                im = Image.open(io.BytesIO(get(u, True)))
                if im.mode in ('RGBA', 'LA', 'P'):
                    im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
                im = im.convert('RGB'); sz = im.size
                if min(sz) < 250: continue
                im.thumbnail((1100, 1100)); im.save(f'{D}cand/{cod}/{n}.jpg', quality=93)
                meta[cod].append({'n': n, 'sz': sz, 'sc': c['sc'], 'via': c['via'], 't': c['t'], 'u': c['u'][:160]}); break
            except Exception: pass
    print(cod, x['marca'], x['nombre'][:40], '->', len(meta[cod]), flush=True)
json.dump(meta, open(D + 'cand/meta.json', 'w'), ensure_ascii=False, indent=1)
