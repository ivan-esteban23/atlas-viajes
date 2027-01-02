import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RSV } from '../viaje/reservas';
import { MAL } from '../viaje/si-algo-sale-mal';

/* --- objetos perdidos --- */
export const OBP = {
  k: 'met',
  C: [
    [
      'met',
      '🚇',
      'Metro, tren o bus',
      [
        'Anota la línea, la hora y el vagón o asiento, aunque sea aproximado.',
        'Avisa en la estación más cercana o al personal: a veces logran revisar en la siguiente parada.',
        'Pregunta por la oficina de objetos perdidos: lo encontrado suele juntarse ahí al terminar el día.',
      ],
      'lost and found',
    ],
    [
      'tax',
      '🚕',
      'Taxi o auto de aplicación',
      [
        'Si fue por aplicación, abre el viaje y usa la opción de objeto perdido o contacta al chofer.',
        'Si fue un taxi de la calle, busca la patente o el número en la boleta y llama a la empresa.',
        'Mira si lo anotaste en Color y patente del auto.',
      ],
      'taxi',
    ],
    [
      'avi',
      '✈️',
      'Avión o aeropuerto',
      [
        'Si quedó en el avión, habla con la aerolínea; si quedó en el terminal, con el aeropuerto: son oficinas distintas.',
        'Ten a mano el número de vuelo y de asiento.',
        'Llena el formulario en su web el mismo día.',
      ],
      'airport lost and found',
    ],
    [
      'hot',
      '🏨',
      'Hotel',
      [
        'Llama o escribe a la recepción con el número de pieza y la fecha.',
        'Pide que lo guarden y pregunta cuánto cuesta enviártelo.',
        'Revisa también dónde lo anotaste en ¿Dónde lo guardé?',
      ],
      '',
    ],
    [
      'cal',
      '🚶',
      'La calle, un museo o una tienda',
      [
        'Vuelve sobre tus pasos y pregunta en cada lugar donde te detuviste.',
        'Deja tu teléfono anotado en la recepción o en informaciones.',
        'Pregunta en la policía: en muchos países ahí llega lo encontrado.',
      ],
      'police station',
    ],
  ],
  abre: (c0?) =>
    PSD.ficha(
      'Objetos perdidos',
      'Dime dónde lo perdiste y te digo a quién llamar.',
      async (c, re) => {
        const y = OBP.C.find((x) => x[0] === OBP.k),
          o = MNO.J[c],
          po = o.e[1] || o.e[0],
          hoy = FZ.hoy(),
          R = HER.lee('reservas').L,
          r =
            OBP.k === 'hot'
              ? R.filter((x) => x.k === 'hotel' && x.f <= hoy)
                  .sort(RSV.ord)
                  .slice(-2)
              : OBP.k === 'avi'
                ? R.filter((x) => x.k === 'vuelo' && x.f <= hoy)
                    .sort(RSV.ord)
                    .slice(-2)
                : [];
        return [
          h(
            'div',
            { class: 'chips', role: 'group', 'aria-label': 'Dónde lo perdiste' },
            ...OBP.C.map(([k, i, t]) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': k === OBP.k,
                  on: {
                    click: () => {
                      OBP.k = k as any;
                      re();
                    },
                  },
                },
                HER.nt('span', i + ' '),
                h('span', null, t),
              ),
            ),
          ),
          h('ol', { class: 'mlp' }, ...(y[3] as any).map((t) => h('li', null, t))),
          r.length
            ? h(
                'div',
                { class: 'fzl' },
                ...r.map((x) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    HER.nt('i', RSV.K[x.k][1]),
                    h('div', null, HER.nt('b', x.t), HER.nt('small', FZ.corta(x.f) + (x.cod ? ' · ' + x.cod : ''))),
                    h(
                      'a',
                      { class: 'btn ghost sm', href: maps(x.t), target: '_blank', rel: 'noopener' },
                      'Teléfono en Maps',
                    ),
                  ),
                ),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            y[4]
              ? h(
                  'a',
                  {
                    class: 'btn',
                    href: maps(
                      IDM.t(
                        {
                          'lost and found': 'objetos perdidos',
                          taxi: 'empresa de taxis',
                          'airport lost and found': 'objetos perdidos aeropuerto',
                          'police station': 'comisaría de policía',
                        }[y[4] as any],
                      ) +
                        ' ' +
                        IDM.nom(c),
                    ),
                    target: '_blank',
                    rel: 'noopener',
                  },
                  'Buscar la oficina en Maps',
                )
              : null,
            po
              ? h('a', { class: 'btn ghost', href: 'tel:' + po }, h('span', null, 'Policía'), HER.nt('span', ' ' + po))
              : null,
          ),
          h('h4', { class: 'fzq' }, 'Si es algo importante'),
          h(
            'div',
            { class: 'links' },
            HER.btn('Pasaporte', () => MAL.abre('pas'), 'ghost sm'),
            HER.btn('Tarjeta', () => MAL.abre('tar'), 'ghost sm'),
            HER.btn('Teléfono', () => MAL.abre('tel'), 'ghost sm'),
            HER.btn('Maleta', () => MAL.abre('mal'), 'ghost sm'),
          ),
        ];
      },
      FZ.nota(
        'No existe una lista confiable de teléfonos de objetos perdidos por ciudad: por eso te llevo a la búsqueda. El número de policía es de emergencia: úsalo solo si te robaron.',
      ),
      c0,
    ),
};
