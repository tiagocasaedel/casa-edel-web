"""Chequeo de propagación del dominio casaedel.com.ar (deja el resultado en tools/fotos/dns.txt)."""
import json, urllib.request, socket, datetime
out = [datetime.datetime.utcnow().isoformat()]
for n, t in [('casaedel.com.ar', 'NS'), ('casaedel.com.ar', 'A'), ('www.casaedel.com.ar', 'CNAME')]:
    for srv in ['https://dns.google/resolve', 'https://cloudflare-dns.com/dns-query']:
        try:
            r = json.loads(urllib.request.urlopen(urllib.request.Request(f'{srv}?name={n}&type={t}', headers={'accept': 'application/dns-json'}), timeout=20).read())
            out.append(f"{srv.split('/')[2]} {n} {t} status={r.get('Status')} " + ', '.join(a.get('data', '') for a in r.get('Answer', []) or []) + (' AUTH:' + ', '.join(a.get('data', '') for a in r.get('Authority', [])) if r.get('Authority') else ''))
        except Exception as e: out.append(f'{srv} {n} {t} ERROR {e}')
for u in ['http://casaedel.com.ar/', 'https://casaedel.com.ar/', 'http://www.casaedel.com.ar/', 'https://casaedel.com.ar/altas.html', 'https://casaedel.com.ar/products.json', 'https://tiagocasaedel.github.io/casa-edel-web/']:
    try:
        r = urllib.request.urlopen(u, timeout=20); b = r.read(400000).decode('utf8', 'ignore')
        import re
        t = re.search(r'<title>(.*?)</title>', b, re.S)
        out.append(f'{u} -> {r.status} {r.geturl()} | {(t.group(1).strip() if t else str(len(b)) + " bytes")[:60]}')
    except Exception as e: out.append(f'{u} ERROR {e}')
open('tools/fotos/dns.txt', 'w').write('\n'.join(out) + '\n'); print('\n'.join(out))
