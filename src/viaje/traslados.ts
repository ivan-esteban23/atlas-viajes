import { BVU } from '../funciones/buscar-un-vuelo';
import { kmd } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MON, SCL } from '../nucleo/moneda';
import { PLAN, savePlan } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { MNO } from './a-mano';
import { CLI } from './clima';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { RUD } from './ruta-del-dia';
import { AUT } from './viaje-en-auto';
import { VIS } from './vistas';

/* ===== traslados entre las ciudades del plan: opciones con tiempo y costo aproximados ===== */
export const TRS: any = {
  K: {
    tren: ['Tren', '🚆'],
    bus: ['Bus', '🚌'],
    auto: ['En auto', '🚗'],
    avion: ['Avión', '✈️'],
    barco: ['Barco', '⛴️'],
  },
  lee: () =>
    TRS.p ||
    (TRS.p = fetch('data/TRAS.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then((j) => {
        const s = (k) => new Set(j[k].split(' '));
        TRS.J = { m: j.m, v: new Set(j.v), a: s('a'), b: s('b'), c: s('c'), M: s('M'), S: s('S') };
        return TRS.J;
      })
      .catch((e) => {
        TRS.p = null;
        throw e;
      })),
  masa(p) {
    const v = TRS.J.m[p.c];
    if (!Array.isArray(v)) return v;
    let b = 1e9,
      r = null;
    for (const x of v) {
      const k = (x[0] - p.lat) ** 2 + ((x[1] - p.lng) * Math.cos((p.lat * Math.PI) / 180)) ** 2;
      if (k < b) {
        b = k;
        r = x[2];
      }
    }
    return r;
  },
  vec: (a, b) => TRS.J.v.has(a < b ? a + b : b + a),
  /* por tierra: mismo país o frontera común; en Europa, también con un país de por medio */
  paso(a, b) {
    if (a === b || TRS.vec(a, b)) return true;
    const E = (c) => TRS.J.a.has(c) || TRS.J.b.has(c);
    return E(a) && E(b) && Object.keys(TRS.J.m).some((c) => E(c) && TRS.vec(a, c) && TRS.vec(c, b));
  },
  /* estimación por distancia en línea recta; horas y US$ por persona (auto: por vehículo) */
  op(a, b) {
    const J = TRS.J,
      d = kmd([a.lat, a.lng], [b.lat, b.lng]),
      ma = TRS.masa(a),
      mb = TRS.masa(b),
      tu = [a.c, b.c].some((c) => c === 'GB') && [a.c, b.c].some((c) => /^(FR|BE|NL)$/.test(c)) && [ma, mb].includes(0),
      ig = a.c === b.c,
      sin = J.S.has(a.c) || J.S.has(b.c),
      li = (x, l, m) => Math.max(l, Math.min(m, x)),
      g = (c) => (MNO.J && MNO.J[c] ? MNO.J[c].d[1] : 130),
      ix = li((g(a.c) + g(b.c)) / 260, 0.4, 1.5),
      cl = (c) => (J.a.has(c) ? 3 : J.b.has(c) ? 2 : J.c.has(c) ? 1 : 0),
      T = Math.min(cl(a.c), cl(b.c)),
      mo = J.M.has(a.c) || J.M.has(b.c),
      ti = !sin && ma != null && ma === mb && TRS.paso(a.c, b.c),
      O = [],
      p = (k, h_, u, x?) => O.push({ k, h: h_, u, ...x });
    if ((ti && d < (T === 3 ? 1700 : T === 2 ? 1100 : 900) && T) || (tu && d < 900)) {
      if (T === 3) p('tren', [0.3 + d / 255, (0.3 + d / 255) * 1.5], [ix * (6 + 0.08 * d), ix * (8 + 0.24 * d)]);
      else if (T === 2) p('tren', [0.2 + d / 110, 0.3 + d / 70], [ix * (5 + 0.065 * d), ix * (8 + 0.19 * d)]);
      else p('tren', [d / 50, d / 34], [ix * (4 + 0.05 * d), ix * (8 + 0.14 * d)], { si: 1 });
    }
    if (ti && d < 900) {
      const r = mo ? [48, 34] : T > 1 ? [75, 52] : [60, 42];
      p(
        'bus',
        [d / r[0] + 0.1, d / r[1] + 0.2],
        T > 1 ? [ix * (3 + 0.05 * d), ix * (8 + 0.12 * d)] : [ix * (5 + 0.06 * d), ix * (10 + 0.12 * d)],
      );
    }
    if (ti && d < 900 && (ig || T > 1)) {
      const r = mo ? [48, 32] : T > 1 ? [85, 65] : [70, 50];
      p('auto', [d / r[0] + 0.1, d / r[1] + 0.2], [Math.max(3, 0.12 * d), Math.max(6, 2 * 0.12 * d)], { v: 1 });
    }
    if (d > (ma === mb && ti ? (T > 1 ? 300 : 220) : 70)) {
      const x = ig ? li(ix, 0.6, 1.1) : 1,
        e = Math.max(0, d - 3000),
        c = d - e;
      p('avion', d > 6000 ? [d / 800 + 3, d / 800 + 9] : [1.9 + d / 800, 3.7 + d / 800 + (d > 2500 ? 1.5 : 0)], [
        x * (35 + 0.05 * c + 0.035 * e),
        x * (80 + 0.13 * c + 0.08 * e),
      ]);
    }
    if (ma !== mb && d < (ig ? 300 : 200) && !tu) {
      const x = li(ix, 0.4, 1);
      p('barco', [d / 43 + 0.3, d / 24 + 0.5], [x * (15 + 0.15 * d), x * (30 + 0.6 * d)], { si: 1 });
    }
    const me = (x) => (x[0] + x[1]) / 2,
      pp = Math.max(1, Math.min(4, PLAN.pers));
    O.forEach((o) => {
      o.ho = me(o.h);
      o.us = me(o.u) / (o.v ? pp : 1);
    });
    if (O.length > 1) {
      [...O].sort((x, y) => x.ho - y.ho)[0].ra = 1;
      const B = O.filter((o) => !o.v).sort((x, y) => x.us - y.us);
      if (B.length > 1) B[0].ba = 1;
    }
    /* por defecto, la que menos cuesta contando también el tiempo; el auto no, porque falta sumar el arriendo */
    const S_ = O.filter((o) => !o.v),
      de = (S_.length ? S_ : O).sort((x, y) => x.us + x.ho * 14 - y.us - y.ho * 14)[0];
    return { d, O, de: de ? de.k : null };
  },
  horas([a, b]) {
    const r = (x) => (x < 1 ? null : Math.round(x * 2) / 2),
      f = (x) => x.toLocaleString(IDM.loc);
    if (b < 1) {
      const m = (x) => Math.max(10, Math.round(x * 12) * 5);
      return m(a) === m(b) ? m(a) + ' min' : m(a) + '–' + m(b) + ' min';
    }
    const A = r(Math.max(a, 1)),
      B = r(b);
    if (a < 0.9) return Math.max(10, Math.round(a * 12) * 5) + ' min – ' + f(B) + ' h';
    return A === B ? f(A) + ' h' : f(A) + '–' + f(B) + ' h';
  },
  plata([a, b]) {
    const v = [a, b].map((x) => x * MON.f),
      r = (x) => {
        const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 1));
        return Math.round(x / p) * p;
      };
    return GAS.fmt(r(v[0])) + ' – ' + GAS.fmt(r(v[1]));
  },
  id: (a, b) => [a, b].map((x) => (x.casa ? 'casa' : x.c + '|' + norm(x.n).slice(0, 60))).join('>'),
  async tramos(q) {
    const G = (await CLI.grupos(q)).reduce((o, g) => {
      const u = o[o.length - 1];
      if (u && u.c === g.c && kmd([u.lat, u.lng], [g.lat, g.lng]) < 15) u.X = u.X.concat(g.X);
      else o.push({ ...g });
      return o;
    }, []);
    if (!G.length) return [];
    const N = [...G];
    if (TRS.casa !== 0 && SCL.c && kmd([SCL[0], SCL[1]], [G[0].lat, G[0].lng]) > 15)
      N.unshift({ casa: 1, c: SCL.c, n: SCL.n, lat: SCL[0], lng: SCL[1], X: [] });
    if (N[0].casa) N.push({ ...N[0] });
    const cu = {};
    return N.slice(1).map((b, i) => {
      const a = N[i],
        k0 = TRS.id(a, b);
      cu[k0] = (cu[k0] || 0) + 1;
      return { a, b, k: k0 + (cu[k0] > 1 ? '#' + cu[k0] : ''), f: b.casa ? a.X[a.X.length - 1].f : b.X[0].f };
    });
  },
  caja(t, V, gr) {
    const { a, b, R } = t,
      x = V.k[t.k] || {},
      sel = R.O.some((o) => o.k === x.m) ? x.m : R.de,
      o = R.O.find((y) => y.k === sel),
      nom = (p) => h('span', null, h('span', null, p.n)),
      pone = (y) => {
        V.k[t.k] = { ...V.k[t.k], ...y };
        gr();
      },
      pr = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '0',
        value: x.u ? String(Math.round(GAS.val(x.u))) : null,
        on: {
          change: (e) => {
            const n = GAS.num(e.target.value);
            pone({ m: sel, u: n > 0 ? GAS.arma(n, MON.c) : null });
          },
        },
      }),
      es = (p) =>
        encodeURIComponent(
          (p.n.replace(/\s*\(.*?\)|\s*\/.*$/g, '') + (IDM.es[p.c] && p.c !== 'XI' ? ' ' + IDM.es[p.c] : '')).replace(
            /[\s,]+/g,
            '-',
          ),
        );
    return h(
      'article',
      { class: 'box trs' },
      h(
        'div',
        { class: 'trh' },
        h('h4', null, nom(a), HER.nt('span', ' → '), nom(b)),
        h(
          'p',
          { class: 'm' },
          HER.nt('span', Math.round(R.d).toLocaleString(IDM.loc) + ' km'),
          h('span', null, ' en línea recta'),
          t.f
            ? HER.nt(
                'span',
                ' · ' + HER.largo(t.f, { weekday: 'short', day: 'numeric', month: 'long' }).replace(/\./g, ''),
              )
            : null,
        ),
      ),
      R.O.length
        ? h(
            'div',
            { class: 'tro', role: 'group', 'aria-label': 'Opciones' },
            ...R.O.map((y) =>
              h(
                'button',
                { type: 'button', 'aria-pressed': y.k === sel, on: { click: () => pone({ m: y.k }) } },
                h('i', { 'aria-hidden': 'true' }, TRS.K[y.k][1]),
                h('b', null, y.si ? (y.k === 'tren' ? 'Tren, si hay línea' : 'Barco, si hay servicio') : TRS.K[y.k][0]),
                HER.nt('span', TRS.horas(y.h)),
                h(
                  'span',
                  { class: 'trp' },
                  HER.nt('span', TRS.plata(y.u)),
                  y.v ? h('small', null, 'por auto, sin arriendo') : null,
                ),
                y.ra || y.ba
                  ? h(
                      'em',
                      null,
                      y.ra ? h('span', null, 'Más rápido') : null,
                      y.ba ? h('span', null, 'Más barato') : null,
                    )
                  : null,
              ),
            ),
          )
        : h('p', { class: 'm' }, 'No encontramos una forma directa. Revisa las opciones en Rome2Rio.'),
      h(
        'div',
        { class: 'trf' },
        o ? h('label', { class: 'field' }, 'Precio real por persona (' + MON.c + ')', pr) : null,
        h(
          'div',
          { class: 'links' },
          h(
            'a',
            {
              class: 'btn ghost sm',
              href: 'https://www.rome2rio.com/map/' + es(a) + '/' + es(b),
              target: '_blank',
              rel: 'noopener',
            },
            'Ver en Rome2Rio',
          ),
          o && /^(tren|bus|auto)$/.test(sel)
            ? h(
                'a',
                {
                  class: 'btn ghost sm',
                  href: RUD.url([a, b], sel === 'auto' ? 'driving' : 'transit'),
                  target: '_blank',
                  rel: 'noopener',
                },
                'Ver en Google Maps',
              )
            : null,
          o && sel === 'avion' ? HER.btn('Skyscanner y LATAM', () => BVU.abre({ a, b, f: t.f }), 'ghost sm') : null,
          o
            ? HER.btn(
                'Guardar como reserva',
                () => {
                  RSV.f = {
                    k: { avion: 'vuelo', tren: 'tren', bus: 'tren', auto: 'auto' }[sel] || 'otro',
                    t: (IDM.t(TRS.K[sel][0]) + ' ' + IDM.t(a.n) + ' → ' + IDM.t(b.n)).slice(0, 80),
                    f: t.f || (HER.esF(PLAN.ini) ? PLAN.ini : HER.iso(new Date())),
                    h: '',
                    f2: '',
                    cod: '',
                    nota: '',
                    c: b.casa ? a.c : b.c,
                  };
                  VIS.ver('reservas');
                  setTimeout(() => {
                    const e = $('rForm');
                    if (e) HER.borde(e);
                  }, 400);
                },
                'ghost sm',
              )
            : null,
        ),
      ),
    );
  },
  async pinta(b, q) {
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'Cómo ir de una ciudad a otra',
          'Agrega un país a tu plan y verás aquí las opciones entre cada parada, con tiempo y costo.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    let T;
    try {
      await Promise.all([TRS.lee(), MNO.lee().catch(() => {})]);
      T = await TRS.tramos(q);
    } catch (e) {
      b.replaceChildren(HER.vacio('No se pudo cargar esta parte', 'Revisa tu conexión y vuelve a abrirla.'));
      return;
    }
    if (VIS.v !== 'traslados') return;
    const V = HER.lee('traslados');
    T.forEach((t) => (t.R = TRS.op(t.a, t.b)));
    const gr = () => {
        if (HER.graba('traslados', V)) TRS.pinta(b, q);
      },
      p = Math.max(1, PLAN.pers);
    /* total por persona: lo que la persona anotó o, si no, el rango estimado */
    let lo = 0,
      hi = 0,
      ho = 0,
      n = 0;
    T.forEach((t) => {
      const x = V.k[t.k] || {},
        o = t.R.O.find((y) => y.k === x.m) || t.R.O.find((y) => y.k === t.R.de);
      if (!o) return;
      ho += o.ho;
      if (x.u) {
        const v = GAS.val(x.u) / MON.f;
        lo += v;
        hi += v;
        n++;
      } else {
        const z = o.v ? Math.min(4, p) : 1;
        lo += o.u[0] / z;
        hi += o.u[1] / z;
      }
    });
    const me = Math.round((lo + hi) / 2);
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Traslados'),
          h(
            'p',
            { class: 'm' },
            'Cómo ir de una parada a la siguiente. Elige una opción en cada tramo y suma el total a tu plan.',
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Viaje en auto', () => AUT.abre(), 'ghost sm'),
          ),
        ),
        SCL.c
          ? h(
              'label',
              { class: 'trc' },
              h('input', {
                type: 'checkbox',
                checked: TRS.casa === 0 ? null : '',
                on: {
                  change: (e) => {
                    TRS.casa = e.target.checked ? 1 : 0;
                    TRS.pinta(b, q);
                  },
                },
              }),
              h(
                'span',
                null,
                h('span', null, 'Contar la ida y la vuelta desde'),
                HER.nt('span', ' '),
                h('span', null, SCL.n),
              ),
            )
          : null,
      ),
      T.length
        ? h(
            'div',
            { class: 'dosc' },
            h('div', { class: 'trl2' }, ...T.map((t) => TRS.caja(t, V, gr))),
            h(
              'div',
              { class: 'box fijo' },
              h('div', { class: 'm' }, 'Total por persona'),
              h('div', { class: 'trx' }, n === T.length ? GAS.fmt(me * MON.f) : TRS.plata([lo, hi])),
              h(
                'p',
                { class: 'm' },
                h('span', null, T.length === 1 ? '1 tramo' : T.length + ' tramos'),
                HER.nt('span', ' · ' + Math.round(ho).toLocaleString(IDM.loc) + ' h'),
              ),
              n ? h('p', { class: 'm' }, n === 1 ? '1 con precio real' : n + ' con precio real') : null,
              h(
                'div',
                { class: 'links' },
                Math.round(PLAN.fly) === me
                  ? h('span', { class: 'rot v' }, 'Ya está en tu plan')
                  : HER.btn('Usar en mi plan', () => {
                      const a = PLAN.fly;
                      PLAN.fly = me;
                      savePlan();
                      TRS.pinta(b, q);
                      HER.deshacer('Traslados sumados al total de tu viaje', () => {
                        PLAN.fly = a;
                        savePlan();
                        VIS.pinta();
                      });
                    }),
              ),
              h(
                'p',
                { class: 'nota2' },
                'Son estimaciones por distancia, no precios en venta: sirven para comparar y hacerse una idea. Confirma horarios, rutas y precio antes de comprar.',
              ),
              h('p', { class: 'nota2' }, 'El tiempo en avión cuenta el traslado al aeropuerto y la espera.'),
            ),
          )
        : HER.vacio(
            'Tu plan tiene una sola parada',
            'Pon lugares de otra ciudad en tus días y aparecerá el traslado.',
            HER.btn('Ir al plan', () => VIS.ver('plan')),
          ),
    );
  },
};
