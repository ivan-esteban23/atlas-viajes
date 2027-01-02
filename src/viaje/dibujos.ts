import { MOV } from '../animaciones/movimiento';
import { h, sv } from '../nucleo/dom';
import { DY } from './ayudas-dia';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- mostrar con dibujos: para pedir algo sin hablar el idioma --- */
export const PIC = {
  L: [
    [
      'Lo básico',
      [
        ['🚻', 'Baño'],
        ['💧', 'Agua'],
        ['🍽️', 'Comida'],
        ['☕', 'Café'],
        ['🛏️', 'Cama'],
        ['🚿', 'Ducha'],
        ['🧻', 'Papel higiénico'],
        ['📶', 'Wifi'],
        ['🔌', 'Enchufe de pared'],
        ['🧊', 'Hielo'],
      ],
    ],
    [
      'Moverse',
      [
        ['🚕', 'Taxi'],
        ['🚌', 'Bus'],
        ['🚆', 'Tren'],
        ['🚇', 'Metro'],
        ['✈️', 'Aeropuerto'],
        ['⛴️', 'Barco'],
        ['🏨', 'Hotel'],
        ['🗺️', 'Mapa'],
        ['🧳', 'Maleta'],
        ['🏧', 'Cajero'],
      ],
    ],
    [
      'Salud',
      [
        ['💊', 'Farmacia'],
        ['👩‍⚕️', 'Médico'],
        ['🤕', 'Me duele'],
        ['🤢', 'Náuseas'],
        ['🌡️', 'Fiebre'],
        ['🩹', 'Vendaje'],
        ['👮', 'Policía'],
        ['🆘', 'Ayuda'],
      ],
    ],
    [
      'Comida',
      [
        ['🥩', 'Carne'],
        ['🐖', 'Cerdo'],
        ['🐟', 'Pescado'],
        ['🦐', 'Mariscos'],
        ['🥜', 'Maní'],
        ['🥛', 'Leche'],
        ['🥚', 'Huevo'],
        ['🌾', 'Gluten'],
        ['🌶️', 'Picante'],
        ['🍺', 'Alcohol'],
      ],
    ],
  ],
  ver(i, t) {
    let no = 0;
    const x = h(
        'div',
        { class: 'dyx' },
        HER.nt('i', i),
        sv(
          'svg',
          { viewBox: '0 0 100 100', 'aria-hidden': 'true' },
          sv('circle', { cx: '50', cy: '50', r: '44' }),
          sv('path', { d: 'M19 81L81 19' }),
        ),
      ),
      b = h(
        'button',
        {
          type: 'button',
          class: 'btn ghost',
          'aria-pressed': false,
          on: {
            click: () => {
              no ^= 1;
              x.classList.toggle('no', !!no);
              b.setAttribute('aria-pressed', !!no);
            },
          },
        },
        'Marcar «sin» o «no»',
      ),
      d = DY.llena(
        'dyp',
        'Dibujo en grande',
        x,
        h('p', null, t),
        h(
          'div',
          { class: 'links' },
          b,
          h('button', { type: 'button', class: 'btn', on: { click: () => d.close() } }, 'Cerrar'),
        ),
      );
    DY.pan(d);
    if (!MOV.quieto())
      x.animate(
        [
          { transform: 'scale(.2) rotate(-16deg)', opacity: 0 },
          { transform: 'scale(1.12) rotate(3deg)', opacity: 1, offset: 0.65 },
          { transform: 'none' },
        ],
        { duration: 520, easing: 'ease-out' },
      );
    return d;
  },
  abre() {
    DZ.dia(
      'Muéstralo con dibujos',
      h('p', { class: 'm' }, 'Toca un dibujo y muéstralo en grande. Sirve en cualquier idioma y sin internet.'),
      ...PIC.L.map(([t, L]) =>
        h(
          'section',
          { class: 'dyg' },
          h('h4', null, t),
          h(
            'div',
            null,
            ...(L as any).map(([i, n]) =>
              h('button', { type: 'button', on: { click: () => PIC.ver(i, n) } }, HER.nt('i', i), h('span', null, n)),
            ),
          ),
        ),
      ),
    );
  },
};
