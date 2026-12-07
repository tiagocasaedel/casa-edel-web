"""Exporta el catálogo visible de Supabase a products.json (mismo formato que arma la web).
La web carga este archivo al instante; así no depende de que la base conteste rápido."""
import json, re, urllib.request, datetime
cfg = open('config.js', encoding='utf-8').read()
URL = re.search(r"supabaseUrl:\s*'([^']+)'", cfg).group(1).rstrip('/') + '/rest/v1/'
KEY = re.search(r"supabaseKey:\s*'([^']+)'", cfg).group(1)
H = {'apikey': KEY, 'Authorization': 'Bearer ' + KEY}
def get(path, rng=None):
    h = dict(H)
    if rng: h['Range'] = rng
    return json.load(urllib.request.urlopen(urllib.request.Request(URL + path, headers=h), timeout=90))
dj = get('ajustes?select=valor&clave=eq.dolar'); dolar = float(dj[0]['valor']) if dj and dj[0].get('valor') else 0
cols = 'id,nombre,marca,rubro,subrubro,unidad,codigo,foto,orden,nuevo_desde,vidriera,codigo_alquimia,precio,precio_usd,orden_cat,variantes'
rows, f = [], 0
while True:
    part = get(f'productos?select={cols}&visible=is.true&order=id', f'{f}-{f+999}'); rows += part
    if len(part) < 1000: break
    f += 1000
def num(x):
    try: return float(x)
    except (TypeError, ValueError): return 0.0
def px(p, u):
    if u is not None and u != '' and dolar: return round(num(u) * dolar)
    v = num(p); return int(v) if v == int(v) else v
def ms(d):
    if not d: return 0
    try: return int(datetime.datetime.fromisoformat(str(d).replace('Z', '+00:00')).timestamp() * 1000)
    except ValueError: return 0
out = []
for x in rows:
    p = {'id': x['id'], 'n': x['nombre'], 'b': x.get('marca') or '', 'c': x.get('rubro') or 'Otros', 's': x.get('subrubro') or '',
         'u': x.get('unidad') or 'u', 'k': x.get('codigo') or '', 'i': x.get('foto') or '', 'r': num(x.get('orden')) or 0,
         'a': str(x['codigo_alquimia']) if x.get('codigo_alquimia') else '', 'p': px(x.get('precio'), x.get('precio_usd')), 'nv': ms(x.get('nuevo_desde')), 'vd': 1 if x.get('vidriera') else 0}
    if p['r'] == int(p['r']): p['r'] = int(p['r'])
    if x.get('orden_cat') is not None: p['o'] = num(x['orden_cat'])
    if x.get('variantes'):
        p['v'] = [{'l': v.get('l'), 'p': px(v.get('p'), v.get('usd')), 'k': v.get('k') or '', 'i': v['i'] if isinstance(v.get('i'), str) else '', 'm': v['m'] if isinstance(v.get('m'), str) else ''} for v in x['variantes']]
        p['p'] = min(v['p'] for v in p['v'])
    if p['p'] > 0: out.append(p)
assert len(out) > 1000, f'pocos productos ({len(out)}): no piso el archivo'
json.dump(out, open('products.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('productos', len(out), 'dolar', dolar)

# "suelen llevarse juntos": misma idea, a relacionados.json
rel, f = {}, 0
while True:
    part = get('web_relacionados?select=producto,rel&order=producto', f'{f}-{f+999}')
    for x in part: rel[str(x['producto'])] = [str(r) for r in (x.get('rel') or [])]
    if len(part) < 1000: break
    f += 1000
if len(rel) > 100:
    json.dump(rel, open('relacionados.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('relacionados', len(rel))
