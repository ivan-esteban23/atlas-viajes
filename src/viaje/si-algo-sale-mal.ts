import { MOV } from '../animaciones/movimiento';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { S } from '../nucleo/estado';
import { MNO } from './a-mano';
import { AVC } from './avisar-en-casa';
import { HAL } from './encontrar-destino';
import { SOS } from './ficha-emergencia';
import { HER } from './herramientas';
import { paises } from './utiles';
import { VIS } from './vistas';

/* --- si algo sale mal: pasos en orden y los accesos que ya tiene la página --- */
export const MAL = {
  v: 'pas',
  C: [
    [
      'pas',
      '🛂',
      'Perdí el pasaporte',
      [
        'Vuelve a mirar en el hotel, el bolso y el último lugar donde lo usaste.',
        'Haz la denuncia en la policía y pide una copia: la embajada suele pedirla.',
        'Contacta a tu embajada o consulado para sacar un documento de viaje.',
        'Lleva fotos carnet, una copia del pasaporte y tu pasaje de vuelta, si los tienes.',
        'Avisa a la aerolínea si no alcanzas a volar en la fecha.',
      ],
      ['sos', 'doc'],
    ],
    [
      'tar',
      '💳',
      'Perdí la tarjeta o me la robaron',
      [
        'Bloquéala ahora en la aplicación de tu banco.',
        'Llama a tu banco y pide el número de la denuncia o del bloqueo.',
        'Revisa los últimos movimientos y desconoce los que no hiciste.',
        'Pregunta si pueden enviarte una de reemplazo o darte una digital.',
        'Paga con otra tarjeta o efectivo mientras tanto.',
      ],
      ['efe', 'gas'],
    ],
    [
      'mal',
      '🧳',
      'Mi maleta no llegó o llegó rota',
      [
        'No salgas del aeropuerto: ve al mostrador de equipaje de la aerolínea.',
        'Pide el reporte escrito (PIR) y guarda su número, con el talón de la maleta.',
        'Deja la dirección y las fechas de tus próximos hoteles.',
        'Guarda las boletas de lo que tengas que comprar mientras esperas.',
        'Reclama por escrito. En la mayoría de los vuelos internacionales el plazo es de 7 días si llegó dañada y de 21 días desde que la recibes si llegó atrasada.',
        'Avisa a tu seguro de viaje si lo tienes.',
      ],
      ['res', 'seg'],
      ['https://www.boe.es/buscar/doc.php?id=BOE-A-2004-9347', 'Fuente: Convenio de Montreal, artículo 31'],
    ],
    [
      'vue',
      '✈️',
      'Cancelaron o atrasaron mi vuelo',
      [
        'Busca otra opción en la aplicación de la aerolínea mientras haces la fila.',
        'Pide por escrito el motivo del atraso o la cancelación.',
        'Pregunta qué te corresponde: otro vuelo, comida, hotel o devolución.',
        'Guarda pases de embarque y boletas.',
        'Avisa a tu hotel y a quien te espera, para no perder la reserva.',
      ],
      ['res', 'vue', 'avi'],
    ],
    [
      'tel',
      '📱',
      'Perdí el teléfono',
      [
        'Búscalo o bloquéalo desde otro equipo con tu cuenta.',
        'Pide a tu compañía que bloquee la línea y el equipo.',
        'Cambia las claves de tu correo y de tu banco.',
        'Haz la denuncia si te lo robaron: el seguro suele pedirla.',
      ],
      ['and', 'app'],
    ],
    [
      'enf',
      '🤒',
      'Me enfermé o tuve un accidente',
      [
        'Si es grave, llama a emergencias o ve a la urgencia más cercana.',
        'Llama a tu seguro antes de atenderte, si puedes: te dirá a qué clínica ir.',
        'Muestra tus alergias y tus remedios.',
        'Pide el informe médico y las boletas para el reembolso.',
      ],
      ['sos', 'far', 'seg', 'ale'],
    ],
    [
      'rob',
      '🚨',
      'Me robaron',
      [
        'Ponte a salvo primero. No te enfrentes a nadie.',
        'Llama a la policía y haz la denuncia: pide una copia.',
        'Bloquea tus tarjetas y tu teléfono.',
        'Contacta a tu embajada si te quitaron los documentos.',
      ],
      ['sos', 'pol', 'seg'],
    ],
  ],
  /* accesos: lo que hay en la página y lo que abre afuera */
  A: {
    sos: (c) => HER.btn('🆘 Emergencias y embajada', () => SOS.abre(c), 'sm'),
    doc: () => HER.btn('Mis documentos', () => VIS.ver('documentos'), 'ghost sm'),
    efe: () => HER.btn('Mi efectivo', () => VIS.ver('efectivo'), 'ghost sm'),
    gas: () => HER.btn('Mis gastos', () => VIS.ver('gastos'), 'ghost sm'),
    res: () => HER.btn('Mis reservas', () => VIS.ver('reservas'), 'ghost sm'),
    vue: () => HER.btn('Buscar otro vuelo', () => VIS.ver('buscar'), 'ghost sm'),
    avi: () => HER.btn('Avisar en casa', () => AVC.abre(), 'ghost sm'),
    ale: () => HER.btn('Tarjeta de alergias', () => VIS.ver('frases'), 'ghost sm'),
    seg() {
      const s = HER.lee('sos'),
        n = (s.stel || '').replace(/[^+\d]/g, '');
      return n.length > 4 ? h('a', { class: 'btn ghost sm', href: 'tel:' + n }, 'Llamar a mi seguro') : null;
    },
    far: () =>
      h('a', { class: 'btn ghost sm', href: maps('hospital'), target: '_blank', rel: 'noopener' }, 'Hospital cercano'),
    pol: () =>
      h(
        'a',
        { class: 'btn ghost sm', href: maps('police station'), target: '_blank', rel: 'noopener' },
        'Policía cercana',
      ),
    and: () =>
      h(
        'a',
        { class: 'btn sm', href: 'https://www.google.com/android/find', target: '_blank', rel: 'noopener' },
        'Encontrar un Android',
      ),
    app: () =>
      h(
        'a',
        { class: 'btn ghost sm', href: 'https://www.icloud.com/find', target: '_blank', rel: 'noopener' },
        'Encontrar un iPhone',
      ),
  },
  async abre(v?) {
    let q;
    try {
      [q] = await Promise.all([HER.datos(), MNO.lee()]);
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const hoy = HER.iso(new Date()),
      x = HER.dias(q).find((x) => x.f === hoy);
    let c = x ? x.c : q.C[0] || S.c;
    if (v) MAL.v = v;
    const out = h('div'),
      nu = h('div'),
      pn = () => {
        const o = MNO.J[c],
          [g, ...E] = o.e,
          N = [
            ...(g ? [['Emergencias', g]] : []),
            ...E.map((n, i) => (n && n !== g ? [MNO.TE[i][0], n] : null)).filter(Boolean),
          ];
        nu.replaceChildren(
          N.length
            ? h(
                'div',
                { class: 'mln' },
                ...N.map(([t, n]) => h('a', { href: 'tel:' + n }, h('small', null, t), HER.nt('b', n))),
              )
            : h(
                'p',
                { class: 'm' },
                'No encontramos un número confirmado para este destino. Pregúntalo en tu hotel al llegar.',
              ),
        );
      },
      ch = h(
        'div',
        { class: 'chips', role: 'group', 'aria-label': 'Qué pasó' },
        ...MAL.C.map(([k, i, t]) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'aria-pressed': k === MAL.v,
              on: {
                click: (e) => {
                  MAL.v = k as any;
                  [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  pin();
                },
              },
            },
            h('span', { 'data-nt': true, 'aria-hidden': 'true' }, i + ' '),
            h('span', null, t),
          ),
        ),
      ),
      pin = () => {
        const y = MAL.C.find((z) => z[0] === MAL.v);
        out.replaceChildren(
          h('h4', null, y[2]),
          h('ol', { class: 'mlp' }, ...(y[3] as any).map((t) => h('li', null, t))),
          h(
            'div',
            {
              class: 'links',
              on: {
                click: (e) => {
                  if ((e.target.closest('button') && !/🆘/.test(e.target.textContent)) || 0) d.close();
                },
              },
            },
            ...(y[4] as any).map((k) => MAL.A[k](c)).filter(Boolean),
          ),
          y[5]
            ? h(
                'p',
                { class: 'nota2' },
                h('a', { class: 'lnk', href: y[5][0], target: '_blank', rel: 'noopener' }, y[5][1]),
              )
            : '',
        );
        if (!MOV.quieto())
          out.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 240, easing: MOV.curva },
          );
      },
      d = HAL.dia(
        'Si algo sale mal',
        h('p', { class: 'm' }, 'Elige qué pasó y sigue los pasos en orden.'),
        h(
          'label',
          { class: 'field' },
          'Dónde estás',
          paises(q, c, 'País', (z) => {
            c = z;
            pn();
            pin();
          }),
        ),
        nu,
        ch,
        out,
        h('p', { class: 'nota2' }, 'Es una guía general: las reglas cambian según el país, la aerolínea y tu seguro.'),
      );
    d.classList.add('mld');
    pn();
    pin();
  },
};
