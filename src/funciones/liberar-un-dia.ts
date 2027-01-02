import { ACM7 } from '../animaciones/copiloto-8';
import { RIT } from './ritmo-de-tus-dias';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';

/* 1. Liberar un día: reparte sus planes entre otros días del mismo país */
export const LBD = {
  k: 'r8-liberar',
  D: [60, 120, 250],
  /* días que pueden recibir planes */
  otros(x, Q) {
    const hoy = FZ.hoy();
    return Q.filter((z) => z.c === x.c && z.j !== x.j && (!z.f || z.f > hoy || (z.f === hoy && R5.ahora() < 15 * 60)));
  },
  plan(x, q, Q, V = R5.lee(LBD.k)) {
    const lim = R5.num(R5.lee(RIT.k).op.t, RIT.T, 480),
      km = R5.num(V.op.km, LBD.D, 120),
      L = R8.lista(x, q),
      M = L.filter(
        (y) => !y.r && !y.he && !(x.f === FZ.hoy() && y.h && HRR.min(y.h) + R8.du(x.c, y) <= R5.ahora()),
      ).sort((a, b) => R8.peso(R8.pri(x.c, a)) - R8.peso(R8.pri(x.c, b)) || R8.du(x.c, b) - R8.du(x.c, a)),
      O = LBD.otros(x, Q).map((z) => {
        const A = AGE.lista(z.c, q.D[z.c], z.j);
        return { z, A, m: RIT.carga(A, z.c).m };
      });
    const R = M.map((y) => {
      const C = O.map((o) => {
        const k = y.p
            ? R8.cerca(
                y.p,
                o.A.filter((w) => w.p).map((w) => w.p),
              )
            : null,
          n = RIT.carga([...o.A, y], x.c).m;
        return { o, k, n };
      })
        .filter((w) => (w.k == null || w.k <= km) && w.n <= lim)
        .sort(
          (a, b) =>
            (a.k == null ? 1 : 0) - (b.k == null ? 1 : 0) ||
            (a.k != null && Math.round(a.k / 15) !== Math.round(b.k / 15) ? a.k - b.k : 0) ||
            a.n - b.n ||
            Math.abs(a.o.z.j - x.j) - Math.abs(b.o.z.j - x.j),
        );
      const w = C[0];
      if (w) {
        w.o.A = [...w.o.A, y];
        w.o.m = w.n;
      }
      return { y, j: w ? w.o.z.j : y.p ? -1 : -2 };
    });
    return { R, O, F: L.filter((y) => y.r && y.r.k !== 'hotel' && y.r.f === x.f), km };
  },
  abre(c0?, j0?) {
    let i = null,
      E = {};
    return R8.abre(
      'Liberar un día',
      'Si necesitas dejar un día libre, reparte sus planes entre los otros días del mismo país.',
      LBD.k,
      (P, pin, pon) => {
        const Q = R5.prox(P.Q);
        if (!Q.length) return [R8.fin()];
        if (i == null) {
          i = c0 ? Q.findIndex((x) => x.c === c0 && x.j === j0) : -1;
          if (i < 0)
            i = Math.max(
              0,
              Q.findIndex((x) => AGE.lista(x.c, P.q.D[x.c], x.j).length),
            );
        }
        const x = Q[i],
          V = R5.lee(LBD.k),
          { R, O, F, km } = LBD.plan(x, P.q, P.Q, V),
          d = P.q.D[x.c];
        pon(x.c, x.f);
        const cab = [
          h(
            'div',
            { class: 'form' },
            R5.dias(Q, i, (v) => {
              i = v;
              E = {};
              pin();
            }),
            FZ.campo(
              'Distancia máxima',
              R5.sel(
                R7.num(LBD.D, (n) => n + ' km'),
                km,
                (v) => {
                  E = {};
                  R7.aj(LBD.k, 'km', v, pin);
                },
              ),
            ),
          ),
          F.length
            ? h(
                'div',
                { class: 'r6avi' },
                h(
                  'p',
                  null,
                  'Las reservas de este día no se mueven. Si no irás, cámbialas o cancélalas con quien reservaste.',
                ),
                ...F.map((y) =>
                  h(
                    'p',
                    null,
                    HER.nt('b', (y.h ? y.h + ' · ' : '') + y.r.t),
                    y.r.k === 'vuelo' ? null : HER.nt('span', ' · '),
                    R8.res(y.r, x.c),
                  ),
                ),
              )
            : null,
        ];
        if (!R.length)
          return [
            ...cab,
            R5.vacio(
              '🌿',
              'Este día ya está libre',
              'No tiene lugares ni actividades pendientes.',
              HER.btn('Abrir este día', () => R5.dia(P.Q, x), 'ghost sm'),
            ),
          ];
        const val = (r) =>
            E[r.y.id] != null && (E[r.y.id] < 0 || O.some((o) => o.z.j === E[r.y.id])) ? E[r.y.id] : r.j,
          op = (r) => [
            ...O.map((o) => [o.z.j, R7.fecha(o.z)]),
            ...(r.y.p ? [[-1, IDM.t('Dejar sin día')]] : []),
            [-2, IDM.t('Dejar en este día')],
          ],
          M = R.filter((r) => val(r) !== -2),
          Z = O.filter((o) => M.some((r) => val(r) === o.z.j));
        const C = R.map((r) => {
          const p = R8.pri(x.c, r.y);
          return h(
            'div',
            { class: 'r5c' },
            h('div', { class: 'r5h' }, R5.nom(r.y), p ? R5.et(p === 'imp' ? 'Imprescindible' : 'Opcional') : null),
            h(
              'div',
              { class: 'r5l' },
              HER.nt('span', (r.y.h ? r.y.h + ' · ' : '') + R5.du(R8.du(x.c, r.y))),
              r.y.p ? R8.lugar(r.y.p) : null,
            ),
            r.j < 0 ? h('div', null, R5.et('No cabe cerca en otro día', 'ojo')) : null,
            FZ.campo(
              'Adónde va',
              R8.sel(op(r), val(r), (v) => {
                E[r.y.id] = v;
                pin();
              }),
            ),
          );
        });
        if (ACM7.nuevo('l', R8.dk(x) + km)) ACM7.reparte(C);
        return [
          ...cab,
          ...C,
          Z.length ? R7.tit('Así quedarían los otros días') : null,
          Z.length
            ? h(
                'div',
                { class: 'dzr' },
                ...Z.map((o) => {
                  const A = AGE.lista(x.c, d, o.z.j),
                    n = RIT.carga([...A, ...M.filter((r) => val(r) === o.z.j).map((r) => r.y)], x.c).m;
                  return h(
                    'div',
                    null,
                    HER.nt('span', R7.fecha(o.z)),
                    HER.nt('b', R5.du(RIT.carga(A, x.c).m) + ' → ' + R5.du(n)),
                  );
                }),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            M.length
              ? HER.btn('Liberar este día', () => {
                  const T = M.map((r) => [r.y, val(r)]);
                  E = {};
                  R5.cambia(x.c, d, (W, I) => T.forEach(([y, j]) => R8.mueve(W, I, x.c, y, j)), 'Día liberado', pin);
                })
              : h('p', { class: 'm' }, 'Elige adónde va al menos un plan.'),
          ),
        ];
      },
      {
        n: [
          R8.tiempos(),
          FZ.nota(
            'Primero se acomodan los imprescindibles. Se proponen días donde todo cabe dentro del límite de Ritmo de tus días. Al mover un plan se borra su hora. Un lugar sin día sigue guardado. Lo de hoy que ya terminó no se mueve.',
          ),
        ],
      },
    );
  },
};
