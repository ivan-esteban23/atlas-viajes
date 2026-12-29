#!/usr/bin/env python3
"""Genera sitio/data/TIPOS.json desde los archivos de cada país.

«Viajar por tipo de lugar» muestra lugares de todos los países. Leer los 136
archivos completos pesaría más de 200 MB, así que este script saca de ellos
solo lo necesario. No se edita a mano: después de agregar o cambiar lugares,
vuelve a ejecutarlo desde la raíz del repositorio:

    python3 ronda-10/genera-tipos.py          # genera el índice
    python3 ronda-10/genera-tipos.py --revisa # solo avisa si está desactualizado

Cada lugar necesita el campo "tipos" con uno o más de estos valores:
ciudad, isla, montana, desierto, playa, parque, lago, catarata, volcan,
pueblo, cueva, cultura, naturaleza, termas, fauna.

Fila: [id, nombre, ciudad, tipos, lat, lng, nivel de cada mes (12 dígitos), búsqueda en Maps]
"""
import json, os, re, sys

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sitio')
DATA = os.path.join(RAIZ, 'data')
MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
VALIDOS = set('ciudad isla montana desierto playa parque lago catarata volcan pueblo cueva cultura naturaleza termas fauna'.split())


def lee(n):
    with open(os.path.join(DATA, n + '.json'), encoding='utf-8') as f:
        return json.load(f)


def meses(d, p):
    o = [0] * 12
    for e in d.get('est', []):
        r = [MES.index(x) if x in MES else -1 for x in e['m'].split(' a ')]
        a, b = r[0], (r[1] if len(r) > 1 and r[1] >= 0 else r[0])
        if a < 0:
            continue
        i = a
        for _ in range(12):
            o[i] = (p.get('est') or {}).get(e['k'], 0) or 0
            if i == b:
                break
            i = (i + 1) % 12
    return ''.join(str(int(v)) for v in o)


def main():
    html = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
    man = json.loads(re.search(r'const MAN=(\[.*?\]);', html).group(1))
    co = lee('COORDS')
    out, faltan = {}, []
    for m in man:
        c = m['code']
        d = lee(c)
        filas = []
        for p in d['places']:
            t = p.get('tipos')
            if not t or any(x not in VALIDOS for x in t):
                faltan.append(c + ' ' + p['id'] + ' ' + p['n'])
                continue
            v = co.get(c, {}).get(p['id'])
            la, lo = (v[0], v[1]) if v and len(v) >= 2 else (p.get('lat'), p.get('lng'))
            r = lambda x: None if x is None else round(x, 3)
            filas.append([p['id'], p['n'], p['city'], ' '.join(t), r(la), r(lo), meses(d, p), p.get('q') or ''])
        out[c] = filas
    if faltan:
        sys.exit('Lugares sin "tipos" válidos:\n' + '\n'.join(faltan))
    txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    dest = os.path.join(DATA, 'TIPOS.json')
    if '--revisa' in sys.argv:
        if not os.path.exists(dest) or open(dest, encoding='utf-8').read() != txt:
            sys.exit('TIPOS.json está desactualizado: ejecuta python3 ronda-10/genera-tipos.py')
        print('TIPOS.json al día')
        return
    open(dest, 'w', encoding='utf-8').write(txt)
    print('TIPOS.json:', sum(len(v) for v in out.values()), 'lugares,', len(txt.encode()) // 1024, 'KB')


if __name__ == '__main__':
    main()
