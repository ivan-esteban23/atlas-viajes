import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { h } from '../nucleo/dom';
import { SAL } from './cuenta-regresiva';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- racha de días consecutivos de viaje, usando el diario existente --- */
export const RAC = {
  abre() {
    const E = HER.lee('diario'),
      D_ = [...new Set(E.map((e) => e.f))].sort(),
      box = h('div', { class: 'dzc' });
    let ra = 0,
      u = 0;
    D_.forEach((f, i) => {
      u = i && SAL.dif(D_[i - 1], f) === 1 ? u + 1 : 1;
      ra = Math.max(ra, u);
    });
    const hoy = HER.iso(new Date()),
      activa = D_.length && SAL.dif(D_[D_.length - 1], hoy) <= 1;
    box.replaceChildren(
      h(
        'div',
        { class: 'dyu2' },
        h('b', { 'data-nt': true }, String(ra)),
        h('span', null, ra === 1 ? ' día' : ' días'),
      ),
      h(
        'p',
        { class: 'm' },
        activa
          ? '¡Sigue así! Escribe algo en tu diario cada día que viajes.'
          : 'Tu racha más larga hasta ahora. Anota tu diario para mantenerla.',
      ),
    );
    if (ra >= 3 && !MOV.quieto()) ANI.fiesta(box, 14);
    DZ.dia(
      'Racha de días de viaje',
      h('p', { class: 'm' }, 'Cuántos días seguidos llevas anotando tu diario de viaje.'),
      box,
    );
  },
};
