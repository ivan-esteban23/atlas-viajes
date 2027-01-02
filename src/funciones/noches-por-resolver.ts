import { ACM6 } from '../animaciones/copiloto-7';
import { NEAR, kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R4 } from '../viaje/ayudas-ronda-4';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { BUS } from '../viaje/buscar-reservar';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RSV } from '../viaje/reservas';
import { RUD } from '../viaje/ruta-del-dia';
import { mas1 } from '../viaje/utiles';

/* 6. Noches por resolver */
export const NOC = {
  k: 'r7-noches',
  faltan: (q, V = R5.lee(NOC.k)) =>
    (RSV.noches(HER.lee('reservas'), q) || []).filter((x) => x.f >= FZ.hoy() && !V.ok[x.f]),
  aviso(X) {
    if (!X.Q || !X.q || !X.fin) return [];
    const hoy = FZ.hoy(),
      V = R5.lee(NOC.k);
    if (V.ok['dia' + hoy]) return [];
    const L = NOC.faltan(X.q, V);
    if (!L.length || FZ.entre(hoy, L[0].f) > 2) return [];
    const x = L[0],
      n = FZ.entre(hoy, x.f),
      g = R7.donde(x, X.q);
    return R7.av(
      'n',
      '🛏️',
      n === 0
        ? 'Esta noche no tienes alojamiento anotado'
        : n === 1
          ? 'Mañana en la noche no tienes alojamiento anotado'
          : 'En dos días no tienes alojamiento anotado',
      g && g.n ? R6.ciu(g.n, g.mio, g.c) : IDM.nom(x.c),
      () => NOC.abre(),
      { u: n === 0, b: ['Hoy no avisar', () => R7.marca(NOC.k, 'dia' + hoy, 1, null, 'Aviso silenciado')] },
    );
  },
  /* solo alojamientos con fuente y fecha de consulta de 2026 en adelante */
  vale: (a) => {
    const m = /consultad[oa]s? (?:el )?\d{1,2}[-/]\d{1,2}[-/](\d{4})/.exec(a.s || '');
    return !!m && +m[1] >= 2026 && /^https:\/\//.test(a.u || '') && a.p > 0;
  },
  hoteles(g, d, lv) {
    const N = (NEAR && NEAR[g.c]) || {},
      L = (d.aloj || [])
        .filter((a) => a.lv === lv && NOC.vale(a) && N[a.z])
        .map((a) => ({ a, k: kmd([g.lat, g.lng], [N[a.z][1], N[a.z][2]]) }))
        .filter((o) => o.k <= 30)
        .sort((a, b) => a.k - b.k || a.a.p - b.a.p);
    return L.filter((o) => o.k <= L[0].k + 10).slice(0, 3);
  },
  url(u, a, z) {
    try {
      const U = new URL(u);
      if (U.searchParams.has('checkin')) {
        U.searchParams.set('checkin', a);
        U.searchParams.set('checkout', z);
      }
      return U.href;
    } catch (e) {
      return u;
    }
  },
  abre() {
    let G = [];
    return R7.abre(
      'Noches por resolver',
      'Las noches que te quedan sin alojamiento anotado, agrupadas por ciudad.',
      NOC.k,
      (P, pin, pon) => {
        const V = R5.lee(NOC.k),
          hoy = FZ.hoy(),
          N = P.Q.slice(0, -1).filter((x) => x.f >= hoy),
          lv = R6.nv(V.op.lv),
          sin = new Set((RSV.noches(HER.lee('reservas'), P.q) || []).map((x) => x.f));
        if (!N.length)
          return [
            R5.vacio('🛏️', 'No quedan noches por delante', 'La última fecha del viaje se toma como día de regreso.'),
          ];
        const B = [],
          tira = h(
            'div',
            { class: 'r7noc', 'aria-hidden': 'true' },
            ...N.map((x) => {
              const no = sin.has(x.f),
                e = h('i', { class: no ? (V.ok[x.f] ? 'ok' : 'no') : null });
              if (no && !V.ok[x.f]) B.push(e);
              return e;
            }),
          );
        if (ACM6.nuevo('n', 1)) ACM6.asienta(B);
        const L = [];
        N.filter((x) => sin.has(x.f) && !V.ok[x.f]).forEach((x) => {
          const g = R7.grupo(G, x) || { c: x.c, n: '', lat: null, lng: null },
            u = L[L.length - 1];
          if (u && u.g === g && mas1(u.z, 1) === x.f) {
            u.z = x.f;
            u.F.push(x.f);
          } else L.push({ g, a: x.f, z: x.f, F: [x.f] });
        });
        const cab = [
          h(
            'div',
            { class: 'r6cif' },
            R7.cif('Noches con alojamiento', N.filter((x) => !sin.has(x.f)).length, 'bien'),
            R7.cif('Noches por resolver', B.length),
          ),
          tira,
        ];
        if (!L.length)
          return [
            ...cab,
            R5.vacio(
              '✅',
              'Todas tus noches están resueltas',
              'Cada noche que queda tiene alojamiento o está marcada como resuelta.',
            ),
          ];
        pon(L[0].g.c, L[0].a);
        return [
          ...cab,
          FZ.campo(
            'Nivel de alojamiento',
            R6.niveles(lv, (v) => R7.aj(NOC.k, 'lv', v, pin)),
          ),
          ...L.map(({ g, a, z, F }) => {
            const s = mas1(z, 1),
              d = P.q.D[g.c],
              H = g.lat != null ? NOC.hoteles(g, d, lv) : [],
              ce = g.lat != null ? BUS.cerca(g, P.q) : null,
              an = (t) => R7.anota({ k: 'hotel', t: (t || '').slice(0, 80), f: a, f2: s, c: g.c }),
              fuera = /^(RU|CU)$/.test(g.c);
            return h(
              'div',
              { class: 'r5c' },
              h(
                'div',
                { class: 'r5h' },
                g.n ? h('b', null, g.n) : HER.nt('b', IDM.nom(g.c)),
                R5.et(F.length === 1 ? '1 noche' : F.length + ' noches', 'ojo'),
              ),
              R5.lin('Entrada:', FZ.corta(a)),
              R5.lin('Salida:', FZ.corta(s)),
              ...H.map(({ a: o, k }) =>
                h(
                  'div',
                  { class: 'fzi' },
                  h(
                    'div',
                    null,
                    h(
                      'a',
                      { class: 'lnk', href: NOC.url(o.u, a, s), target: '_blank', rel: 'noopener' },
                      h('b', null, o.n),
                    ),
                    h(
                      'small',
                      null,
                      HER.nt('span', R6.clp(R6.mil(o.p)) + ' '),
                      h('span', null, 'por noche, 2 adultos'),
                      HER.nt('span', ' · ' + RUD.fkm(k)),
                    ),
                    h('small', null, o.s),
                    R6.mapa(o.n + ' ' + o.z, 'Abrir en Google Maps'),
                  ),
                  HER.btn('Anotar este', () => an(IDM.t(o.n)), 'ghost sm'),
                ),
              ),
              H.length
                ? null
                : h('p', { class: 'm' }, 'El Atlas no tiene alojamientos cercanos con fuente reciente en este nivel.'),
              h(
                'div',
                { class: 'links' },
                HER.btn('Anotar reserva', () => an(''), 'sm'),
                fuera
                  ? null
                  : BUS.ir('Booking.com', BUS.hotel({ ...g, n: g.n || IDM.nom(g.c), ...(ce || {}) }, a, s), ' ghost'),
                R4.mapa(g.n ? BUS.lug(g) : IDM.nom(g.c)),
                HER.btn('Ya lo tengo resuelto', () => R7.marca(NOC.k, F, 1, pin), 'ghost sm'),
              ),
            );
          }),
        ];
      },
      {
        f: 1,
        pre: async (P) => {
          G = await BUS.paradas(P.q);
        },
        n: [
          R6.fuente(
            'alojamientos de las fichas del Atlas. Cada precio trae su fuente y la fecha en que se consultó; puede cambiar para tus fechas.',
          ),
          R7.cambio(),
          FZ.nota(
            'La distancia es en línea recta hasta la zona del alojamiento. Avisa desde dos días antes de una noche sin alojamiento.',
          ),
        ],
      },
    );
  },
};
