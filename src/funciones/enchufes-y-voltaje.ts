import { getG } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { GUI } from '../viaje/guia-visas';
import { PTE } from '../viaje/tu-pasaporte';
import { DZ } from '../viaje/ventana';

/* --- enchufes: la toma de allá y si el aparato aguanta --- */
export const ENV = {
  U: [
    ['m', '100–240 V', [100, 240]],
    ['a', '220–240 V', [220, 240]],
    ['b', '100–127 V', [100, 127]],
  ],
  abre(c0?) {
    let u = 'm';
    return PSD.ficha(
      'Enchufes y voltaje',
      'Qué toma hay allá y si tus aparatos aguantan.',
      async (c, re) => {
        const g = ((await getG())[c] || {}).enchufe || {},
          T = GUI.tomas(c, g.t),
          p = PTE.c(),
          s = GUI.sirve(T, p),
          v = c === 'XI' ? 230 : +((/· (\d+) V/.exec(g.t || '') || [])[1] || 0),
          R = ENV.U.find((x) => x[0] === u)[2],
          ok = v && v >= (R[0] as any) - 10 && v <= (R[1] as any) + (10 as any);
        return [
          T.length
            ? h('div', { class: 'tomas' }, ...T.map(GUI.toma))
            : PSD.tarj('🔌', 'Sin dato confirmado', 'Lleva un adaptador universal.'),
          s == null
            ? null
            : PSD.tarj(
                ['✅', '🔌', '🔌', '🔌'][s],
                p === c ? 'Son los de tu casa' : GUI.R[s],
                null,
                ['bien', 'ojo', 'ojo', 'mal'][s],
              ),
          v ? h('div', { class: 'dzr' }, DZ.fila('Voltaje allá', v + ' V')) : null,
          h('h4', { class: 'fzq' }, '¿Aguanta tu aparato?'),
          h('p', { class: 'm' }, 'Busca en la etiqueta o el cargador la palabra INPUT y elige lo que dice.'),
          h(
            'div',
            { class: 'chips', role: 'group', 'aria-label': 'Qué dice la etiqueta' },
            ...ENV.U.map(([k, t]) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'data-nt': true,
                  'aria-pressed': k === u,
                  on: {
                    click: () => {
                      u = k as any;
                      re();
                    },
                  },
                },
                t,
              ),
            ),
          ),
          !v
            ? null
            : ok
              ? PSD.tarj(
                  '✅',
                  'Lo puedes usar',
                  s ? 'Solo necesitas el adaptador para la forma del enchufe.' : 'No necesitas nada más.',
                  'bien',
                )
              : PSD.tarj(
                  '⛔',
                  'No lo enchufes',
                  'El adaptador solo cambia la forma, no el voltaje. Necesitas un transformador o comprar uno allá.',
                  'mal',
                ),
          h('p', { class: 'm' }, 'Cuidado con secadores, planchas y rizadores: muchos sirven para un solo voltaje.'),
        ];
      },
      FZ.nota('Los datos de enchufes salen de la guía de Visas y salud.'),
      c0,
    );
  },
};
