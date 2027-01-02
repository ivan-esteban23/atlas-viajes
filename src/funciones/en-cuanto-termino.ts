import { ACM6 } from '../animaciones/copiloto-7';
import { GSV } from './dias-sin-gastos-anotados';
import { GDI } from './gasto-del-dia';
import { h } from '../nucleo/dom';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { PRE } from '../viaje/presupuesto';
import { DZ } from '../viaje/ventana';

/* 2. ¿En cuánto termino? Proyecta el gasto diario hasta el final del viaje */
export const PRY = {
  k: 'r7-proyeccion',
  de(q, Q) {
    const V = HER.lee('gastos'),
      A = PRE.arma(q, V),
      hoy = FZ.hoy(),
      ini = Q[0].f,
      fin = Q[Q.length - 1].f,
      B = {},
      s = (L) => L.reduce((a, e) => a + e.k, 0);
    A.P.forEach((p) => {
      const b = R7.clp(p.F.filter(GDI.F).reduce((a, y) => a + y.v, 0));
      B[p.c] = { b, d: p.n ? b / p.n : 0, n: p.n };
    });
    const b = Object.values(B).reduce((a, y) => a + (y as any).b, 0),
      G = V.L.filter((e) => GDI.F(e) && B[e.c]),
      D = {};
    G.forEach((e) => (D[e.f] = (D[e.f] || 0) + e.k));
    const W = R5.lee(GSV.k),
      O = Q.filter((x) => x.f < hoy && (D[x.f] > 0 || W.ok[x.f])),
      go = O.reduce((a, x) => a + (D[x.f] || 0), 0),
      bo = O.reduce((a, x) => a + B[x.c].d, 0),
      r = O.length ? go / O.length : 0,
      fa = bo ? go / bo : 0,
      est = (x) => (bo ? B[x.c].d * fa : r),
      R = Q.filter((x) => x.f >= hoy),
      g = s(G),
      fu = R.reduce((a, x) => a + Math.max(0, est(x) - (D[x.f] || 0)), 0),
      F = A.P.map((p) => p.F.find((y) => y.cat === 'Alojamiento')).concat(A.vu),
      fijo = F.reduce((a, y) => a + R7.clp(Math.max(y.v, y.g)), 0) + R7.clp(A.ot);
    return {
      b,
      g,
      fu,
      t: g + fu,
      r,
      n: O.length,
      R: R.length,
      ok: O.length >= 2 && go > 0,
      fijo,
      tot: g + fu + fijo,
      pre: R7.clp(A.b),
      ini,
      fin,
      queda: R.length ? Math.max(0, (b as any) - g) / R.length : 0,
    };
  },
  aviso(X) {
    if (!X.x || !X.q || !X.Q || !X.Q.length) return [];
    const id = X.Q[0].f;
    if (R5.lee(PRY.k).ok[id]) return [];
    const o = PRY.de(X.q, X.Q);
    if (!o.ok || !o.b || o.t <= (o.b as any) * 1.1) return [];
    return R7.av('p', '📈', 'A este ritmo te pasarías por', R7.$m(o.t - (o.b as any)), () => PRY.abre(), {
      b: ['Está bien así', () => R7.marca(PRY.k, id, 1, null, 'Aviso silenciado')],
    });
  },
  abre: () =>
    R7.abre(
      '¿En cuánto termino?',
      'Proyecta cuánto habrás gastado al terminar el viaje si sigues a este ritmo.',
      PRY.k,
      (P, pin) => {
        const o = PRY.de(P.q, P.Q),
          ir = h(
            'div',
            { class: 'links' },
            HER.btn('Abrir presupuesto', () => R5.ir('presupuesto'), 'ghost sm'),
            HER.btn('Abrir gastos', () => R5.ir('gastos'), 'ghost sm'),
          );
        if (!o.ok)
          return [
            R5.vacio(
              '📈',
              'Faltan días con gastos',
              'Para proyectar hacen falta al menos dos días completos del viaje con gastos anotados.',
            ),
            ir,
          ];
        const dif = o.t - (o.b as any),
          ojo = (o.b as any) > (0 as any) && dif > 0,
          mx = Math.max(o.t, o.b as any, 1),
          fu = h('i', { class: 'fu', style: `width:${(o.fu / mx) * 100}%` }),
          ok = !!R5.lee(PRY.k).ok[o.ini];
        if (ACM6.nuevo('p', Math.round(o.t))) ACM6.avanza(fu);
        return [
          h(
            'div',
            { class: 'fzt' + (ojo ? ' ojo' : '') },
            h('small', null, o.R ? 'Terminarías gastando' : 'Gastaste en el día a día'),
            HER.nt('strong', R7.$m(o.t)),
            o.b
              ? h(
                  'span',
                  null,
                  h('span', null, dif > 0 ? 'Sobre el presupuesto:' : 'Bajo el presupuesto:'),
                  HER.nt('b', ' ' + R7.$m(Math.abs(dif))),
                )
              : null,
          ),
          h(
            'div',
            { class: 'r7pr' + (ojo ? ' ojo' : ''), 'aria-hidden': 'true' },
            h('div', null, h('i', { style: `width:${(o.g / mx) * 100}%` }), fu),
            o.b ? h('b', { style: `left:${((o.b as any) / mx) * 100}%` }) : null,
          ),
          h(
            'div',
            { class: 'r7ley' + (ojo ? ' ojo' : '') },
            h('span', null, h('i'), h('span', null, 'Gastado')),
            o.fu ? h('span', null, h('i', { class: 'fu' }), h('span', null, 'Proyectado')) : null,
            o.b ? h('span', null, h('i', { class: 'li' }), h('span', null, 'Presupuesto')) : null,
          ),
          h('div', { class: 'r6cif' }, R7.cif('Gastado', R7.$m(o.g)), R7.cif('Presupuesto diario total', R7.$m(o.b))),
          h(
            'div',
            { class: 'dzr' },
            DZ.fila('Tu gasto promedio por día', R7.$m(o.r)),
            DZ.fila('Días usados para el promedio', String(o.n)),
            o.R ? DZ.fila('Días que quedan, con hoy', String(o.R)) : null,
            o.R && o.b ? DZ.fila('Para no pasarte, gasta por día hasta', R7.$m(o.queda)) : null,
          ),
          R7.tit('Viaje completo'),
          h(
            'div',
            { class: 'dzr' },
            DZ.fila('Vuelos, alojamiento y otros países', R7.$m(o.fijo)),
            DZ.fila('Total proyectado', R7.$m(o.tot)),
            DZ.fila('Presupuesto total con imprevistos', R7.$m(o.pre)),
          ),
          ir,
          (o.R && o.t > (o.b as any) * 1.1) || ok
            ? h('div', { class: 'links' }, R7.calla(PRY.k, o.ini, ok, pin, 'No avisar en este viaje'))
            : null,
        ];
      },
      {
        f: 1,
        n: [
          R6.fuente(
            'tus gastos anotados y tu presupuesto del Atlas, que parte de los costos estimados de cada país, revisados el 29 de diciembre de 2026.',
          ),
          R7.cambio(),
          FZ.nota(
            'La cifra principal deja fuera vuelos y alojamiento. El promedio usa los días completos con gastos o marcados sin gasto. En los demás países se ajusta según lo que cuesta cada uno. Para vuelos y alojamiento se toma lo mayor entre lo presupuestado y lo gastado. Avisa si la proyección supera el presupuesto en más de 10 %.',
          ),
        ],
      },
    ),
};
