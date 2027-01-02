import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- tarjeta grande y legible con asiento y puerta, para mostrar en el aeropuerto --- */
export const TAE = {
  abre() {
    const v = store.get('tarjeta', null) || {},
      as = h('input', { type: 'text', maxlength: '6', value: v.as || '' }),
      pu = h('input', { type: 'text', maxlength: '6', value: v.pu || '' }),
      card = h('div', { class: 'dyta', 'aria-live': 'polite' }),
      pin = () => {
        const V = { as: as.value.trim(), pu: pu.value.trim() };
        HER.graba('tarjeta', V);
        card.replaceChildren(
          h('div', null, h('small', null, 'Asiento'), h('b', { 'data-nt': true }, V.as || '—')),
          h('div', null, h('small', null, 'Puerta'), h('b', { 'data-nt': true }, V.pu || '—')),
        );
      };
    as.addEventListener('input', pin);
    pu.addEventListener('input', pin);
    DZ.dia(
      'Asiento y puerta',
      h('p', { class: 'm' }, 'Anótalos grandes para verlos de un vistazo en el aeropuerto.'),
      h(
        'div',
        null,
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Asiento', as),
          h('label', { class: 'field' }, 'Puerta', pu),
        ),
        card,
      ),
    );
    pin();
  },
};
