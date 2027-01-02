import { POR } from '../animaciones/portada-pais';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { HER_num, MON } from '../nucleo/moneda';
import { go, renderAll } from '../nucleo/navegacion';
import { renderCostos } from '../pantallas/costos';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { VJ } from './preparar';

/* ===== conversor: usa el mismo cambio que Gastos y Costos, y lo actualiza cuando la persona lo pide ===== */
export const CON = {
  s: null,
  /* pesos chilenos por unidad */
  clp: (c) => (c === 'CLP' ? 1 : S.rates[c] || (MON.B[c] ? S.rates.USD / (+MON.cam[c] || MON.B[c]) : null)),
  pasa: (n, a, b) => (n * CON.clp(a)) / CON.clp(b),
  fmt(v, c) {
    const x = Math.abs(v);
    return x && x < 10 ? HER_num(v) + ' ' + c : GAS.plata(v, c);
  },
  async hoy(m) {
    if (VJ.claude) {
      m.textContent = 'El cambio del día se actualiza en la dirección web del Atlas.';
      return;
    }
    m.textContent = 'Consultando el cambio…';
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 12000);
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/USD', { signal: c.signal, referrerPolicy: 'origin' }),
        j = await r.json(),
        R = j.rates;
      if (j.result !== 'success' || !(R.CLP > 100 && R.CLP < 10000)) throw 0;
      const an = JSON.stringify([S.rates, MON.cam, store.get('cambio-dia', null)]),
        p = (x) => +x.toPrecision(6),
        pon = (ra, ca, di) => {
          Object.keys(S.rates).forEach((k) => delete S.rates[k]);
          Object.assign(S.rates, ra);
          MON.cam = ca;
          store.set('rates', S.rates);
          store.set('cambio', MON.cam);
          store.set('cambio-dia', di);
          const y = scrollY;
          POR.lv = null;
          renderAll();
          renderCostos();
          go(S.tab, true);
          scrollTo({ top: y, behavior: 'instant' });
        };
      const ra = { ...S.rates },
        ca = { ...MON.cam };
      Object.keys(ra).forEach((k) => {
        if (R[k] > 0) ra[k] = p(R.CLP / R[k]);
      });
      ra.USD = p(R.CLP);
      Object.keys(MON.B).forEach((k) => {
        if (k !== 'USD' && R[k] > 0) ca[k] = p(R[k]);
      });
      pon(ra, ca, j.time_last_update_unix * 1000 || Date.now());
      HER.deshacer('Cambio actualizado en todo el Atlas', () => {
        const o = JSON.parse(an);
        (pon as any)(...o);
      });
    } catch (e) {
      m.textContent = 'No se pudo consultar. Sigue el cambio que ya tenías.';
    } finally {
      clearTimeout(t);
    }
  },
  caja(q) {
    const loc =
        GAS.f && byCode[GAS.f.c] && q.D[GAS.f.c]
          ? q.D[GAS.f.c].meta.cur[0]
          : q.C.length
            ? q.D[q.C[0]].meta.cur[0]
            : 'USD',
      s = (CON.s = CON.s || store.get('conversor', null) || {}),
      T = [...new Set([...q.C.map((c) => q.D[c].meta.cur[0]), MON.c, 'CLP', 'USD', 'EUR'])],
      R = [...new Set([...Object.keys(S.rates), ...Object.keys(MON.B)])].filter((x) => !T.includes(x)).sort(),
      todas = T.concat(R).filter(CON.clp);
    if (!todas.includes(s.a)) s.a = loc === MON.c ? 'USD' : loc;
    if (!todas.includes(s.b) || s.b === s.a) s.b = s.a === MON.c ? 'USD' : MON.c;
    if (s.b === s.a) s.b = 'CLP';
    if (s.m == null) s.m = '';
    const nom = (c) => {
        try {
          const n = new Intl.DisplayNames([IDM.loc], { type: 'currency' }).of(c);
          return n && n !== c ? c + ' · ' + n : c;
        } catch (e) {
          return c;
        }
      },
      op = () => todas.map((c) => h('option', { value: c, 'data-nt': true }, nom(c))),
      mo = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '1',
        value: s.m || null,
      }),
      a = h('select', null, ...op()),
      b = h('select', null, ...op()),
      res = h('div', { class: 'cre', 'data-nt': true, role: 'status' }),
      tab = h('div', { class: 'ctb', 'data-nt': true }),
      msg = h('p', { class: 'nota2', role: 'status' }),
      di = store.get('cambio-dia', null);
    const cal = () => {
      s.a = a.value;
      s.b = b.value;
      s.m = mo.value;
      store.set('conversor', s);
      const n = mo.value.trim() ? GAS.num(mo.value) : 1;
      res.textContent = n >= 0 && isFinite(n) ? CON.fmt(n, s.a) + ' = ' + CON.fmt(CON.pasa(n, s.a, s.b), s.b) : '—';
      const u = Math.pow(10, Math.max(0, Math.round(Math.log10(CON.clp('USD') / CON.clp(s.a)))));
      tab.replaceChildren(
        ...[1, 2, 5, 10, 20, 50, 100].map((k) =>
          h('div', null, HER.nt('span', CON.fmt(k * u, s.a)), HER.nt('b', CON.fmt(CON.pasa(k * u, s.a, s.b), s.b))),
        ),
      );
    };
    a.value = s.a;
    b.value = s.b;
    [mo, a, b].forEach((e) => e.addEventListener('input', cal));
    cal();
    return h(
      'div',
      { class: 'box con' },
      h('h3', null, 'Conversor de monedas'),
      h(
        'div',
        { class: 'cof' },
        h('label', { class: 'field' }, 'Monto', mo),
        h('label', { class: 'field' }, 'De', a),
        h(
          'button',
          {
            class: 'btn ghost cam',
            type: 'button',
            'aria-label': 'Invertir monedas',
            title: 'Invertir monedas',
            on: {
              click: () => {
                const x = a.value;
                a.value = b.value;
                b.value = x;
                cal();
              },
            },
          },
          '⇄',
        ),
        h('label', { class: 'field' }, 'A', b),
      ),
      res,
      h('details', null, h('summary', null, 'Tabla rápida'), tab),
      h(
        'p',
        { class: 'nota2' },
        h(
          'span',
          null,
          di
            ? 'Cambio del ' +
                new Date(di).toLocaleDateString(IDM.loc, { day: 'numeric', month: 'long', year: 'numeric' }) +
                ', o el que hayas escrito en Costos.'
            : 'Cambio de fines de diciembre de 2026, o el que hayas escrito en Costos.',
        ),
        di ? ' ' : null,
        di
          ? h(
              'a',
              { class: 'lnk', href: 'https://www.exchangerate-api.com', target: '_blank', rel: 'noopener' },
              'Rates By Exchange Rate API',
            )
          : null,
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Usar el cambio de hoy', () => CON.hoy(msg), 'ghost sm'),
      ),
      msg,
    );
  },
};
