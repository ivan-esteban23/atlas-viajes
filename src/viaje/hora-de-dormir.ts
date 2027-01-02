import { h } from '../nucleo/dom';
import { MNO } from './a-mano';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- sugerencia simple de hora de acostarse en destino los primeros días, sin consejo médico --- */
export const HSU = {
  async abre() {
    if (!(await DZ.mapa())) return;
    const c0 = await DZ.primero(),
      box = h('div', { 'aria-live': 'polite' }),
      sel = DZ.paises(MNO.J[c0] ? c0 : 'JP', () => pin()),
      ho = h('input', { type: 'time', value: '23:00', on: { input: () => pin() } }),
      pin = () => {
        const m = /^(\d\d):(\d\d)$/.exec(ho.value),
          z = MNO.J[sel.value];
        if (!m || !z) {
          box.replaceChildren();
          return;
        }
        const a = MNO.J[DZ.casa()],
          d = new Date(),
          t = +m[1] * 60 + +m[2],
          df = MNO.des(z.z, d) - MNO.des(a.z, d);
        box.replaceChildren(
          h(
            'div',
            { class: 'dzr' },
            DZ.fila('Allá será', MNO.hm(t)),
            DZ.fila('En tu casa será', MNO.hm(t - df)),
            h(
              'div',
              null,
              h('span', null, 'Diferencia de hora'),
              HER.nt('b', (df > 0 ? '+' : df < 0 ? '−' : '') + MNO.hm(Math.abs(df))),
            ),
          ),
        );
      };
    DZ.dia(
      'Hora de dormir en destino',
      h('p', { class: 'm' }, 'Elige a qué hora quieres acostarte allá y mira qué hora será en tu casa.'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'País', sel),
        h('label', { class: 'field' }, 'Hora de acostarte', ho),
      ),
      box,
      h('p', { class: 'nota2' }, 'Este cálculo es solo una referencia de horario, no un consejo de salud.'),
    );
    pin();
  },
};
