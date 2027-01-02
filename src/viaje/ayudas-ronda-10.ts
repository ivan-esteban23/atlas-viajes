import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { MNO } from './a-mano';
import { HER } from './herramientas';
import { LUF } from './luz-para-fotos';
import { REM } from './remedios';
import { TRI } from './varios-viajes';

export const R10 = {
  K: [
    'r10-calza',
    'r10-ciudad',
    'r10-playa',
    'r10-mar',
    'r10-islas',
    'r10-altura',
    'r10-caminata',
    'r10-desierto',
    'r10-estrellas',
    'r10-coleccion',
    'r10-avisos',
  ],
  /* estos se guardan aparte para cada viaje: {T:{viaje:datos}} */
  VIA: ['r10-ciudad', 'r10-islas', 'r10-altura', 'r10-caminata', 'r10-desierto', 'r10-estrellas', 'r10-avisos'],
  via: () => TRI.lee().act,
  tx: (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : ''),
  nu: (x, a, b) => (typeof x === 'number' && isFinite(x) && x >= a && x <= b ? x : null),
  obj: (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
  todo(k) {
    const v = store.get(k, null);
    return R10.VIA.includes(k) ? R10.viajes(k, v) : R10.sano(k, v);
  },
  viajes(k, v) {
    return {
      T: Object.fromEntries(
        Object.entries(R10.obj(R10.obj(v).T))
          .filter(([i]) => /^\w{1,20}$/.test(i) && i !== '__proto__')
          .slice(0, 60)
          .map(([i, x]) => [i, R10.sano(k, x)]),
      ),
    };
  },
  lee(k) {
    const v: any = R10.todo(k);
    return R10.VIA.includes(k) ? v.T[R10.via()] || R10.sano(k, {}) : v;
  },
  gr(k, v) {
    if (!R10.VIA.includes(k)) return HER.graba(k, R10.sano(k, v));
    const A: any = R10.todo(k);
    A.T[R10.via()] = R10.sano(k, v);
    return HER.graba(k, A);
  },
  sano(k, v) {
    const o = R10.obj(v);
    if (k === 'r10-calza')
      return {
        m: R10.nu(o.m, 0, 11),
        d: R10.nu(o.d, 1, 60),
        p: R10.nu(o.p, 0, 1e9),
        mo: R10.tx(o.mo, 3),
        t: o.t === 'ci' || o.t === 'na' ? o.t : '',
        c: o.c === 'frio' || o.c === 'calor' ? o.c : '',
      };
    if (k === 'r10-ciudad') return { c: byCode[o.c] ? o.c : '', z: R10.tx(o.z, 40), n: R10.nu(o.n, 1, 3) || 2 };
    if (k === 'r10-playa') return { c: byCode[o.c] ? o.c : '', g: o.g ? 1 : 0 };
    if (k === 'r10-mar') return { c: byCode[o.c] ? o.c : '' };
    if (k === 'r10-islas')
      return {
        L: (Array.isArray(o.L) ? o.L : [])
          .filter((x) => x && typeof x.id === 'string')
          .slice(0, 12)
          .map((x) => ({
            id: x.id,
            n: R10.tx(x.n, 40),
            d: R10.nu(x.d, 0, 30) || 0,
            f: R10.tx(x.f, 40),
            h: R10.tx(x.h, 20),
            q: R10.tx(x.q, 80),
          })),
      };
    if (k === 'r10-altura')
      return {
        L: (Array.isArray(o.L) ? o.L : [])
          .filter((x) => x && typeof x.id === 'string')
          .slice(0, 30)
          .map((x) => ({ id: x.id, n: R10.tx(x.n, 40), a: R10.nu(x.a, 0, 9000) })),
      };
    if (k === 'r10-caminata')
      return {
        km: R10.nu(o.km, 0, 200),
        de: R10.nu(o.de, 0, 8000),
        f: HER.esF(o.f) ? o.f : '',
        vu: R10.tx(o.vu, 5),
        luz: R10.tx(o.luz, 5),
        lm: o.lm ? 1 : 0,
        pe: o.pe ? 1 : 0,
        av: R10.tx(o.av, 60),
        c: byCode[o.c] ? o.c : '',
      };
    if (k === 'r10-desierto')
      return {
        ok: Object.fromEntries(
          Object.entries(R10.obj(o.ok))
            .filter(([, x]) => x === 1)
            .slice(0, 40),
        ),
      };
    if (k === 'r10-estrellas') return { c: byCode[o.c] ? o.c : '' };
    if (k === 'r10-coleccion')
      return {
        mas: Object.fromEntries(
          Object.entries(R10.obj(o.mas))
            .filter(([k, x]) => x === 1 && k.length < 80)
            .slice(0, 400),
        ),
        menos: Object.fromEntries(
          Object.entries(R10.obj(o.menos))
            .filter(([k, x]) => x === 1 && k.length < 80)
            .slice(0, 400),
        ),
      };
    if (k === 'r10-avisos') return { ok: R10.tx(o.ok, 2000) };
    return {};
  },
  fuente: (n, u) =>
    h(
      'p',
      { class: 'nota2' },
      h('span', null, 'Fuente:'),
      HER.nt('span', ' '),
      h('a', { class: 'lnk', href: u, target: '_blank', rel: 'noopener' }, n),
      HER.nt('span', '. '),
      h('span', null, 'Revisado el 30 de diciembre de 2026.'),
    ),
  mapa: (p) => h('a', { class: 'lnk', href: maps(p.q || p.n), target: '_blank', rel: 'noopener' }, 'Google Maps'),
  plata: (n) =>
    new Intl.NumberFormat(IDM.loc, { style: 'currency', currency: MON.c, maximumFractionDigits: 0 }).format(n),
  playa: (p) => p && ((p.tipos || []).includes('playa') || p.cat === 'Playa'),
  tipo(p) {
    const t = p.tipos || [],
      c = p.cat || '';
    if (t.includes('playa') || c === 'Playa') return 'playa';
    if (t.includes('isla') || c === 'Isla') return 'isla';
    if (t.includes('desierto') || c === 'Desierto') return 'desierto';
    if (t.includes('montana') || t.includes('volcan') || c === 'Montaña') return 'montana';
    if (t.includes('ciudad') || c === 'Ciudad') return 'ciudad';
    return '';
  },
  async pais(c, callado?) {
    try {
      return await getData(c);
    } catch (e) {
      if (!callado) toast('No se pudo cargar. Revisa tu conexión.');
      return null;
    }
  },
  chips(al, L, v, fn) {
    const g = h(
      'div',
      { class: 'chips', role: 'group', 'aria-label': al },
      ...L.map(([k, t]) =>
        h(
          'button',
          {
            class: 'chip',
            type: 'button',
            'aria-pressed': k === v,
            on: {
              click: (e) => {
                [...g.children].forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget));
                fn(k);
              },
            },
          },
          t,
        ),
      ),
    );
    return g;
  },
  /* sube o baja una línea de la lista */
  mueve(L, x, pin) {
    const i = L.indexOf(x),
      b = (t, al, j) =>
        h(
          'button',
          {
            class: 'btn ghost sm',
            type: 'button',
            'aria-label': al,
            title: al,
            disabled: j < 0 || j >= L.length ? '' : null,
            on: {
              click: () => {
                L.splice(i, 1);
                L.splice(j, 0, x);
                pin();
              },
            },
          },
          HER.nt('span', t),
        );
    return [b('↑', 'Subir', i - 1), b('↓', 'Bajar', i + 1)];
  },
  n1: (x) => x.toLocaleString(IDM.loc, { maximumFractionDigits: 1 }),
  caja: (...x) => h('div', { class: 'r5f5' }, ...x),
  /* última luz del día en la zona del país; null si no se puede calcular */
  luz(c, f) {
    try {
      const o = MNO.J && MNO.J[c];
      if (!o || !f) return null;
      const R = LUF.dia(o.la, o.lo, o.z, f);
      return R.p == null ? null : MNO.hm(R.p);
    } catch (e) {
      return null;
    }
  },
  /* altura de la luna en grados, con fórmulas de baja precisión: alcanza para saber si está sobre el horizonte */
  lunaAlto(la, lo, t) {
    const r = Math.PI / 180,
      d = t / 864e5 - 10957.5,
      M = (134.963 + 13.064993 * d) * r,
      F = (93.272 + 13.22935 * d) * r,
      l = (218.316 + 13.176396 * d + 6.289 * Math.sin(M)) * r,
      b = 5.128 * Math.sin(F) * r,
      e = 23.4397 * r,
      ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)),
      de = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)),
      H = (280.16 + 360.9856235 * d + lo) * r - ra;
    return Math.asin(Math.sin(la * r) * Math.sin(de) + Math.cos(la * r) * Math.cos(de) * Math.cos(H)) / r;
  },
  /* la noche que empieza el día f: minutos con el sol bajo −18° y, de ellos, sin luna sobre el horizonte */
  oscura(la, lo, z, f) {
    try {
      const i = REM.inst(z, f, '12:00').getTime();
      let n = 0,
        s = 0;
      for (let k = 0; k < 1440; k += 10)
        if (LUF.alto(la, lo, i + k * 6e4) < -18) {
          n += 10;
          if (R10.lunaAlto(la, lo, i + k * 6e4) < 0) s += 10;
        }
      return { n, s };
    } catch (e) {
      return null;
    }
  },
};
