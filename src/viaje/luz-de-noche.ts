import { h } from '../nucleo/dom';
import { DY } from './ayudas-dia';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- luz de noche --- */
export const LNO = {
  abre() {
    let mi = 15;
    const va = () => {
      let t = 0;
      const br = h('input', {
          type: 'range',
          min: '8',
          max: '100',
          value: '45',
          'aria-label': 'Brillo',
          on: { input: (e) => d.style.setProperty('--b', e.target.value / 100) },
        }),
        d = DY.llena(
          'dyn',
          'Luz de noche',
          h('div', { class: 'lu', 'aria-hidden': 'true' }),
          h(
            'div',
            { class: 've', 'aria-hidden': 'true' },
            h('i', { class: 'll' }),
            h('i', { class: 'me' }),
            h('i', { class: 'ce' }),
          ),
          h(
            'div',
            { class: 'co' },
            h('span', { 'data-nt': true, 'aria-hidden': 'true' }, '🔅'),
            br,
            h('button', { type: 'button', class: 'btn', on: { click: () => d.close() } }, 'Apagar'),
          ),
        );
      d.style.setProperty('--b', 0.45);
      const su = DY.pan(d);
      if (mi)
        t = setTimeout(() => {
          d.classList.add('off');
          su();
        }, mi * 6e4);
      d.addEventListener('close', () => clearTimeout(t));
      return d;
    };
    DZ.dia(
      'Luz de noche',
      h('p', { class: 'm' }, 'Una luz cálida y suave para no despertar a nadie en la habitación.'),
      h(
        'div',
        { style: 'margin:16px 0' },
        DZ.gr(
          'Apagar solo',
          [
            [5, '5 min'],
            [15, '15 min'],
            [30, '30 min'],
            [0, 'Sin límite'],
          ],
          mi,
          (v) => (mi = v),
        ),
      ),
      h('div', { class: 'links' }, HER.btn('Encender', va)),
      h('p', { class: 'nota2' }, 'Baja también el brillo del teléfono. Déjalo enchufado si la usas mucho rato.'),
    );
  },
};
