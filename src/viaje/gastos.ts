import { ANI } from '../animaciones/nuevas';
import { MAN, byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { BOL } from './boletas';
import { CON } from './conversor';
import { DIV } from './dividir';
import { EFE } from './efectivo';
import { HER } from './herramientas';
import { VIS } from './vistas';

/* ===== gastos: cada uno guarda su monto original, y su valor en pesos y en dólares con el cambio de ese momento ===== */
export const GAS: any = {
  C: ['Alojamiento', 'Comida', 'Transporte', 'Vuelos', 'Entradas y tours', 'Compras', 'Otros gastos'],
  f: null,
  usd: (m, c) =>
    c === 'CLP'
      ? m / S.rates.USD
      : c === 'USD'
        ? m
        : S.rates[c]
          ? (m * S.rates[c]) / S.rates.USD
          : MON.B[c]
            ? m / MON.B[c]
            : null,
  arma(m, c) {
    const u = GAS.usd(m, c);
    return u == null ? null : { m, cur: c, u, k: c === 'CLP' ? m : u * S.rates.USD };
  },
  val: (e) => (e.cur === MON.c ? e.m : MON.c === 'CLP' ? e.k : e.u * MON.f),
  suma: (L) => L.reduce((a, e) => a + GAS.val(e), 0),
  /* el día del cambio con que se convirtió, si se conoce */
  fx(g) {
    const t = store.get('cambio-dia', null);
    return g.cur !== MON.c && typeof t === 'number' && t > 1e12 && t < 1e13 ? { fx: HER.iso(new Date(t)) } : {};
  },
  /* un estimado que ya se pagó pasa a los gastos, con el cambio de hoy */
  paga(id) {
    const V = HER.lee('gastos'),
      A = JSON.stringify(V),
      e = V.E.find((x) => x.id === id);
    if (!e) return;
    const hoy = HER.iso(new Date()),
      g: any = GAS.arma(e.m, e.cur) || {};
    V.E = V.E.filter((x) => x !== e);
    delete e.fx;
    V.L.push({ ...e, ...g, ...(g.cur ? GAS.fx(g) : {}), f: e.f > hoy ? hoy : e.f });
    if (!HER.graba('gastos', V)) return;
    VIS.pinta();
    HER.deshacer('Pasó a tus gastos', () => {
      HER.graba('gastos', JSON.parse(A));
      VIS.pinta();
    });
  },
  plata: (v, c) => {
    try {
      return new Intl.NumberFormat(IDM.loc, {
        style: 'currency',
        currency: c,
        maximumFractionDigits: /^(CLP|JPY|KRW|VND|IDR|COP|PYG)$/.test(c) ? 0 : 2,
        minimumFractionDigits: 0,
      }).format(v);
    } catch (e) {
      return c + ' ' + v;
    }
  },
  fmt: (v) =>
    new Intl.NumberFormat(IDM.loc, { style: 'currency', currency: MON.c, maximumFractionDigits: 0 }).format(v),
  num(s) {
    s = String(s).trim().replace(/\s/g, '');
    if (!/^[\d.,]+$/.test(s)) return NaN;
    const c = s.lastIndexOf(','),
      p = s.lastIndexOf('.');
    /* 12.500 y 12,500 son miles; 12,5 y 12.50 son decimales */
    if (c >= 0 && p >= 0) {
      const d = c > p ? ',' : '.';
      s = s
        .split(d == ',' ? '.' : ',')
        .join('')
        .replace(d, '.');
    } else if (c >= 0 || p >= 0) {
      const d = c >= 0 ? ',' : '.',
        x = s.split(d);
      s = x.length > 2 || (x[1].length === 3 && x[0] !== '0') ? x.join('') : x.join('.');
    }
    return +s;
  },
  pinta(b, q) {
    const V = HER.lee('gastos'),
      L = [...V.L].sort((a, z) => (z.f < a.f ? -1 : z.f > a.f ? 1 : 0)),
      tot = GAS.suma(V.L),
      Q = HER.dias(q),
      hoy = HER.iso(new Date()),
      dh = Q.find((x) => x.f === hoy),
      p = Math.max(1, PLAN.pers),
      est = (c) => {
        const d = q.D[c];
        return (d.dia[S.lv] + (p === 1 ? d.solo[S.lv] : 0)) * IT.n(c, d) * p * MON.f;
      },
      plan = q.C.length ? (q.C.reduce((a, c) => a + est(c), 0) + PLAN.fly * p * MON.f) * (1 + PLAN.imp / 100) : 0,
      pre = V.pre ? GAS.val(V.pre) : plan,
      gr = () => {
        if (!HER.graba('gastos', V)) return false;
        VIS.pinta();
        return true;
      },
      f = (GAS.f = Object.assign({ c: dh ? dh.c : q.C[0] || S.c, cat: 'Comida', f: hoy }, GAS.f || {}));
    if (!byCode[f.c]) f.c = S.c;
    const barra2 = (v, t) =>
      h(
        'div',
        { class: 'prog' + (v > t ? ' pas' : ''), 'aria-hidden': 'true' },
        h('i', { style: 'width:' + Math.min(100, t ? (v / t) * 100 : 0) + '%' }),
      );
    /* formulario */
    const mo = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '0',
        value: f.m || null,
      }),
      mn = h('select'),
      eq = h('div', { class: 'nota2', role: 'status' }),
      es = h('input', {
        type: 'checkbox',
        checked: f.est ? '' : null,
        on: { change: (e) => (f.est = e.target.checked ? 1 : 0) },
      }),
      pa = h(
        'select',
        null,
        ...(q.C.length
          ? [
              h(
                'optgroup',
                { label: 'Tu plan' },
                ...q.C.map((c) => h('option', { value: c, 'data-nt': true }, IDM.nom(c))),
              ),
            ]
          : []),
        h(
          'optgroup',
          { label: 'Todos los países' },
          ...MAN.filter((m) => !q.C.includes(m.code))
            .sort((x, y) => IDM.ord(x, y))
            .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
        ),
      ),
      ca = h('select', null, ...GAS.C.map((c) => h('option', { value: c }, c))),
      fe = h('input', { type: 'date', value: f.f }),
      de = h('input', {
        type: 'text',
        maxlength: '80',
        autocomplete: 'off',
        placeholder: 'Ej.: cena, metro, museo',
        value: f.t || null,
      }),
      lee = () => {
        f.m = mo.value;
        f.t = de.value;
        f.f = fe.value;
        f.cat = ca.value;
        f.cur = mn.value;
        const n = GAS.num(mo.value),
          e = n > 0 ? GAS.arma(n, mn.value) : null;
        eq.textContent = e && mn.value !== MON.c ? 'Son unos ' + GAS.fmt(GAS.val(e)) : '';
      },
      moneda = async () => {
        const c = pa.value;
        let l = null;
        try {
          l = (await getData(c)).meta.cur[0];
        } catch (e) {}
        if (pa.value !== c) return;
        const T = [...new Set([l, MON.c, 'CLP', 'USD', 'EUR'].filter(Boolean))],
          R = [...new Set([...Object.keys(S.rates), ...Object.keys(MON.B)])].filter((x) => !T.includes(x)).sort();
        mn.replaceChildren(...T.concat(R).map((x) => h('option', { value: x }, x)));
        mn.value = f.cur && T.concat(R).includes(f.cur) ? f.cur : l || MON.c;
        lee();
      };
    pa.value = f.c;
    ca.value = f.cat;
    [mo, mn, ca, fe, de].forEach((e) => e.addEventListener('input', lee));
    pa.addEventListener('change', () => {
      f.c = pa.value;
      f.cur = null;
      moneda();
    });
    moneda();
    const form = h(
      'form',
      {
        class: 'box',
        on: {
          submit: async (e) => {
            e.preventDefault();
            if (f.oc) return;
            lee();
            const n = GAS.num(mo.value),
              g = n > 0 ? GAS.arma(n, mn.value) : null;
            if (!g) {
              eq.textContent = 'Escribe un monto mayor que cero.';
              mo.focus();
              return;
            }
            if (!HER.esF(fe.value)) {
              eq.textContent = 'Elige la fecha del gasto.';
              fe.focus();
              return;
            }
            if (f.bo) {
              f.oc = 1;
              const ok = await BOL.guarda(f.bo);
              f.oc = 0;
              if (!ok) return;
            }
            const D0 = es.checked ? V.E : V.L;
            D0.push({
              id: HER.id(),
              f: fe.value,
              c: pa.value,
              cat: ca.value,
              t: de.value.trim(),
              ...DIV.de(V, f),
              ...g,
              ...GAS.fx(g),
              ...(f.bo ? { bo: f.bo[0] } : {}),
              ...(f.ef ? { ef: 1 } : {}),
            });
            const a = { ...f };
            f.m = f.t = '';
            f.bo = null;
            f.est = 0;
            GAS.foco = 1;
            if (gr()) {
              toast(a.est ? 'Estimado anotado' : 'Gasto agregado');
              if (f.ef && !a.est) EFE.avisa(g.cur);
            } else {
              D0.pop();
              Object.assign(f, a);
            }
          },
        },
      },
      h('h3', null, 'Agregar un gasto'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Monto', mo),
        h('label', { class: 'field' }, 'Moneda', mn),
        h('label', { class: 'field' }, 'Categoría', ca),
        h('label', { class: 'field' }, 'País', pa),
        h('label', { class: 'field' }, 'Fecha', fe),
        h('label', { class: 'field' }, 'Detalle (opcional)', de),
        ...DIV.campos(V, f),
      ),
      h('label', { class: 'trc' }, es, h('span', null, 'Es un estimado, todavía no lo pagué')),
      BOL.campo(f),
      EFE.casilla(f),
      eq,
      h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Agregar gasto')),
    );
    /* resumen */
    const pi = h('input', {
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        value: V.pre ? String(Math.round(pre)) : null,
        placeholder: plan ? Math.round(plan).toLocaleString(IDM.loc) : '0',
        on: {
          change: (e) => {
            const n = GAS.num(e.target.value);
            V.pre = n > 0 ? GAS.arma(n, MON.c) : null;
            gr();
          },
        },
      }),
      porF = L.reduce((o, e) => ((o[e.f] = o[e.f] || []).push(e), o), {}),
      nd = Object.keys(porF).length,
      cat = GAS.C.map((c) => [c, GAS.suma(L.filter((e) => e.cat === c))])
        .filter((x) => x[1])
        .sort((x, y) => y[1] - x[1]),
      ps = [...new Set([...q.C, ...L.map((e) => e.c).filter(Boolean)])]
        .map((c) => [c, GAS.suma(L.filter((e) => e.c === c)), q.D[c] ? est(c) : 0])
        .filter((x) => x[1]);
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Gastos del viaje'),
          h('p', { class: 'm' }, 'Anota lo que pagas, en la moneda en que lo pagas. El cambio es el de Costos.'),
        ),
        h('label', { class: 'field' }, 'Tu presupuesto (' + MON.c + ')', pi),
      ),
      h(
        'div',
        { class: 'gto' },
        h('div', { class: 'm' }, 'Llevas gastado'),
        h('div', { class: 'big' }, GAS.fmt(tot)),
        pre ? barra2(tot, pre) : null,
        pre
          ? h(
              'div',
              { class: 'm' },
              h(
                'span',
                null,
                tot > pre
                  ? 'Te pasaste por ' + GAS.fmt(tot - pre) + ' de ' + GAS.fmt(pre)
                  : 'Quedan ' + GAS.fmt(pre - tot) + ' de ' + GAS.fmt(pre),
              ),
              V.pre ? null : h('span', null, ' '),
              V.pre ? null : h('span', null, '(el total estimado en tu plan)'),
            )
          : h(
              'div',
              { class: 'm' },
              'Escribe tu presupuesto arriba, o agrega países a tu plan para usar su total estimado.',
            ),
        V.E.length
          ? h(
              'div',
              { class: 'm' },
              h('span', null, 'Por pagar, estimado'),
              HER.nt('span', ': ' + GAS.fmt(GAS.suma(V.E)) + ' · '),
              h('span', null, 'Con eso llegas a'),
              HER.nt('span', ' ' + GAS.fmt(tot + GAS.suma(V.E))),
            )
          : null,
        nd ? h('div', { class: 'm' }, 'Promedio de ' + GAS.fmt(tot / nd) + ' en cada día con gastos') : null,
      ),
      CON.caja(q),
      DIV.caja(V, gr),
      h(
        'div',
        { class: 'dosc' },
        h(
          'div',
          null,
          form,
          V.E.length
            ? h(
                'div',
                { class: 'box gpe', style: 'margin-top:20px' },
                h('h3', null, 'Por pagar, estimado'),
                h(
                  'p',
                  { class: 'm' },
                  'Todavía no cuentan como gasto. Cuando pagues uno, márcalo y pasa a tus gastos.',
                ),
                ...[...V.E]
                  .sort((a, z) => (a.f < z.f ? -1 : a.f > z.f ? 1 : 0))
                  .map((e) =>
                    h(
                      'div',
                      { class: 'gfi' },
                      h(
                        'div',
                        null,
                        e.t ? HER.nt('b', e.t) : h('b', null, e.cat),
                        h(
                          'small',
                          null,
                          HER.nt('span', HER.largo(e.f, { day: 'numeric', month: 'short' })),
                          ...(e.c ? [' · ', h('span', null, byCode[e.c].name)] : []),
                        ),
                      ),
                      HER.nt(
                        'span',
                        GAS.fmt(GAS.val(e)),
                        e.cur !== MON.c ? h('small', null, GAS.plata(e.m, e.cur)) : null,
                      ),
                      HER.btn('Ya lo pagué', () => GAS.paga(e.id), 'ghost sm'),
                      h(
                        'button',
                        {
                          class: 'qx',
                          type: 'button',
                          'aria-label': 'Borrar estimado',
                          title: 'Borrar estimado',
                          on: {
                            click: () => {
                              const a = JSON.stringify(V);
                              V.E = V.E.filter((y) => y.id !== e.id);
                              gr();
                              HER.deshacer('Estimado borrado', () => {
                                HER.graba('gastos', JSON.parse(a));
                                VIS.pinta();
                              });
                            },
                          },
                        },
                        '✕',
                      ),
                    ),
                  ),
              )
            : null,
          L.length
            ? h(
                'div',
                { class: 'box gli', style: 'margin-top:20px' },
                h('h3', null, 'Tus gastos'),
                L.some((e) => e.bo)
                  ? h('div', { class: 'links' }, HER.btn('Ver todas las boletas', BOL.todas, 'ghost sm'))
                  : null,
                ...Object.entries(porF).flatMap(([d, G]) => [
                  h(
                    'h4',
                    { 'data-nt': true },
                    h('span', null, HER.largo(d, { weekday: 'long', day: 'numeric', month: 'long' })),
                    h('span', null, GAS.fmt(GAS.suma(G))),
                  ),
                  ...(G as any).map((e) =>
                    h(
                      'div',
                      { class: 'gfi' },
                      h(
                        'div',
                        null,
                        e.t ? HER.nt('b', e.t) : h('b', null, e.cat),
                        h(
                          'small',
                          null,
                          ...(e.t ? [h('span', null, e.cat), ' · '] : []),
                          e.c ? h('span', null, byCode[e.c].name) : null,
                          ...(e.fx && e.cur !== MON.c
                            ? [
                                ' · ',
                                h('span', null, 'cambio del'),
                                HER.nt('span', ' ' + HER.largo(e.fx, { day: 'numeric', month: 'short' })),
                              ]
                            : []),
                        ),
                        DIV.quien(e, V, gr),
                      ),
                      HER.nt(
                        'span',
                        GAS.fmt(GAS.val(e)),
                        e.cur !== MON.c ? h('small', null, GAS.plata(e.m, e.cur)) : null,
                      ),
                      BOL.boton(e),
                      h(
                        'button',
                        {
                          class: 'qx',
                          type: 'button',
                          'aria-label': 'Borrar gasto',
                          title: 'Borrar gasto',
                          on: {
                            click: () => {
                              const a = JSON.stringify(V);
                              V.L = V.L.filter((y) => y.id !== e.id);
                              gr();
                              HER.deshacer('Gasto borrado', () => {
                                HER.graba('gastos', JSON.parse(a));
                                VIS.pinta();
                              });
                            },
                          },
                        },
                        '✕',
                      ),
                    ),
                  ),
                ]),
              )
            : null,
        ),
        h(
          'div',
          null,
          cat.length
            ? h(
                'div',
                { class: 'box' },
                h('h3', null, 'Por categoría'),
                ANI.rueda(cat, tot),
                h(
                  'div',
                  { class: 'gba' },
                  ...cat.flatMap(([c, v]) => [h('span', null, c), barra2(v, cat[0][1]), HER.nt('b', GAS.fmt(v))]),
                ),
              )
            : h(
                'div',
                { class: 'box' },
                h(
                  'p',
                  { class: 'm', style: 'margin:0' },
                  'Aquí verás en qué se va la plata cuando agregues el primer gasto.',
                ),
              ),
          ps.length
            ? h(
                'div',
                { class: 'box', style: 'margin-top:20px' },
                h('h3', null, 'Por país'),
                h('p', { class: 'm' }, 'La barra compara con lo estimado en tu plan, sin vuelos ni imprevistos.'),
                h(
                  'div',
                  { class: 'gba' },
                  ...ps.flatMap(([c, v, e]) => [
                    h('span', null, byCode[c].name),
                    e ? barra2(v, e) : h('span'),
                    HER.nt(
                      'b',
                      GAS.fmt(v),
                      e
                        ? h('small', { style: 'display:block;color:var(--mut);font-weight:500' }, '/ ' + GAS.fmt(e))
                        : null,
                    ),
                  ]),
                ),
              )
            : null,
        ),
      ),
    );
    if (DIV.foco) {
      DIV.foco = 0;
      const i = b.querySelector('.div form input');
      if (i) i.focus({ preventScroll: true });
    }
    if (GAS.foco) {
      GAS.foco = 0;
      mo.focus({ preventScroll: true });
    }
  },
};
