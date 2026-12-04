"""baja la imagen generada para el fondo de la portada a tools/fotos/gen/"""
import os, urllib.request
os.makedirs('tools/fotos/gen', exist_ok=True)
u = 'https://www.figma.com/api/mcp/asset/0170b6b0-3292-47e8-a97a-8f89783d60b2.png'
req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
data = urllib.request.urlopen(req, timeout=60).read()
open('tools/fotos/gen/foco.png', 'wb').write(data); print('foco ok', len(data))
