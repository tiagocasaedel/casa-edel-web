"""baja la imagen generada para el fondo de la portada a tools/fotos/gen/"""
import os, urllib.request
os.makedirs('tools/fotos/gen', exist_ok=True)
u = 'https://www.figma.com/api/mcp/asset/21057c78-bb60-4aa2-9627-69fa9c569732.png'
req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
data = urllib.request.urlopen(req, timeout=60).read()
open('tools/fotos/gen/pared.png', 'wb').write(data); print('pared ok', len(data))
