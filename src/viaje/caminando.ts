import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- estima minutos caminando entre dos distancias dadas, sencillo y sin internet --- */
export const CMN = {
  abre() {
    const n = h('input', { type: 'number', inputmode: 'decimal', min: '1', max: '20000' }),
      es = h('p', { class: 'm', role: 'status' });
    const calc = () => {
      const v = +n.value;
      if (!(v > 0)) {
        es.textContent = IDM.t('Escribe la distancia en metros.');
        return;
      }
      const min = Math.round(v / 80);
      es.textContent =
        IDM.t('A paso normal, son unos ') +
        min +
        (min === 1 ? IDM.t(' minuto caminando.') : IDM.t(' minutos caminando.'));
    };
    DZ.dia(
      '¿Cuánto me demoro caminando?',
      h(
        'p',
        { class: 'm' },
        'Escribe la distancia en metros (una cuadra típica son unos 100 m) y estima el tiempo a pie.',
      ),
      h(
        'div',
        null,
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'Distancia en metros', n),
          HER.btn('Calcular', calc),
        ),
        es,
      ),
    );
  },
};
