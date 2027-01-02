import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, planCodes } from '../nucleo/plan';
import { SAL } from './cuenta-regresiva';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- cuenta regresiva simple hasta el día de partida, sin repetir 'Día del vuelo' --- */
export const CTR = {
  abre() {
    const ini = PLAN.ini,
      box = h('div', { class: 'dzc' }),
      es = h('p', { class: 'm', role: 'status' });
    const pin = () => {
      if (!HER.esF(ini)) {
        es.textContent = 'Pon la fecha de partida en Plan para ver la cuenta regresiva.';
        box.replaceChildren();
        return;
      }
      const hoy = HER.iso(new Date()),
        d = SAL.dif(hoy, ini);
      if (d < 0) {
        es.textContent = 'Tu viaje ya empezó. ¡Buen viaje!';
        box.replaceChildren();
        return;
      }
      if (d === 0) {
        es.textContent = '¡Hoy es el día!';
        box.replaceChildren();
        return;
      }
      const n = h('b', { 'data-nt': true }, String(d)),
        u = h('span', null, d === 1 ? ' día' : ' días');
      box.replaceChildren(h('div', { class: 'dyu2' }, n, u));
      es.textContent = IDM.t('Para partir a ') + IDM.nom(planCodes()[0] || S.c) + '.';
    };
    DZ.dia(
      'Cuenta regresiva del viaje',
      h('p', { class: 'm' }, 'Cuánto falta para la fecha de partida que anotaste en Plan.'),
      h('div', { class: 'dzc' }, box, es),
    );
    pin();
  },
};
