import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- anota el color y la patente/matrícula del taxi o auto, para no perderlo en una terminal o calle concurrida --- */
export const TAX = {
  abre() {
    const v = store.get('taxi', null) || {},
      co = h('input', { type: 'text', maxlength: '30', value: v.co || '' }),
      pa = h('input', { type: 'text', maxlength: '12', value: v.pa || '' }),
      card = h('div', { class: 'dyta', 'aria-live': 'polite' }),
      pin = () => {
        const V = { co: co.value.trim(), pa: pa.value.trim() };
        HER.graba('taxi', V);
        card.replaceChildren(
          h('div', null, h('small', null, 'Color'), h('b', { 'data-nt': true }, V.co || '—')),
          h('div', null, h('small', null, 'Patente'), h('b', { 'data-nt': true }, V.pa || '—')),
        );
      };
    co.addEventListener('input', pin);
    pa.addEventListener('input', pin);
    DZ.dia(
      'Color y patente del auto',
      h(
        'p',
        { class: 'm' },
        'Anótalo al subir, para reconocerlo si te alejas un momento en una terminal o calle concurrida.',
      ),
      h(
        'div',
        null,
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Color', co),
          h('label', { class: 'field' }, 'Patente o matrícula', pa),
        ),
        card,
      ),
    );
    pin();
  },
};
