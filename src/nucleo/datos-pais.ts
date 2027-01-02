import { MVZ } from '../animaciones/pagina-tres';
import { POR } from '../animaciones/portada-pais';
import { MAN } from '../datos/paises';
import { GLO } from '../mapas/globo';
import { buildMapBase, fitMap, initMap } from '../mapas/mapa-pais';
import { VUE } from '../mapas/vuelo';
import { store } from './almacen';
import { toast } from './aviso';
import { $, h } from './dom';
import { CACHE, D, PL, S, byId, ponerById, ponerD, ponerK, ponerPL } from './estado';
import { IDM } from './idiomas';
import { MON, oriPon } from './moneda';
import { buildNav, go, renderAll } from './navegacion';
import { renderCostos } from '../pantallas/costos';
import { closeSheet, openSheet } from '../pantallas/ficha';
import { RK, RKT } from '../pantallas/rankings';

export async function load(c) {
  await getData(c);
  S.c = c;
  IDM.aviso(c);
  store.set('country', c);
  ponerD(CACHE[c]);
  ponerPL(D.places);
  ponerById(Object.fromEntries(PL.map((p) => [p.id, p])));
  S.dTipo = D.meta.dorm[0][0];
  S.cLv = null;
  S.favs = new Set(store.get('favs-' + c, []));
  S.grupo = '';
  S.est = '';
  S.q = '';
  S.cost.dias = D.itin.length;
  ponerK(Math.cos((D.meta.lat0 * Math.PI) / 180));
}

export const ph = (p) => {
  const f = p.photo && D.photos[p.photo];
  return f && f.f ? f : null;
};

/* hoteles y restaurantes cercanos: distancia en línea recta hasta su ciudad (data/N.json) */
export let NEAR = null;

export const nLoad: any = () =>
  nLoad.p ||
  (nLoad.p = fetch('data/N.json')
    .then((r) => {
      if (!r.ok) throw 0;
      return r.json();
    })
    .then((j) => (NEAR = j))
    .catch(() => {
      delete nLoad.p;
    }));

export const kmd = (a, b) => {
  const r = Math.PI / 180,
    x =
      Math.sin(((b[0] - a[0]) * r) / 2) ** 2 +
      Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, x)));
};

export function cerca(p, arr) {
  const N = (NEAR || {})[S.c] || {};
  return arr
    .map((a) => {
      const c = N[a.z];
      return c ? { a, c: c[0], d: kmd([p.lat, p.lng], [c[1], c[2]]) } : null;
    })
    .filter(Boolean)
    .sort((x, y) => x.d - y.d);
}

export let COORDS = null,
  IDX = null,
  GLL = null;

export function fixData(d, c) {
  const o = COORDS && COORDS[c];
  if (!o || d._fx === COORDS) return;
  d.places.forEach((p) => {
    const v = o[p.id];
    if (v && v.length >= 2) {
      p.lat = +v[0];
      p.lng = +v[1];
      p.approx = v[2] === 1;
    }
  });
  d._fx = COORDS;
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarFixData() {
  fetch('data/COORDS.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (j) {
        COORDS = j;
        Object.keys(CACHE).forEach((c) => fixData(CACHE[c], c));
      }
    })
    .catch(() => {});
}

export let getData = async function (c) {
  const q = IDM.pais(c);
  if (!CACHE[c]) {
    const r = await fetch('data/' + c + '.json');
    if (!r.ok) throw new Error('sin datos');
    CACHE[c] = await r.json();
  }
  await q;
  fixData(CACHE[c], c);
  return CACHE[c];
};

export async function openCountry(c, tab?) {
  if (c !== S.c) await setCountry(c);
  go(tab || 'explorar');
}

export async function openPlace(c, id) {
  await openCountry(c, 'explorar');
  if (byId[id]) openSheet(id);
}

export async function getG() {
  try {
    if (GLL === null) {
      const r = await fetch('data/G.json');
      GLL = r.ok ? await r.json() : {};
    }
  } catch (e) {
    GLL = {};
  }
  return GLL.paises || GLL;
}

export async function setCountry(c) {
  $('cSel').disabled = true;
  toast('Cargando ' + (MAN.find((m) => m.code === c) || {}).name + '…');
  try {
    await load(c);
  } catch (e) {
    toast('No se pudo cargar. Revisa tu conexión.');
    $('cSel').value = S.c;
    $('cSel').disabled = false;
    return;
  }
  closeSheet();
  $('q').value = '';
  buildMapBase();
  renderAll();
  renderCostos();
  document.title = IDM.titulo(S.c);
  go(S.tab, true);
  fitMap();
  $('cSel').disabled = false;
  MVZ.avionCruza();
  MVZ.ondas(c);
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSetCountry() {
  $('cSel').onchange = (e) => setCountry(e.target.value);
  IDM.alCambiar = () => {
    oriPon(IDM.casa || IDM.l);
    MON.pinta();
    closeSheet();
    buildNav();
    POR.lv = null;
    renderAll();
    renderCostos();
    go(S.tab, true);
    document.title = IDM.titulo(S.c);
    if (GLO.G) GLO.G.pide();
    if (VUE.e && S.tab === 'explorar') VUE.entra();
  };
  (async () => {
    await IDM.inicia(MAN);
    oriPon(IDM.casa || IDM.l);
    MON.pinta();
    if (!MAN.some((m) => m.code === S.c)) S.c = 'JP';
    try {
      await load(S.c).catch(async (e) => {
        const o = store.get('offline', null);
        if (!o || !o.codes.length) throw e;
        await load(o.codes[0]);
        toast('Sin conexión: se abrió ' + D.meta.name);
      });
    } catch (e) {
      document.querySelector('main').prepend(h('div', { class: 'empty' }, 'No se pudieron cargar los datos del país.'));
      return;
    }
    buildNav();
    initMap();
    buildMapBase();
    renderAll();
    renderCostos();
    document.title = IDM.titulo(S.c);
    {
      const a = location.hash.slice(1).split('/');
      if (a[0] === 'rankings' && RKT.some((x) => x[0] === a[1])) RK.t = a[1];
      /* sin dirección ni país elegido se abre la portada; con enlace a un país o sección, ahí */
      go(a[0] || (new URLSearchParams(location.search).get('c') ? 'explorar' : 'inicio'), true);
    }
  })();
}

export const ponerIDX = (v) => (IDX = v);

export const ponerGetData = (v) => (getData = v);
