import { byCode } from '../datos/paises';
import { BVU } from '../funciones/buscar-un-vuelo';
import { CLN } from '../funciones/clima-de-manana';
import { GDI } from '../funciones/gasto-del-dia';
import { CLL } from '../funciones/modo-en-la-calle';
import { NRD } from '../funciones/nota-rapida';
import { JLG } from '../funciones/plan-contra-el-jet-lag';
import { TLB } from '../funciones/tiempo-libre';
import { BNK } from '../funciones/tus-bancos';
import { VHT } from '../funciones/volver-al-hotel';
import { getG } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { go } from '../nucleo/navegacion';
import { planCodes } from '../nucleo/plan';
import { MNO } from './a-mano';
import { FUN } from './buscador-funciones';
import { SAL } from './cuenta-regresiva';
import { ENC } from './encontrar-funciones';
import { EQU } from './equipaje';
import { FER } from './feriados';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { TOP } from './lo-mejor';
import { ORG } from './organizador';
import { RCP } from './plata-por-devolver';
import { MNN } from './preparar-manana';
import { QHA } from './que-hacemos-ahora';
import { REV } from './revision';
import { mas1 } from './utiles';
import { TRI } from './varios-viajes';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* --- inicio: según el momento del viaje, lo que conviene hacer ahora --- */
export const INC: any = {
  tk: 0,
  /* accesos sugeridos mientras la persona no elige los suyos */
  S: {
    plan: ['plan', 'lugares', 'reservas', 'equipaje', 'guia', 'frases', 'Emergencias del país', 'Compartir tu plan'],
    viaje: [
      'hoy',
      'Volver al hotel',
      'Cerca de mí',
      'Gasto del día',
      'frases',
      'Propinas',
      'Wifi guardado',
      'Nota rápida',
    ],
    fin: [
      'diario',
      'resumen',
      'logros',
      'Lo mejor del viaje',
      'gastos',
      'Plata por recuperar',
      'Carta para después',
      'Mis viajes',
    ],
  },
  /* tarjeta: título chico, contenido y un botón */
  t: (i, t, x, b?, cl?) =>
    h(
      'section',
      { class: 'inc ' + (cl || '') },
      h('h4', null, HER.nt('i', i), h('span', null, t)),
      h('div', null, ...[].concat(x).filter(Boolean)),
      b && b.length ? h('div', { class: 'links' }, ...b.filter(Boolean)) : null,
    ),
  nom: (y) => (y.r ? HER.nt('b', y.r.t) : y.p ? h('b', null, y.p.n) : HER.nt('b', y.a.t)),
  /* primeras cosas de un día */
  dia(x, q, n) {
    const L = HOY.lista(x, q);
    return L.length
      ? [
          h('ul', { class: 'inl' }, ...L.slice(0, n).map((y) => h('li', null, HER.nt('span', y.h || '•'), INC.nom(y)))),
          L.length > n ? HER.nt('p', '+' + (L.length - n)) : null,
        ]
      : [h('p', { class: 'm' }, 'Nada anotado todavía')];
  },
  async antes(q, Q, f) {
    const R = await REV.junta(q),
      { v, k } = REV.ome(),
      X = new Set(Array.isArray(v[k]) ? v[k] : []),
      P = R.L.filter((x) => x.s !== 'ok' && !X.has(x.id)),
      O = { mal: 0, ojo: 1, idea: 2 },
      A = P.sort((a, b) => O[a.s] - O[b.s]),
      o = [];
    o.push(
      INC.t(
        '✅',
        'Lo primero',
        A.length
          ? h(
              'ul',
              { class: 'inr' },
              ...A.slice(0, 3).map((x) =>
                h(
                  'li',
                  { class: x.s },
                  HER.nt('i', x.i),
                  h('span', null, x.t),
                  HER.btn(x.b[0], x.b[1], x.s === 'mal' ? 'sm' : 'ghost sm'),
                ),
              ),
            )
          : h('p', null, 'Todo en orden. No falta nada por ahora.'),
        [
          HER.btn(
            A.length > 3 ? 'Abrir todos los pendientes' : 'Abrir la revisión',
            () => VIS.ver('revision'),
            'ghost sm',
          ),
        ],
        'an',
      ),
    );
    try {
      const V = HER.lee('valija'),
        T = EQU.arma(q, V, await getG())
          .o.filter((x) => !V.off[x.id])
          .concat(V.own),
        n = T.filter((x) => V.chk[x.id]).length;
      o.push(
        INC.t(
          '🧳',
          'Tu maleta',
          [
            HER.nt('strong', n + ' / ' + T.length),
            h(
              'div',
              { class: 'fzb', 'aria-hidden': 'true' },
              h('i', { style: 'width:' + (T.length ? (n / T.length) * 100 : 0) + '%' }),
            ),
            h(
              'p',
              { class: 'm' },
              n === T.length ? 'Lista para cerrar.' : n ? 'Vas avanzando.' : 'La lista ya está hecha según tu ruta.',
            ),
          ],
          [HER.btn(n ? 'Seguir' : 'Empezar', () => VIS.ver('equipaje'), 'ghost sm')],
        ),
      );
    } catch (e) {
      console.error(e);
    }
    o.push(
      INC.t(
        '📅',
        'Tu primer día',
        [
          h(
            'p',
            { class: 'm' },
            h('span', null, byCode[Q[0].c].name),
            Q[0].f ? HER.nt('span', ' · ' + FZ.corta(Q[0].f)) : null,
          ),
          ...INC.dia(Q[0], q, 3),
        ],
        [
          HER.btn(
            'Abrir el día',
            () => {
              HOY.k = 0;
              VIS.ver('hoy');
            },
            'ghost sm',
          ),
        ],
      ),
    );
    if (MNO.J && Q[0].f) {
      const a = MNO.J[DZ.casa()],
        z = MNO.J[Q[0].c],
        m = a && z ? Math.abs(MNO.des(z.z, HER.fecha(Q[0].f)) - MNO.des(a.z, HER.fecha(Q[0].f))) / 60 : 0,
        d = Math.min(m, 24 - m);
      if (d >= 3 && f <= 21 && !JLG.lee().on)
        o.push(
          INC.t(
            '😴',
            'Llega sin jet lag',
            h(
              'p',
              null,
              h('span', null, 'Hay'),
              HER.nt('b', ' ' + FZ.n(d, 1) + ' h '),
              h('span', null, 'de diferencia. Empieza tres días antes.'),
            ),
            [HER.btn('Armar mi plan', () => (JLG.abre as any)(Q[0].c), 'ghost sm')],
          ),
        );
    }
    return o;
  },
  viaje(q, Q, x) {
    const o = [],
      L = HOY.lista(x, q),
      H = HER.lee('hechos'),
      z = MNO.J && MNO.J[x.c],
      ah = z ? MNO.hora(z.z, new Date()) : new Date().toTimeString().slice(0, 5),
      s = L.find((y) => y.h && y.h >= ah && !H[y.id]) || L.find((y) => !y.h && !H[y.id]),
      lu = s && (s.p ? s.p.q : s.r ? s.r.t + ', ' + IDM.nom(x.c) : '');
    o.push(
      INC.t(
        '👉',
        'Lo que sigue',
        s
          ? [
              s.h ? HER.nt('strong', s.h) : null,
              h('p', { class: 'ing' }, INC.nom(s)),
              s.p ? h('p', { class: 'm' }, s.p.city) : null,
            ]
          : h('p', null, L.length ? 'Ya hiciste todo lo de hoy.' : 'Hoy no tienes nada anotado.'),
        [
          lu ? h('a', { class: 'btn sm', href: maps(lu), target: '_blank', rel: 'noopener' }, 'Abrir ruta') : null,
          s
            ? HER.btn('Abrir Hoy', () => VIS.ver('hoy'), 'ghost sm')
            : HER.btn('¿Qué hacemos ahora?', () => QHA.abre(), 'sm'),
        ],
        'an',
      ),
    );
    const g = GDI.cuenta(q, x);
    if (g)
      o.push(
        INC.t(
          '💸',
          g.q < 0 ? 'Te pasaste hoy por' : 'Hoy te queda',
          [
            HER.nt('strong', GAS.fmt(Math.abs(g.q))),
            GDI.barra(g),
            h('p', { class: 'm' }, h('span', null, 'Gastado hoy:'), HER.nt('span', ' ' + GAS.fmt(g.g))),
          ],
          [HER.btn('Anotar un gasto', () => GDI.abre(), 'sm')],
          g.q < 0 ? 'ojo' : '',
        ),
      );
    const t = TLB.huecos(x, q, TLB.des(x)).o[0];
    if (t && L.some((y) => y.h))
      o.push(
        INC.t(
          '🌴',
          'Tiempo libre',
          [HER.nt('strong', MNO.hm(t[0]) + '–' + MNO.hm(t[1])), HER.nt('p', TLB.du(t[1] - t[0]))],
          [HER.btn('Ideas', () => TLB.ideas(t[1] - t[0] - 30), 'ghost sm')],
        ),
      );
    const m = Q.find((y) => y.f === mas1(x.f, 1));
    if (m) {
      const c = CLN.lee(),
        fe = FER.J && FER.dia(m.c, m.f);
      o.push(
        INC.t(
          '🌙',
          'Mañana',
          [
            c && c.f === m.f ? h('p', { class: 'inw' }, ...CLN.linea(c.v)) : null,
            fe ? h('p', null, HER.nt('span', '🎌 '), h('span', null, 'Es feriado:'), HER.nt('b', ' ' + fe.n)) : null,
            ...INC.dia(m, q, 2),
          ],
          [HER.btn('Preparar mañana', () => MNN.abre(), 'ghost sm')],
        ),
      );
    }
    const r = VHT.noche(x.f);
    o.push(
      INC.t(
        '🏨',
        'Esta noche',
        r ? h('p', { class: 'ing' }, HER.nt('b', r.t)) : h('p', { class: 'm' }, 'No hay alojamiento anotado para hoy.'),
        [HER.btn('Volver al hotel', () => VHT.abre(), r ? 'sm' : 'ghost sm')],
      ),
    );
    const v: any = document.querySelector('#inA .nrd textarea'),
      fo = NRD.forma(x, () => INC.pinta());
    if (v && v.value) fo.querySelector('textarea').value = v.value;
    o.push(INC.t('📝', 'Nota rápida', fo));
    return o;
  },
  fin(q) {
    const n = HER.lee('diario').length,
      R = RCP.lee().filter((x) => !(x as any).ok);
    return [
      INC.t(
        '📔',
        'Guarda tus recuerdos',
        h(
          'p',
          null,
          n
            ? h(
                'span',
                null,
                HER.nt('b', n + ' '),
                h('span', null, n === 1 ? 'nota en tu diario' : 'notas en tu diario'),
              )
            : h('span', null, 'Escribe algo antes de que se te olvide.'),
        ),
        [HER.btn('Abrir el diario', () => VIS.ver('diario'), 'sm')],
        'an',
      ),
      INC.t('🖼️', 'Tu resumen', h('p', null, 'Fotos, países y gastos del viaje en un álbum.'), [
        HER.btn('Abrir el resumen', () => VIS.ver('resumen'), 'ghost sm'),
      ]),
      INC.t('🏆', 'Lo mejor del viaje', h('p', null, 'Elige entre dos y arma tu lista.'), [
        HER.btn('Elegir', () => TOP.abre(), 'ghost sm'),
      ]),
      R.length
        ? INC.t('💰', 'Plata por recuperar', HER.nt('strong', String(R.length)), [
            HER.btn('Abrir', () => RCP.abre(), 'ghost sm'),
          ])
        : null,
      INC.t('🧭', 'El próximo', h('p', null, 'Empieza otro viaje sin borrar este.'), [
        HER.btn(
          'Mis viajes',
          () => {
            VIS.ver('plan');
            TRI.abre();
          },
          'ghost sm',
        ),
      ]),
    ].filter(Boolean);
  },
  async pinta() {
    const n = ++INC.tk,
      A = $('inA'),
      va = (L) => {
        if (n === INC.tk && VIS.v === 'inicio') {
          const _L =
            et === 'plan'
              ? [
                  ...L,
                  INC.t(
                    '🛫',
                    'Vuelos y bancos',
                    h(
                      'p',
                      null,
                      'Busca tus tramos con aeropuertos cercanos y revisa tus accesos bancarios antes de salir.',
                    ),
                    [
                      HER.btn('Buscar un vuelo', () => BVU.abre(), 'sm'),
                      HER.btn('Tus bancos', () => BNK.abre(), 'ghost sm'),
                    ],
                  ),
                ]
              : L;
          A.replaceChildren(
            h(
              'h3',
              { class: 'sub inh' },
              et === 'fin' ? 'Para cerrar el viaje' : et === 'viaje' ? 'Para hoy' : 'Para avanzar',
            ),
            h('div', { class: 'ing0' }, ..._L),
          );
        }
      };
    let et = 'plan',
      q,
      Q = [];
    INC.temas();
    if (!planCodes().length) {
      INC.accesos('plan');
      A.replaceChildren(
        h(
          'section',
          { class: 'inc an inv' },
          h('h3', null, 'Empieza tu viaje'),
          h('p', null, 'Elige un país y el Atlas te arma la ruta, la maleta, los papeles y el presupuesto.'),
          h(
            'div',
            { class: 'links' },
            HER.btn('Elegir un país', () => go('explorar')),
            HER.btn('Abrir el plan', () => VIS.ver('plan'), 'ghost'),
          ),
        ),
      );
      return;
    }
    try {
      q = await HER.datos();
      Q = HER.dias(q);
      await Promise.allSettled([MNO.lee(), FER.lee()]);
    } catch (e) {
      if (n === INC.tk) {
        INC.accesos('plan');
        A.replaceChildren(
          h('p', { class: 'm' }, 'No se pudo cargar algún país. Revisa tu conexión y vuelve a abrir Mi viaje.'),
        );
      }
      return;
    }
    if (n !== INC.tk) return;
    const hoy = FZ.hoy(),
      x = Q.find((y) => y.f === hoy),
      z = Q.length && Q[Q.length - 1].f;
    et = INC.et = x ? 'viaje' : z && z < hoy ? 'fin' : 'plan';
    INC.accesos(et);
    if (!Q.length) {
      A.replaceChildren();
      return;
    }
    if (!A.firstChild && et === 'plan')
      A.replaceChildren(h('p', { class: 'm', role: 'status' }, 'Revisando tu viaje…'));
    try {
      va(
        et === 'viaje'
          ? INC.viaje(q, Q, x)
          : et === 'fin'
            ? INC.fin(q)
            : await INC.antes(q, Q, Q[0].f ? SAL.dif(hoy, Q[0].f) : 99),
      );
    } catch (e) {
      console.error(e);
      if (n === INC.tk) A.replaceChildren();
    }
  },
  accesos(et) {
    const F = FUN.fijas(),
      L = (F.length ? F : INC.S[et]).map(ORG.f).filter(Boolean);
    $('inB').replaceChildren(
      h(
        'div',
        { class: 'inz' },
        h('h3', { class: 'sub inh' }, 'Tus accesos'),
        HER.btn(F.length ? 'Cambiar' : 'Elegir los míos', () => FUN.abre(), 'ghost sm'),
      ),
      h(
        'div',
        { class: 'ina' },
        ...L.map((x) =>
          h('button', { type: 'button', on: { click: () => ORG.va(x) } }, HER.nt('i', x[3]), h('span', null, x[1])),
        ),
      ),
      ...INC.usadas(L),
    );
  },
  /* lo último que se abrió y no está ya en los accesos */
  usadas(L) {
    const U = ENC.usadas()
      .map(ORG.f)
      .filter((x) => !L.includes(x))
      .slice(0, 4);
    return U.length
      ? [
          h('h3', { class: 'sub inh' }, 'Usadas hace poco'),
          h(
            'div',
            { class: 'inu' },
            ...U.map((x) =>
              h(
                'button',
                { type: 'button', class: 'chip', on: { click: () => ORG.va(x) } },
                HER.nt('i', x[3]),
                h('span', null, x[1]),
              ),
            ),
          ),
        ]
      : [];
  },
  temas() {
    if ($('inC').firstChild) return;
    $('inC').replaceChildren(
      h(
        'div',
        { class: 'inz' },
        h('h3', { class: 'sub inh' }, 'Todo, por tema'),
        HER.btn('De la A a la Z', () => FUN.abre('az'), 'ghost sm'),
      ),
      h(
        'div',
        { class: 'inm' },
        ...ORG.T.map((t) =>
          h(
            'button',
            { type: 'button', on: { click: () => ORG.abre(t[0]) } },
            HER.nt('i', t[1]),
            h('span', null, h('b', null, t[2]), h('small', null, t[3])),
            HER.nt('em', String(ORG.claves(t).length)),
          ),
        ),
      ),
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarINC() {
  {
    /* acceso al modo en la calle desde «Lo que sigue» */
    const iv = INC.viaje;
    INC.viaje = function (...a) {
      const o = iv.apply(INC, a),
        l = o[0] && o[0].querySelector('.links');
      if (l) l.append(HER.btn('Modo en la calle', () => CLL.abre(), 'ghost sm'));
      return o;
    };
  }
  ORG.arma();
}
