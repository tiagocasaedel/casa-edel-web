"""07/12: busca y baja candidatas de foto para los ítems nuevos -> tools/fotos/nuevos/<clave>/<n>.jpg"""
import json, urllib.request, urllib.parse, re, time, html, os, io, ssl
from PIL import Image
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'es-AR,es;q=0.9', 'Referer': 'https://www.google.com/'}
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
BAD = re.compile(r'facebook|instagram|pinterest|tiktok|youtube|logo|banner|temu', re.I)
def get(u, raw=False):
    try:
        b = urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=30, context=C).read(8000000)
        return b if raw else b.decode('utf8', 'ignore')
    except Exception: return b'' if raw else ''
def search(q):
    b = get('https://www.bing.com/images/async?q=' + urllib.parse.quote(q) + '&first=0&count=35&mmasync=1')
    out = []
    for m in re.finditer(r'\bm="(\{[^"]+\})"', b):
        try: d = json.loads(html.unescape(m.group(1)))
        except Exception: continue
        if not d.get('murl') or BAD.search(d.get('murl', '') + d.get('purl', '')): continue
        out.append({'i': d['murl'], 'th': d.get('turl', ''), 'u': d.get('purl', ''), 't': html.unescape(d.get('t', ''))[:140]})
        if len(out) >= 7: break
    return out
Q = {
 'ar111': ['Macroled BND111-11-NW', 'Macroled AR111 ECO 11W GU10 blanco'],
 'rotomartillo': ['Jadever JDRH2D26', 'Jadever rotary hammer 1050W JDRH2D26'],
 'selectora': ['Chint NP2-BD23', 'Chint NP2-BD21 selector metal'],
 'piloto-rojo': ['Chint ND16-22DS/4 rojo', 'Chint ND16-22DS red indicator'],
 'piloto-verde': ['Chint ND16-22DS/4 verde', 'Chint ND16-22DS green indicator'],
 'pistola-calor': ['Jadever JDHG1514', 'Jadever heat gun 1800W'],
 'emergencia': ['Macroled EML-90', 'Macroled luz de emergencia 90 leds'],
 'destornillador': ['Jadever JDSD7213', 'Jadever insulated screwdriver PH1 80mm'],
 'medidor': ['Jadever JDDL1516', 'Jadever JDDL15167'],
 'sierra-copa': ['Jadever JDKJ1422', 'Jadever JDKJ1425 bimetal hole saw'],
 'amoladora': ['Jadever JDAG851801', 'Jadever angle grinder 1800W 180mm'],
 'extintor': ['Comsid CSFE10', 'extintor automatico aerosol riel DIN tablero', 'aerosol fire extinguishing device DIN rail QRR'],
}
D = 'tools/fotos/nuevos/'; meta = {}
for k, qs in Q.items():
    os.makedirs(D + k, exist_ok=True); cs = []
    for q in qs:
        for c in search(q)[:5]:
            if c['i'] not in {x['i'] for x in cs}: cs.append(c)
        time.sleep(2)
    meta[k] = []
    for n, c in enumerate(cs[:12]):
        b = get(c['i'], True) or get(c['th'], True)
        try:
            im = Image.open(io.BytesIO(b))
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
            im = im.convert('RGB'); sz = im.size; im.thumbnail((1000, 1000)); im.save(f'{D}{k}/{n}.jpg', quality=92)
            meta[k].append({'n': n, 'sz': sz, 't': c['t'], 'u': c['u'][:120]})
        except Exception as e: pass
    print(k, len(cs), len(meta[k]), flush=True)
json.dump(meta, open(D + 'meta.json', 'w'), ensure_ascii=False, indent=1)
