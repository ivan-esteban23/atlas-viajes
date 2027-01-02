import { D, S } from '../nucleo/estado';
import { actualiza } from '../nucleo/vista';

/* dormir */
export const DO = { c: '', o: 'p' };

export function leerA(a) {
  const n = /nota (\d+(?:,\d+)?)/.exec(a.d),
    o = /\(([\d.]+) opini/.exec(a.d),
    e = /(\d)(?:[–-]\d)?★/.exec(a.d),
    t = a.d.split(/ de \d| ?\d★|,|;/)[0];
  return {
    n: n && n[1],
    o: o && o[1],
    e: e ? +e[1] : 0,
    t,
    x: n && /^[^,;]*,\s*nota [\d,]+ \([\d.]+ opini[oó]n(es)?\)\.?$/.test(a.d),
  };
}

/* la pinta componentes/Dormir.tsx; la ciudad elegida se olvida si no tiene alojamientos de este tipo y nivel */
export let renderDormir = function () {
  if (!D.aloj.some((a) => a.k === S.dTipo && a.lv === S.lv && a.z === DO.c)) DO.c = '';
  actualiza('dormir');
};

export const ponerRenderDormir = (v) => (renderDormir = v);
