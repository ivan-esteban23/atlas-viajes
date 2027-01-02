import { CHO } from './horarios-que-chocan';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LUF } from '../viaje/luz-para-fotos';
import { mas1 } from '../viaje/utiles';

/* 5. Planes sin luz de día */
export const OSC = {
  k: 'r5-luz',
  C: new Set([
    'Naturaleza',
    'Playa',
    'Mirador',
    'Montaña',
    'Parque',
    'Parque nacional',
    'Parque marino',
    'Bosque',
    'Costa',
    'Ruinas',
    'Desierto',
    'Safari',
    'Isla',
  ]),
  M: new Map(),
  sol(x, p) {
    const o = MNO.J && MNO.J[x.c];
    if (!o) return null;
    const la = p.lat != null ? p.lat : o.la,
      lo = p.lng != null ? p.lng : o.lo,
      k = la.toFixed(1) + lo.toFixed(1) + x.f;
    if (!OSC.M.has(k)) {
      const z = LUF.zona(o, lo),
        R = LUF.dia(la, lo, z, x.f);
      OSC.M.set(k, R);
    }
    return OSC.M.get(k);
  },
  de(x, q) {
    return R5.items(x, q)
      .filter((y) => y.p && !y.he && OSC.C.has(y.p.cat))
      .map((y) => {
        const R = OSC.sol(x, y.p);
        if (!R || R.p == null || (R.s != null && R.p < R.s)) return null;
        const pre = R.s != null && y.s < R.s - 30;
        if (!pre && y.e <= R.p + 30 && y.s < R.p) return null;
        const du = y.e - y.s,
          L = R5.items(x, q).filter((z) => !z.he);
        let sug = null;
        for (
          let m = pre ? Math.ceil(R.s / 15) * 15 : Math.floor((R.p - du) / 15) * 15;
          m >= (R.s || 0) && m + du <= R.p;
          m += pre ? 15 : -15
        ) {
          if (x.f === FZ.hoy() && m <= R5.ahora()) {
            if (pre) continue;
            break;
          }
          if (CHO.cabe(L, y, m)) {
            sug = m;
            break;
          }
        }
        return { y, R, pre, sug, key: x.c + '|' + y.id + '|' + y.h };
      })
      .filter(Boolean);
  },
  aviso(X) {
    if (!X.q || !X.Q || !MNO.J) return [];
    const V = R5.lee(OSC.k),
      n = R5.ahora();
    for (const [d, t] of [
      [0, 'Hoy te puede faltar luz en'],
      [1, 'Mañana te puede faltar luz en'],
    ]) {
      if (d && n < 17 * 60) continue;
      const x = X.Q.find((y) => y.f === mas1(FZ.hoy(), d));
      if (!x) continue;
      const c = OSC.de(x, X.q).find((c) => !V.ok[c.key] && (d || c.y.s > n));
      if (c) return R5.av('o' + d, '🌇', t, R5.txt(c.y) + ' · ' + c.y.h, () => OSC.abre());
    }
    return [];
  },
  abre: () =>
    R5.abre(
      'Planes sin luz de día',
      'Compara la hora de tus planes al aire libre con la salida y la puesta del sol en ese lugar.',
      OSC.k,
      (P, pin) => {
        const V = R5.lee(OSC.k),
          o = [];
        R5.prox(P.Q)
          .slice(0, 60)
          .forEach((x) => {
            const L = OSC.de(x, P.q).filter((c) => x.f !== FZ.hoy() || c.y.s > R5.ahora());
            if (!L.length) return;
            o.push(R5.cab(x));
            L.forEach((c) => {
              const ok = !!V.ok[c.key];
              o.push(
                h(
                  'div',
                  { class: 'r5c' + (ok ? ' apagada' : '') },
                  h('div', { class: 'r5h' }, R5.nom(c.y), h('strong', { class: 'r5t', 'data-nt': true }, c.y.h)),
                  h(
                    'div',
                    null,
                    ok
                      ? R5.et('Está bien así', 'bien')
                      : R5.et(
                          c.pre
                            ? 'Antes de que salga el sol'
                            : c.y.s >= c.R.p
                              ? 'Después de la puesta del sol'
                              : 'Termina después de la puesta del sol',
                          'ojo',
                        ),
                  ),
                  R5.lin(c.pre ? 'Sale el sol:' : 'Se pone el sol:', MNO.hm(c.pre ? c.R.s : c.R.p)),
                  R5.lin('Visita habitual:', R5.du(c.y.e - c.y.s)),
                  !ok && c.sug != null ? R5.lin('Hora sugerida:', MNO.hm(c.sug)) : null,
                  h(
                    'div',
                    { class: 'links' },
                    !ok && c.sug != null
                      ? HER.btn('Usar la hora sugerida', () => R5.pon(x, P.q, c.y, c.sug, pin), 'sm')
                      : null,
                    R5.mapa(c.y, x.c),
                    R5.calla(OSC.k, c.key, ok, pin),
                  ),
                ),
              );
            });
          });
        return o.length
          ? o
          : [
              R5.vacio(
                '☀️',
                'Tus planes al aire libre tienen luz',
                'Se revisan miradores, playas, parques, montañas y otros lugares de naturaleza que tengan hora.',
              ),
            ];
      },
      {
        f: 1,
        m: 1,
        n: [
          FZ.nota(
            'Avisa el mismo día y, desde las 17:00, por el día siguiente. Si vas justo a ver el amanecer o las estrellas, márcalo como que está bien. El cálculo supone un horizonte plano.',
          ),
          R5.fuente('NOAA Solar Calculator', 'https://gml.noaa.gov/grad/solcalc/'),
        ],
      },
    ),
};
