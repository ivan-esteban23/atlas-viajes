import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- votación del grupo: cada persona vota en secreto en el mismo teléfono --- */
export const VOT = {
  v: null,
  abre() {
    const c = h('div'),
      lim = () => {
        VOT.v = null;
        pin();
      },
      entra = (...e) => {
        c.replaceChildren(...e.filter(Boolean));
        if (!MOV.quieto())
          c.animate(
            [
              { opacity: 0, transform: 'translateX(36px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 320, easing: MOV.curva },
          );
      },
      pin = () => {
        const V = VOT.v;
        if (!V) {
          const ta = h('textarea', { rows: '4', maxlength: '400', placeholder: 'Una opción por línea' }),
            n = h('input', {
              type: 'number',
              inputmode: 'numeric',
              min: '2',
              max: '30',
              value: String(Math.max(2, PLAN.pers || 2)),
            });
          entra(
            h(
              'form',
              {
                class: 'plf',
                on: {
                  submit: (e) => {
                    e.preventDefault();
                    const L = DZ.lineas(ta, 8),
                      k = Math.floor(+n.value);
                    if (L.length < 2) {
                      ta.focus();
                      toast('Escribe al menos dos opciones');
                      return;
                    }
                    if (!(k >= 2 && k <= 30)) {
                      n.focus();
                      toast('Pueden votar de 2 a 30 personas');
                      return;
                    }
                    VOT.v = { L, n: k, R: L.map(() => 0), i: 0, p: 1 };
                    pin();
                  },
                },
              },
              h('label', { class: 'field' }, 'Opciones, de 2 a 8', ta),
              h('label', { class: 'field' }, 'Cuántas personas votan', n),
              h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Empezar la votación')),
            ),
          );
          return;
        }
        if (V.i >= V.n) {
          const M = Math.max(...V.R),
            G = V.L.filter((_, i) => V.R[i] === M),
            O = V.L.map((t, i) => [t, V.R[i]]).sort((a, b) => b[1] - a[1]),
            b = O.map(([t, r]) =>
              h(
                'div',
                { class: 'dzv' + (r === M ? ' ga' : '') },
                HER.nt('span', t),
                h('div', null, h('i')),
                HER.nt('b', String(r)),
              ),
            );
          entra(
            h(
              'div',
              { class: 'dzc' },
              h('p', { class: 'm' }, G.length > 1 ? 'Hay empate entre' : 'Ganó'),
              HER.nt('b', G.join(' · ')),
            ),
            ...b,
            h(
              'div',
              { class: 'links' },
              G.length > 1
                ? HER.btn('Desempatar', () => {
                    VOT.v = { L: G, n: V.n, R: G.map(() => 0), i: 0, p: 1 };
                    pin();
                  })
                : null,
              HER.btn('Otra votación', lim, 'ghost'),
            ),
          );
          c.querySelector('.dzc b').className = 'dzt';
          b.forEach((e, i) => {
            const x = e.querySelector('i'),
              w = (O[i][1] / M) * 100 + '%';
            if (MOV.quieto()) x.style.width = w;
            else setTimeout(() => (x.style.width = w), 250 + i * 140);
          });
          if (G.length === 1) setTimeout(() => c.isConnected && ANI.fiesta(c, 40), 700);
          return;
        }
        if (V.p) {
          entra(
            h(
              'div',
              { class: 'dzc' },
              HER.nt('b', '📱'),
              h(
                'p',
                null,
                h('span', null, 'Pasa el teléfono a la persona'),
                HER.nt('span', ' ' + (V.i + 1) + ' / ' + V.n),
              ),
              HER.btn('Estoy listo para votar', () => {
                V.p = 0;
                pin();
              }),
            ),
          );
          c.querySelector('.dzc b').className = 'dzx';
          return;
        }
        entra(
          h('p', { class: 'm' }, 'Elige una. Nadie verá tu voto.'),
          h(
            'div',
            { class: 'dzy' },
            ...V.L.map((t, i) =>
              h(
                'button',
                {
                  type: 'button',
                  class: 'btn ghost',
                  'data-nt': true,
                  on: {
                    click: () => {
                      V.R[i]++;
                      V.i++;
                      V.p = 1;
                      pin();
                    },
                  },
                },
                t,
              ),
            ),
          ),
        );
      };
    DZ.dia(
      'Votación del grupo',
      h('p', { class: 'm' }, 'Cada persona vota en secreto en este teléfono y al final aparece el resultado.'),
      c,
    );
    pin();
  },
};
