import { POR } from '../animaciones/portada-pais';
import { MAN } from '../datos/paises';
import { fitMap } from '../mapas/mapa-pais';
import { regCol } from './apariencia';
import { setCountry } from './datos-pais';
import { $ } from './dom';
import { D, S } from './estado';
import { IDM } from './idiomas';
import { actualiza } from './vista';
import { renderBanda } from '../pantallas/banda';
import { gp, gpClose } from '../pantallas/buscador';
import { renderComer } from '../pantallas/comer';
import { cfBadge, renderConf } from '../pantallas/confirmar';
import { calcCostos } from '../pantallas/costos';
import { renderCuando } from '../pantallas/cuando';
import { renderDormir } from '../pantallas/dormir';
import { renderExplore } from '../pantallas/explorar';
import { closeSheet } from '../pantallas/ficha';
import { renderFav } from '../pantallas/mi-viaje';
import { renderMundo } from '../pantallas/mundo';
import { renderHero } from '../pantallas/portada';
import { RK, RKT, rkOpen } from '../pantallas/rankings';
import { renderRuta } from '../pantallas/ruta';

/* nav */
export const TABS = [
  ['inicio', 'Inicio', '⌂'],
  ['mundo', 'Mundo', '◍'],
  ['explorar', 'Explorar', '◎'],
  ['ruta', 'Ruta', '↝'],
  ['comer', 'Comer', '✦'],
  ['dormir', 'Dormir', '☾'],
  ['cuando', 'Cuándo', '☼'],
  ['costos', 'Costos', '¥'],
  ['confirmar', 'Por confirmar', '⚠'],
  ['rankings', 'Rankings', '♛'],
  ['viaje', 'Mi viaje', '★'],
];

/* navegación: en el celular, cuatro pestañas y «Más» */
export const BAR = ['inicio', 'explorar', 'ruta', 'viaje'];

/* las pinta componentes/Navegacion.tsx; go() marca la que está abierta */
export function buildNav() {
  actualiza('navegacion');
}

export let masOpen = function () {
  $('mas').hidden = false;
  $('masB').setAttribute('aria-expanded', 'true');
};

export let masClose = function () {
  $('mas').hidden = true;
  const b = $('masB');
  b && b.setAttribute('aria-expanded', 'false');
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMasClose() {
  addEventListener('click', (e) => {
    if (!$('mas').hidden && !(e.target as any).closest('#mas,#masB')) masClose();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') masClose();
  });
}

export let go = function (k, noScroll?) {
  if (!TABS.some((t) => t[0] === k)) k = 'inicio';
  S.tab = k;
  regCol();
  document.querySelectorAll('.sec').forEach((s) => s.classList.toggle('on', s.id === 's-' + k));
  document
    .querySelectorAll('[data-k]')
    .forEach((b) => b.setAttribute('aria-current', String((b as any).dataset.k === k)));
  const mb = $('masB');
  if (mb) mb.setAttribute('aria-current', !BAR.includes(k));
  const nb = $('nav').querySelector('[aria-current=true]');
  if (nb && nb.offsetParent) {
    const n = $('nav');
    n.scrollLeft = nb.offsetLeft - n.offsetLeft - n.clientWidth / 2 + nb.offsetWidth / 2;
  }
  $('hero').style.display = k === 'explorar' && !S.q && !S.grupo && !S.est ? '' : 'none';
  renderBanda();
  navega();
  if (k === 'explorar') {
    setTimeout(fitMap, 60);
  }
  const pais = ['explorar', 'ruta', 'comer', 'dormir', 'cuando', 'costos'].includes(k);
  $('alertBox').style.display = pais ? '' : 'none';
  if (k === 'rankings') rkOpen();
  if (k === 'viaje') renderFav();
  if (k === 'mundo') renderMundo();
  if (k === 'confirmar') renderConf();
  if (!noScroll) scrollTo({ top: 0 });
};

/* dirección y botón Atrás: cada país y pestaña tiene su enlace; Atrás cierra la ficha o el buscador antes de salir */
export const WEB = (() => {
    try {
      return self === top;
    } catch (e) {
      return false;
    }
  })(),
  NAV = { t: 0, rst: false };

export const enLista = () => !!S.todo && S.tab === 'explorar',
  capa = () => $('sheet').classList.contains('on') || !$('gp').hidden || enLista();

export function navega() {
  const st = { c: S.c, k: S.tab, r: S.tab === 'rankings' ? RK.t : '' },
    hs = '#' + st.k + (st.r ? '/' + st.r : '');
  if (NAV.rst) return;
  try {
    if (!WEB) {
      history.replaceState(null, '', hs);
      return;
    }
    const u = new URL(location.href),
      a = history.state,
      igual = a && a.c === st.c && a.k === st.k && a.r === st.r && !a.capa;
    u.searchParams.set('c', st.c);
    IDM.l === 'es' || IDM.auto ? u.searchParams.delete('l') : u.searchParams.set('l', IDM.l);
    u.hash = hs;
    if (!a || a.capa || igual || performance.now() - NAV.t < 200) history.replaceState(st, '', u);
    else history.pushState(st, '', u);
    if (!igual) NAV.t = performance.now();
  } catch (e) {}
}

export async function restaura(c, k, r) {
  if (!MAN.some((m) => m.code === c)) c = S.c;
  if (k === 'rankings' && RKT.some((x) => x[0] === r) && r !== RK.t) {
    RK.t = r;
    RK.s = null;
    RK.r = RK.e = RK.q = RK.m = '';
    RK.g = false;
  } else if (c === S.c && k === S.tab) return;
  NAV.rst = true;
  try {
    if (c !== S.c) {
      await setCountry(c);
      $('cSel').value = S.c;
    }
    go(k);
  } finally {
    NAV.rst = false;
  }
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRestaura() {
  addEventListener('popstate', (e) => {
    const s = e.state,
      ab = $('sheet').classList.contains('on') || !gp.hidden;
    if ($('sheet').classList.contains('on')) closeSheet();
    if (!gp.hidden) gpClose();
    if (!ab && enLista() && s && s.k === 'explorar' && s.c === S.c && !s.capa) POR.ver(false);
    if (s && s.k) restaura(s.c, s.k, s.r);
  });
  addEventListener('hashchange', () => {
    if (history.state) return;
    const a = location.hash.slice(1).split('/');
    restaura(new URLSearchParams(location.search).get('c') || S.c, a[0] || 'explorar', a[1]);
  });
  if (WEB) {
    const ob = new MutationObserver(() => {
      const s = history.state;
      if (!s) return;
      try {
        if (capa() && !s.capa) history.pushState({ ...s, capa: 1 }, '', location.href);
        else if (!capa() && s.capa) history.back();
      } catch (e) {}
    });
    ob.observe($('sheet'), { attributes: true, attributeFilter: ['class'] });
    ob.observe($('gp'), { attributes: true, attributeFilter: ['hidden'] });
    ob.observe($('historia'), { attributes: true, attributeFilter: ['hidden'] });
  }
}

/* mi viaje */
export let renderAll = function () {
  renderBanda();
  $('cBtxt').textContent = D.meta.name;
  cfBadge();
  renderHero();
  renderExplore();
  renderRuta();
  renderComer();
  renderDormir();
  renderCuando();
  calcCostos();
  $('lvSel').value = S.lv;
};

export const ponerMasOpen = (v) => (masOpen = v);

export const ponerMasClose = (v) => (masClose = v);

export const ponerGo = (v) => (go = v);

export const ponerRenderAll = (v) => (renderAll = v);
