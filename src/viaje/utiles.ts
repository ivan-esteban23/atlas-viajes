import { MAN } from '../datos/paises';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { CIE } from './avisos-cerrado';
import { HER } from './herramientas';
import { VJ } from './preparar';

/* ===== funciones de la tarde del 26-12: hoy, cerca de ti, armar el viaje, varios viajes, feriados, ahorro, herramientas, practicar frases, juego y postales =====
   Lo que escribe la persona queda solo en su navegador y va en el respaldo. La ubicación no se guarda ni se envía. */
export const mas1 = (f, n) => {
  const d = HER.fecha(f);
  return HER.iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
};

export const paises = (q, v, l, f) => {
  const s = h(
    'select',
    { 'aria-label': l, on: { change: (e) => f(e.target.value) } },
    ...(q.C.length
      ? [h('optgroup', { label: 'Tu plan' }, ...q.C.map((c) => h('option', { value: c, 'data-nt': true }, IDM.nom(c))))]
      : []),
    h(
      'optgroup',
      { label: 'Todos los países' },
      ...MAN.filter((m) => !q.C.includes(m.code))
        .sort((x, y) => IDM.ord(x, y))
        .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
    ),
  );
  s.value = v;
  return s;
};

/* se fija al arrancar, antes de que otros módulos envuelvan HER.graba */
export let GRB: any;

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarGRB() {
  GRB = HER.graba.bind(HER);
  VJ.propias.push('atlas-cerrado');
  CIE.arma();
}
