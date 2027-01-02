import { MOV } from './movimiento';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { MON } from '../nucleo/moneda';

/* ===== interruptor de animaciones: pie de página y aviso si el equipo las tiene apagadas ===== */
export const ANIM = {
  /* si la elección coincide con el equipo no se guarda nada, y así sigue lo que diga el equipo */
  pone(si) {
    if (si !== ATMOV.equipo())
      try {
        localStorage.removeItem('atlas-mov');
      } catch (e) {}
    else store.set('mov', si ? 'si' : 'no');
    if (si) scrollTo({ top: 0, behavior: 'instant' });
    location.reload();
  },
  arma() {
    const on = !MOV.quieto();
    document.querySelector('footer p').append(
      h('label', { class: 'monp' }, 'Moneda', MON.sel({ id: 'pMon', class: 'monS' })),
      h(
        'button',
        {
          class: 'movb',
          id: 'movB',
          type: 'button',
          role: 'switch',
          'aria-checked': String(on),
          on: { click: () => ANIM.pone(!on) },
        },
        h('i', { 'aria-hidden': 'true' }),
        on ? 'Animaciones activadas' : 'Animaciones apagadas',
      ),
    );
    if (on || ATMOV.v || store.get('mov-aviso', 0)) return;
    const a = h(
      'div',
      { class: 'mova', role: 'region', 'aria-label': 'Animaciones' },
      h('p', null, 'Este equipo tiene las animaciones apagadas.'),
      h(
        'div',
        null,
        h(
          'button',
          {
            type: 'button',
            on: {
              click: () => {
                store.set('mov-aviso', 1);
                a.remove();
              },
            },
          },
          'Ahora no',
        ),
        h('button', { type: 'button', class: 'si', on: { click: () => ANIM.pone(true) } }, 'Activarlas aquí'),
      ),
    );
    document.body.append(a);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarANIM() {
  ANIM.arma();
}
