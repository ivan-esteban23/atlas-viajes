import { ACM8 } from '../animaciones/copiloto-9';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';

/* 5. Cuotas del viaje */
export const CUO = {
  k: 'r9-cuotas',
  sano: (x) => {
    const t = R9.tx(x.t, 80),
      p = R9.mo(x.p),
      f = R9.fe(x.f),
      n = R9.en(x.n, 1, 120, 0);
    return t && p && f && n ? { t, p, f, n, g: R9.enlOk(x.g), gn: R9.tx(x.gn, 80) } : null;
  },
  cuotas: (x) => Array.from({ length: x.n }, (_, i) => ({ x, i: i + 1, f: R9.vez(x.f, 'm', i) })),
  ev(a, b) {
    return R9.lee(CUO.k).L.flatMap((x) =>
      CUO.cuotas(x)
        .filter((c) => c.f >= a && c.f <= b)
        .map((c) => ({
          g: 'cuo',
          id: x.id,
          f: c.f,
          t: x.t + ' (' + c.i + '/' + x.n + ')',
          p: x.p,
          i: '📆',
          sub: 'Cuota del viaje',
          go: () => CUO.abre(),
          nt: ['pla', 'Cuota del viaje:', 'r9cuo'],
        })),
    );
  },
  abre: () =>
    R9.abre(
      'Cuotas del viaje',
      'Cuánto pagarás cada mes por lo que compraste en cuotas, también después de volver.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          m0 = hoy.slice(0, 7),
          T = P.T,
          L = R9.lee(CUO.k).L,
          C = L.flatMap(CUO.cuotas).filter((c) => c.f.slice(0, 7) >= m0),
          G = R9.gastos(),
          M = {};
        if (C.length) {
          const u = C.map((c) => c.f)
            .sort()
            .pop();
          for (let i = 0; i < 240; i++) {
            const f = R9.vez(m0 + '-01', 'm', i);
            if (f > u) break;
            M[f.slice(0, 7)] = 0;
          }
          C.forEach((c) => (M[c.f.slice(0, 7)] += GAS.val(c.x.p)));
        }
        const E = Object.entries(M),
          mx = Math.max(1, ...(E.map((e) => e[1]) as any)),
          V = st.todo ? E : E.slice(0, 12),
          B = [],
          cl = (m) => (!T ? '' : m > T.b.slice(0, 7) ? 'de' : m >= T.a.slice(0, 7) ? 'en' : '');
        const filas = V.map(([m, v]) => {
          const i = h('i', { style: `width:${((v as any) / mx) * 100}%` });
          B.push(i);
          return h(
            'div',
            { class: cl(m) || null },
            R9.nt('span', R9.mes(m)),
            h('div', { 'aria-hidden': 'true' }, i),
            R9.nt('b', R9.tot(v)),
          );
        });
        if (ACM8.nuevo('q', R8.hu(V))) ACM8.barras(B);
        const F = (x) => {
          const g = R9.suelto(x.g),
            otro = x.g && !g;
          return R9.form(
            x.id ? 'Editar compra en cuotas' : 'Nueva compra en cuotas',
            [
              ['t', 'Nombre', 't', { r: 1, w: 1, p: 'Ej.: pasajes de avión' }],
              ['p', 'Monto de cada cuota', 'm', { r: 1 }],
              ['n', 'Número de cuotas', 'n', { a: 1, b: 120 }],
              ['f', 'Fecha de la primera cuota', 'f', { r: 1 }],
              [
                'g',
                'Gasto ya anotado (opcional)',
                'S',
                {
                  w: 1,
                  z: 'Sin enlazar',
                  O: [...(otro ? [['~', x.gn || '—']] : []), ...G.map((e) => [e.id, R9.gnom(e)])],
                },
              ],
            ],
            { n: 3, f: hoy, ...x, g: otro ? '~' : g },
            (r) => {
              const e = G.find((e) => e.id === r.g);
              R9.hecho(
                CUO.k,
                {
                  ...r,
                  id: x.id || HER.id(),
                  g: r.g === '~' ? x.g : R9.enl(e ? e.id : ''),
                  gn: r.g === '~' ? x.gn : e ? e.t || IDM.t(e.cat) : '',
                },
                st,
                pin,
              );
            },
            st.cierra,
            (I) =>
              I.g.addEventListener('change', () => {
                const e = G.find((e) => e.id === I.g.value);
                if (e && !I.t.value.trim()) I.t.value = e.t || IDM.t(e.cat);
              }),
          );
        };
        const des = T ? C.filter((c) => c.f > T.b) : [];
        return [
          C.length
            ? [
                h(
                  'div',
                  { class: 'r6cif' },
                  R7.cif('Este mes', R9.tot(M[m0] || 0)),
                  R7.cif('Total desde este mes', R9.tot(R9.suma(C.map((c) => c.x.p)))),
                  T ? R7.cif('Después de volver', R9.tot(R9.suma(des.map((c) => c.x.p)))) : null,
                ),
                h('div', { class: 'r9mes' }, ...filas),
                T
                  ? h(
                      'div',
                      { class: 'r7ley r9ley' },
                      ...[
                        ['', 'Antes del viaje'],
                        ['en', 'Meses del viaje'],
                        ['de', 'Después del viaje'],
                      ]
                        .filter(([c]) => V.some(([m]) => cl(m) === c))
                        .map(([c, t]) => h('span', null, h('i', { class: c || null }), h('span', null, t))),
                    )
                  : null,
                E.length > 12
                  ? R9.acc(
                      R9.b(st.todo ? 'Mostrar menos' : 'Mostrar todos los meses', () => {
                        st.todo = !st.todo;
                        pin();
                      }),
                    )
                  : null,
              ]
            : null,
          R9.alta(st, 'Agregar una compra en cuotas', F),
          L.length
            ? L.map((x) => {
                const Q = CUO.cuotas(x),
                  s = Q.find((c) => c.f >= hoy),
                  e = G.find((e) => e.id === R9.suelto(x.g));
                return h(
                  'div',
                  { class: 'r5c' + (s ? '' : ' apagada') },
                  h('div', { class: 'r5h' }, R9.nt('b', x.t), R9.nt('b', x.n + ' × ' + R9.$(x.p))),
                  s
                    ? R9.lin('Próxima cuota:', s.i + '/' + x.n + ' · ' + R9.f(s.f))
                    : R9.tags(R5.et('Terminada', 'bien')),
                  R9.lin('Última cuota:', R9.f(Q[Q.length - 1].f)),
                  R9.lin('Total:', GAS.plata(x.p.m * x.n, x.p.cur)),
                  e
                    ? R9.lin('Enlazada en Gastos:', R9.gnom(e))
                    : x.g
                      ? R9.lin(
                          R9.suelto(x.g) ? 'El gasto enlazado ya no existe.' : 'Enlazada a un gasto de otro viaje:',
                          R9.suelto(x.g) ? null : x.gn,
                        )
                      : null,
                  R9.acc(...R9.ed(CUO.k, x, st, pin)),
                );
              })
            : st.ed
              ? null
              : R5.vacio('📆', 'No hay compras en cuotas', 'Anota el monto de la cuota y cuántas son.'),
        ];
      },
      {
        libre: 1,
        n: [
          R9.nota(
            'Se usa el monto de la cuota que escribes, sin calcular intereses. Nada de esto se suma a Gastos ni al presupuesto. Si la misma cuota está en Pagos y plazos, déjala en un solo lugar.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarCUO() {
  R9.S[CUO.k] = CUO.sano;
}
