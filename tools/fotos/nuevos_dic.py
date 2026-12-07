"""07/12: baja las candidatas (búsqueda hecha en el navegador, tabla temporal) -> tools/fotos/nuevos/<clave>/<n>.jpg"""
import json, urllib.request, os, io, ssl, shutil
from PIL import Image
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'es-AR,es;q=0.9', 'Referer': 'https://www.google.com/'}
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
U = 'https://pduvxjjvtedpykgwlews.supabase.co/rest/v1/tmp_img_busqueda?select=id,res&id=like.nuevo-*'
K = 'sb_publishable_qJQBYucTCga_qpEh_g6yxQ_8oQf9VI6'
rows = json.loads(urllib.request.urlopen(urllib.request.Request(U, headers={'apikey': K, 'Authorization': 'Bearer ' + K})).read())
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=30, context=C).read(9000000)
    except Exception: return b''
D = 'tools/fotos/nuevos/'; shutil.rmtree(D, ignore_errors=True); meta = {}
for r in rows:
    k = r['id'][6:]; os.makedirs(D + k, exist_ok=True); meta[k] = []
    for n, c in enumerate(r['res']):
        for src, u in (('orig', c['i']), ('mini', c.get('th') or '')):
            try:
                im = Image.open(io.BytesIO(get(u)))
                if im.mode in ('RGBA', 'LA', 'P'):
                    im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
                im = im.convert('RGB'); sz = im.size; im.thumbnail((1100, 1100)); im.save(f'{D}{k}/{n}.jpg', quality=93)
                meta[k].append({'n': n, 'sz': sz, 'src': src, 't': c['t'], 'u': c['u'][:140]}); break
            except Exception: pass
    print(k, len(r['res']), len(meta[k]), flush=True)
json.dump(meta, open(D + 'meta.json', 'w'), ensure_ascii=False, indent=1)
