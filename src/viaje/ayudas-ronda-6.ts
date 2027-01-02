import { BVU } from '../funciones/buscar-un-vuelo';
import { BNK } from '../funciones/tus-bancos';
import { h, sv } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { CACHE, LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MES } from '../nucleo/meses';
import { SCL } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { MNO } from './a-mano';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* ayudas comunes de la ronda 6 */
export const R6 = {
  K: ['r6-orden', 'r6-alcanza', 'r6-compara', 'r6-calle', 'r6-pelicula'],
  ent: (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d),
  mes: (v) => R6.ent(v, 0, 11, HER.esF(PLAN.ini) ? +PLAN.ini.slice(5, 7) - 1 : HAL.f.m),
  nv: (v) => R6.ent(v, 0, 2, R6.ent(S.lv, 0, 2, 1)),
  meses(v, fn?) {
    const s = h(
      'select',
      { on: { change: () => fn && fn(+s.value) } },
      ...MES.map((m, i) => h('option', { value: i }, m[0].toUpperCase() + m.slice(1))),
    );
    s.value = v;
    return s;
  },
  niveles(v, fn?) {
    const s = h(
      'select',
      { on: { change: () => fn && fn(+s.value) } },
      ...LVN.map((n, i) => h('option', { value: i }, n)),
    );
    s.value = v;
    return s;
  },
  /* pesos chilenos, sin tocar la moneda elegida en el resto del Atlas */
  clp: (v) =>
    IDM.l === 'es' ? '$' + Math.round(v).toLocaleString('es-CL') : 'CLP ' + Math.round(v).toLocaleString('en-US'),
  mil: (u) => Math.round((u * S.rates.USD) / 1000) * 1000,
  lee1(s) {
    s = String(s)
      .trim()
      .replace(/^\$|^clp/i, '')
      .replace(/\s/g, '');
    if (!s) return 0;
    if (!/^\d{1,3}([.,]\d{3})*$|^\d+$/.test(s)) return NaN;
    return +s.replace(/[.,]/g, '');
  },
  dia(t, cl, ...x) {
    const d = DZ.dia(t, ...x);
    d.classList.add('r6d');
    if (cl) d.classList.add(cl);
    return d;
  },
  /* accesos a vuelos y bancos que pide cada función nueva */
  pie(c?, f?) {
    return h(
      'div',
      { class: 'r6pie' },
      h(
        'div',
        { class: 'links' },
        HER.btn(
          '🛫 Buscar un vuelo (Skyscanner / LATAM)',
          () => R6.vuelo(typeof c === 'function' ? c() : c, f),
          'ghost sm',
        ),
        HER.btn('🏛️ Tus bancos (Falabella / Chile)', () => BNK.abre(), 'ghost sm'),
      ),
    );
  },
  async vuelo(c, f?) {
    if (!c) return BVU.abre();
    try {
      await MNO.lee();
    } catch (e) {
      return BVU.abre();
    }
    const o = MNO.J[c];
    if (!o || c === SCL.c) return BVU.abre();
    BVU.abre({ a: { c: SCL.c, n: SCL.n, lat: SCL[0], lng: SCL[1] }, b: { c, n: o.n, lat: o.la, lng: o.lo }, f });
  },
  fuente: (t) => h('p', { class: 'nota2' }, h('span', null, 'Fuente:'), HER.nt('span', ' '), h('span', null, t)),
  mapa: (q, t?) => h('a', { class: 'lnk', href: maps(q), target: '_blank', rel: 'noopener' }, t || 'Maps'),
  /* una ciudad escrita a mano solo se traduce si coincide con una del Atlas */
  ciu(n, mio, c) {
    if (!mio) return IDM.t(n);
    const d = CACHE[c],
      z = d && d.places.find((p) => !p.mio && p.city && norm(p.city) === norm(n));
    return z ? IDM.t(z.city) : n;
  },
  txt: (tag, s, a) => sv(tag, { 'data-nt': '', ...a }, document.createTextNode(s)),
  /* esquema de las paradas, ajustado a su distancia real aunque estén a pocas cuadras */
  esquema(P, o = {}) {
    const W = 480,
      H = (o as any).alto || 360,
      m = 52,
      L = P.filter((p) => p.lat != null);
    if (!L.length) return null;
    const la = L.map((p) => p.lat),
      lo = L.map((p) => p.lng),
      gi = Math.max(...lo) - Math.min(...lo) > 180,
      ln = (v) => (gi && v < 0 ? v + 360 : v),
      c0 = (Math.min(...la) + Math.max(...la)) / 2,
      k = Math.cos((c0 * Math.PI) / 180),
      X = L.map((p) => ln(p.lng) * k),
      Y = L.map((p) => -p.lat),
      cx = (Math.min(...X) + Math.max(...X)) / 2,
      cy = (Math.min(...Y) + Math.max(...Y)) / 2,
      z = Math.min(
        (W - 2 * m) / Math.max(Math.max(...X) - Math.min(...X), (o as any).min || 0.004),
        (H - 2 * m) / Math.max(Math.max(...Y) - Math.min(...Y), (o as any).min || 0.004),
      ),
      Q = new Map(L.map((p, i) => [p.id, [W / 2 + (X[i] - cx) * z, H / 2 + (Y[i] - cy) * z]])),
      pts = (A) =>
        A.filter((p) => Q.has(p.id))
          .map((p) => (Q.get(p.id) as any).map((v) => v.toFixed(1)).join())
          .join(' ');
    const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': (o as any).t || 'Mapa de la ruta' });
    let g = '';
    for (let i = 60; i < W; i += 60) g += `M${i},0V${H}`;
    for (let i = 60; i < H; i += 60) g += `M0,${i}H${W}`;
    s.append(sv('path', { d: g, class: 'r6rej' }));
    ((o as any).cerca || []).forEach((p) => {
      const x = W / 2 + (ln(p.lng) * k - cx) * z,
        y = H / 2 + (-p.lat - cy) * z;
      if (x > 8 && x < W - 8 && y > 8 && y < H - 8)
        s.append(sv('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 6, class: 'r6cer' }));
    });
    if ((o as any).antes) s.append(sv('polyline', { points: pts((o as any).antes), class: 'r6old' }));
    const r = sv('polyline', { points: pts(L), class: 'r6rut' });
    s.append(r);
    /* los puntos encimados se separan un poco para poder leer su número */
    const U = [],
      T = [];
    const sep = L.some((p) => p.gr) ? 42 : 34;
    L.forEach((p, i) => {
      const [x0, y0]: any = Q.get(p.id);
      let x = x0,
        y = y0;
      for (let n = 0; n < 40 && U.some((u) => Math.hypot(u[0] - x, u[1] - y) < sep); n++) {
        const r = sep * (1 + Math.floor(n / 8) * 0.7),
          g = (n * Math.PI) / 4 + 0.4;
        x = x0 + r * Math.cos(g);
        y = y0 + r * Math.sin(g);
      }
      U.push([x, y]);
      const t = R6.txt('text', String(p.num || i + 1), { x: 0, y: 0 });
      T.push([p, t]);
      s.append(
        sv(
          'g',
          { class: 'r6pt ' + (p.cl || ''), transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` },
          sv('circle', { r: p.gr ? 22 : 16 }),
          t,
        ),
      );
    });
    const km = (80 / z) * 111.2,
      e = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].reduce(
        (a, b) => (b <= km * 1.4 ? b : a),
        0.05,
      );
    const w = (e / 111.2) * z;
    s.append(
      sv('path', { d: `M16,${H - 20}v6h${w.toFixed(1)}v-6`, class: 'r6reg' }),
      R6.txt('text', e < 1 ? Math.round(e * 1000) + ' m' : e + ' km', {
        x: 16,
        y: H - 26,
        class: 'r6esc',
        'data-nt': '',
      }),
    );
    return {
      e: h('div', { class: 'r6map' }, s, h('span', { class: 'r6nor', 'aria-hidden': 'true', 'data-nt': true }, 'N ↑')),
      r,
      T,
    };
  },
};
