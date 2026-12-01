"""baja fotos por color de cabezales San Justo (01/12) a tools/fotos/sj/<nombre>.png"""
import urllib.request, ssl, os, io
from PIL import Image
C = ssl.create_default_context(); C.check_hostname = False; C.verify_mode = ssl.CERT_NONE
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36', 'Referer': 'https://www.google.com/'}
L = {
 'tacho-blanco': ['https://electrotecnica.com.ar/wp-content/uploads/2023/08/G632101.jpg'],
 'tacho-negro': ['https://sanjustoiluminacion.com.ar/storage/images/NvdzVDto3JV46R5DLFf03sVXeOIgklR6zQi1WyPE.png', 'https://sanjustoiluminacion.com.ar/storage/images/G6321.png'],
 'tacho-acero': ['https://ddkjx5kezodfx.cloudfront.net/Weyop/BP/Store/Productos/Iluminaci%C3%B3n/1728476312_Y2FiZXphbA==.webp'],
 'eco-blanco': ['https://www.iluminacion.net/index/productos/grandes/san_justo_linea_eco_cabezales_g6327_cabezal_2.jpg', 'https://www.iluminacion.net/index/productos/chicas/san_justo_linea_eco_cabezales_g6327_cabezal_2.jpg'],
 'eco-negro': ['https://tienda.maselectrourquiza.com/12770-large_default/cabezal-spot-movil-super-eco-alt-100mm-p-ar111-con-gu10-negro-micro.jpg', 'https://tienda.maselectrourquiza.com/12770-medium_default/cabezal-spot-movil-super-eco-alt-100mm-p-ar111-con-gu10-negro-micro.jpg'],
 'eco-plata-oficial': ['https://sanjustoiluminacion.com.ar/storage/images/hFtczQNvyozG7wy4OoXC962aLfEdEF8o1NmEdbIU.png'],
 'conico-blanco': ['https://ddkjx5kezodfx.cloudfront.net/Weyop/BP/Store/Productos/Iluminaci%C3%B3n/1728476838_Y2FiZXphbA==.webp'],
 'conico-negro-oficial': ['https://sanjustoiluminacion.com.ar/storage/images/6320-02.png'],
 'dicro-blanco': ['https://solucionesstg.com.ar/wp-content/uploads/2025/02/SNJ-CBEZ-1030_1.jpg'],
 'dicro-negro': ['https://solucionesstg.com.ar/wp-content/uploads/2025/02/SNJ-CBEZ-1029_1.jpg'],
 'dicro-acero-oficial': ['https://sanjustoiluminacion.com.ar/storage/images/19000.png'],
 'tubo-blanco': ['https://www.iluminacion.net/index/productos/grandes/san_justo_canals_7925_cabezal_1.png'],
 'tubo-negro': ['https://www.iluminacion.net/index/productos/grandes/san_justo_canals_7925_cabezal.png', 'https://sanjustoiluminacion.com.ar/storage/images/7925.png'],
 'dicroeco-blanco': ['https://sanjustoiluminacion.com.ar/storage/images/N2WX8R8Hw54fBYvlCYF638QbrtRZlSa4IO3Jmp6M.png'],
 'dicroeco-negro': ['https://neaelectrica.com.ar/wp-content/uploads/2026/04/Cabezal-Spot-Movil-85mm-Negro.jpg'],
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
