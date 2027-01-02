import { EMG } from './emergencias-del-pais';
import { h } from '../nucleo/dom';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { MAL } from '../viaje/si-algo-sale-mal';

/* --- estafas y robos que destaca el aviso oficial --- */
export const EST = {
  K: {
    c: ['👛', 'Carteristas y tirones de bolso', 'Lleva el bolso cruzado y adelante, y nada en el bolsillo de atrás.'],
    m: ['🏍️', 'Tirones desde motos', 'Camina por dentro de la vereda y no uses el teléfono junto a la calle.'],
    t: [
      '🚕',
      'Taxis que cobran de más o sin permiso',
      'Pídelos por aplicación o en tu hotel, o acuerda el precio antes de subir.',
    ],
    p: ['👮', 'Falsos policías', 'No entregues tu billetera ni tu pasaporte en la calle: ofrece ir a la comisaría.'],
    b: ['🍹', 'Bebidas con algo adentro', 'Compra tú la bebida, míralas servir y no la dejes sola.'],
    k: ['💳', 'Tarjetas clonadas', 'Usa cajeros dentro de bancos, tapa la clave y revisa tus movimientos.'],
    f: ['💵', 'Billetes falsos', 'Cambia solo en bancos o casas de cambio, nunca en la calle.'],
    d: [
      '🎭',
      'Uno te distrae y otro te roba',
      'Si alguien te mancha, te empuja o te pide ayuda, aléjate y cuida tus cosas.',
    ],
    r: ['🧾', 'Cuentas infladas en bares', 'Pide la carta con precios antes de ordenar y revisa el cobro.'],
    g: ['🗣️', 'Falsos guías y vendedores insistentes', 'Contrata guías con credencial y di que no sin detenerte.'],
    v: ['🚗', 'Engaños al manejar', 'Si te avisan de una falla o pinchan tu rueda, sigue hasta un lugar con gente.'],
    o: ['📞', 'Engaños por teléfono o internet', 'No des claves ni pagues por adelantado a quien no conoces.'],
    x: ['⚠️', 'Alcohol adulterado', 'Evita tragos muy baratos y botellas sin sello: el metanol puede matar.'],
    a: ['🛵', 'Arriendo de motos', 'Fotografía la moto antes de usarla y no dejes tu pasaporte de garantía.'],
    n: ['🥾', 'Trekkings demasiado baratos', 'Contrata con agencias registradas y desconfía de las ofertas muy bajas.'],
    z: ['🍵', 'Invitaciones a tomar té o a un masaje', 'Terminan en una cuenta enorme: no vayas con desconocidos.'],
    s: ['🌭', 'La mancha de mostaza', 'Te ensucian la ropa y te limpian mientras te roban: sigue caminando.'],
    h: [
      '📟',
      'Cobros de más en la máquina de tarjeta',
      'Mira el monto en la pantalla antes de pagar, sobre todo en la playa.',
    ],
  },
  abre: (c0?) =>
    PSD.ficha(
      'Estafas comunes',
      'Lo que más pasa en cada país y cómo evitarlo.',
      async (c) => {
        const e = PSD.E[c],
          L = e && e !== '-' ? [...e] : [];
        return [
          L.length
            ? h(
                'ul',
                { class: 'psl est' },
                ...L.map((k) =>
                  h(
                    'li',
                    null,
                    HER.nt('i', EST.K[k][0]),
                    h('span', null, h('b', null, EST.K[k][1]), h('small', null, EST.K[k][2])),
                  ),
                ),
              )
            : e
              ? PSD.tarj(
                  '👍',
                  'El aviso oficial no destaca estafas',
                  'Igual cuida tus cosas en lugares llenos y de noche.',
                  'bien',
                )
              : PSD.tarj(
                  '❔',
                  'Sin ficha oficial para este destino',
                  'Cuida tus cosas en lugares llenos y pregunta en tu hotel qué evitar.',
                ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Me robaron', () => MAL.abre('rob')),
            HER.btn('Emergencias del país', () => EMG.abre(c), 'ghost'),
          ),
          e
            ? h(
                'p',
                { class: 'nota2' },
                h('span', null, 'Fuente:'),
                ' ',
                h(
                  'a',
                  {
                    class: 'lnk',
                    href: 'https://www.gov.uk/foreign-travel-advice/' + EST.slug(c) + '/safety-and-security',
                    target: '_blank',
                    rel: 'noopener',
                  },
                  'consejos de viaje del gobierno británico, en inglés',
                ),
                HER.nt('span', ' (Open Government Licence v3.0). '),
                h('span', null, 'Revisado el 28 de diciembre de 2026.'),
              )
            : null,
        ];
      },
      FZ.nota('Los consejos para evitarlas son del Atlas.'),
      c0,
    ),
  slug: (c) => PSD.G[c] || new Intl.DisplayNames(['en'], { type: 'region' }).of(c).toLowerCase().replace(/ /g, '-'),
};
