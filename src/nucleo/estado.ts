import { refreshPins } from '../mapas/mapa-pais';
import { store } from './almacen';

export const CACHE = {};

export let D, PL, byId;

export const S: any = {
  lv: store.get('lv', 1),
  favs: new Set(),
  grupo: '',
  est: '',
  q: '',
  vista: 'lista',
  tab: 'explorar',
  dTipo: null,
  cLv: null,
  c: new URLSearchParams(location.search).get('c') || store.get('country', 'JP'),
  rates: Object.assign(
    {
      KYD: 1233.85,
      SZL: 57.28,
      MZN: 16.05,
      HKD: 129.98,
      MOP: 126.19,
      KZT: 2.2404,
      KGS: 11.649,
      TJS: 110.56,
      AZN: 599.3,
      MDL: 54.4,
      USD: 1014.28,
      JPY: 6.27,
      CNY: 151.1,
      KRW: 0.76,
      SGD: 780.42,
      CAD: 699.85,
      MXN: 50.3,
      AUD: 652.97,
      NZD: 540.62,
      FJD: 445.4,
      XPF: 9.0,
      WST: 365,
      VUV: 8.44,
      MAD: 97.02,
      EGP: 18.63,
      KES: 7.71,
      TZS: 0.363,
      ZAR: 56.35,
      NAD: 56.35,
      BWP: 69.87,
      MUR: 21.18,
      TOP: 421,
      PGK: 245,
      SBD: 121,
      UGX: 0.2195,
      RWF: 0.6446,
      ZMW: 54.9,
      TND: 312.1,
      SCR: 68.9,
      MGA: 0.2056,
      CVE: 9.39,
      GTQ: 131.22,
      BZD: 507.14,
      HNL: 37.37,
      NIO: 27.31,
      CRC: 2.267,
      DOP: 16.38,
      JMD: 6.341,
      XCD: 375.66,
      BBD: 507.14,
      BSD: 1014.28,
      AWG: 566.64,
      XCG: 563.31,
      ARS: 0.6171,
      BOB: 85.44,
      PEN: 289.01,
      COP: 0.2934,
      BRL: 176.71,
      UYU: 24.15,
      PYG: 0.1606,
      EUR: 1074.46,
      CHF: 1161.12,
      NOK: 101.12,
      DKK: 143.64,
      SEK: 95.45,
      ISK: 7.9,
      GBP: 1284.04,
      PLN: 242.23,
      RON: 200.79,
      TRY: 19.53,
      RUB: 12.16,
      HUF: 2.93,
      ALL: 12.1,
      GEL: 392.5,
      THB: 29.48,
      PHP: 15.63,
      IDR: 0.0546,
      VND: 0.0384,
      MNT: 0.2806,
      UZS: 0.08445,
      JOD: 1430.6,
      OMR: 2638,
      AED: 276.2,
      LKR: 3.044,
      MVR: 65.65,
      MYR: 242.9,
      KHR: 0.2486,
      LAK: 0.04516,
      TWD: 30.64,
      INR: 10.93,
      NPR: 6.83,
      BTN: 10.93,
      CZK: 44.4,
      RSD: 9.188,
      BAM: 549.37,
      MKD: 17.59,
      AMD: 2.84,
    },
    store.get('rates', {}),
  ),
  cost: store.get('cost', { dias: 12, pers: 2, vuelo: 1500, imp: 10 }),
};

export const LVN = ['Low', 'Mid', 'Luxury'];

export const SN = { P: 'Primavera', V: 'Verano', O: 'Otoño', I: 'Invierno' };

export let K = 1;

export const PX = (p) => p.lng * K,
  PY = (p) => -p.lat;

export let VB = { x: 122 * K, y: -46, w: 24 * K, h: 22 },
  cur = [],
  selId = null;

export let dragMoved = false;

export const drag_moved = () => dragMoved;

/* cambia los guardados de un país en la memoria y en el navegador */
export const ponFavs = (c, a) => {
  store.set('favs-' + c, a);
  if (c === S.c) {
    S.favs = new Set(a);
    refreshPins();
  }
};

export const ponerD = (v) => (D = v);

export const ponerPL = (v) => (PL = v);

export const ponerById = (v) => (byId = v);

export const ponerK = (v) => (K = v);

export const ponerCur = (v) => (cur = v);

export const ponerSelId = (v) => (selId = v);
