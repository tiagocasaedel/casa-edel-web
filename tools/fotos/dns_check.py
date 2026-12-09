"""Chequeo de propagación del dominio casaedel.com.ar (deja el resultado en tools/fotos/dns.txt)."""
import json, urllib.request, socket, datetime
out = [datetime.datetime.utcnow().isoformat()]
for n, t in [('casaedel.com.ar', 'NS'), ('casaedel.com.ar', 'A'), ('www.casaedel.com.ar', 'CNAME')]:
    for srv in ['https://dns.google/resolve', 'https://cloudflare-dns.com/dns-query']:
        try:
            r = json.loads(urllib.request.urlopen(urllib.request.Request(f'{srv}?name={n}&type={t}', headers={'accept': 'application/dns-json'}), timeout=20).read())
            out.append(f"{srv.split('/')[2]} {n} {t} status={r.get('Status')} " + ', '.join(a.get('data', '') for a in r.get('Answer', []) or []) + (' AUTH:' + ', '.join(a.get('data', '') for a in r.get('Authority', [])) if r.get('Authority') else ''))
        except Exception as e: out.append(f'{srv} {n} {t} ERROR {e}')
try: out.append('http ' + str(urllib.request.urlopen('http://casaedel.com.ar', timeout=20).status))
except Exception as e: out.append(f'http ERROR {e}')
open('tools/fotos/dns.txt', 'w').write('\n'.join(out) + '\n'); print('\n'.join(out))
