import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { DY } from './ayudas-dia';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- cuántas veces se carga el teléfono con la batería externa --- */
export const CGA = {
  abre() {
    const v = store.get('cargas', null) || {},
      n = (x, d) => (typeof x === 'number' && x > 0 && x < 1e6 ? x : d),
      a = DY.num(n(v.a, 10000)),
      t = DY.num(n(v.t, 5000)),
      q = h('input', { type: 'range', min: '0', max: '100', step: '5', value: '100' }),
      ql = h('b', { 'data-nt': true }),
      pi = h('div', { class: 'dyt', 'aria-hidden': 'true' }),
      re = h('div', { 'aria-live': 'polite' });
    let ult = '';
    const pin = () => {
      const A = GAS.num(a.value),
        T = GAS.num(t.value),
        p = +q.value / 100;
      ql.textContent = ' ' + q.value + '%';
      if (!(A > 0 && T > 0 && A < 1e6 && T < 1e6)) {
        pi.replaceChildren();
        re.replaceChildren(h('p', { class: 'm' }, 'Escribe los mAh de los dos.'));
        return;
      }
      HER.graba('cargas', { a: A, t: T });
      const c = (A * p * 0.65) / T,
        N = Math.min(8, Math.max(1, Math.ceil(c)));
      const k = c.toFixed(2);
      if (k !== ult) {
        ult = k;
        pi.replaceChildren(
          ...Array.from({ length: N }, (_, i) => {
            const f = h('i'),
              z = Math.max(0, Math.min(1, c - i)) * 100 + '%';
            if (MOV.quieto()) f.style.height = z;
            else {
              f.style.transitionDelay = i * 0.22 + 's';
              requestAnimationFrame(() => requestAnimationFrame(() => (f.style.height = z)));
            }
            return h('div', null, f);
          }),
        );
      }
      re.replaceChildren(
        h(
          'div',
          { class: 'dzr' },
          h('h4', null, c >= 1 ? 'Te alcanza para' : 'No llega a una carga completa'),
          DZ.fila('Cargas completas', Math.floor(c + 0.02).toLocaleString(IDM.loc)),
          DZ.fila('En total, cerca de', Math.round(c * 100) + '%'),
        ),
      );
    };
    [a, t, q].forEach((i) => i.addEventListener('input', pin));
    DZ.dia(
      '¿Cuántas cargas me quedan?',
      h('p', { class: 'm' }, 'Calcula cuántas veces puedes cargar tu teléfono con la batería externa.'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Batería externa (mAh)', a),
        h('label', { class: 'field' }, 'Tu teléfono (mAh)', t),
      ),
      h(
        'label',
        { class: 'field', style: 'margin-top:14px' },
        h('span', null, h('span', null, 'Carga que le queda a la batería'), ql),
        q,
      ),
      pi,
      re,
      h(
        'p',
        { class: 'nota2' },
        'Cuenta que cerca de un tercio de la energía se pierde al pasarla. Los mAh de tu teléfono salen en sus especificaciones.',
      ),
    );
    pin();
  },
};
