import { ACM8 } from '../animaciones/copiloto-9';
import { h, sv } from '../nucleo/dom';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';

/* 3. Suscripciones y pruebas gratis */
export const SUS = {
  k: 'r9-suscripciones',
  R: { s: 'Cada semana', m: 'Cada mes', t: 'Cada 3 meses', x: 'Cada 6 meses', a: 'Cada año' },
  Y: { s: 52, m: 12, t: 4, x: 2, a: 1 },
  D: { s: 7, m: 30, t: 91, x: 182, a: 365 },
  H: { alta: 'Agregada', cancela: 'Cancelada', vuelve: 'Reactivada', cambio: 'Cambiada' },
  sano: (x) => {
    const t = R9.tx(x.t, 80),
      p = R9.mo(x.p),
      f = R9.fe(x.f);
    return t && p && f
      ? {
          t,
          p,
          f,
          r: R9.de(x.r, SUS.R, 'm'),
          pr: R9.fe(x.pr),
          an: R9.en(x.an, 0, 90, 0),
          pa: x.pa ? 1 : 0,
          can: R9.fe(x.can),
          H: (Array.isArray(x.H) ? x.H : [])
            .filter((e) => e && R9.fe(e.f) && R9.de(e.k, SUS.H, ''))
            .slice(-20)
            .map((e) => ({ f: e.f, k: e.k, p: R9.mo(e.p) })),
        }
      : null;
  },
  prueba: (x, d = FZ.hoy()) => !!x.pr && x.pr >= d,
  /* durante la prueba, el primer cobro es al terminar */
  base: (x) => (x.pr && x.f < x.pr ? x.pr : x.f),
  sig: (x, d = FZ.hoy()) => R9.sig(SUS.base(x), x.r, d),
  anual: (x) => GAS.val(x.p) * SUS.Y[x.r],
  /* cobros que caen en el viaje; si ninguno cae pero el periodo pagado lo cubre, igual se está pagando */
  enViaje: (x, T) => (T ? R9.entre(SUS.base(x), x.r, T.a, T.b, 60) : []),
  ev(a, b) {
    const o = [];
    R9.lee(SUS.k)
      .L.filter((x) => !x.can)
      .forEach((x) => {
        const c = { g: 'sus', id: x.id, t: x.t, p: x.p, go: () => SUS.abre() },
          pr = SUS.prueba(x);
        R9.entre(SUS.base(x), x.r, a, b, 14).forEach((f) => {
          const e = pr && f === x.pr;
          o.push({
            ...c,
            f,
            i: '🔁',
            sub: e ? 'Termina la prueba gratis' : 'Renovación',
            g2: e ? 'pru' : '',
            an: e ? 3 : 0,
            nt: ['pla', e ? 'Termina una prueba gratis:' : 'Se renueva una suscripción:', 'r9sus'],
          });
        });
        if (pr && x.pr !== SUS.base(x) && x.pr >= a && x.pr <= b)
          o.push({
            ...c,
            f: x.pr,
            i: '🔁',
            sub: 'Termina la prueba gratis',
            g2: 'pru',
            an: 3,
            nt: ['pla', 'Termina una prueba gratis:', 'r9sus'],
          });
        if (x.an) {
          const s = R9.sig(SUS.base(x), x.r, mas1(a, x.an)),
            l = mas1(s, -x.an);
          if (l <= b)
            o.push({
              ...c,
              p: null,
              v: x.p.m,
              f: l,
              i: '✂️',
              sub: 'Último día para cancelar',
              g2: 'lim',
              nt: ['pla', 'Último día para cancelar:', 'r9sus'],
            });
        }
      });
    return o;
  },
  aro(n, tot, anim) {
    const o = 100 - Math.max(2, Math.min(100, (n / tot) * 100)),
      v = sv('circle', { class: 'v', cx: 32, cy: 32, r: 27, pathLength: 100 });
    v.style.strokeDashoffset = o;
    if (anim) ACM8.aro(v, o);
    return h(
      'div',
      { class: 'r9aro' + (n <= 3 ? ' ojo' : '') },
      sv(
        'svg',
        { viewBox: '0 0 64 64', 'aria-hidden': 'true' },
        sv('circle', { class: 'f', cx: 32, cy: 32, r: 27 }),
        v,
      ),
      h('div', null, R9.nt('b', n), h('small', null, n === 1 ? 'día' : 'días')),
    );
  },
  abre: () =>
    R9.abre(
      'Suscripciones y pruebas gratis',
      'Lo que se cobra solo, cuándo se renueva y hasta cuándo puedes cancelar.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          T = P.T && P.T.b >= hoy ? { a: P.T.a < hoy ? hoy : P.T.a, b: P.T.b } : null,
          A = R9.lee(SUS.k).L,
          L = A.filter((x) => !x.can)
            .map((x) => ({ x, f: SUS.sig(x) }))
            .sort((a, b) => (a.f < b.f ? -1 : 1)),
          Z = A.filter((x) => x.can),
          Y = L.reduce((a, e) => a + SUS.anual(e.x), 0),
          V = L.filter((e) => SUS.enViaje(e.x, T).length),
          W = L.filter((e) => e.x.pa && T && SUS.base(e.x) <= T.b);
        const est = (x, k) =>
          R9.guarda(
            SUS.k,
            { ...x, can: k === 'cancela' ? hoy : '', H: [...x.H, { f: hoy, k, p: x.p }] },
            pin,
            k === 'cancela' ? 'Suscripción cancelada' : 'Suscripción reactivada',
          );
        const hist = (x) =>
          x.H.length
            ? R9.det(
                'Historial',
                x.H.length,
                ...x.H.slice()
                  .reverse()
                  .map((e) =>
                    h(
                      'div',
                      { class: 'r5l' },
                      R9.nt('span', R9.f(e.f) + ' ·'),
                      h('span', null, SUS.H[e.k]),
                      e.p ? R9.nt('span', '· ' + R9.$(e.p)) : null,
                    ),
                  ),
              )
            : null;
        const F = (x) =>
          R9.form(
            x.id ? 'Editar suscripción' : 'Nueva suscripción',
            [
              ['t', 'Nombre', 't', { r: 1, w: 1, p: 'Ej.: música en línea' }],
              ['p', 'Monto de cada cobro', 'm', { r: 1 }],
              ['r', 'Frecuencia', 's', { O: SUS.R }],
              ['f', 'Próxima renovación', 'f'],
              ['pr', 'Fin de la prueba gratis (opcional)', 'f'],
              ['an', 'Días de anticipación para cancelar', 'n', { a: 0, b: 90, d: 0 }],
              ['pa', 'No la usaré mientras viajo', 'c'],
            ],
            { r: 'm', an: 0, ...x },
            (r, mal) => {
              if (!r.f) r.f = r.pr;
              if (!r.f) return mal('f', 'Elige una fecha.');
              const id = x.id || HER.id(),
                H = x.H || [{ f: hoy, k: 'alta', p: r.p }],
                cam = x.id && (x.p.m !== r.p.m || x.p.cur !== r.p.cur || x.r !== r.r);
              st.nuevo = id;
              R9.hecho(
                SUS.k,
                { ...r, id, can: x.can || '', H: cam ? [...H, { f: hoy, k: 'cambio', p: r.p }] : H },
                st,
                pin,
              );
            },
            st.cierra,
          );
        const todo = ACM8.nuevo('s', 1);
        return [
          L.length
            ? h(
                'div',
                { class: 'r6cif' },
                R7.cif('Al mes', R9.tot(Y / 12)),
                R7.cif('Al año', R9.tot(Y)),
                T
                  ? R7.cif(
                      'Cobros durante el viaje',
                      R9.tot(V.reduce((a, e) => a + GAS.val(e.x.p) * SUS.enViaje(e.x, T).length, 0)),
                    )
                  : null,
              )
            : null,
          W.length
            ? R9.av(
                P.T.a > hoy
                  ? 'Conviene pausar o cancelar antes de viajar:'
                  : 'No las usas en el viaje, conviene pausarlas:',
                ...W.map((e) => h('p', null, R9.nt('b', e.x.t), R9.nt('span', ' · ' + R9.$(e.x.p)))),
              )
            : null,
          R9.alta(st, 'Agregar una suscripción', F),
          L.length
            ? L.map(({ x, f }) => {
                const n = FZ.entre(hoy, f),
                  pr = SUS.prueba(x),
                  lim = mas1(f, -x.an),
                  en = SUS.enViaje(x, T);
                return h(
                  'div',
                  { class: 'r5c' },
                  h(
                    'div',
                    { class: 'r9lado' },
                    SUS.aro(n, SUS.D[x.r], todo || st.nuevo === x.id),
                    h(
                      'div',
                      null,
                      h('div', { class: 'r5h' }, R9.nt('b', x.t), R9.nt('b', R9.$(x.p))),
                      h(
                        'div',
                        { class: 'r5l' },
                        h('span', null, SUS.R[x.r]),
                        R9.nt('span', '·'),
                        h('span', null, 'Próximo cobro:'),
                        R9.nt('b', R9.f(f)),
                      ),
                      pr ? R9.lin('La prueba termina:', R9.f(x.pr)) : null,
                      x.an
                        ? R9.lin(lim < hoy ? 'Ya pasó el plazo para cancelar:' : 'Cancelar a más tardar:', R9.f(lim))
                        : null,
                      R9.tags(
                        pr ? R5.et('Prueba gratis') : null,
                        en.length ? R5.et('Se cobra durante el viaje', 'ojo') : null,
                        W.some((e) => e.x === x) ? R5.et('Conviene pausarla', 'ojo') : null,
                      ),
                    ),
                  ),
                  hist(x),
                  R9.acc(
                    R9.b('Marcar cancelada', () => est(x, 'cancela')),
                    ...R9.ed(SUS.k, x, st, pin),
                  ),
                );
              })
            : st.ed
              ? null
              : R5.vacio('🔁', 'No hay suscripciones activas', 'Anota las que se cobran solas y las pruebas gratis.'),
          Z.length
            ? R9.det(
                'Canceladas',
                Z.length,
                ...Z.map((x) =>
                  h(
                    'div',
                    { class: 'r5c apagada' },
                    h('div', { class: 'r5h' }, R9.nt('b', x.t), R9.nt('span', R9.$(x.p))),
                    R9.lin('Cancelada el:', R9.f(x.can)),
                    hist(x),
                    R9.acc(
                      R9.b('Reactivar', () => est(x, 'vuelve')),
                      R9.b('Borrar', () => R9.borra(SUS.k, x.id, pin)),
                    ),
                  ),
                ),
              )
            : null,
        ];
      },
      {
        libre: 1,
        n: [
          R9.nota(
            'La próxima fecha avanza sola. Los totales incluyen las pruebas gratis que seguirían cobrándose. Marcar cancelada aquí no cancela el servicio: hazlo también con quien te cobra. Estos montos no entran al presupuesto del viaje.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSUS() {
  R9.S[SUS.k] = SUS.sano;
}
