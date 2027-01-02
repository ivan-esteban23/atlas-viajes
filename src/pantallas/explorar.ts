import { drawPins, fitMap } from '../mapas/mapa-pais';
import { $ } from '../nucleo/dom';
import { PL, S, SN } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { actualiza } from '../nucleo/vista';

/* filtros */
export const GRUPOS_ALL = ['Lugares', 'Hidden gems', 'Islas', 'Montañas', 'Termas', 'Castillos', 'Música'];

export const ponGrupo = (g) => {
  S.grupo = g;
  renderExplore();
};

export const ponEstacion = (k) => {
  if (k) S.estT = '';
  S.est = k;
  renderExplore();
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarBuildFilters() {
  $('q').addEventListener('input', (e) => {
    S.q = e.target.value;
    renderExplore();
  });
  document.querySelectorAll('#vt .chip').forEach(
    (b) =>
      ((b as any).onclick = () => {
        S.vista = (b as any).dataset.v;
        $('split').dataset.v = S.vista;
        document.querySelectorAll('#vt .chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        setTimeout(fitMap, 50);
      }),
  );
}

export const filtered = () => {
  const q = norm(S.q);
  return PL.filter(
    (p) =>
      (!S.grupo || p.g === S.grupo) &&
      (!S.est || (p.est[S.est] || 0) >= (S.estT === S.est ? 3 : 2)) &&
      (!q ||
        norm(
          [p.n, p.city, p.cat, p.note, p.g, IDM.t(p.cat), IDM.t(p.g), IDM.x(p.n), IDM.x(p.city), IDM.x(p.note)].join(
            ' ',
          ),
        ).includes(q)),
  );
};

/* lo que muestra la lista: lo pinta componentes/Explorar.tsx */
export let visibles = [];

export let renderExplore = function () {
  visibles = filtered();
  actualiza('explorar');
  drawPins(visibles);
  $('hero').style.display = S.tab === 'explorar' && !S.q && !S.grupo && !S.est ? '' : 'none';
};

export const ponerRenderExplore = (v) => (renderExplore = v);
