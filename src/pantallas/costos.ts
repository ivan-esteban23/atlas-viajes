import { CTA } from '../animaciones/contador';
import { $ } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { actualiza } from '../nucleo/vista';
import { renderBanda } from './banda';

/* costos: lo pinta componentes/Costos.tsx */
export function renderCostos() {
  actualiza('costos-formulario');
  calcCostos();
}

/* personas, total del nivel elegido y total de cada nivel: a = gasto diario, b = vuelos, i = imprevistos, t = total */
type Cuenta = { a: number; b: number; i: number; t: number };
export let cuentas: null | { p: number; x: Cuenta; niveles: Cuenta[] } = null;

export let calcCostos = function () {
  const c = S.cost,
    p = Math.max(1, c.pers),
    q = (l: number): Cuenta => {
      const per = D.dia[l] + (p === 1 ? D.solo[l] : 0),
        a = per * c.dias * p,
        b = c.vuelo * p,
        i = ((a + b) * c.imp) / 100;
      return { a, b, i, t: a + b + i };
    };
  cuentas = { p, x: q(S.lv), niveles: [0, 1, 2].map(q) };
  CTA('costos', $('cTot'), cuentas.x.t);
  actualiza('costos');
  if (S.tab === 'costos') renderBanda();
};

export const ponerCalcCostos = (v) => (calcCostos = v);
