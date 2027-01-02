import { ACM7 } from '../animaciones/copiloto-8';
import { CHO } from './horarios-que-chocan';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { VLO } from '../viaje/dia-del-vuelo';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { MNN } from '../viaje/preparar-manana';
import { DZ } from '../viaje/ventana';

/* 3. Descanso entre días */
export const DED = {
  k: 'r8-descanso',
  T: [360, 420, 480, 540],
  de(x, y, q, V = R5.lee(DED.k)) {
    if (!x || !y) return null;
    const L = R5.items(x, q);
    if (!L.length) return null;
    const s = MNN.sale(y, q);
    if (!s) return null;
    const u = L.map(R8.ocupa).sort((a, b) => b.z - a.z)[0],
      f0 = x.f || FZ.hoy(),
      /* la hora de levantarse, en minutos desde la medianoche del primer día */
      lev = 1440 + Math.round((+s.d - FZ.mom(y.f || f0, '00:00')) / 6e4),
      m = lev - u.z,
      lim = R5.num(V.op.t, DED.T, 420),
      b = R5.items(y, q)[0];
    return { x, y, u, b, s, lev, m, lim, corta: m < lim, key: R8.dk(x) + '|' + u.h + '|' + s.h };
  },
  todas(Q, q, V) {
    return Q.slice(0, -1)
      .map((x, i) => DED.de(x, Q[i + 1], q, V))
      .filter(Boolean);
  },
  aviso(X) {
    if (!X.x || !X.q || R5.ahora() < 15 * 60) return [];
    const V = R5.lee(DED.k),
      o = DED.de(X.x, X.Q[X.Q.indexOf(X.x) + 1], X.q, V);
    if (!o || !o.corta || o.m <= 0 || V.ok[o.key] || R5.ahora() > o.u.z + 60) return [];
    return R8.av('d', '🛌', 'Esta noche descansas poco:', R5.du(o.m), () => DED.abre(), R8.no(DED.k, o.key));
  },
  /* adelantar el último plan o atrasar el primero lo justo para llegar al mínimo */
  arreglo(o, q) {
    const f = Math.ceil((o.lim - o.m) / 15) * 15,
      pr = (x, y, m) =>
        y &&
        !y.r &&
        !y.he &&
        m >= 420 &&
        m <= 1380 &&
        !(x.f === FZ.hoy() && m <= R5.ahora()) &&
        CHO.cabe(
          R5.items(x, q).filter((z) => !z.he),
          y,
          m,
        )
          ? { x, y, m }
          : null;
    return pr(o.x, o.u, o.u.s - f) || pr(o.y, o.b, o.b && o.b.s + f);
  },
  abre() {
    let todo = 0;
    return R8.abre(
      'Descanso entre días',
      'Cuántas horas quedan entre el final de tu último plan y la hora de levantarte al día siguiente.',
      DED.k,
      (P, pin, pon) => {
        const Q = R5.prox(P.Q);
        if (!Q.length) return [R8.fin()];
        const V = R5.lee(DED.k),
          A = DED.todas(Q, P.q, V),
          lim = R5.num(V.op.t, DED.T, 420),
          C = A.filter((o) => o.corta),
          L = todo ? A : C;
        const cab = FZ.campo(
          'Descanso mínimo',
          R5.sel(R7.num(DED.T, R5.du as any), lim, (v) => R7.aj(DED.k, 't', v, pin)),
        );
        if (!A.length)
          return [
            cab,
            R5.vacio(
              '🛌',
              'Faltan horas para comparar',
              'Pon horas a tus planes en dos días seguidos y aquí verás cuánto descansas entre ellos.',
              HER.btn('Ir al plan', () => R5.ir('plan'), 'ghost sm'),
            ),
          ];
        if (C[0]) pon(C[0].y.c, C[0].y.f);
        const nuevo = ACM7.nuevo('d', lim + '|' + todo + '|' + L.map((o) => o.m).join());
        return [
          cab,
          h('div', { class: 'r6cif' }, R7.cif('Noches cortas', C.length), R7.cif('Noches revisadas', A.length)),
          A.length > C.length
            ? DZ.gr(
                'Qué noches mostrar',
                [
                  [0, 'Solo las cortas'],
                  [1, 'Todas'],
                ],
                todo,
                (v) => {
                  todo = v;
                  pin();
                },
              )
            : null,
          L.length
            ? null
            : R5.vacio('✅', 'Tus noches tienen descanso suficiente', 'Ninguna queda bajo el mínimo que elegiste.'),
          ...L.slice(0, 30).map((o) => {
            const ok = !!V.ok[o.key],
              f = Math.max(0.04, Math.min(1, o.m / 720)),
              b = h('i', { style: `width:${f * 100}%` }),
              r = o.corta && !ok ? DED.arreglo(o, P.q) : null;
            if (nuevo) ACM7.encoge(b, f);
            return h(
              'div',
              { class: 'r5c' + (ok ? ' apagada' : '') },
              h(
                'div',
                { class: 'r5h' },
                HER.nt('b', R7.fecha(o.x) + ' → ' + R7.fecha(o.y)),
                ok
                  ? R5.et('Está bien así', 'bien')
                  : o.corta
                    ? R5.et('Noche corta', 'ojo')
                    : R5.et('Descanso suficiente', 'bien'),
              ),
              h('div', null, h('strong', { class: 'r5t', 'data-nt': true }, R5.du(o.m))),
              h(
                'div',
                { class: 'r8bar' + (o.corta ? ' ojo' : ''), 'aria-hidden': 'true' },
                b,
                h('b', { style: `left:${(o.lim / 720) * 100}%` }),
              ),
              R5.lin('Termina cerca de las', MNO.hm(o.u.z)),
              h(
                'div',
                { class: 'r5l' },
                R5.nom(o.u, 'span'),
                o.u.p ? R8.lugar(o.u.p) : o.u.r ? R8.res(o.u.r, o.x.c) : null,
              ),
              R5.lin('Te levantas a las', VLO.hm(o.s.d)),
              o.b
                ? h(
                    'div',
                    { class: 'r5l' },
                    HER.nt('span', o.b.h),
                    R5.nom(o.b, 'span'),
                    o.b.p ? R8.lugar(o.b.p) : o.b.r ? R8.res(o.b.r, o.y.c) : null,
                  )
                : null,
              r ? R5.lin('Hora sugerida:', R5.txt(r.y) + ' · ' + MNO.hm(r.m)) : null,
              h(
                'div',
                { class: 'links' },
                r ? HER.btn('Usar la hora sugerida', () => R5.pon(r.x, P.q, r.y, r.m, pin), 'sm') : null,
                HER.btn('Preparar mañana', () => MNN.abre(P.Q.indexOf(o.y)), 'ghost sm'),
                o.corta ? R7.calla(DED.k, o.key, ok, pin) : null,
              ),
            );
          }),
        ];
      },
      {
        n: [
          R8.tiempos(),
          FZ.nota(
            'El mínimo lo eliges tú: es una referencia personal. La hora de levantarse es la de Preparar mañana. Entre países con distinta hora no se ajusta la diferencia. Avisa desde las 15:00 por la noche que viene.',
          ),
        ],
      },
    );
  },
};
