"""baja fotos por color de cabezales San Justo (01/12) a tools/fotos/werner/<nombre>.png"""
import urllib.request, ssl, os, io
from PIL import Image
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36', 'Referer': 'https://www.google.com/'}
L = {
 'werner-negro-jg': ['https://josegarciailuminacion.com.ar/wp-content/uploads/2025/01/PL454536-NT_c4008bdc355f4154a34c4e7f5aad67b8.jpg','https://th.bing.com/th/id/OIP.1bHsD-kb4gdqs-5RIfWp_wAAAA?w=800&h=800&c=7&pid=1.7'],
 'werner-negro-ml': ['https://http2.mlstatic.com/D_NQ_NP_906119-MLA95961138092_102025-O.webp','https://th.bing.com/th/id/OIP.IloKvwWEwPjG-VO6xeE9FgHaE0?w=800&h=800&c=7&pid=1.7'],
 'werner-negro-em': ['https://www.electromisiones.com.ar/40901-large_default/spot_candil_werner_redondo_de_embutir_para_1_luz_gu10_movil_negro.jpg','https://th.bing.com/th/id/OIP.OybUWkjTAu2uv1_5MOm5YgHaHa?w=800&h=800&c=7&pid=1.7'],
}
os.makedirs('tools/fotos/werner', exist_ok=True)
for k, urls in L.items():
    for u in urls:
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=60, context=C).read()
            im = Image.open(io.BytesIO(b))
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
            im = im.convert('RGB')
            im.save(f'tools/fotos/werner/{k}.png'); print(k, 'ok', im.size, u[:70]); break
        except Exception as e: print(k, 'error', u[:70], e)
