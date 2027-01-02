import { byCode } from '../datos/paises';
import { store } from './almacen';
import { $, root } from './dom';
import { S } from './estado';
import { renderAll } from './navegacion';
import { ic } from './piezas';
import { RSLUG } from '../pantallas/cuando';
import { renderFav } from '../pantallas/mi-viaje';
import { renderMundo } from '../pantallas/mundo';
import { RK } from '../pantallas/rankings';

export const RCOL = {
  asia: ['#b8321f', '#f07a5f'],
  europa: ['#2f4f8f', '#8fb0f0'],
  norteamerica: ['#3a6636', '#93c48a'],
  centroamerica: ['#7b3b86', '#d59be0'],
  caribe: ['#00705b', '#55ceb2'],
  sudamerica: ['#8e2f55', '#ef8fb3'],
  africa: ['#8c5006', '#e9a94f'],
  oceania: ['#0b6673', '#5cc7d3'],
  antartida: ['#46606e', '#a9c6d6'],
  atlas: ['#0066cc', '#4da3ff'],
};

export const contOf = (r) => (r === 'Medio Oriente' ? 'asia' : RSLUG(r));

export function setCol(k) {
  const c = RCOL[k] || RCOL.atlas;
  root.style.setProperty('--rl', c[0]);
  root.style.setProperty('--rd', c[1]);
}

/* las pestañas de un país llevan el color de su continente; las generales, el dorado del Atlas */
export let regCol = function () {
  const t = S.tab;
  setCol(
    t === 'rankings'
      ? RK.t === 'antartida'
        ? 'antartida'
        : 'atlas'
      : ['inicio', 'mundo', 'confirmar', 'viaje'].includes(t)
        ? 'atlas'
        : contOf((byCode[S.c] || {}).reg),
  );
};

export const RNOM = {
  asia: 'Asia',
  europa: 'Europa',
  norteamerica: 'Norteamérica',
  oceania: 'Oceanía',
  africa: 'África',
  centroamerica: 'Centroamérica',
  caribe: 'Caribe',
  sudamerica: 'Sudamérica',
};

/* modo */
export function setModo(m) {
  const b = $('modo');
  b.replaceChildren(ic(m === 'claro' ? 'sol' : 'luna'));
  if (m === 'claro') root.dataset.modo = 'claro';
  else delete root.dataset.modo;
  b.setAttribute('aria-pressed', m === 'claro' ? 'false' : 'true');
  store.set('modo', m);
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSetModo() {
  setModo(root.dataset.modo === 'claro' ? 'claro' : 'oscuro');
}

export let setLv = function (i) {
  S.lv = i;
  $('lvSel').value = i;
  store.set('lv', i);
  S.cLv = null;
  renderAll();
  if (S.tab === 'viaje') renderFav();
  if (S.tab === 'mundo') renderMundo();
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarSetLv() {
  $('lvSel').onchange = (e) => setLv(+e.target.value);
}

export const ponerRegCol = (v) => (regCol = v);

export const ponerSetLv = (v) => (setLv = v);
