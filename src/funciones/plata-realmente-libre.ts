import { ACM7 } from '../animaciones/copiloto-8';
import { GDI } from './gasto-del-dia';
import { h } from '../nucleo/dom';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { CPR } from '../viaje/compras';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { PAG } from '../viaje/pagos-y-plazos';
import { PRE } from '../viaje/presupuesto';
import { DZ } from '../viaje/ventana';

/* 8. Plata realmente libre: presupuesto menos lo gastado y lo comprometido */
export const PRL = {
  k: 'r8-plata',
  de(q, Q, V = R5.lee(PRL.k)) {
    const G = HER.lee('gastos'),
      A = PRE.arma(q, G),
      R = HER.lee('reservas').L,
      hoy = FZ.hoy(),
      s = (L) => L.reduce((a, e) => a + e.k, 0),
      b = R7.clp(A.b),
      g = s(G.L),
      P = PAG.lee()
        .L.filter((p) => p.k === 'pago' && !p.ok)
        .sort(PAG.ord)
        .map((p) => {
          const r = R.find((r) => r.id === p.r);
          return { p, r, v: p.p ? p.p.k : 0, cat: (r && PAG.CAT[r.k]) || '' };
        }),
      pe = P.reduce((a, e) => a + e.v, 0),
      /* vuelos y alojamiento presupuestados que aún no figuran como gasto ni como pago */
      fi = (cat) => {
        const pre =
          cat === 'Vuelos'
            ? R7.clp(A.vu.v)
            : A.P.reduce((a, x) => a + R7.clp((x.F.find((y) => y.cat === cat) || { v: 0 }).v), 0);
        return Math.max(
          0,
          pre - s(G.L.filter((e) => e.cat === cat)) - P.filter((e) => e.cat === cat).reduce((a, e) => a + e.v, 0),
        );
      },
      C = CPR.lee().L.filter((x) => !x.ok && x.p && x.p.k > 0 && q.C.includes(x.c)),
      co = C.reduce((a, x) => a + x.p.k, 0),
      D = Q.filter((x) => !x.f || x.f >= hoy),
      op = { f: V.op.f === 0 ? 0 : 1, i: V.op.i === 0 ? 0 : 1, c: V.op.c === 1 ? 1 : 0 },
      fijo = D.length ? fi('Vuelos') + fi('Alojamiento') : 0,
      imp = D.length ? R7.clp(A.im.v) : 0,
      ap = (op.f ? fijo : 0) + (op.i ? imp : 0) + (op.c ? co : 0),
      l = b - g - pe - ap,
      /* lo gastado hoy en el día a día se suma de vuelta para no encoger el cupo de hoy */
      gh = s(G.L.filter((e) => e.f === hoy && GDI.F(e))),
      dia = D.length ? Math.max(0, l + gh) / D.length : 0,
      B = A.P.reduce((a, x) => a + R7.clp(x.F.filter(GDI.F).reduce((m, y) => m + y.v, 0)), 0) / Q.length;
    return {
      b,
      g,
      P,
      pe,
      C,
      co,
      op,
      fijo,
      imp,
      ap,
      l,
      D: D.length,
      dia,
      gh,
      B,
      sin: P.filter((e) => !e.v).length,
      key: (Q[0].f || '') + '|' + R8.hu([P.map((e) => [e.p.id, e.p.f, Math.round(e.v)]), l < 0]),
    };
  },
  aviso(X) {
    if (!X.x || !X.q) return [];
    const V = R5.lee(PRL.k);
    if (!PAG.lee().L.some((p) => p.k === 'pago' && !p.ok && p.p && p.p.k > 0)) return [];
    const o = PRL.de(X.q, X.Q, V);
    if (!o.b || V.ok[o.key]) return [];
    if (o.l < 0 && o.b - o.g >= 0)
      return R8.av('p', '👛', 'Con lo comprometido te faltarían', R7.$m(-o.l), () => PRL.abre(), R8.no(PRL.k, o.key));
    if (o.l >= 0 && o.B && o.dia < o.B * 0.6)
      return R8.av(
        'p',
        '👛',
        'Descontando lo comprometido, te queda por día',
        R7.$m(o.dia),
        () => PRL.abre(),
        R8.no(PRL.k, o.key),
      );
    return [];
  },
  abre: () =>
    R8.abre(
      'Plata realmente libre',
      'Lo que te queda del presupuesto después de apartar lo que ya sabes que vas a pagar.',
      PRL.k,
      (P, pin) => {
        const V = R5.lee(PRL.k),
          o = PRL.de(P.q, P.Q, V),
          ok = !!V.ok[o.key],
          ir = h(
            'div',
            { class: 'links' },
            HER.btn('Abrir pagos y plazos', () => R5.ir('pagos'), 'ghost sm'),
            HER.btn('Abrir presupuesto', () => R5.ir('presupuesto'), 'ghost sm'),
            HER.btn('Abrir gastos', () => R5.ir('gastos'), 'ghost sm'),
          );
        if (!(o.b > 0))
          return [
            R5.vacio('👛', 'Todavía no hay presupuesto', 'Define un presupuesto y aquí verás cuánto queda libre.'),
            ir,
          ];
        const mx = Math.max(o.b, o.g + o.pe + o.ap, 1),
          T = [
            ['g', 'Gastado', o.g],
            ['c', 'Por pagar', o.pe],
            ['a', 'Apartado', o.ap],
          ].filter((t) => t[2] > 0),
          B = T.map((t) => h('i', { class: t[0], style: `width:${(t[2] / mx) * 100}%` }));
        if (ACM7.nuevo('p', Math.round(o.l))) ACM7.reduce(B);
        const sw = (k, t, v) =>
            v > 0
              ? h(
                  'label',
                  { class: 'r8sw' },
                  h('input', {
                    type: 'checkbox',
                    checked: o.op[k] ? '' : null,
                    on: { change: (e) => R7.aj(PRL.k, k, e.target.checked ? 1 : 0, pin) },
                  }),
                  h('span', null, t),
                  HER.nt('b', R7.$(v)),
                )
              : null,
          W = [
            sw('f', 'Vuelos y alojamiento del presupuesto aún sin pagar', o.fijo),
            sw('i', 'Reserva para imprevistos', o.imp),
            sw('c', 'Compras pendientes de tu lista', o.co),
          ].filter(Boolean);
        return [
          h(
            'div',
            { class: 'fzt' + (o.l < 0 ? ' ojo' : '') },
            h('small', null, o.l < 0 ? 'Te faltaría' : 'Libre para gastar'),
            HER.nt('strong', R7.$(Math.abs(o.l))),
          ),
          h('div', { class: 'r8pl', 'aria-hidden': 'true' }, ...B),
          h(
            'div',
            { class: 'r7ley r8ley' },
            ...T.map((t) => h('span', null, h('i', { class: t[0] }), h('span', null, t[1]))),
            o.l > 0 ? h('span', null, h('i', { class: 'l' }), h('span', null, 'Libre')) : null,
          ),
          o.D
            ? h(
                'div',
                { class: 'r6cif' },
                R7.cif('Libre por día', R7.$(o.dia)),
                R7.cif('Días que quedan, con hoy', o.D),
                P.x ? R7.cif('Gastado hoy', R7.$(o.gh)) : null,
              )
            : null,
          h(
            'div',
            { class: 'dzr' },
            DZ.fila('Presupuesto total', R7.$(o.b)),
            DZ.fila('Gastado', '− ' + R7.$(o.g)),
            DZ.fila('Pagos pendientes', '− ' + R7.$(o.pe)),
            DZ.fila('Apartado', '− ' + R7.$(o.ap)),
          ),
          W.length ? R7.tit('Qué apartar') : null,
          ...W,
          R7.tit('Pagos pendientes'),
          o.P.length
            ? h(
                'div',
                { class: 'fzl' },
                ...o.P.map((e) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      HER.nt('b', e.p.t),
                      h(
                        'small',
                        null,
                        h('span', null, PAG.cuando(e.p.f)),
                        e.r && e.r.t !== e.p.t ? HER.nt('span', ' · ' + e.r.t) : null,
                      ),
                      e.r ? R8.res(e.r, P.c) : null,
                    ),
                    e.v ? HER.nt('b', R7.$(e.v)) : h('small', null, 'Sin monto'),
                  ),
                ),
              )
            : h(
                'p',
                { class: 'm' },
                'No tienes pagos pendientes. Las reservas no guardan precio: anota lo que falta pagar en Pagos y plazos.',
              ),
          o.sin
            ? h('div', { class: 'r6avi' }, h('p', null, 'Hay pagos pendientes sin monto que no se descontaron.'))
            : null,
          ir,
          P.x && o.pe > 0
            ? h('div', { class: 'links' }, R7.calla(PRL.k, o.key, ok, pin, 'No avisar mientras esto no cambie'))
            : null,
        ];
      },
      {
        n: [
          R6.fuente(
            'tus gastos y pagos anotados y tu presupuesto del Atlas, que parte de los costos estimados de cada país, revisados el 29 de diciembre de 2026.',
          ),
          R5.fuente(
            'RoamPlans: How to Calculate a Daily Travel Budget',
            'https://roamplans.com/how-to-calculate-your-daily-travel-budget/',
          ),
          R7.cambio(),
          FZ.nota(
            'No es el saldo de tu banco. Si un pago de hotel o vuelo no está ligado a su reserva, desactiva ese apartado para no contarlo dos veces. Avisa durante el viaje si hay pagos pendientes y lo libre no alcanza o queda bajo el 60 % de tu gasto diario previsto.',
          ),
        ],
      },
    ),
};
