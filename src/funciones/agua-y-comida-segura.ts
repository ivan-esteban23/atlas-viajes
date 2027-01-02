import { RMA } from './remedios-alla';
import { h } from '../nucleo/dom';
import { AGU } from '../viaje/agua';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';

/* --- agua y comida segura --- */
export const AGS = {
  K: [
    ['🚰', 'Se puede tomar de la llave', 'Si un letrero dice que no es potable, hazle caso.', 'bien'],
    ['🤔', 'Depende de la zona', 'Pregunta en tu hotel. Si nadie lo sabe, toma embotellada.', 'ojo'],
    ['🍶', 'No la tomes de la llave', 'Usa agua embotellada y sellada, o hervida.', 'mal'],
  ],
  X: {
    KH: 'En Phnom Penh la red es mejor, pero igual pregunta.',
    TH: 'En Bangkok la red es mejor, pero igual pregunta.',
    TR: 'En muchas ciudades está tratada pero tiene mal sabor.',
  },
  C: [
    [2, '🪥', 'Lávate los dientes con agua embotellada.'],
    [2, '🧊', 'Pide las bebidas sin hielo, salvo que sepas que es de agua purificada.'],
    [2, '🥗', 'Evita lo crudo que se lavó con agua de la llave, como ensaladas.'],
    [0, '🔥', 'Come lo que está recién cocinado y bien caliente.'],
    [0, '🍌', 'Pela tú la fruta.'],
    [0, '🧼', 'Lávate las manos antes de comer.'],
    [0, '👥', 'Elige puestos con mucha gente: la comida rota más.'],
    [1, '🥛', 'Evita la leche y los quesos sin pasteurizar.'],
  ],
  de: (c) => {
    const k = PSD.de(PSD.A, c);
    return k == null ? null : +k;
  },
  abre: (c0?) =>
    PSD.ficha(
      'Agua y comida segura',
      'Si se puede tomar agua de la llave y cómo cuidarte al comer.',
      async (c) => {
        const k = AGS.de(c),
          K = AGS.K[k == null ? 1 : k];
        return [
          k == null
            ? PSD.tarj(
                '❔',
                'Sin dato confirmado',
                'Pregunta en tu hotel; mientras tanto, toma agua embotellada.',
                'ojo',
              )
            : (PSD.tarj as any)(...K),
          AGS.X[c] ? h('p', { class: 'avi1' }, AGS.X[c]) : null,
          h('h4', { class: 'fzq' }, 'Para comer tranquilo'),
          h(
            'ul',
            { class: 'psl' },
            ...AGS.C.filter((x) => ((k == null ? 1 : k) as any) >= (x[0] as any)).map((x) =>
              h('li', null, HER.nt('i', x[1]), h('span', null, x[2])),
            ),
          ),
          h('p', { class: 'avi1 mal' }, 'Si tienes fiebre alta, sangre o no logras tomar líquido, busca un médico.'),
          h(
            'div',
            { class: 'links' },
            HER.btn('Remedios allá', () => RMA.abre(c), 'ghost'),
            HER.btn('Agua del día', () => AGU.abre(), 'ghost'),
          ),
        ];
      },
      [
        FZ.nota('Es una orientación general, no un consejo médico.'),
        PSD.fuente('Wikivoyage', 'https://en.wikivoyage.org/wiki/Water', 'CC BY-SA'),
      ],
      c0,
    ),
};
