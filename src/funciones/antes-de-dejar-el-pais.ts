import { BNK } from './tus-bancos';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AVI } from '../viaje/avisos';
import { R4 } from '../viaje/ayudas-ronda-4';
import { R5 } from '../viaje/ayudas-ronda-5';
import { CPR } from '../viaje/compras';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { PLT } from '../viaje/platos';

/* 8. Antes de dejar el país */
export const ULP = {
  k: 'r5-antes',
  regalos() {
    const v = FZ.obj('regalos');
    return (Array.isArray(v.L) ? v.L : [])
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => x && typeof x.n === 'string' && x.n && !x.ok);
  },
  de(q, Q, c) {
    const D_ = Q.filter((x) => x.c === c),
      z = D_[D_.length - 1],
      d = q.D[c];
    let pl = [];
    try {
      pl = PLT.lista(c, d).filter((x) => x.e && x.e.e === 1);
    } catch (e) {}
    const co = CPR.lee().L.filter((x) => x.c === c && !x.ok),
      re = z === Q[Q.length - 1] ? ULP.regalos() : [];
    return { c, z, pl, co, re, n: pl.length + co.length + re.length, key: c + (z.f || '') };
  },
  aviso(X) {
    if (!X.x || !X.q) return [];
    const e = ULP.de(X.q, X.Q, X.x.c),
      d = FZ.entre(X.x.f, e.z.f);
    if (!e.n || d > 1 || R5.lee(ULP.k).ok[e.key]) return [];
    return R5.av(
      'u',
      '🛍️',
      d ? 'Mañana es tu último día aquí. Pendientes:' : 'Hoy es tu último día aquí. Pendientes:',
      String(e.n),
      () => ULP.abre(),
    );
  },
  abre: () =>
    R5.abre(
      'Antes de dejar el país',
      'Las compras y los platos que te faltan en cada país, antes de tu último día ahí.',
      ULP.k,
      (P, pin) => {
        const V = R5.lee(ULP.k),
          hoy = FZ.hoy(),
          L = P.q.C.map((c) => ULP.de(P.q, P.Q, c)).filter((e) => e.n && (!e.z.f || e.z.f >= hoy));
        if (!L.length)
          return [
            R5.vacio(
              '🛍️',
              'Nada pendiente por comprar ni probar',
              'Anota compras o marca platos que quieres probar y aparecerán aquí.',
              HER.btn('Compras', () => R5.ir('compras'), 'sm'),
              HER.btn('Platos', () => R5.ir('platos'), 'ghost sm'),
            ),
          ];
        return L.map((e) => {
          const ok = !!V.ok[e.key],
            d = e.z.f ? FZ.entre(hoy, e.z.f) : null,
            cur = ((P.q.D[e.c].meta || {}).cur || [])[0];
          return h(
            'div',
            { class: 'r5c' + (ok ? ' apagada' : '') },
            h(
              'div',
              { class: 'r5h' },
              HER.nt('b', IDM.nom(e.c)),
              d == null
                ? null
                : d === 0
                  ? R5.et('Hoy es el último día', 'ojo')
                  : d === 1
                    ? R5.et('Mañana es el último día', 'ojo')
                    : HER.nt('span', FZ.corta(e.z.f)),
            ),
            e.co.length ? h('b', null, 'Por comprar') : null,
            ...e.co.map((x) =>
              h(
                'div',
                { class: 'r5par' },
                h(
                  'div',
                  { style: 'flex-wrap:wrap;align-items:center;justify-content:space-between' },
                  HER.nt('span', x.t + (x.q ? ' · ' + x.q : '')),
                  h(
                    'span',
                    { class: 'links' },
                    x.d ? R4.mapa(x.d + ' ' + IDM.nom(e.c)) : null,
                    HER.btn(
                      'Comprado',
                      () =>
                        CPR.paga(x, cur).addEventListener('close', () => {
                          AVI.re();
                          pin();
                        }),
                      'ghost sm',
                    ),
                  ),
                ),
              ),
            ),
            e.pl.length ? h('b', null, 'Por probar') : null,
            ...e.pl.map((x) =>
              h(
                'div',
                { class: 'r5par' },
                h(
                  'div',
                  { style: 'flex-wrap:wrap;align-items:center;justify-content:space-between' },
                  x.mio ? HER.nt('span', x.n) : h('span', null, x.n),
                  h(
                    'span',
                    { class: 'links' },
                    R4.mapa((x.mio ? x.n : IDM.t(x.n)) + ' ' + (x.z ? IDM.t(x.z) + ' ' : '') + IDM.nom(e.c)),
                    HER.btn(
                      'Ya lo probé',
                      () => {
                        if (
                          PLT.pon(e.c, x, (y) => {
                            y.e = 2;
                            y.f = hoy;
                          })
                        ) {
                          R5.refresca();
                          pin();
                          HER.deshacer('Plato probado', () => {
                            PLT.pon(e.c, x, (y) => {
                              y.e = 1;
                              y.f = '';
                            });
                            R5.refresca();
                            pin();
                          });
                        }
                      },
                      'ghost sm',
                    ),
                  ),
                ),
              ),
            ),
            e.re.length ? h('b', null, 'Regalos pendientes') : null,
            ...e.re.map(({ x, i }) =>
              h(
                'div',
                { class: 'r5par' },
                h(
                  'div',
                  { style: 'flex-wrap:wrap;align-items:center;justify-content:space-between' },
                  HER.nt('span', x.n),
                  HER.btn(
                    'Comprado',
                    () => {
                      const pon = (v) => {
                        const R = FZ.obj('regalos');
                        if (Array.isArray(R.L) && R.L[i]) {
                          R.L[i].ok = v;
                          HER.graba('regalos', R);
                        }
                        AVI.re();
                        pin();
                      };
                      pon(true);
                      HER.deshacer('Regalo comprado', () => pon(false));
                    },
                    'ghost sm',
                  ),
                ),
              ),
            ),
            h(
              'div',
              { class: 'links' },
              R5.calla(ULP.k, e.key, ok, pin, 'No avisar por este país'),
              e.co.length || e.re.length ? HER.btn('Tus bancos', () => BNK.abre(), 'ghost sm') : null,
            ),
          );
        });
      },
      {
        n: [
          FZ.nota(
            'Avisa el día anterior y el último día en cada país. Los regalos, que no tienen país, aparecen al final del viaje.',
          ),
        ],
      },
    ),
};
