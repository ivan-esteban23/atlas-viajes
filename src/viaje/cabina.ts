import { MVI } from '../animaciones/ventanas';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { planCodes } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';

/* ===== cinco funciones más: qué va en la cabina, en qué moneda pagar, preparar mañana, contactos y hora de volver ===== */

/* --- qué va contigo y qué en la maleta. 1 sí, 0 no, 2 con condiciones.
   Fuentes (12-2026): IATA (baterías), autoridad de aviación del Reino Unido (dos baterías externas por persona desde el 27-3-2026),
   Comisión Europea (líquidos y objetos con hoja), TSA (polvos, deportes) y autoridad de aviación de China (sello 3C) --- */
export const CAB = {
  L: [
    [
      '🔋',
      'Batería externa',
      2,
      0,
      'Hasta 100 Wh y máximo dos por persona. No la cargues ni la uses a bordo.',
      'power bank cargador portatil',
    ],
    [
      '🪫',
      'Baterías sueltas',
      2,
      0,
      'Con los contactos tapados o en su caja. Sobre 100 Wh, con permiso de la aerolínea.',
      'pilas camara dron repuesto litio',
    ],
    [
      '💻',
      'Computador, tableta y cámara',
      1,
      2,
      'Mejor contigo. Si van en la bodega, apagados del todo y protegidos.',
      'notebook laptop ipad telefono celular electronica',
    ],
    ['🚁', 'Dron', 1, 2, 'Las baterías van contigo. Revisa además si el país permite usarlo.', 'drone'],
    [
      '💨',
      'Cigarrillo electrónico',
      2,
      0,
      'Solo contigo y sin cargarlo a bordo. Algunos países lo prohíben al entrar.',
      'vaper vapeador',
    ],
    [
      '🔥',
      'Encendedor o fósforos',
      2,
      0,
      'Suele aceptarse uno, en tu ropa. En China no se permiten ni contigo ni en la maleta.',
      'mechero cerillas',
    ],
    [
      '🧴',
      'Líquidos, cremas y geles',
      2,
      1,
      'Envases de hasta 100 ml, todos en una bolsa transparente de 1 litro.',
      'champu perfume shampoo protector solar pasta de dientes maquillaje',
    ],
    [
      '🧯',
      'Aerosoles de aseo',
      2,
      2,
      'Contigo, hasta 100 ml. En la maleta hay un máximo por persona.',
      'desodorante spray laca',
    ],
    [
      '💊',
      'Remedios',
      1,
      1,
      'Llévalos contigo, en su caja y con receta. Si son líquidos pueden pasar de 100 ml.',
      'medicamentos pastillas insulina jarabe',
    ],
    [
      '🍼',
      'Comida y leche para bebé',
      1,
      1,
      'Puede pasar de 100 ml. Avísalo en el control.',
      'papilla mamadera guagua',
    ],
    [
      '✂️',
      'Tijeras',
      2,
      1,
      'Contigo, solo con hojas de hasta 6 cm. Algunos aeropuertos son más estrictos.',
      'cortauñas',
    ],
    ['🔪', 'Cuchillos y navajas', 0, 1, 'En la maleta, con la hoja envuelta.', 'cortaplumas cuchillo cocina'],
    ['🪒', 'Máquina de afeitar desechable', 1, 1, 'Las hojas sueltas van en la maleta.', 'gillette rasuradora'],
    ['🔧', 'Herramientas', 2, 1, 'Contigo, solo las que miden menos de 6 cm.', 'destornillador alicate'],
    ['🥾', 'Bastones de trekking', 0, 1, 'Casi siempre van en la maleta.', 'caminata senderismo palos'],
    [
      '⚾',
      'Bates, palos y equipo deportivo',
      0,
      1,
      'Todo lo que sirva para golpear va en la maleta.',
      'golf hockey deporte',
    ],
    ['🌶️', 'Gas pimienta', 0, 2, 'Prohibido en la cabina, y en muchos países también en la maleta.', 'spray defensa'],
    ['🎆', 'Fuegos artificiales y bengalas', 0, 0, 'No van en ningún equipaje.', 'petardos explosivos'],
    ['🏕️', 'Gas de camping', 0, 0, 'No va en ningún equipaje. Cómpralo en el destino.', 'cocinilla balon combustible'],
    [
      '🍾',
      'Botellas de alcohol',
      2,
      2,
      'Contigo, solo del duty free en su bolsa sellada. En la maleta, hasta 5 litros de más de 24 grados.',
      'vino licor pisco whisky',
    ],
    [
      '🍎',
      'Fruta, carne y semillas',
      1,
      1,
      'Puedes volar con ellas, pero muchos países las quitan al llegar. Declara siempre.',
      'comida queso aduana sag alimentos',
    ],
    [
      '☕',
      'Polvos: café, harina, proteína',
      2,
      1,
      'En vuelos a Estados Unidos, más de 350 ml se revisa aparte.',
      'matcha te especias',
    ],
    [
      '🎁',
      'Bolas de nieve de recuerdo',
      2,
      1,
      'Tienen líquido: contigo solo si son chicas y caben en la bolsa.',
      'souvenir recuerdo regalo',
    ],
    [
      '🧳',
      'Maleta con batería',
      2,
      2,
      'La batería tiene que poder sacarse. Si la entregas, sácala y llévala contigo.',
      'inteligente smart',
    ],
  ],
  wh: (a, v) => (a * v) / 1000,
  async abre(s0?) {
    let cn = false;
    try {
      cn = [...planCodes()].includes('CN');
    } catch (e) {}
    const q = h('input', {
        type: 'search',
        autocomplete: 'off',
        placeholder: 'Ej.: batería, tijeras, perfume',
        'aria-label': 'Buscar un objeto',
      }),
      c = h('div', { 'aria-live': 'polite' }),
      a = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '20000' }),
      v = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: (3.7).toLocaleString(IDM.loc) }),
      r = h('p', { class: 'm', role: 'status' }),
      pil = MVI.pila(),
      sel = (n, t) => h('span', { class: 's' + n }, t + (n === 2 ? ': con condiciones' : n ? ': sí' : ': no')),
      pin = () =>
        MVI.flip(c, '.cbl>li', () => {
          const P = norm(q.value).split(/\s+/).filter(Boolean),
            L = CAB.L.filter((x) => {
              const n = norm(x[1] + ' ' + IDM.t(x[1]) + ' ' + x[5] + ' ' + x[4] + ' ' + IDM.t(x[4]));
              return P.every((p) => n.includes(p));
            });
          c.replaceChildren(
            L.length
              ? h(
                  'ul',
                  { class: 'cbl' },
                  ...L.map((x) =>
                    h(
                      'li',
                      null,
                      h('i', { 'aria-hidden': 'true' }, x[0]),
                      h('b', null, x[1]),
                      h('div', { class: 'cbs' }, sel(x[2], 'Contigo'), sel(x[3], 'Maleta')),
                      h('small', null, x[4]),
                    ),
                  ),
                )
              : h('p', { class: 'm' }, 'No está en la lista. Pregunta a tu aerolínea antes de llevarlo.'),
          );
        }),
      cal = () => {
        const m = GAS.num(a.value),
          u = GAS.num(v.value);
        pil.pon(m > 0 && u > 0 ? CAB.wh(m, u) : 0);
        if (!(m > 0 && u > 0)) {
          r.textContent = 'Escribe los mAh que dice la batería.';
          return;
        }
        const w = CAB.wh(m, u);
        r.replaceChildren(
          HER.nt('b', w.toLocaleString(IDM.loc, { maximumFractionDigits: 1 }) + ' Wh. '),
          h(
            'span',
            null,
            w <= 100
              ? 'Puede ir contigo sin pedir permiso.'
              : w <= 160
                ? 'Necesitas permiso de la aerolínea.'
                : 'Es demasiado grande: no puede ir en el avión.',
          ),
        );
      };
    if (typeof s0 === 'string') q.value = s0;
    q.addEventListener('input', pin);
    [a, v].forEach((e) => e.addEventListener('input', cal));
    HAL.dia(
      '¿Va contigo o en la maleta?',
      h('p', { class: 'm' }, 'Busca un objeto y verás si puede ir en la cabina o en la bodega.'),
      q,
      cn
        ? h(
            'p',
            { class: 'avi1 mal' },
            'En los vuelos dentro de China, la batería externa necesita el sello 3C (CCC) bien visible. Sin él te la quitan.',
          )
        : '',
      h(
        'div',
        { class: 'cbw' },
        h('h4', null, '¿Cuántos Wh tiene mi batería?'),
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Capacidad (mAh)', a),
          h('label', { class: 'field' }, 'Voltaje (V)', v),
        ),
        pil.e,
        r,
      ),
      c,
      h(
        'p',
        { class: 'nota2' },
        'Es una guía general de diciembre de 2026. Cada aerolínea y aeropuerto puede ser más estricto, y manda lo que ellos digan.',
      ),
      h(
        'p',
        { class: 'nota2' },
        h(
          'a',
          {
            class: 'lnk',
            href: 'https://www.iata.org/en/youandiata/travelers/batteries/',
            target: '_blank',
            rel: 'noopener',
          },
          'Baterías, según IATA',
        ),
        ' · ',
        h(
          'a',
          {
            class: 'lnk',
            href: 'https://transport.ec.europa.eu/transport-modes/air/aviation-security/information-air-travellers_en',
            target: '_blank',
            rel: 'noopener',
          },
          'Líquidos y objetos, según la Comisión Europea',
        ),
      ),
    ).classList.add('cbd');
    pin();
    cal();
  },
};
