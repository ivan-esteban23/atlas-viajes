import { ACM6 } from '../animaciones/copiloto-7';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { MNO } from '../viaje/a-mano';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { BUS } from '../viaje/buscar-reservar';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { PLT } from '../viaje/platos';

/* 1. Hora de comer: un rato libre para almorzar y cenar, y qué probar en esa ciudad */
export const HDC = {
  k: 'r7-comer',
  D: [30, 45, 60, 90],
  O: [-60, -30, 0, 30, 60],
  C: [
    ['a', 'Almuerzo', 720, 900, 'No te queda rato libre para almorzar', 'almuerz|lunch'],
    ['c', 'Cena', 1140, 1320, 'No te queda rato libre para cenar', '\\bcena|dinner|supper'],
  ],
  de(x, q, V = R5.lee(HDC.k)) {
    const du = R5.num(V.op.d, HDC.D, 45),
      o = R5.num(V.op.o, HDC.O, 0),
      L = R5.items(x, q),
      hoy = x.f === FZ.hoy(),
      n = R5.ahora();
    return HDC.C.map(([id, t, a0, b0, sin, re]) => {
      const a = a0 + o,
        b = b0 + o,
        R = new RegExp(re as any, 'i'),
        en = L.filter((y) => y.s < b && y.e > a),
        ya = en.find((y) =>
          y.r
            ? y.r.k === 'comida'
            : y.a
              ? R.test(y.a.t) || /restauran|comida|food|meal/i.test(y.a.t)
              : /comida|gastronom|caf[eé] o bar/i.test(y.p.cat || ''),
        ),
        G = [];
      let m = hoy ? Math.max(a, Math.ceil(n / 5) * 5) : a;
      en.forEach((y) => {
        if (y.s - m >= du) G.push([m, y.s]);
        m = Math.max(m, y.e);
      });
      if (b - m >= du) G.push([m, b]);
      /* si el rato libre de hoy ya pasó, no es un día sin tiempo para comer */
      let m0 = a,
        hubo = false;
      en.forEach((y) => {
        if (y.s - m0 >= du) hubo = true;
        m0 = Math.max(m0, y.e);
      });
      if (b - m0 >= du) hubo = true;
      return {
        id,
        t,
        a,
        b,
        sin,
        du,
        en,
        ya,
        g: G[0] || null,
        pas: hoy && (n > b - du || (hubo && !G.length)),
        key: (x.f || x.c + x.j) + '|' + id,
      };
    });
  },
  pend(x, q, V) {
    const n = R5.ahora();
    return HDC.de(x, q, V).find((c) => !c.ya && !c.g && !c.pas && !V.ok[c.key] && n >= c.a - 60 && c.en.length);
  },
  aviso(X) {
    if (!X.x || !X.q) return [];
    const c = HDC.pend(X.x, X.q, R5.lee(HDC.k));
    return c
      ? R7.av('c' + c.id, '🍽️', c.sin, MNO.hm(c.a) + '–' + MNO.hm(c.b), () => HDC.abre(), {
          h: FZ.mom(X.x.f, MNO.hm(c.a)),
          b: ['Está bien así', () => R7.marca(HDC.k, c.key, 1, null, 'Aviso silenciado')],
        })
      : [];
  },
  igual: (a, b) => {
    a = norm(a).split(',')[0].trim();
    b = norm(b).split(',')[0].trim();
    return !!a && !!b && (a === b || (a.includes(b) && b.length > 3) || (b.includes(a) && a.length > 3));
  },
  ideas(c, d, g) {
    const F = d.food || [],
      z = (g && g.n) || '',
      L = PLT.lista(c, d).filter((x) => !x.e || x.e.e !== 2),
      pe = (x) => (x.e && x.e.e === 1 ? 0 : 2) + (x.z && HDC.igual(x.z, z) ? 0 : 1);
    return {
      P: L.filter((x) => !x.z || HDC.igual(x.z, z) || (x.e && x.e.e === 1))
        .sort((a, b) => pe(a) - pe(b))
        .slice(0, 4),
      M: (F[4] || []).filter((x) => HDC.igual(x[1], z)).slice(0, 3),
    };
  },
  plato(c, x, pin) {
    const A = JSON.stringify(PLT.lee());
    if (
      PLT.pon(c, x, (e) => {
        e.e = 2;
        e.f = FZ.hoy();
      })
    ) {
      R5.refresca();
      pin();
      HER.deshacer('Plato marcado como probado', () => {
        HER.graba('platos', JSON.parse(A));
        R5.refresca();
        pin();
      });
    }
  },
  abre() {
    let i = null;
    return R7.abre(
      'Hora de comer',
      'Busca un rato libre para almorzar y cenar entre tus planes con hora, y te propone qué probar ahí.',
      HDC.k,
      (P, pin, pon) => {
        if (i == null) i = R7.ini(P);
        const x = P.Q[i],
          d = P.q.D[x.c],
          V = R5.lee(HDC.k),
          g = R7.donde(x, P.q),
          I = HDC.ideas(x.c, d, g),
          sinH = AGE.lista(x.c, d, x.j).filter((y) => !y.h).length,
          donde = g ? BUS.lug(g) : IDM.nom(x.c);
        pon(x.c, x.f);
        const C = HDC.de(x, P.q, V).map((c) => {
          const ok = !!V.ok[c.key],
            pc = (v) => Math.max(0, Math.min(100, ((v - c.a) / (c.b - c.a)) * 100)),
            tr = (s, e, cl?) => h('i', { class: cl || null, style: `left:${pc(s)}%;width:${pc(e) - pc(s)}%` }),
            li = c.g && !c.ya ? tr(c.g[0], c.g[1], 'li') : null;
          if (li && ACM6.nuevo('c' + c.id, i + '|' + c.g)) ACM6.abre(li);
          const est = c.ya
            ? R5.et('Ya tienes plan para comer', 'bien')
            : ok
              ? R5.et('Resuelto')
              : c.pas
                ? R5.et('Ya pasó')
                : c.g
                  ? R5.et('Hay rato libre', 'bien')
                  : R5.et('Sin rato libre', 'ojo');
          return h(
            'div',
            { class: 'r5c' },
            h('div', { class: 'r5h' }, h('b', null, c.t), est),
            c.ya
              ? h('div', { class: 'r5l' }, HER.nt('b', c.ya.h), R5.nom(c.ya, 'span'))
              : c.g && !ok
                ? h(
                    'div',
                    null,
                    h('strong', { class: 'r5t', 'data-nt': true }, MNO.hm(c.g[0]) + ' – ' + MNO.hm(c.g[1])),
                  )
                : null,
            c.ya || ok
              ? null
              : h('div', { class: 'r7ven', 'aria-hidden': 'true' }, ...c.en.map((y) => tr(y.s, y.e)), li),
            c.ya || ok ? null : h('div', { class: 'r7esc' }, HER.nt('span', MNO.hm(c.a)), HER.nt('span', MNO.hm(c.b))),
            !c.ya && !c.g && !c.pas && c.en.length
              ? h('div', { class: 'r5par' }, ...c.en.map((y) => h('div', null, HER.nt('b', y.h), R5.nom(y, 'span'))))
              : null,
            c.ya
              ? null
              : h(
                  'div',
                  { class: 'links' },
                  c.g && !ok
                    ? HER.btn(
                        'Reservar este rato',
                        () =>
                          R5.cambia(
                            x.c,
                            d,
                            (W) => W.act.push({ id: HER.id(), c: x.c, j: x.j, t: IDM.t(c.t), h: MNO.hm(c.g[0]) }),
                            'Pausa agregada a tu día',
                            pin,
                          ),
                        'sm',
                      )
                    : null,
                  !c.g && !ok && !c.pas ? HER.btn('Abrir este día', () => R5.dia(P.Q, x), 'sm') : null,
                  c.pas && !ok
                    ? null
                    : HER.btn(
                        ok ? 'Quitar marca' : 'Ya lo tengo resuelto',
                        () => R7.marca(HDC.k, c.key, !ok, pin),
                        'ghost sm',
                      ),
                ),
          );
        });
        return [
          R5.dias(P.Q, i, (v) => {
            i = v;
            pin();
          }),
          h(
            'div',
            { class: 'form' },
            FZ.campo(
              'Tiempo para comer',
              R5.sel(R7.num(HDC.D, R5.du as any), R5.num(V.op.d, HDC.D, 45), (v) => R7.aj(HDC.k, 'd', v, pin)),
            ),
            FZ.campo(
              'Horario de comidas',
              R7.sel(
                [
                  [-60, 'Una hora antes'],
                  [-30, 'Media hora antes'],
                  [0, 'Habitual'],
                  [30, 'Media hora después'],
                  [60, 'Una hora después'],
                ],
                R5.num(V.op.o, HDC.O, 0),
                (v) => R7.aj(HDC.k, 'o', v, pin),
              ),
            ),
          ),
          sinH
            ? h(
                'div',
                { class: 'r6avi' },
                h('p', null, h('span', null, 'Planes sin hora que no se cuentan:'), HER.nt('b', ' ' + sinH)),
              )
            : null,
          ...C,
          R7.tit('Qué probar'),
          g ? h('div', { class: 'r5l' }, R7.ciu(g, 'b'), R6.mapa(donde)) : null,
          I.P.length
            ? h(
                'div',
                { class: 'fzl' },
                ...I.P.map((p) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      p.mio ? HER.nt('b', p.n) : h('b', null, p.n),
                      p.d ? h('small', null, p.d) : null,
                      R6.mapa((p.mio ? p.n : IDM.t(p.n)) + ' ' + donde, 'Buscar dónde probarlo'),
                    ),
                    HER.btn('Ya lo probé', () => HDC.plato(x.c, p, pin), 'ghost sm'),
                  ),
                ),
              )
            : h('p', { class: 'm' }, 'No quedan platos por probar en tu lista.'),
          I.M.length ? R7.tit('Mercados y calles de comida') : null,
          I.M.length
            ? h(
                'div',
                { class: 'fzl' },
                ...I.M.map((m) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      h('b', null, m[0]),
                      m[2] ? h('small', null, m[2]) : null,
                      R6.mapa(m[0] + ' ' + m[1] + ' ' + (IDM.es[x.c] || ''), 'Abrir en Google Maps'),
                    ),
                  ),
                ),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            HER.btn('Abrir mi lista de platos', () => R5.ir('platos'), 'ghost sm'),
          ),
        ];
      },
      {
        n: [
          R6.fuente(
            'platos y mercados de la sección Comer de cada país en el Atlas, revisados el 29 de diciembre de 2026. Confirma horarios antes de ir.',
          ),
          FZ.nota(
            'El horario habitual es de 12:00 a 15:00 y de 19:00 a 22:00. Solo cuenta planes con hora. Avisa desde una hora antes si no queda un rato libre.',
          ),
        ],
      },
    );
  },
};
