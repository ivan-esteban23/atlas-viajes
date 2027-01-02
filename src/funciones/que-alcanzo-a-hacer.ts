import { ACM7 } from '../animaciones/copiloto-8';
import { QPD } from './lo-que-quedo-pendiente';
import { TLB } from './tiempo-libre';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';

/* 2. ¿Qué alcanzo a hacer? Acomoda los planes sin hora en los ratos libres */
export const QAL = {
  k: 'r8-alcanzo',
  Z: [1140, 1200, 1260, 1320, 1380],
  de(x, q, V = R5.lee(QAL.k), des?) {
    const Z = R5.num(V.op.z, QAL.Z, 1260),
      hoy = x.f === FZ.hoy(),
      ini = des != null ? des : hoy ? Math.max(540, Math.ceil(R5.ahora() / 15) * 15) : 540,
      F = R5.items(x, q)
        .map(R8.ocupa)
        .sort((a, b) => a.ia - b.ia),
      S_ = R8.lista(x, q)
        .filter((y) => !y.r && !y.h && !y.he)
        .sort((a, b) => R8.peso(R8.pri(x.c, a)) - R8.peso(R8.pri(x.c, b))),
      G = [];
    let t = ini,
      ant = null;
    F.forEach((y) => {
      if (Math.min(y.ia, Z) > t) G.push({ a: t, b: Math.min(y.ia, Z), ant, sig: y });
      if (y.z >= t || !ant) ant = y;
      t = Math.max(t, y.z);
    });
    if (Z > t) G.push({ a: t, b: Z, ant, sig: null });
    const si = [],
      no = [],
      via = (a, b) => (a && b ? R5.via(a, b) || (a.r || b.r ? 15 : 0) : 0);
    G.forEach((g) => {
      g.t = g.a;
      g.u = g.ant;
    });
    S_.forEach((y) => {
      const du = R8.du(x.c, y);
      for (const g of G) {
        const v = via(g.u, y),
          s = Math.ceil((g.t + v) / 5) * 5;
        if (s + du + via(y, g.sig) <= g.b) {
          si.push({ y, s, e: s + du, v });
          g.t = s + du;
          g.u = y;
          return;
        }
      }
      no.push(y);
    });
    si.sort((a, b) => a.s - b.s);
    return {
      Z,
      ini,
      F,
      S: S_,
      si,
      no,
      libre: G.reduce((a, g) => a + g.b - g.a, 0),
      key: R8.dk(x) + '|' + R8.hu(no.map((y) => y.id).sort()),
    };
  },
  /* avisa desde media mañana si algún plan de hoy no cabe */
  aviso(X) {
    if (!X.x || !X.q) return [];
    const n = R5.ahora(),
      V = R5.lee(QAL.k);
    if (n < 11 * 60) return [];
    const o = QAL.de(X.x, X.q, V);
    if (!o.no.length || n >= o.Z - 30 || V.ok[o.key]) return [];
    return R8.av(
      'q',
      '🧩',
      'Planes de hoy que ya no caben:',
      R7.mas(o.no, R5.txt),
      () => QAL.abre(),
      R8.no(QAL.k, o.key),
    );
  },
  abre(c0?, j0?) {
    let i = null;
    return R8.abre(
      '¿Qué alcanzo a hacer?',
      'Acomoda tus planes sin hora en los ratos libres que te quedan, contando visitas y traslados.',
      QAL.k,
      (P, pin, pon) => {
        const Q = R5.prox(P.Q);
        if (!Q.length) return [R8.fin()];
        if (i == null) {
          i = c0 ? Q.findIndex((x) => x.c === c0 && x.j === j0) : -1;
          if (i < 0) i = 0;
        }
        const x = Q[i],
          V = R5.lee(QAL.k),
          o = QAL.de(x, P.q, V),
          ok = !!V.ok[o.key];
        pon(x.c, x.f);
        const cab = h(
          'div',
          { class: 'form' },
          R5.dias(Q, i, (v) => {
            i = v;
            pin();
          }),
          FZ.campo(
            'Terminar el día a las',
            R5.sel(R7.num(QAL.Z, MNO.hm as any), o.Z, (v) => R7.aj(QAL.k, 'z', v, pin)),
          ),
        );
        if (!o.S.length)
          return [
            cab,
            R5.vacio(
              '🧩',
              'No hay planes sin hora este día',
              'Aquí se acomodan los lugares y actividades pendientes que no tienen hora.',
              HER.btn('Abrir este día', () => R5.dia(P.Q, x), 'ghost sm'),
              HER.btn('Tiempo libre', () => TLB.abre(), 'ghost sm'),
            ),
          ];
        const a0 = Math.min(o.ini, o.Z - 60),
          pc = (v) => Math.max(0, Math.min(100, ((v - a0) / (o.Z - a0)) * 100)),
          bl = (s, e, cl) => h('i', { class: cl, style: `left:${pc(s)}%;width:${Math.max(0, pc(e) - pc(s))}%` }),
          B = o.si.map((w) => bl(w.s, w.e, 'si'));
        if (ACM7.nuevo('q', R8.dk(x) + o.Z)) ACM7.encaja(B);
        const dest = (y) => {
          const e = { x, y };
          return x.f ? QPD.destinos(P.q, P.Q, e)[0] : null;
        };
        return [
          cab,
          h(
            'div',
            { class: 'r6cif' },
            R7.cif('Caben', o.si.length, 'bien'),
            R7.cif('No caben', o.no.length),
            R7.cif('Tiempo sin planes fijos', R5.du(o.libre)),
          ),
          h(
            'div',
            { class: 'r8dia', 'aria-hidden': 'true' },
            ...o.F.filter((y) => y.z > a0 && y.ia < o.Z).map((y) => bl(y.ia, y.z, 'fi')),
            ...B,
          ),
          h('div', { class: 'r7esc r8esc' }, HER.nt('span', MNO.hm(a0)), HER.nt('span', MNO.hm(o.Z))),
          h(
            'div',
            { class: 'r7ley r8ley' },
            h('span', null, h('i'), h('span', null, 'Propuesto')),
            o.F.length ? h('span', null, h('i', { class: 'fi' }), h('span', null, 'Con hora fija')) : null,
          ),
          o.si.length ? R7.tit('Lo que alcanzas') : null,
          o.si.length
            ? h(
                'div',
                { class: 'fzl' },
                ...o.si.map((w) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    HER.nt('b', MNO.hm(w.s) + '–' + MNO.hm(w.e)),
                    h(
                      'div',
                      null,
                      R5.nom(w.y),
                      w.v
                        ? h('small', null, h('span', null, 'Traslado antes:'), HER.nt('span', ' ' + R5.du(w.v)))
                        : null,
                      w.y.p ? R8.lugar(w.y.p) : null,
                    ),
                  ),
                ),
              )
            : h('p', { class: 'm' }, 'No queda un rato suficiente para estos planes.'),
          o.si.length
            ? h(
                'div',
                { class: 'links' },
                HER.btn('Guardar estas horas', () =>
                  R5.cambia(
                    x.c,
                    P.q.D[x.c],
                    (W, I) => {
                      o.si.forEach((w) => R5.hora(W, x.c, w.y, w.s));
                      const H = W.hr[x.c];
                      I[x.j] = [...I[x.j]].sort((u, v) =>
                        (H[u] || '99') < (H[v] || '99') ? -1 : (H[u] || '99') > (H[v] || '99') ? 1 : 0,
                      );
                    },
                    'Horas guardadas',
                    pin,
                  ),
                ),
              )
            : null,
          o.no.length ? R7.tit('Lo que no cabe') : null,
          o.no.length
            ? h(
                'div',
                { class: 'fzl' },
                ...o.no.map((y) => {
                  const w = dest(y);
                  return h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      R5.nom(y),
                      h('small', null, HER.nt('span', R5.du(R8.du(x.c, y)))),
                      w
                        ? h('small', null, h('span', null, 'Día sugerido:'), HER.nt('span', ' ' + FZ.corta(w.z.f)))
                        : null,
                      y.p ? R8.lugar(y.p) : null,
                    ),
                    w ? HER.btn('Pasar a ese día', () => QPD.mueve(P.q, { x, y }, w.z.j, pin), 'ghost sm') : null,
                  );
                }),
              )
            : null,
          o.no.length && x.f === FZ.hoy() ? h('div', { class: 'links' }, R7.calla(QAL.k, o.key, ok, pin)) : null,
        ];
      },
      {
        n: [
          R8.tiempos(),
          FZ.nota(
            'Mira desde las 9:00, o desde ahora si es hoy, con la hora de este equipo. Primero van los imprescindibles. Las actividades propias y las reservas cuentan una hora. No revisa horarios de apertura. Avisa desde las 11:00 si algún plan de hoy no cabe.',
          ),
        ],
      },
    );
  },
};
