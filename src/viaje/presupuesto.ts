import { byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { AHO } from './ahorro';
import { BAN } from './banderas';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { VIS } from './vistas';

/* ===== presupuesto contra gasto real, por país y categoría ===== */
export const PRE = {
  c: '',
  /* reparto de referencia del gasto diario estimado; cada monto se puede cambiar */
  R: { Alojamiento: 0.4, Comida: 0.27, Transporte: 0.13, 'Entradas y tours': 0.12, Compras: 0.08 },
  arma(q, V) {
    const p = Math.max(1, PLAN.pers),
      Q = HER.dias(q),
      hoy = HER.iso(new Date()),
      pp = V.pp || {},
      est = (c) => {
        const d = q.D[c];
        return (d.dia[S.lv] + (p === 1 ? d.solo[S.lv] : 0)) * IT.n(c, d) * p * MON.f;
      },
      pl = AHO.plan(q),
      k = V.pre && pl ? GAS.val(V.pre) / pl : 1,
      cel = (c, cat, base) => {
        const x = pp[c] && pp[c][cat];
        return { v: x ? GAS.val(x) : base * k, mio: !!x };
      },
      P = q.C.map((c) => {
        const X = Q.filter((x) => x.c === c),
          fe = X.length && X[0].f,
          el = fe ? X.filter((x) => x.f <= hoy).length : 0,
          E = est(c),
          F = GAS.C.filter((x) => x !== 'Vuelos').map((cat) => ({
            cat,
            ...cel(c, cat, E * (PRE.R[cat] || 0)),
            g: GAS.suma(V.L.filter((e) => e.c === c && e.cat === cat)),
          }));
        return {
          c,
          n: X.length,
          el,
          fe: !!fe,
          F,
          b: F.reduce((a, x) => a + x.v, 0),
          g: F.reduce((a, x) => a + x.g, 0),
        };
      }),
      vu = {
        cat: 'Vuelos',
        ...cel('*', 'Vuelos', PLAN.fly * p * MON.f),
        g: GAS.suma(V.L.filter((e) => e.cat === 'Vuelos')),
      },
      ot = GAS.suma(V.L.filter((e) => e.cat !== 'Vuelos' && !q.C.includes(e.c))),
      sub = P.reduce((a, x) => a + x.b, 0) + vu.v,
      im = {
        cat: 'Imprevistos',
        ...cel('*', 'Imprevistos', ((q.C.reduce((a, c) => a + est(c), 0) + PLAN.fly * p * MON.f) * PLAN.imp) / 100),
      };
    return { P, vu, im, ot, b: sub + im.v, g: P.reduce((a, x) => a + x.g, 0) + vu.g + ot, Q };
  },
  /* lo previsto a hoy: el presupuesto por los días que ya pasaron */
  juicio(x) {
    if (!x.b) return ['', 'Sin presupuesto'];
    if (x.g > x.b) return ['mal', 'Te pasaste por ' + GAS.fmt(x.g - x.b)];
    if (!x.g) return ['', 'Sin gastos todavía'];
    if (x.fe && x.el > 0 && x.el < x.n && x.g > ((x.b * x.el) / x.n) * 1.1)
      return ['ojo', 'Vas por sobre lo previsto a hoy'];
    return ['bien', 'Vas bien'];
  },
  barra(v, t, m?) {
    return h(
      'div',
      { class: 'prb' + (v > t ? ' pas' : ''), 'aria-hidden': 'true' },
      h('i', { style: 'width:' + Math.min(100, t ? (v / t) * 100 : v ? 100 : 0) + '%' }),
      m > 0 && m < 1 ? h('b', { style: 'left:' + m * 100 + '%' }) : null,
    );
  },
  pinta(b, q) {
    const V = HER.lee('gastos');
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'Tu presupuesto, país por país',
          'Agrega un país a tu plan y verás cuánto podrías gastar en cada categoría y cuánto llevas.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    if (PRE.c && !q.C.includes(PRE.c)) PRE.c = '';
    const A = PRE.arma(q, V),
      uno = A.P.find((x) => x.c === PRE.c),
      T = { b: A.b, g: A.g, fe: A.P.every((x) => x.fe), n: A.Q.length, el: A.P.reduce((a, x) => a + x.el, 0) },
      X = uno || T;
    /* en el total, el avance previsto suma los vuelos completos más los días pasados de cada país */
    const esp = uno
        ? (X.b * X.el) / Math.max(1, X.n)
        : A.vu.v + A.P.reduce((a, x) => a + (x.b * x.el) / Math.max(1, x.n), 0),
      curso = X.fe && X.el > 0 && X.el < X.n,
      [cl, tx] = uno
        ? PRE.juicio(X)
        : X.g > X.b || !X.g
          ? PRE.juicio(X)
          : curso && X.g > esp * 1.1
            ? ['ojo', 'Vas por sobre lo previsto a hoy']
            : ['bien', 'Vas bien'],
      pon = (c, cat) => (e) => {
        const W = HER.lee('gastos'),
          n = GAS.num(e.target.value),
          v = e.target.value.trim();
        W.pp = W.pp || {};
        const o = (W.pp[c] = W.pp[c] || {});
        if (v && n >= 0) o[cat] = GAS.arma(n, MON.c);
        else delete o[cat];
        if (HER.graba('gastos', W)) VIS.pinta();
      },
      fila = (c, x) =>
        h(
          'div',
          { class: 'prf' },
          h('span', null, x.cat),
          x.g == null ? h('span') : PRE.barra(x.g, x.v),
          h(
            'div',
            { class: 'prn' },
            x.g == null ? null : HER.nt('b', GAS.fmt(x.g)),
            h(
              'label',
              null,
              HER.nt('span', '/'),
              h('input', {
                type: 'text',
                inputmode: 'numeric',
                autocomplete: 'off',
                'aria-label': 'Presupuesto de ' + x.cat,
                class: x.mio ? 'mio' : null,
                value: Math.round(x.v).toLocaleString(IDM.loc),
                on: { focus: (e) => e.target.select(), change: pon(c, x.cat) },
              }),
            ),
          ),
          x.g == null
            ? h('small')
            : h(
                'small',
                { class: x.g > x.v ? 'mal' : null },
                x.g > x.v ? 'Te pasaste por ' + GAS.fmt(x.g - x.v) : 'Quedan ' + GAS.fmt(x.v - x.g),
              ),
        ),
      suma = GAS.C.filter((c) => c !== 'Vuelos').map((cat) => {
        const F = A.P.map((x) => x.F.find((y) => y.cat === cat));
        return { cat, v: F.reduce((a, x) => a + x.v, 0), g: F.reduce((a, x) => a + x.g, 0) };
      }),
      mio = Object.values(V.pp || {}).some((o) => Object.keys(o).length);
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Presupuesto y gasto real'),
          h('p', { class: 'm' }, 'Compara lo que pensabas gastar con lo que llevas anotado, por país y por categoría.'),
        ),
        HER.btn('Anotar un gasto', () => {
          GAS.f = { ...GAS.f, ...(PRE.c ? { c: PRE.c } : {}) };
          VIS.ver('gastos');
        }),
      ),
      h(
        'div',
        { class: 'chips', role: 'group', 'aria-label': 'País' },
        h(
          'button',
          {
            class: 'chip',
            type: 'button',
            'aria-pressed': !PRE.c,
            on: {
              click: () => {
                PRE.c = '';
                VIS.pinta();
              },
            },
          },
          'Todo el viaje',
        ),
        ...q.C.map((c) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'aria-pressed': c === PRE.c,
              on: {
                click: () => {
                  PRE.c = c;
                  VIS.pinta();
                },
              },
            },
            BAN.n(c),
          ),
        ),
      ),
      h(
        'div',
        { class: 'gto prt ' + cl },
        h(
          'div',
          { class: 'prv' },
          h('i', { 'aria-hidden': 'true' }, { bien: '✓', ojo: '!', mal: '!' }[cl] || '·'),
          h('b', null, tx),
        ),
        h('div', { class: 'big' }, GAS.fmt(X.g)),
        PRE.barra(X.g, X.b, curso ? esp / X.b : 0),
        h('div', { class: 'm' }, h('span', null, 'De un presupuesto de ' + GAS.fmt(X.b))),
        h(
          'div',
          { class: 'm' },
          h('span', null, 'Presupuesto por día'),
          HER.nt('span', ': ' + GAS.fmt(X.b / Math.max(1, uno ? X.n : T.n))),
        ),
        h(
          'div',
          { class: 'm' },
          h('span', null, 'Presupuesto por viajero'),
          HER.nt('span', ': ' + GAS.fmt(X.b / Math.max(1, PLAN.pers))),
        ),
        uno
          ? null
          : h(
              'div',
              { class: 'm' },
              A.vu.v
                ? 'Los dos montos incluyen vuelos e imprevistos.'
                : 'Los dos montos incluyen imprevistos. Los vuelos se suman cuando pongas su precio.',
            ),
        curso ? h('div', { class: 'm' }, h('span', null, 'La marca es lo previsto a hoy: ' + GAS.fmt(esp))) : null,
        curso && uno && X.g
          ? h('div', { class: 'm' }, h('span', null, 'A este ritmo terminarías en ' + GAS.fmt((X.g / X.el) * X.n)))
          : null,
        X.fe
          ? null
          : h('div', { class: 'm' }, 'Pon la fecha de partida en el plan para saber si vas al ritmo previsto.'),
      ),
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Por categoría'),
          ...(uno
            ? uno.F.filter((x) => x.v || x.g || x.cat === 'Otros gastos').map((x) => fila(uno.c, x))
            : [
                ...suma
                  .filter((x) => x.v || x.g)
                  .map((x) =>
                    h(
                      'div',
                      { class: 'prf' },
                      h('span', null, x.cat),
                      PRE.barra(x.g, x.v),
                      h('div', { class: 'prn' }, HER.nt('b', GAS.fmt(x.g)), HER.nt('span', ' / ' + GAS.fmt(x.v))),
                      h(
                        'small',
                        { class: x.g > x.v ? 'mal' : null },
                        x.g > x.v ? 'Te pasaste por ' + GAS.fmt(x.g - x.v) : 'Quedan ' + GAS.fmt(x.v - x.g),
                      ),
                    ),
                  ),
                fila('*', A.vu),
                fila('*', A.im),
                A.ot
                  ? h(
                      'div',
                      { class: 'prf' },
                      h('span', null, 'Fuera del plan'),
                      h('span'),
                      h('div', { class: 'prn' }, HER.nt('b', GAS.fmt(A.ot))),
                      h('small'),
                    )
                  : null,
              ]),
        ),
        h(
          'div',
          null,
          h(
            'div',
            { class: 'box' },
            h('h3', null, 'Por país'),
            ...A.P.map((x) => {
              const [k, t] = PRE.juicio(x);
              return h(
                'button',
                {
                  type: 'button',
                  class: 'prp',
                  on: {
                    click: () => {
                      PRE.c = x.c;
                      VIS.pinta();
                    },
                  },
                },
                BAN.n(x.c),
                PRE.barra(x.g, x.b, x.fe && x.el > 0 && x.el < x.n ? x.el / x.n : 0),
                h('span', { class: 'prn' }, HER.nt('b', GAS.fmt(x.g)), HER.nt('span', ' / ' + GAS.fmt(x.b))),
                h('small', { class: k }, t),
              );
            }),
          ),
          h(
            'p',
            { class: 'nota2' },
            uno
              ? 'Escribe tu propio monto en cada categoría. Si lo borras, vuelve el de referencia.'
              : 'Elige un país para cambiar sus montos.',
          ),
          h(
            'p',
            { class: 'nota2' },
            'El reparto de partida es una referencia sobre el gasto diario estimado: 40 % alojamiento, 27 % comida, 13 % transporte, 12 % entradas y 8 % compras.',
          ),
          mio
            ? HER.btn(
                'Volver a los montos de referencia',
                () => {
                  const W = HER.lee('gastos'),
                    a = JSON.stringify(W);
                  W.pp = {};
                  HER.graba('gastos', W);
                  VIS.pinta();
                  HER.deshacer('Montos de referencia puestos', () => {
                    HER.graba('gastos', JSON.parse(a));
                    VIS.pinta();
                  });
                },
                'ghost sm',
              )
            : null,
        ),
      ),
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPRE() {
  {
    const ga = HER.sano.gastos,
      ug = HER.une['atlas-gastos'],
      n = (x) => typeof x === 'number' && isFinite(x) && x >= 0,
      pp = (v) => {
        const o = {};
        if (v && typeof v === 'object' && !Array.isArray(v))
          for (const c in v) {
            if ((c !== '*' && !byCode[c]) || !v[c] || typeof v[c] !== 'object') continue;
            const y = {};
            for (const k of [...GAS.C, 'Imprevistos']) {
              const x = v[c][k];
              if (x && n(x.m) && n(x.u) && n(x.k) && /^[A-Z]{3}$/.test(x.cur))
                y[k] = { m: x.m, cur: x.cur, u: x.u, k: x.k };
            }
            if (Object.keys(y).length) o[c] = y;
          }
        return o;
      };
    HER.sano.gastos = (v) => ({ ...ga(v), pp: pp(v && v.pp) });
    HER.une['atlas-gastos'] = (a, b) => {
      const r = ug(a, b),
        x = pp(a && a.pp),
        y = pp(b && b.pp),
        o = { ...y };
      for (const c in x) o[c] = { ...y[c], ...x[c] };
      return { ...r, pp: o };
    };
    const gp_ = GAS.pinta;
    GAS.pinta = function (b, q) {
      gp_.call(GAS, b, q);
      const g = b.querySelector('.gto');
      if (g && q.C.length)
        g.append(
          h(
            'div',
            { class: 'links' },
            HER.btn('Ver por país y categoría', () => VIS.ver('presupuesto'), 'ghost sm'),
          ),
        );
    };
  }
}
