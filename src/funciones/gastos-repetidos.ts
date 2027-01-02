import { ACM6 } from '../animaciones/copiloto-7';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { CPR } from '../viaje/compras';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';

/* 3. Gastos repetidos: mismo día, monto, moneda, categoría y pagador */
export const GRP = {
  k: 'r7-repetidos',
  lista() {
    const M = new Map();
    HER.lee('gastos').L.forEach((e) => {
      if (!(e.m > 0)) return;
      const k = [e.f, e.m, e.cur, e.cat, e.c || '', e.pg || ''].join('|');
      (M.get(k) || M.set(k, []).get(k)).push(e);
    });
    return [...M]
      .filter(([, L]) => L.length > 1)
      .map(([k, L]) => ({ key: (k + '|' + L.length).slice(0, 190), L, f: L[0].f }))
      .sort((a, b) => (a.f < b.f ? 1 : a.f > b.f ? -1 : 0));
  },
  aviso(X) {
    if (!X.Q || !X.Q.length || !X.fin) return [];
    const hoy = FZ.hoy();
    if (hoy > mas1(X.fin, 7)) return [];
    const V = R5.lee(GRP.k),
      L = GRP.lista().filter((g) => g.f >= mas1(hoy, -3) && g.f <= hoy && g.f >= X.Q[0].f && !V.ok[g.key]);
    if (!L.length) return [];
    const e = L[0].L[0];
    return R7.av(
      'g',
      '👯',
      '¿Anotaste dos veces este gasto?',
      R7.mas(L, () => GAS.plata(e.m, e.cur) + ' · ' + FZ.corta(e.f)),
      () => GRP.abre(),
      L.length > 1 ? {} : { b: ['Son distintos', () => R7.marca(GRP.k, L[0].key, 1, null, 'Aviso silenciado')] },
    );
  },
  quita(e, pin) {
    const V = HER.lee('gastos'),
      i = V.L.findIndex((y) => y.id === e.id);
    if (i < 0) return pin();
    const [y] = V.L.splice(i, 1);
    if (HER.graba('gastos', V)) {
      R5.refresca();
      pin();
      HER.deshacer('Gasto borrado', () => {
        const W = HER.lee('gastos');
        if (!W.L.some((z) => z.id === y.id)) W.L.splice(Math.min(i, W.L.length), 0, y);
        HER.graba('gastos', W);
        R5.refresca();
        pin();
      });
    }
  },
  abre: () =>
    R7.abre(
      'Gastos repetidos',
      'Gastos del mismo día con igual monto, moneda y categoría. Revisa si alguno se anotó dos veces.',
      GRP.k,
      (P, pin) => {
        const V = R5.lee(GRP.k),
          L = GRP.lista().filter((g) => !V.ok[g.key]),
          C = new Set(
            CPR.lee()
              .L.map((x) => x.g)
              .filter(Boolean),
          );
        if (!L.length)
          return [
            R5.vacio(
              '✅',
              'No hay gastos repetidos',
              'Si dos gastos del mismo día coinciden, aparecerán aquí.',
              HER.btn('Abrir gastos', () => R5.ir('gastos'), 'ghost sm'),
            ),
          ];
        return L.slice(0, 30).map((g) => {
          const e = g.L[0],
            F = g.L.map((y) => {
              const fijo = y.bo ? 'Tiene una boleta adjunta' : C.has(y.id) ? 'Viene de tu lista de compras' : '';
              return h(
                'div',
                { class: 'fzi' },
                h(
                  'div',
                  null,
                  y.t ? HER.nt('b', String(y.t)) : h('b', null, 'Sin descripción'),
                  h('small', null, h('span', null, y.cat), y.c ? HER.nt('span', ' · ' + IDM.nom(y.c)) : null),
                  fijo ? h('small', null, fijo) : null,
                ),
                fijo
                  ? HER.btn('Abrir gastos', () => R5.ir('gastos'), 'ghost sm')
                  : HER.btn('Borrar este', () => GRP.quita(y, pin), 'ghost sm'),
              );
            });
          if (ACM6.nuevo(g.key, 1)) ACM6.separa(F);
          return h(
            'div',
            { class: 'r5c' },
            h(
              'div',
              { class: 'r5h' },
              HER.nt('b', GAS.plata(e.m, e.cur) + ' × ' + g.L.length),
              HER.nt('span', FZ.corta(e.f)),
            ),
            e.cur !== 'CLP' ? R5.lin('Cada uno:', R7.$(e.k)) : null,
            ...F,
            h(
              'div',
              { class: 'links' },
              HER.btn('Son gastos distintos', () => R7.marca(GRP.k, g.key, 1, pin), 'sm'),
            ),
          );
        });
      },
      {
        libre: 1,
        n: [
          FZ.nota(
            'Nada se borra solo. Avisa por gastos de los últimos tres días, hasta una semana después del viaje. Los gastos con boleta o ligados a una compra se borran desde Gastos.',
          ),
        ],
      },
    ),
};
