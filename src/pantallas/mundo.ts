import { worldMap } from '../mapas/mapa-mundo';
import { $ } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { clp } from '../nucleo/moneda';
import { mini, miniL } from '../nucleo/piezas';
import { markSet } from '../nucleo/plan';
import { actualiza } from '../nucleo/vista';

/* mundo: lo pinta componentes/Mundo.tsx */
export let WIO = null;

/* foto y gasto por día de cada país de un continente, al acercarse a la pantalla */
const fotos = (es: IntersectionObserverEntry[]) =>
  es.forEach(async (e) => {
    if (!e.isIntersecting) return;
    WIO.unobserve(e.target);
    const j = await miniL((e.target as HTMLElement).dataset.r);
    e.target.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => {
      const x = j[b.dataset.c];
      if (x) {
        b.style.backgroundImage = `linear-gradient(#0000 38%,#000000d9),url("${x.f}")`;
        b.querySelector('small').textContent = clp(x.d[S.lv]) + ' al día';
      }
    });
  });

export let renderMundo = function () {
  const mk = markSet();
  if (!WMAIN) WMAIN = worldMap($('wm'), { mark: mk, onPick: showW });
  else WMAIN.set('mark', mk);
  if (WIO) WIO.disconnect();
  actualiza('mundo');
  WIO = new IntersectionObserver(fotos, { rootMargin: '500px' });
  document.querySelectorAll('#wList .cont').forEach((s) => WIO.observe(s));
};

/* país tocado en el mapa */
export let paisElegido = null;

export let showW = function (c) {
  paisElegido = c;
  actualiza('mundo-pais');
  mini(c, $('wInfo').querySelector('.wf'));
};

export let WMAIN = null;

export const ponerRenderMundo = (v) => (renderMundo = v);

export const ponerShowW = (v) => (showW = v);
