import { MAN } from '../datos/paises';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { DIA } from './diario';
import { DZ } from './ventana';

/* --- cuántos de los 152 destinos del Atlas ya visitaste, con barra de progreso (distinto de Logros, que son medallas) --- */
export const PRG = {
  abre() {
    const V = DIA.vis(),
      total = MAN.length,
      n = V.size,
      pc = Math.round((n / total) * 100),
      box = h('div', { class: 'dzc' }),
      barra = h('div', { class: 'dypb' }, h('i', { style: 'width:' + pc + '%' })),
      falt = MAN.filter((m) => !V.has(m.code))
        .sort((a, b) => IDM.nom(a.code).localeCompare(IDM.nom(b.code), IDM.loc))
        .slice(0, 12)
        .map((m) => IDM.nom(m.code))
        .join(', ');
    box.replaceChildren(
      barra,
      h('p', { class: 'm' }, n + IDM.t(' de ') + total + IDM.t(' destinos visitados') + ' (' + pc + '%)'),
    );
    DZ.dia(
      'Cuántos destinos me faltan',
      h(
        'p',
        { class: 'm' },
        'Tu progreso por los 152 destinos del Atlas, según lo que marcaste visitado en el diario.',
      ),
      box,
      falt ? h('p', { class: 'nota2' }, IDM.t('Algunos que te faltan: ') + falt + (total - n > 12 ? '…' : '.')) : null,
    );
  },
};
