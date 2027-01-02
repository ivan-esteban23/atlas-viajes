import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { MNO } from './a-mano';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- chuleta de precios: billetes redondos en la moneda de uno --- */
export const CHU = {
  async abre() {
    if (!(await DZ.mapa())) return;
    const c0 = await DZ.primero(),
      out = h('div', { 'aria-live': 'polite' }),
      sel = DZ.paises(MNO.J[c0] ? c0 : 'JP', () => pin()),
      r2 = (x) => {
        const p = 10 ** (Math.floor(Math.log10(x)) - 1);
        return Math.round(x / p) * p;
      },
      n0 = (x, d?) => x.toLocaleString(IDM.loc, { maximumFractionDigits: d == null ? 2 : d });
    let tk = 0;
    const pin = async () => {
      const c = sel.value,
        k = ++tk;
      let cu;
      try {
        cu = (await getData(c)).meta.cur[0];
      } catch (e) {
        if (k === tk) out.replaceChildren(h('p', { class: 'm' }, 'No se pudo cargar. Revisa tu conexión.'));
        return;
      }
      if (k !== tk) return;
      const u = GAS.usd(1, cu);
      if (u == null || !(u > 0)) {
        out.replaceChildren(h('p', { class: 'm' }, 'No tengo el cambio de esa moneda.'));
        return;
      }
      if (cu === MON.c) {
        out.replaceChildren(h('p', { class: 'm' }, 'Ahí se paga en tu misma moneda.'));
        return;
      }
      const f = u * MON.f,
        b = 10 ** Math.round(Math.log10(1 / u)),
        x = f >= 1 ? r2(f) : r2(1 / f),
        err = Math.abs((f >= 1 ? x / f : 1 / x / f) - 1);
      out.replaceChildren(
        h(
          'div',
          { class: 'ezx' },
          h('small', null, 'Para calcular de memoria'),
          h('b', null, h('span', null, f >= 1 ? 'Multiplica por' : 'Divide por'), HER.nt('span', ' ' + n0(x))),
        ),
        h(
          'table',
          { class: 'ezt' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', { scope: 'col', 'data-nt': true }, cu),
              h('th', { scope: 'col', 'data-nt': true }, MON.c),
            ),
          ),
          h(
            'tbody',
            null,
            ...[1, 2, 5, 10, 20, 50, 100].map((m) =>
              h(
                'tr',
                null,
                HER.nt('td', n0(b * m)),
                HER.nt('td', b * m * f < 50 ? GAS.plata(b * m * f, MON.c) : GAS.fmt(b * m * f)),
              ),
            ),
          ),
        ),
      );
    };
    DZ.dia(
      'Chuleta de precios',
      h('p', { class: 'm' }, 'Cuánto es en tu moneda, de un vistazo. Tómale una captura.'),
      h('label', { class: 'field' }, 'País', sel),
      out,
      h('p', { class: 'nota2' }, 'Usa el cambio guardado en el Atlas. Tu banco puede cobrar otro.'),
    );
    pin();
  },
};
