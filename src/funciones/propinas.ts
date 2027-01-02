import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { DY } from '../viaje/ayudas-dia';
import { CUP } from '../viaje/cuenta-por-plato';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* --- propinas --- */
export const TIP = {
  K: {
    no: ['🙅', 'No se acostumbra', 'Pagas lo que dice la cuenta.', [0]],
    re: [
      '🪙',
      'Basta con redondear',
      'No se espera un porcentaje: redondea o deja el vuelto si te atendieron bien.',
      [0, 5],
    ],
    vo: ['🙂', 'Es voluntaria', 'Déjala solo si te gustó el servicio.', [0, 5, 10]],
    ci: ['🙂', 'Cerca del 5 %', 'Es lo habitual en restaurantes.', [5]],
    di: ['👍', 'Cerca del 10 %', 'Es lo habitual en restaurantes, si la cuenta no trae ya el servicio.', [10]],
    qu: ['👍', 'Entre 10 y 15 %', 'Es lo habitual en restaurantes, si la cuenta no trae ya el servicio.', [10, 15]],
    in: ['🧾', 'Suele venir en la cuenta', 'Busca el cargo por servicio en la boleta antes de dejar algo más.', [0]],
    es: [
      '❗',
      'Se espera siempre',
      'En restaurantes con mesero se deja cerca del 15 al 20 %. Revisa si ya la sumaron.',
      [15, 18, 20],
    ],
    pe: [
      '🪙',
      'Monedas por pequeños servicios',
      'Ten billetes chicos y monedas para quien te ayuda con la maleta, el baño o el auto.',
      [0, 10],
    ],
    gu: ['🧭', 'Solo a guías y choferes de tours', 'En restaurantes y taxis no se acostumbra.', [0]],
    tu: [
      '🏨',
      'Solo en lugares turísticos',
      'Se agradece en hoteles y restaurantes para turistas; en el resto no se espera.',
      [0, 10],
    ],
  },
  X: {
    JP: 'Dejar dinero en la mesa puede confundir o incomodar.',
    MX: 'En taxi no se acostumbra.',
    PE: 'En taxi no se acostumbra.',
    PT: 'En taxi se redondea.',
    JO: 'En taxi se redondea.',
    NP: 'En taxi se deja cerca del 10 %.',
    AR: 'Déjala en efectivo.',
    ZW: 'Déjala en efectivo.',
    IT: 'El cobro llamado «coperto» es por la mesa, no es propina.',
    IE: 'En bares no se acostumbra.',
    DO: 'La cuenta trae 10 % y se suele agregar otro 10 % por buen servicio.',
    BS: 'La cuenta suele traer 15 %.',
    NI: 'Aparece en la cuenta como «propina voluntaria»: puedes pedir que la quiten.',
    EG: 'Se llama «baksheesh» y se pide seguido.',
    CV: 'Los taxistas suelen esperarla.',
  },
  abre: (c0?) => {
    const m = DY.num(null);
    let p = null;
    return PSD.ficha(
      'Propinas',
      'Cuánto se deja en cada país, y la cuenta hecha.',
      async (c, re) => {
        const k = PSD.de(PSD.T, c),
          K = k && TIP.K[k],
          cu = (await getData(c)).meta.cur[0],
          P = K ? [...new Set([...K[3], ...(K[3].length < 2 ? [5, 10] : [])])].sort((a, b) => a - b) : [0, 5, 10, 15];
        if (!P.includes(p)) p = K ? K[3][K[3].length - 1] : 10;
        const r = h('div', { class: 'dzr' }),
          hz = () => {
            const n = GAS.num(m.value) || 0,
              t = (n * p) / 100;
            r.replaceChildren(DZ.fila('Propina', GAS.plata(t, cu)), DZ.fila('Total', GAS.plata(n + t, cu)));
          },
          ch = h(
            'div',
            { class: 'chips', role: 'group', 'aria-label': 'Porcentaje' },
            ...P.map((x) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'data-nt': true,
                  'aria-pressed': x === p,
                  on: {
                    click: (e) => {
                      p = x;
                      [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                      hz();
                    },
                  },
                },
                x + '%',
              ),
            ),
          );
        m.oninput = hz;
        hz();
        return [
          K
            ? PSD.tarj(K[0], K[1], K[2], k === 'es' ? 'ojo' : '')
            : PSD.tarj(
                '❔',
                'Sin dato confirmado',
                'Mira si la cuenta ya incluye el servicio, o pregunta en tu hotel.',
              ),
          TIP.X[c] ? h('p', { class: 'avi1' }, TIP.X[c]) : null,
          FZ.campo(h('span', null, h('span', null, 'Total de la cuenta'), HER.nt('span', ' (' + cu + ')')), m),
          ch,
          r,
          h(
            'div',
            { class: 'links' },
            HER.btn('Dividir la cuenta por plato', () => CUP.abre(), 'ghost'),
          ),
        ];
      },
      [
        FZ.nota('Vale para restaurantes. Para taxis y hoteles solo aparece donde encontramos el dato.'),
        PSD.fuente('Wikivoyage', 'https://en.wikivoyage.org/wiki/Tipping', 'CC BY-SA'),
      ],
      c0,
    );
  },
};
