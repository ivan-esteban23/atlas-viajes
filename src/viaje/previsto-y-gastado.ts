import { h } from '../nucleo/dom';
import { MON } from '../nucleo/moneda';
import { AHO } from './ahorro';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- compara lo previsto contra lo gastado, en una barra simple (no reemplaza Presupuesto) --- */
export const AVG = {
  async abre() {
    const V = HER.lee('gastos');
    let to = 0;
    try {
      to = V.pre ? GAS.val(V.pre) : AHO.plan(await HER.datos());
    } catch (e) {}
    const box = h('div', { class: 'dzc' }),
      es = h('p', { class: 'm', role: 'status' });
    DZ.dia(
      '¿Cuánto llevo gastado?',
      h('p', { class: 'm' }, 'El avance de tu gasto real contra lo previsto en Presupuesto.'),
      h('div', { class: 'dzc' }, box, es),
    );
    if (!(to > 0)) {
      es.textContent = 'Define un presupuesto total en la pestaña Presupuesto para ver el avance.';
      return;
    }
    const ga = GAS.suma(V.L),
      pc = Math.round((ga / to) * 100),
      barra = h('div', { class: 'dypb' }, h('i', { style: 'width:' + Math.min(100, pc) + '%' }));
    box.replaceChildren(
      barra,
      h('p', { class: 'm' }, HER.nt('b', pc + ' '), h('span', null, '% de tu presupuesto usado')),
      h('div', { class: 'dzr' }, DZ.fila('Gastado', GAS.plata(ga, MON.c)), DZ.fila('Previsto', GAS.plata(to, MON.c))),
    );
    es.textContent =
      ga > to
        ? 'Pasaste lo previsto.'
        : ga === to
          ? 'Llegaste al tope previsto.'
          : 'Todavía estás dentro de lo previsto.';
  },
};
