import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { JUE } from './juegos';
import { DZ } from './ventana';

/* --- repartir a un grupo al azar: piezas, equipos o turnos --- */
export const REP = {
  k: 'pz',
  abre() {
    const G0 = store.get('grupo', null),
      ta = h('textarea', { rows: '5', maxlength: '900', placeholder: 'Un nombre por línea' }),
      n = h('input', { type: 'number', inputmode: 'numeric', min: '2', max: '10', value: '2' }),
      out = h('div', { class: 'dzg', 'aria-live': 'polite' }),
      la = h('span', null, 'Personas por habitación'),
      ca = h('label', { class: 'field' }, la, n);
    if (Array.isArray(G0))
      ta.value = G0.filter((x) => typeof x === 'string')
        .slice(0, 20)
        .join('\n');
    const modo = (k) => {
        REP.k = k;
        ca.hidden = k === 'tu';
        la.textContent = k === 'eq' ? 'Cuántos equipos' : 'Personas por habitación';
        out.replaceChildren();
      },
      va = () => {
        const L = DZ.lineas(ta, 20),
          x = Math.max(REP.k === 'eq' ? 2 : 1, Math.min(10, Math.floor(+n.value) || 2));
        if (L.length < 2) {
          ta.focus();
          toast('Escribe al menos dos nombres');
          return;
        }
        HER.graba('grupo', L);
        const B = JUE.baraja(L),
          k = REP.k,
          G =
            k === 'tu'
              ? B.map((y) => [y])
              : Array.from({ length: k === 'eq' ? Math.min(x, L.length) : Math.ceil(L.length / x) }, () => []);
        if (k !== 'tu') B.forEach((y, i) => G[i % G.length].push(y));
        out.replaceChildren(
          ...G.map((g, i) =>
            h(
              'div',
              { class: 'dzh' },
              h(
                'small',
                null,
                h('span', null, k === 'tu' ? 'Turno' : k === 'eq' ? 'Grupo' : 'Habitación'),
                HER.nt('span', ' ' + (i + 1)),
              ),
              ...g.map((y) => HER.nt('b', y)),
            ),
          ),
        );
        if (!MOV.quieto())
          [...out.children].forEach((e, i) =>
            e.animate(
              [
                {
                  opacity: 0,
                  transform: `translate(${(i % 2 ? -1 : 1) * 40}px,-60px) rotate(${(i % 2 ? 1 : -1) * 14}deg) scale(.7)`,
                },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 520, delay: i * 110, easing: MOV.curva, fill: 'backwards' },
            ),
          );
      };
    DZ.dia(
      'Repartir al grupo',
      h(
        'p',
        { class: 'm' },
        'Quién duerme con quién, equipos para un juego o el orden de los turnos, al azar y sin discusiones.',
      ),
      DZ.gr(
        'Qué repartir',
        [
          ['pz', 'Habitaciones'],
          ['eq', 'Equipos'],
          ['tu', 'Turnos'],
        ],
        REP.k,
        modo,
      ),
      h(
        'div',
        { class: 'plf', style: 'margin-top:16px' },
        h('label', { class: 'field' }, 'Quiénes van', ta),
        ca,
        h('div', { class: 'links' }, HER.btn('Repartir', va)),
      ),
      out,
    );
    modo(REP.k);
  },
};
