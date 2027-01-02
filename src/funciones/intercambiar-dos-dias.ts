import { ACM6 } from '../animaciones/copiloto-7';
import { RIT } from './ritmo-de-tus-dias';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { CLI } from '../viaje/clima';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RSV } from '../viaje/reservas';
import { RUD } from '../viaje/ruta-del-dia';

/* 9. Intercambiar dos días */
export const ICD = {
  k: 'r7-intercambio',
  clima(G, x) {
    const g = R7.grupo(G, x),
      V = CLI.mem || store.get('pronostico', null),
      y = g && x.f && V && V.P && V.P[CLI.k(g)];
    return y && y.D && y.D[x.f] ? { v: y.D[x.f], t: y.t } : null;
  },
  abre(c0?, j0?) {
    let a = null,
      b = null,
      G = [],
      mov = 0;
    return R7.abre(
      'Intercambiar dos días',
      'Cambia los lugares y actividades de un día por los de otro del mismo país.',
      ICD.k,
      (P, pin, pon) => {
        const Q = R5.prox(P.Q),
          C = [...new Set(Q.map((x) => x.c))].filter((c) => Q.filter((x) => x.c === c).length > 1),
          A = Q.filter((x) => C.includes(x.c));
        if (!A.length)
          return [
            R5.vacio(
              '🔀',
              'No hay dos días para intercambiar',
              'Necesitas al menos dos días por delante en un mismo país.',
              HER.btn('Ir al plan', () => R5.ir('plan')),
            ),
          ];
        const V = R5.lee(ICD.k),
          bu = (c, j) => A.findIndex((x) => x.c === c && x.j === j);
        if (a == null) {
          a = c0 ? bu(c0, j0) : bu(V.op.c, V.op.a);
          if (a < 0) a = 0;
          b = c0 ? -1 : bu(V.op.c, V.op.b);
        }
        const x = A[a],
          d = P.q.D[x.c],
          O = A.map((y, n) => [y, n]).filter(([y, n]) => y.c === x.c && n !== a);
        if (!O.some(([, n]) => n === b)) b = O[0][1];
        const y = A[b];
        pon(x.c, x.f);
        const rec = () => {
            const W = R5.lee(ICD.k);
            W.op = { c: A[a].c, a: A[a].j, b: A[b] ? A[b].j : -1 };
            R5.gr(ICD.k, W);
            pin();
          },
          op = ([z, n]) => [n, R7.fecha(z) + (z.f ? ' · ' + IDM.nom(z.c) : '')];
        const Lx = AGE.lista(x.c, d, x.j),
          Ly = AGE.lista(x.c, d, y.j),
          R = [x, y].flatMap((z) => (z.f ? RSV.dia(z.f).filter((r) => r.k !== 'hotel' && r.f === z.f) : [])),
          W = [ICD.clima(G, x), ICD.clima(G, y)];
        const col = (z, L, w) =>
          h(
            'div',
            { class: 'r5c' },
            h('div', { class: 'r5h' }, HER.nt('b', R7.fecha(z)), HER.nt('span', R5.du(RIT.carga(L, z.c).m))),
            w
              ? h(
                  'div',
                  { class: 'r5l' },
                  HER.nt('span', CLI.cod(w.v[0])[1]),
                  h('span', null, CLI.cod(w.v[0])[2]),
                  w.v[3] != null ? HER.nt('span', '· 💧' + w.v[3] + ' %') : null,
                )
              : null,
            L.length
              ? h(
                  'ul',
                  null,
                  ...L.map((e) =>
                    h(
                      'li',
                      null,
                      e.h ? HER.nt('small', e.h) : null,
                      R5.nom(e, 'span'),
                      e.p ? R6.mapa(e.p.q || e.p.n) : null,
                    ),
                  ),
                )
              : h('p', { class: 'm' }, 'Día libre'),
          );
        const K = [col(x, Lx, W[0]), col(y, Ly, W[1])];
        if (mov) {
          mov = 0;
          ACM6.cruza(K);
        }
        const gx = R7.donde(x, P.q),
          gy = R7.donde(y, P.q),
          lejos = Lx.length && Ly.length && RUD.km(gx, gy) > 60,
          w = W.find(Boolean);
        return [
          h(
            'div',
            { class: 'form' },
            FZ.campo(
              'Este día',
              R5.sel(
                A.map((z, n) => op([z, n])),
                a,
                (v) => {
                  a = v;
                  rec();
                },
              ),
            ),
            FZ.campo(
              'Se cambia por',
              R5.sel(O.map(op), b, (v) => {
                b = v;
                rec();
              }),
            ),
          ),
          h('div', { class: 'r7dos' }, ...K),
          R.length
            ? h(
                'div',
                { class: 'r6avi' },
                h('p', null, 'Tus reservas con fecha no se mueven: revísalas antes.'),
                ...R.map((r) => h('p', null, HER.nt('b', FZ.corta(r.f) + (r.h ? ' ' + r.h : '') + ' · ' + r.t))),
              )
            : null,
          lejos
            ? h(
                'div',
                { class: 'r6avi' },
                h(
                  'p',
                  null,
                  'Estos días están en zonas lejanas entre sí. Revisa que calcen con tu alojamiento y tus traslados.',
                ),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            Lx.length || Ly.length
              ? HER.btn('Intercambiar estos días', () => {
                  mov = 1;
                  R5.cambia(
                    x.c,
                    d,
                    (Z, I) => {
                      const n = I.length;
                      [I[x.j], I[y.j]] = [I[y.j], I[x.j]];
                      Z.act.forEach((t) => {
                        if (t.c !== x.c) return;
                        const j = Math.min(t.j, n - 1);
                        if (j === x.j) t.j = y.j;
                        else if (j === y.j) t.j = x.j;
                      });
                    },
                    'Días cambiados',
                    pin,
                  );
                })
              : h('p', { class: 'm' }, 'Los dos días están vacíos.'),
          ),
          w
            ? h(
                'p',
                { class: 'nota2' },
                h('span', null, 'Pronóstico:'),
                HER.nt('span', ' '),
                h(
                  'a',
                  { class: 'lnk', href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener', 'data-nt': true },
                  'Open-Meteo',
                ),
                HER.nt('span', ' (CC BY 4.0)' + (w.t ? ' · ' + FZ.corta(HER.iso(new Date(w.t))) : '')),
              )
            : null,
        ];
      },
      {
        pre: async (P) => {
          G = await CLI.grupos(P.q);
        },
        n: [FZ.nota('Cada lugar y actividad conserva su hora. El pronóstico aparece solo si ya lo cargaste en Clima.')],
      },
    );
  },
};
