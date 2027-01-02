import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- checklist de regalos pendientes por persona, distinto de Compras (que es gasto) --- */
export const RGL = {
  abre() {
    const v = store.get('regalos', null) || { L: [] },
      L = Array.isArray(v.L) ? v.L : [],
      ta = h('input', { type: 'text', maxlength: '60' }),
      out = h('div', { class: 'dzg' });
    const graba = () => HER.graba('regalos', { L }),
      pin = () =>
        out.replaceChildren(
          ...L.map((x, i) =>
            h(
              'div',
              { class: 'dzh' },
              h(
                'label',
                { class: 'trc' },
                h('input', {
                  type: 'checkbox',
                  checked: x.ok,
                  on: {
                    change: (e) => {
                      x.ok = e.target.checked;
                      graba();
                    },
                  },
                }),
                HER.nt('span', x.n),
              ),
              HER.btn(
                'Quitar',
                () => {
                  L.splice(i, 1);
                  graba();
                  pin();
                },
                'ghost sm',
              ),
            ),
          ),
        ),
      add = () => {
        const n = ta.value.trim();
        if (!n) return;
        L.push({ n, ok: false });
        ta.value = '';
        graba();
        pin();
      };
    DZ.dia(
      'Regalos pendientes',
      h('p', { class: 'm' }, 'A quién traerle algo y si ya lo compraste.'),
      h(
        'div',
        null,
        h('div', { class: 'form' }, h('label', { class: 'field' }, 'Para quién', ta), HER.btn('Agregar', add)),
        out,
      ),
    );
    pin();
  },
};
