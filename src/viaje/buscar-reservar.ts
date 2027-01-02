import { BVU } from '../funciones/buscar-un-vuelo';
import { kmd, openCountry } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { gyg, klook } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { PLAN, favsOf } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { CAL } from './calendario';
import { CLI } from './clima';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { TRS } from './traslados';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* ===== cinco funciones: buscar y reservar, plan para la lluvia, platos por probar, compras y notas de voz ===== */

/* --- buscar y reservar: arma los enlaces con la ciudad y las fechas de cada parada; la página no ve precios ni reservas --- */
export const BUS: any = {
  HL: { es: 'es-419', en: 'en' },
  /* nombre limpio de la ciudad, sin aclaraciones entre paréntesis ni alternativas */
  ciu: (n) =>
    IDM.t(
      String(n)
        .replace(/\s*\(.*?\)|\s*\/.*$/g, '')
        .trim(),
    ),
  lug: (g) => BUS.ciu(g.n) + (g.c === 'XI' || !IDM.es[g.c] ? '' : ', ' + IDM.nom(g.c)),
  vuelo: (a, b, f) =>
    'https://www.google.com/travel/flights?q=' +
    encodeURIComponent(
      'Flights from ' +
        BUS.ciu(a.n) +
        ' to ' +
        BUS.ciu(b.n) +
        (f ? ' on ' + f : '') +
        ' one way' +
        (PLAN.pers > 1 ? ' ' + Math.min(9, PLAN.pers) + ' adults' : ''),
    ) +
    '&hl=' +
    BUS.HL[IDM.l] +
    '&curr=' +
    MON.c,
  /* un pueblo cerca de la capital vuela desde la capital */
  aero(p) {
    const o = p.casa ? null : MNO.J && MNO.J[p.c];
    if (!o || !o.n || p.c === 'XI') return p;
    const k = kmd([p.lat, p.lng], [o.la, o.lo]);
    return k > 12 && k < 120 ? { ...p, n: o.n } : p;
  },
  hotel: (g, a, z) =>
    'https://www.booking.com/searchresults.html?ss=' +
    encodeURIComponent(BUS.lug(g)) +
    (a ? '&checkin=' + a + '&checkout=' + z : '') +
    '&group_adults=' +
    Math.max(1, PLAN.pers) +
    '&no_rooms=' +
    Math.ceil(Math.max(1, PLAN.pers) / 2) +
    '&group_children=0',
  gyg: (n, a, z) => gyg(n) + (a ? '&date_from=' + a + '&date_to=' + z : ''),
  ir: (t, u, c?) => h('a', { class: 'btn sm' + (c || ''), href: u, target: '_blank', rel: 'noopener' }, t),
  corta: (f) => HER.largo(f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''),
  anota(f) {
    RSV.f = { h: '', cod: '', nota: '', f2: '', ...f };
    VIS.ver('reservas');
    setTimeout(() => {
      const e = $('rForm');
      if (e) HER.borde(e);
    }, 400);
  },
  /* paradas seguidas y muy cercanas cuentan como una: se duerme en la misma zona */
  async paradas(q) {
    return (await CLI.grupos(q)).reduce((o, g) => {
      const u = o[o.length - 1];
      if (u && u.c === g.c && kmd([u.lat, u.lng], [g.lat, g.lng]) < 15) u.X = u.X.concat(g.X);
      else o.push({ ...g });
      return o;
    }, []);
  },
  async pinta(b, q) {
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'Busca vuelos, hoteles y actividades',
          'Agrega un país a tu plan y tendrás aquí las búsquedas listas, con tus ciudades y fechas.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    let G,
      T = [];
    try {
      await Promise.all([TRS.lee(), MNO.lee().catch(() => {})]);
      G = await BUS.paradas(q);
      T = await TRS.tramos(q);
      T.forEach((t) => (t.R = TRS.op(t.a, t.b)));
    } catch (e) {
      G = G || (await BUS.paradas(q));
    }
    if (VIS.v !== 'buscar') return;
    const hoy = HER.iso(new Date()),
      R = HER.lee('reservas').L,
      Q = HER.dias(q),
      fin = Q.length ? Q[Q.length - 1].f : '',
      va = (f) => (f && f >= hoy ? f : ''),
      FL = T.filter((t) => t.R.O.some((o) => o.k === 'avion')),
      ya = (t) => h('p', { class: 'buy' }, '✓ ', t);
    const vuelos = FL.map((t0) => {
      const t = { ...t0, a: BUS.aero(t0.a), b: BUS.aero(t0.b) },
        f = va(t.f),
        o = t.R.O.find((o) => o.k === 'avion'),
        r =
          t.f && R.find((r) => r.k === 'vuelo' && Math.abs((HER.fecha(r.f) as any) - (HER.fecha(t.f) as any)) <= 864e5),
        n = (p) => h('span', null, p.n);
      return h(
        'article',
        { class: 'buf' },
        h(
          'div',
          null,
          h('h4', null, n(t.a), HER.nt('span', ' → '), n(t.b)),
          h(
            'p',
            { class: 'm' },
            t.f ? HER.nt('span', BUS.corta(t.f) + ' · ') : null,
            HER.nt('span', TRS.horas(o.h)),
            h('span', null, ' de puerta a puerta, estimado'),
          ),
          r ? ya(HER.nt('span', r.t)) : null,
        ),
        h(
          'div',
          { class: 'links' },
          BUS.ir('Google Flights', BUS.vuelo(t.a, t.b, f), r ? ' ghost' : ''),
          HER.btn('Skyscanner y LATAM', () => BVU.abre({ a: t0.a, b: t0.b, f: t.f }), 'ghost sm'),
          r
            ? null
            : HER.btn(
                'Anotar reserva',
                () =>
                  BUS.anota({
                    k: 'vuelo',
                    t: (IDM.t(t.a.n) + ' → ' + IDM.t(t.b.n)).slice(0, 80),
                    f: f || hoy,
                    c: t.b.casa ? t.a.c : t.b.c,
                  }),
                'ghost sm',
              ),
        ),
      );
    });
    const H = R.filter((r) => r.k === 'hotel'),
      est = G.map((g) => {
        const X = g.X.filter((x) => !x.f || x.f < fin),
          cu = (x) => H.find((r) => r.f <= x.f && x.f < (r.f2 || mas1(r.f, 1))),
          F = (x) => x.f && !cu(x),
          L = X.filter(F);
        if (g.X[0].f && !X.length) return null;
        const con = !!g.X[0].f,
          a = con ? (L[0] || X[0]).f : '',
          z = con ? mas1((L.length ? L : X).slice(-1)[0].f, 1) : '',
          ok = con && !L.length,
          r = con && cu(X[0]),
          vi = va(a),
          n = L.length || X.length;
        return h(
          'article',
          { class: 'buf' },
          h(
            'div',
            null,
            h('h4', null, h('span', null, g.n), HER.nt('span', ' · ' + IDM.nom(g.c))),
            h(
              'p',
              { class: 'm' },
              con ? HER.nt('span', BUS.corta(a) + ' – ' + BUS.corta(z) + ' · ') : null,
              h('span', null, n === 1 ? '1 noche' : n + ' noches'),
              con && !ok && L.length < X.length ? h('span', null, ' sin alojamiento') : null,
            ),
            BUS.cerca(g, q)
              ? h(
                  'p',
                  { class: 'm' },
                  h('span', null, 'Es una zona: se busca en'),
                  HER.nt('span', ' ' + BUS.ciu(BUS.cerca(g, q).n)),
                )
              : null,
            ok ? ya(r ? HER.nt('span', r.t) : h('span', null, 'Alojamiento anotado')) : null,
          ),
          h(
            'div',
            { class: 'links' },
            BUS.ir('Booking.com', BUS.hotel({ ...g, ...(BUS.cerca(g, q) || {}) }, vi, z), ok ? ' ghost' : ''),
            HER.btn('Hoteles del Atlas', () => openCountry(g.c, 'dormir'), 'ghost sm'),
            ok
              ? null
              : HER.btn(
                  'Anotar reserva',
                  () => BUS.anota({ k: 'hotel', t: '', f: vi || hoy, f2: vi ? z : '', c: g.c }),
                  'ghost sm',
                ),
          ),
        );
      }).filter(Boolean);
    const act = [
      ...G.reduce((M, g) => {
        const k = g.c + '|' + norm(g.n),
          u = M.get(k);
        if (u) u.X = u.X.concat(g.X);
        else M.set(k, { ...g });
        return M;
      }, new Map()).values(),
    ].map((g) => {
      const d = q.D[g.c],
        a = va(g.X[0].f),
        z = a && g.X[g.X.length - 1].f,
        l = BUS.ciu(g.n),
        P = [...new Set([...g.X.flatMap((x) => IT.dias(g.c, d)[x.j] || []), ...favsOf(g.c)])]
          .map((id) => d.places.find((p) => p.id === id))
          .filter(
            (p) =>
              p && (p.lat != null && !p.approx ? kmd([p.lat, p.lng], [g.lat, g.lng]) < 45 : norm(p.city) === norm(g.n)),
          );
      return h(
        'article',
        { class: 'buf' },
        h(
          'div',
          null,
          h('h4', null, h('span', null, g.n), HER.nt('span', ' · ' + IDM.nom(g.c))),
          a ? HER.nt('p', BUS.corta(a) + (z !== a ? ' – ' + BUS.corta(z) : '')) : null,
        ),
        h(
          'div',
          { class: 'links' },
          BUS.ir('Klook', klook(l)),
          BUS.ir('GetYourGuide', BUS.gyg(l, a, z)),
          HER.btn('Anotar reserva', () => BUS.anota({ k: 'tour', t: '', f: a || hoy, c: g.c }), 'ghost sm'),
        ),
        P.length
          ? h(
              'details',
              { class: 'bud' },
              h('summary', null, 'Entradas para tus lugares'),
              ...P.slice(0, 12).map((p) =>
                h(
                  'div',
                  { class: 'bul' },
                  h('b', null, p.n),
                  h(
                    'span',
                    null,
                    h('a', { class: 'lnk', href: klook(IDM.t(p.n)), target: '_blank', rel: 'noopener' }, 'Klook'),
                    h(
                      'a',
                      { class: 'lnk', href: BUS.gyg(IDM.t(p.n) + ' ' + l, a, z), target: '_blank', rel: 'noopener' },
                      'GetYourGuide',
                    ),
                  ),
                ),
              ),
            )
          : null,
      );
    });
    const caja = (i, t, p, L, v) =>
      h(
        'section',
        { class: 'box bus' },
        h('h3', null, HER.nt('span', i + ' '), t),
        h('p', { class: 'm' }, p),
        ...(L.length ? L : [h('p', null, v)]),
      );
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Buscar y reservar'),
          h(
            'p',
            { class: 'm' },
            'Cada botón abre el sitio con tu ciudad, tus fechas y ' +
              (PLAN.pers === 1 ? '1 viajero' : Math.max(1, PLAN.pers) + ' viajeros') +
              '. Cuando reserves, anótalo para verlo en tu calendario.',
          ),
        ),
        CAL.campo(),
      ),
      h(
        'div',
        { class: 'bug' },
        caja(
          '✈️',
          'Vuelos',
          'De una parada a la siguiente, con la ida y la vuelta desde tu ciudad.',
          vuelos,
          'Tu ruta no necesita vuelos entre paradas. Revisa los traslados por tierra.',
        ),
        caja('🛏️', 'Alojamiento', 'Por parada, según las noches que faltan.', est, 'Todavía no hay noches en tu plan.'),
        caja(
          '🎟️',
          'Actividades y entradas',
          'Klook tiene más oferta en Asia y GetYourGuide en Europa y América. En Klook las fechas las eliges tú.',
          act,
          'Todavía no hay ciudades en tu plan.',
        ),
      ),
      h(
        'p',
        { class: 'nota2' },
        'Confirma siempre la ciudad y las fechas en el sitio antes de pagar. El Atlas no ve los precios ni recibe comisión.',
      ),
    );
  },
};
