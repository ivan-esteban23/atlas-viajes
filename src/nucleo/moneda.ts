import { POR } from '../animaciones/portada-pais';
import { store } from './almacen';
import { $, h } from './dom';
import { S } from './estado';
import { IDM } from './idiomas';
import { go, renderAll } from './navegacion';
import { renderCostos } from '../pantallas/costos';

export const clp = (usd) =>
  new Intl.NumberFormat(IDM.loc, { style: 'currency', currency: MON.c, maximumFractionDigits: 0 }).format(usd * MON.f);

export const usd = (u) => 'US$' + Math.round(u).toLocaleString(IDM.loc);

/* ===== moneda que se muestra: la del idioma o la que se elija. Los precios base siguen en dólares ===== */
export const MON = {
  L: { es: 'CLP', en: 'GBP', zh: 'CNY', ja: 'JPY', ko: 'KRW', tw: 'TWD', hk: 'HKD' },
  /* código, nombre y redondeo de los montos grandes */
  T: [
    ['CLP', 'Peso chileno', 1000],
    ['USD', 'Dólar estadounidense', 1],
    ['EUR', 'Euro', 1],
    ['GBP', 'Libra esterlina', 1],
    ['CNY', 'Yuan chino', 5],
    ['JPY', 'Yen japonés', 100],
    ['KRW', 'Won surcoreano', 1000],
    ['TWD', 'Dólar taiwanés', 10],
    ['HKD', 'Dólar de Hong Kong', 5],
  ],
  /* unidades por 1 USD, 24-12-2026 */
  B: { USD: 1, EUR: 0.935, GBP: 0.7828, CNY: 6.679, JPY: 161.95, KRW: 1334.8, TWD: 33.1, HKD: 7.838 },
  el: store.get('moneda', null),
  cam: store.get('cambio', {}),
  get c() {
    return MON.el || MON.L[IDM.casa || IDM.l];
  },
  get f() {
    const c = MON.c;
    return c === 'CLP' ? S.rates.USD : +MON.cam[c] || MON.B[c];
  },
  k: () => MON.c + MON.f,
  mil(u) {
    const p = MON.T.find((t) => t[0] === MON.c)[2],
      f = MON.f;
    return (Math.round((u * f) / (p as any)) * (p as any)) / f;
  },
  sel: (o) => {
    const s = h(
      'select',
      { ...o, on: { change: (e) => MON.pon(e.target.value, e.target.id) } },
      ...MON.T.map((t) => h('option', { value: t[0] }, t[0] + ' · ' + t[1])),
    );
    s.value = MON.c;
    return s;
  },
  pinta() {
    document.querySelectorAll('.monS').forEach((s) => ((s as any).value = MON.c));
  },
  pon(c, id) {
    MON.el = c === MON.L[IDM.casa || IDM.l] ? null : c;
    store.set('moneda', MON.el);
    const y = scrollY;
    POR.lv = null;
    renderAll();
    renderCostos();
    go(S.tab, true);
    MON.pinta();
    scrollTo({ top: y, behavior: 'instant' });
    const s = $(id);
    if (s) s.focus({ preventScroll: true });
  },
  /* campo del tipo de cambio cuando no se muestran pesos chilenos */
  campo(f) {
    const c = MON.c;
    return c === 'USD'
      ? null
      : f('cCam', c + ' por 1 USD', MON.f, (v) => {
          MON.cam[c] = v;
          store.set('cambio', MON.cam);
        });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMON() {
  if (MON.el && !MON.T.some((t) => t[0] === MON.el)) MON.el = null;
}

/* ciudad desde donde se miden los vuelos y las distancias, según el idioma */
export const ORI = {
  es: ['CL', -33.45, -70.67, 'Santiago'],
  en: ['GB', 51.51, -0.13, 'London'],
  zh: ['CN', 39.9, 116.4, 'Beijing'],
  ja: ['JP', 35.68, 139.69, 'Tokyo'],
  ko: ['KR', 37.57, 126.98, 'Seoul'],
  tw: ['TW', 25.03, 121.56, 'Taipei'],
  hk: ['HK', 22.3, 114.17, 'Hong Kong'],
};

export const oriPon = (l) => {
  const o = ORI[l];
  SCL[0] = o[1];
  SCL[1] = o[2];
  SCL.c = o[0];
  SCL.n = o[3];
};

export const clpK = (u, fx) => (MON.c !== 'CLP' ? clp(u) : '$' + Math.round(u * fx).toLocaleString(IDM.loc));

/* ===== globo: esfera en canvas para Mundo, el vuelo desde Santiago y Mi viaje ===== */
export const SCL: any = [];

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSCL() {
  oriPon(IDM.pide);
}

/* montos chicos: tres cifras que se noten */
export const HER_num = (v) => new Intl.NumberFormat(IDM.loc, { maximumSignificantDigits: 3 }).format(v);
