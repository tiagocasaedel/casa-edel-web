"""baja fotos por color de cabezales San Justo (01/12) a tools/fotos/sj/<nombre>.png"""
import urllib.request, ssl, os, io
from PIL import Image
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36', 'Referer': 'https://www.google.com/'}
L = {
 'eco-negro': ['https://th.bing.com/th/id/OIP.JEnctGFXWPa5Xtjkyl41mAAAAA?w=800&h=800&c=7&pid=1.7'],
 'dicroeco-negro': ['https://th.bing.com/th/id/OIP.dZ2C46-ZC3J-K-O2_fKqugHaHa?w=800&h=800&c=7&pid=1.7'],
 'conico-blanco2': ['https://th.bing.com/th/id/OIP.mGt0InSMvIIEOU6wt3XpYQHaHa?w=800&h=800&c=7&pid=1.7'],
}
os.makedirs('tools/fotos/sj', exist_ok=True)
for k, urls in L.items():
    for u in urls:
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=60, context=C).read()
            im = Image.open(io.BytesIO(b))
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
            im = im.convert('RGB')
            im.save(f'tools/fotos/sj/{k}.png'); print(k, 'ok', im.size, u[:70]); break
        except Exception as e: print(k, 'error', u[:70], e)
