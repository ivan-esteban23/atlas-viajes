#!/usr/bin/env python3
"""Revisa que cada destino diga lo mismo sobre la visa en todas partes.
Compara la ficha (data/G.json) con los requisitos del país (req) y con «Días permitidos» (DIP en src/viaje/dias-permitidos.ts)."""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[1] / 'sitio'
G = json.loads((R / 'data/G.json').read_text())['paises']; D = (R.parent / 'src/viaje/dias-permitidos.ts').read_text()
D = D[D.index('const DIP = {'):]; S = re.search(r"S:\s*'([A-Z ]+)'", D)[1].split()
M = {c: int(n) for n, l in re.findall(r"(\d+):\s*'([A-Z ]+)'", re.search(r'M:\s*\{(.*?)\}', D, re.S)[1]) for c in l.split()}
lim = lambda t: re.sub('<.*?>', '', t)
def dias(t):
    t = lim(t); o = {int(x) for x in re.findall(r'(\d+) días', t)} | {int(x) * 30 for x in re.findall(r'(\d+) meses', t)}
    return o | ({42} if '6 semanas' in t else set()) | {int(x) for x in re.findall(r'(\d+) (?:o|a) \d+', t)} | {int(x) for x in re.findall(r'usa (\d+)', t)}
mal = []
for c, g in G.items():
    v = g['visa']; t = lim(v['t']); k = v.get('k')
    if re.search('Schengen cuenta junto', t) and c not in S: mal.append((c, 'es Schengen y DIP no lo cuenta'))
    if c in S and c != 'XI' and 'Schengen' not in t: mal.append((c, 'DIP lo cuenta como Schengen y la ficha no'))
    if c in M and c not in S and dias(t) and M[c] not in dias(t): mal.append((c, f'DIP dice {M[c]} y la ficha {sorted(dias(t))}'))
    if k == 0 and re.match(r'(Requiere|Necesitas|Visa obligatoria|eVisa)', t): mal.append((c, 'k dice sin visa y el texto no'))
    if k in (1, 2) and re.match('Sin visa', t) and 'ETA' not in t.upper(): mal.append((c, 'k pide permiso y el texto dice sin visa'))
    if k == 1 and re.search('antes de viajar', t[:60]) and re.match('(eVisa|Visa electrónica)', t): mal.append((c, 'visa previa marcada como permiso al llegar'))
    p = json.loads((R / f'data/{c}.json').read_text()).get('req')
    if p:
        L = [lim(x) for x in p['l'] if re.search(r'(?i)visa|permiso de visitante', lim(x)) and not re.match('(?i)(fuente|seguridad|salud)', lim(x))][:1]
        for x in L:
            a, b = dias(x.split('. ')[0]), dias(t)
            if a and b and not a & b and k != 2: mal.append((c, f'requisitos {sorted(a)} y ficha {sorted(b)}: {x[:80]}'))
            if re.match('(?i)sin visa', x) and k not in (0, 1): mal.append((c, 'requisitos dicen sin visa y la ficha no'))
for m in mal: print('MAL', *m)
print(len(G), 'destinos revisados,', len(mal), 'contradicciones'); sys.exit(bool(mal))
