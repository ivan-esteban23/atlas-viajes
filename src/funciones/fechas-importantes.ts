import { ACM8 } from '../animaciones/copiloto-9';
import { MOV } from '../animaciones/movimiento';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LLM } from '../viaje/llamar-a-casa';
import { REM } from '../viaje/remedios';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 2. Fechas importantes */
export const FIM = {
  k: 'r9-fechas',
  T: { cum: ['Cumpleaños', '🎂'], ani: ['Aniversario', '💐'], tra: ['Trámite', '📋'], otr: ['Otra fecha', '📌'] },
  R: { s: 'Cada semana', m: 'Cada mes', a: 'Cada año' },
  sano: (x) => {
    const t = R9.tx(x.t, 80),
      f = R9.fe(x.f);
    return t && f
      ? {
          t,
          k: R9.de(x.k, FIM.T, 'otr'),
          f,
          r: R9.de(x.r, FIM.R, 'a'),
          h: R9.ho(x.h),
          an: R9.en(x.an, 0, 90, 1),
          ya: R9.fe(x.ya),
        }
      : null;
  },
  /* un cumpleaños de hoy no se repite el mismo día en que nació; para trámites vale desde la fecha escrita */
  sig: (x, d) => R9.sig(x.f, x.r, x.ya && x.ya >= d ? mas1(x.ya, 1) : d),
  ev(a, b) {
    const o = [];
    R9.lee(FIM.k).L.forEach((x) =>
      R9.entre(x.f, x.r, x.ya && x.ya >= a ? mas1(x.ya, 1) : a, b, 14).forEach((f) =>
        o.push({
          g: 'fec',
          id: x.id,
          f,
          h: x.h,
          t: x.t,
          sub: FIM.T[x.k][0],
          i: FIM.T[x.k][1],
          an: x.an,
          go: () => FIM.abre(),
          nt: ['rec', 'Fecha importante:', 'r9fim'],
        }),
      ),
    );
    return o;
  },
  zona(z, d, f) {
    const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit' })
          .formatToParts(d)
          .map((x) => [x.type, x.value]),
      ),
      g = p.year + '-' + p.month + '-' + p.day;
    return MNO.hora(z, d) + (g !== f ? ' (' + FZ.corta(g) + ')' : '');
  },
  horas(x, f, c) {
    const J = MNO.J,
      A = J && J[DZ.casa()],
      B = J && J[c];
    if (!A || !B) return R9.lin('Sin datos de husos horarios ahora.');
    const d = REM.inst(A.z, f, x.h || '09:00');
    return [
      R9.lin('Hora en casa:', FIM.zona(A.z, d, f)),
      R9.lin('Hora allá:', FIM.zona(B.z, d, f) + ' · ' + IDM.nom(c)),
      x.h ? null : R9.lin('Calculado para las 9:00 de casa.'),
    ];
  },
  hoja(f, anim) {
    const cara = (g, cl?) =>
        h(
          'div',
          { class: cl || null },
          R9.nt('small', HER.largo(g, { month: 'short' }).replace('.', '')),
          R9.nt('b', +g.slice(8)),
        ),
      L = anim && !MOV.quieto() ? [cara(mas1(f, -1), 'r9fx'), cara(mas1(f, -2), 'r9fx')] : [];
    ACM8.hoja([...L].reverse());
    return h('div', { class: 'r9hoja', 'aria-hidden': 'true' }, cara(f), ...L);
  },
  abre: () =>
    R9.abre(
      'Fechas importantes',
      'Cumpleaños, aniversarios y trámites que se repiten, con aviso anticipado.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          T = P.T,
          L = R9.lee(FIM.k)
            .L.map((x) => ({ x, f: FIM.sig(x, hoy) }))
            .sort((a, b) => (a.f < b.f ? -1 : 1));
        const F = (x) =>
          R9.form(
            x.id ? 'Editar fecha' : 'Nueva fecha importante',
            [
              ['t', 'Nombre', 't', { r: 1, w: 1, p: 'Ej.: cumpleaños de mi hermana' }],
              ['k', 'Tipo', 's', { O: FIM.T }],
              ['f', 'Fecha (puede ser la original)', 'f', { r: 1 }],
              ['r', 'Se repite', 's', { O: FIM.R }],
              ['h', 'Hora en casa (opcional)', 'h'],
              ['an', 'Avisar días antes', 'n', { a: 0, b: 90 }],
            ],
            { k: 'cum', r: 'a', an: 7, ...x },
            (r) => {
              st.nuevo = x.id || HER.id();
              R9.hecho(FIM.k, { ...r, id: st.nuevo, ya: x.f === r.f && x.r === r.r ? x.ya : '' }, st, pin);
            },
            st.cierra,
            (I) => {
              if (!x.id)
                I.k.addEventListener('change', () => {
                  I.r.value = I.k.value === 'tra' ? 'm' : 'a';
                });
            },
          );
        const todo = ACM8.nuevo('f', 1);
        return [
          R9.alta(st, 'Agregar una fecha', F),
          P.Q.length && !T
            ? R9.av(
                'Pon la fecha de partida para ver qué fechas caen durante el viaje.',
                R9.acc(R9.b('Poner la fecha', () => R5.ir('calendario'))),
              )
            : null,
          L.length
            ? L.map(({ x, f }) => {
                const g = T ? R9.entre(x.f, x.r, [T.a, hoy, x.ya ? mas1(x.ya, 1) : ''].sort().pop(), T.b, 1)[0] : '',
                  d = g && P.Q.find((y) => y.f === g);
                return h(
                  'div',
                  { class: 'r5c' },
                  h(
                    'div',
                    { class: 'r9lado' },
                    FIM.hoja(f, todo || st.nuevo === x.id),
                    h(
                      'div',
                      null,
                      h('div', { class: 'r5h' }, R9.nt('b', x.t), R5.et(R9.falta(f))),
                      h(
                        'div',
                        { class: 'r5l' },
                        h('span', null, FIM.T[x.k][0]),
                        R9.nt('span', '·'),
                        h('span', null, FIM.R[x.r]),
                        R9.nt('span', '· ' + R9.f(f) + (x.h ? ' ' + x.h : '')),
                      ),
                      x.r !== 's' && R9.ajustada(x.f, f)
                        ? R9.lin('Ese mes no tiene este día: se usa el último.')
                        : null,
                      g ? R9.tags(R5.et('Cae durante tu viaje', 'ojo')) : null,
                      g && g !== f ? R9.lin('Durante el viaje:', R9.f(g)) : null,
                      g ? FIM.horas(x, g, d.c) : null,
                    ),
                  ),
                  R9.acc(
                    x.k === 'tra' || x.k === 'otr'
                      ? R9.b('Hecho esta vez', () => R9.guarda(FIM.k, { ...x, ya: f }, pin, 'Marcado'))
                      : null,
                    g ? R9.b('Buena hora para llamar a casa', () => LLM.abre()) : null,
                    ...R9.ed(FIM.k, x, st, pin),
                  ),
                );
              })
            : st.ed
              ? null
              : R5.vacio('🎂', 'Todavía no hay fechas importantes', 'Agrega un cumpleaños o un trámite que se repite.'),
        ];
      },
      {
        libre: 1,
        pre: () => MNO.lee(),
        n: [
          R6.fuente('husos horarios de cada país que usa el Atlas, revisados el 29 de diciembre de 2026.'),
          R9.nota(
            'Si un mes no tiene ese día, se usa el último del mes. El 29 de febrero pasa al 28 en los años comunes. La hora escrita es la de casa.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarFIM() {
  R9.S[FIM.k] = FIM.sano;
}
