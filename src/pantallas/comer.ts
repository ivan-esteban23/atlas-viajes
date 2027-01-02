import { S } from '../nucleo/estado';
import { actualiza } from '../nucleo/vista';

/* la pinta componentes/Comer.tsx; sin nivel elegido aquí, parte con el del presupuesto */
export let renderComer = function () {
  if (S.cLv == null) S.cLv = S.lv;
  actualiza('comer');
};

export const ponerRenderComer = (v) => (renderComer = v);
