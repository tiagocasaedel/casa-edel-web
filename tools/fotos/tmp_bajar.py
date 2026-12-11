"""Baja las imágenes candidatas anotadas en la tabla temporal tmp_img_busqueda -> tools/fotos/altas/tb/<k>/<n>.jpg"""
import json, urllib.request, os, io, ssl, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
KEY = 'sb_publishable_qJQBYucTCga_qpEh_g6yxQ_8oQf9VI6'
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36'}
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
D = 'tools/fotos/altas/tb/'
rows = json.loads(urllib.request.urlopen(urllib.request.Request('https://pduvxjjvtedpykgwlews.supabase.co/rest/v1/tmp_img_busqueda?select=k,n,u,t,h&order=id&limit=2000', headers={'apikey': KEY, 'Authorization': 'Bearer ' + KEY}), timeout=30).read())
shutil.rmtree(D, ignore_errors=True)
def one(r):
    try:
        b = urllib.request.urlopen(urllib.request.Request(r['u'], headers=H), timeout=15, context=C).read(9000000)
        im = Image.open(io.BytesIO(b))
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
        im = im.convert('RGB'); sz = im.size
        if min(sz) < 300: return None
        im.thumbnail((900, 900)); os.makedirs(D + r['k'], exist_ok=True); im.save(f"{D}{r['k']}/{r['n']}.jpg", quality=92)
        return {'k': r['k'], 'n': r['n'], 'sz': sz, 't': r['t'], 'h': r['h']}
    except Exception: return None
with ThreadPoolExecutor(8) as ex: out = [x for x in ex.map(one, rows) if x]
os.makedirs(D, exist_ok=True); json.dump(out, open(D + 'meta.json', 'w'), ensure_ascii=False, indent=0); print(len(rows), '->', len(out))
