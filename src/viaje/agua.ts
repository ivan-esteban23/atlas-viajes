import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- agua del día --- */
export const AGU = {
  lee() {
    const v = store.get('agua', null) || {},
      h0 = HER.iso(new Date()),
      n = (x, a, b, d) => (Number.isInteger(x) && x >= a && x <= b ? x : d);
    return { f: h0, n: v.f === h0 ? n(v.n, 0, 40, 0) : 0, m: n(v.m, 1, 20, 8) };
  },
  abre() {
    const V = AGU.lee(),
      ag = h('i'),
      bo = h('div', { class: 'dyw', 'aria-hidden': 'true' }, h('u'), ag, h('b', { 'data-nt': true })),
      es = h('p', { class: 'm', role: 'status' }),
      mt = h('b', { 'data-nt': true }),
      pin = () => {
        ag.style.height = Math.min(100, (V.n / V.m) * 100) + '%';
        bo.children[2].textContent = V.n + ' / ' + V.m;
        mt.textContent = ' ' + V.m + ' ';
        es.textContent = V.n >= V.m ? '¡Meta del día cumplida!' : 'Marca cada vaso que tomes.';
        me.disabled = !V.n;
        HER.graba('agua', V);
      },
      su = (x) => {
        const a = V.n;
        V.n = Math.max(0, Math.min(40, V.n + x));
        pin();
        if (x > 0 && a < V.m && V.n >= V.m) ANI.fiesta(bo);
        if (x > 0 && !MOV.quieto()) {
          const g = h('em');
          bo.append(g);
          g.animate(
            [
              { transform: 'translate(-50%,-30px) scale(.6)', opacity: 0 },
              { opacity: 1, offset: 0.2 },
              { transform: 'translate(-50%,120px) scale(1)', opacity: 1, offset: 0.85 },
              { transform: 'translate(-50%,140px) scale(1.6,.3)', opacity: 0 },
            ],
            { duration: 620, easing: 'cubic-bezier(.5,0,.9,.6)' },
          ).onfinish = () => g.remove();
          bo.animate([{ rotate: '0deg' }, { rotate: '3deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], {
            duration: 620,
            delay: 420,
          });
        }
      },
      me = HER.btn('Quitar uno', () => su(-1), 'ghost'),
      ca = (x) => {
        V.m = Math.max(1, Math.min(20, V.m + x));
        pin();
      };
    DZ.dia(
      'Agua del día',
      h('p', { class: 'm' }, 'Con calor o caminando mucho es fácil olvidarse de tomar agua.'),
      h(
        'div',
        { class: 'dzc' },
        bo,
        es,
        h(
          'div',
          { class: 'links', style: 'justify-content:center' },
          HER.btn('Tomé un vaso', () => su(1)),
          me,
        ),
      ),
      h(
        'div',
        { class: 'dym' },
        h('span', null, 'Tu meta, en vasos'),
        h(
          'div',
          { class: 'links' },
          h(
            'button',
            { type: 'button', class: 'btn ghost sm', 'aria-label': 'Menos', on: { click: () => ca(-1) } },
            '−',
          ),
          mt,
          h('button', { type: 'button', class: 'btn ghost sm', 'aria-label': 'Más', on: { click: () => ca(1) } }, '+'),
        ),
      ),
      h(
        'p',
        { class: 'nota2' },
        'La meta la eliges tú: lo que necesitas depende del calor, la actividad y tu salud. Se reinicia cada día.',
      ),
    );
    pin();
  },
};
