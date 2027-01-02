import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { planCodes } from '../nucleo/plan';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 9. Costumbres y etiqueta local (atlas-etiqueta-local) ===== */
export const ETL = {
  D: {
    CN: [
      'China',
      [
        ['🥢', 'Palillos en la mesa', 'No los claves verticales en el arroz ni señales a personas con ellos.'],
        ['🤝', 'Tarjetas y regalos', 'Entrega y recibe tarjetas, pagos en efectivo o regalos con ambas manos.'],
        [
          '🍵',
          'Té y brindis',
          'Al brindar, mantén el borde de tu vaso ligeramente más abajo si saludas a alguien mayor.',
        ],
        ['📸', 'Fotos y templos', 'Pregunta antes de fotografiar interiores de templos o edificios gubernamentales.'],
      ],
    ],
    JP: [
      'Japón',
      [
        [
          '👟',
          'Zapatos fuera',
          'Quítate los zapatos en genkan, ryokan, templos y probadores cuando haya escalón o pantuflas.',
        ],
        ['🚆', 'Silencio en trenes', 'Pon el teléfono en silencio y evita hablar por llamada dentro del vagón.'],
        [
          '♨️',
          'Onsen y baños',
          'Lávate por completo antes de entrar al agua caliente; revisa las reglas sobre tatuajes.',
        ],
        [
          '🚶',
          'Comer caminando',
          'Evita comer mientras caminas en la calle; hazlo junto al puesto o en zonas habilitadas.',
        ],
      ],
    ],
    KR: [
      'Corea del Sur',
      [
        ['🙌', 'Dos manos', 'Usa ambas manos (o apoya la muñeca) al entregar o recibir tarjetas, bebidas o efectivo.'],
        [
          '🚇',
          'Asientos reservados',
          'No uses los asientos de prioridad para mayores o embarazadas aunque el vagón esté vacío.',
        ],
        ['👟', 'Calzado en interiores', 'Quítate los zapatos al entrar a casas y restaurantes con piso elevado.'],
        ['🥄', 'Palillos y cuchara', 'La cuchara se usa para arroz y sopa; los palillos, para los acompañamientos.'],
      ],
    ],
    VN: [
      'Vietnam',
      [
        ['🛕', 'Templos y pagodas', 'Cubre hombros y rodillas, y deja el calzado en la entrada cuando esté indicado.'],
        [
          '🙏',
          'Trato respetuoso',
          'Evita tocar la cabeza de otras personas y señala con la mano abierta, no con un dedo.',
        ],
        ['🛍️', 'Mercados locales', 'Negocia con calma y sonrisa; si no vas a comprar, evita regatear por deporte.'],
      ],
    ],
    ES: [
      'España',
      [
        ['🍽️', 'Horarios de comida', 'El almuerzo suele ser entre 14:00 y 16:00 y la cena después de las 21:00.'],
        ['⛪', 'Iglesias y museos', 'Habla en voz baja y evita ropa de playa dentro de templos históricos.'],
        ['☕', 'Sobremesa', 'No traen la cuenta hasta que la pides; disfrutar la mesa con calma es normal.'],
      ],
    ],
    IT: [
      'Italia',
      [
        ['⛪', 'Vestimenta en iglesias', 'Lleva hombros y rodillas cubiertos para entrar a basílicas e iglesias.'],
        ['☕', 'Café en barra o mesa', 'Tomar el espresso en la barra cuesta menos que sentarse en mesa o terraza.'],
        ['🧾', 'Coperto', 'El cargo de «coperto» por cubierto y pan es habitual y aparece en la carta.'],
      ],
    ],
    US: [
      'Estados Unidos',
      [
        ['📏', 'Filas y espacio', 'Respeta las filas marcadas y mantén algo más de distancia personal al conversar.'],
        [
          '🧾',
          'Impuestos al pagar',
          'Los precios en vitrina suelen no incluir el impuesto estatal, que se suma en caja.',
        ],
        ['⏰', 'Puntualidad', 'En reservas, tours y citas se espera llegar a la hora exacta.'],
      ],
    ],
    CL: [
      'Chile',
      [
        [
          '👋',
          'Saludo habitual',
          'Un saludo cordial al entrar a comercios pequeños o pedir ayuda siempre abre puertas.',
        ],
        ['🏞️', 'Parques y naturaleza', 'Lleva de vuelta tu basura y respeta los senderos señalizados.'],
        ['🚇', 'Transporte público', 'Deja bajar antes de subir y cede los asientos preferentes.'],
      ],
    ],
  },
  lee() {
    const v = FZ.obj('etiqueta-local');
    const n = v.n && typeof v.n === 'object' && !Array.isArray(v.n) ? v.n : {};
    const vis = v.v && typeof v.v === 'object' && !Array.isArray(v.v) ? v.v : {};
    return {
      n: Object.fromEntries(
        Object.entries(n)
          .filter(([k, val]) => ETL.D[k] && typeof val === 'string')
          .map(([k, val]) => [k, (val as any).slice(0, 400)]),
      ),
      v: Object.fromEntries(Object.entries(vis).filter(([k, val]) => ETL.D[k] && HER.esF(val))),
    };
  },
  gr(v) {
    return FZ.gr('etiqueta-local', v);
  },
  aviso(X) {
    if (!X || !X.x || X.x.j !== 0) return [];
    const c = X.x.c;
    if (!ETL.D[c]) return [];
    const V = ETL.lee();
    if (V.v[c] === FZ.hoy()) return [];
    return [
      {
        k: 'etq-' + c,
        i: '🙇',
        u: false,
        h: Date.now() + 5,
        n: [h('span', null, 'Primer día acá: repasa la etiqueta local'), HER.nt('b', ' · ' + IDM.nom(c))],
        b: [
          'Listo',
          () => {
            const M = ETL.lee();
            M.v[c] = FZ.hoy();
            ETL.gr(M);
          },
        ],
        go: () => ETL.abre(c),
      },
    ];
  },
  async abre(c0?) {
    const def = c0 || (await DZ.primero().catch(() => 'JP'));
    let cur = ETL.D[def] ? def : planCodes().find((c) => ETL.D[c]) || 'JP';
    const sel = h(
      'select',
      {
        on: {
          change: () => {
            cur = sel.value;
            pin();
          },
        },
      },
      ...Object.entries(ETL.D).map(([k, [nom]]) => h('option', { value: k }, nom)),
    );
    sel.value = cur;
    const cards = h('div'),
      nota = h('textarea', {
        rows: '3',
        maxlength: '400',
        placeholder: 'Anota algo útil que hayas visto o aprendido aquí',
      }),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Guardar nota');
    const pin = () => {
      const V = ETL.lee(),
        [, L] = ETL.D[cur];
      nota.value = V.n[cur] || '';
      cards.replaceChildren(
        ...L.map(([ico, tit, txt], i) =>
          ACM.det([HER.nt('span', ico + ' '), h('span', null, tit)], [h('p', { class: 'm' }, txt)], i === 0),
        ),
      );
    };
    DZ.dia(
      'Costumbres y etiqueta local',
      h('p', { class: 'm' }, 'Modales cotidianos para moverte con respeto y evitar momentos incómodos en cada país.'),
      FZ.campo('País', sel),
      cards,
      FZ.form(
        () => {
          const V = ETL.lee();
          V.n[cur] = nota.value.trim();
          if (ETL.gr(V)) {
            ACM.guardado(btnG);
            toast('Nota guardada');
          }
        },
        FZ.ancho('Tu nota para este país', nota),
        h('div', { class: 'fzw' }, btnG),
      ),
    );
    pin();
  },
};
