import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { h, sv } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { DY } from './ayudas-dia';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- la maleta de cabina, contra el límite de la aerolínea --- */
export const CBN = {
  abre() {
    const v = store.get('cabina', null) || {},
      ok = (x, d) =>
        Array.isArray(x) && x.length === 3 && x.every((n) => typeof n === 'number' && n > 0 && n < 400) ? x : d,
      L = ok(v.l, [55, 40, 20]),
      B = ok(v.b, [null, null, null]);
    let u = v.u === 'in' ? 'in' : 'cm';
    const l = L.map((x) => DY.num(x)),
      b = B.map((x) => DY.num(x)),
      ca = sv('svg', { viewBox: '0 0 260 200', 'aria-hidden': 'true', class: 'dyk' }),
      re = h('div', { 'aria-live': 'polite' }),
      cubo = (a, p, w, c) => {
        const k = 170 / Math.max(p, 1),
          W = w[1] * k * 0.9,
          H = w[0] * k,
          D = w[2] * k * 0.5,
          x = a - W / 2,
          y = 186 - H;
        return sv(
          'g',
          { class: c },
          sv('path', { d: `M${x} ${y}h${W}v${H}h${-W}z` }),
          sv('path', { d: `M${x} ${y}l${D} ${-D * 0.55}h${W}l${-D} ${D * 0.55}z` }),
          sv('path', { d: `M${x + W} ${y}l${D} ${-D * 0.55}v${H}l${-D} ${D * 0.55}z` }),
        );
      },
      pin: any = () => {
        const X = l.map((i) => GAS.num(i.value)),
          Y = b.map((i) => GAS.num(i.value));
        if (![...X, ...Y].every((n) => n > 0 && n < 400)) {
          ca.replaceChildren();
          ca.style.display = 'none';
          re.replaceChildren(h('p', { class: 'm' }, 'Escribe las tres medidas de tu maleta, con ruedas y manillas.'));
          return;
        }
        HER.graba('cabina', { l: X, b: Y, u });
        ca.style.display = '';
        const s = (a) => [...a].sort((p, q) => q - p),
          P = s(X),
          Q = s(Y),
          so = Q.map((q, i) => Math.round((q - P[i]) * 10) / 10),
          mal = so.map((d, i) => (d > 0 ? [i, d] : null)).filter(Boolean),
          M = Math.max(P[0], Q[0]) * 1.12 + Math.max(P[2], Q[2]) * 0.3,
          gb = cubo(118, M, Q, 'ma'),
          gl = cubo(118, M, P, 'li');
        ca.replaceChildren(gb, gl);
        if (!MOV.quieto() && pin.k !== Q.join() + P)
          gb.animate(
            [
              { transform: 'translateY(-90px)', opacity: 0 },
              { transform: 'translateY(5px)', opacity: 1, offset: 0.7 },
              { transform: 'none' },
            ],
            { duration: 620, easing: 'ease-in' },
          );
        pin.k = Q.join() + P;
        ca.classList.toggle('no', !!mal.length);
        re.replaceChildren(
          h(
            'div',
            { class: 'dzr' },
            h('h4', null, mal.length ? 'No cabe' : 'Sí cabe'),
            ...mal.map(([i, d]) =>
              DZ.fila(
                ['Sobra en el lado más largo', 'Sobra en el lado mediano', 'Sobra en el lado más corto'][i],
                d.toLocaleString(IDM.loc) + ' ' + (u === 'in' ? 'in' : 'cm'),
              ),
            ),
          ),
        );
      },
      cam = (n) => {
        if (n === u) return;
        const k = n === 'in' ? 1 / 2.54 : 2.54;
        [...l, ...b].forEach((i) => {
          const x = GAS.num(i.value);
          if (x > 0) i.value = String(Math.round(x * k * 10) / 10);
        });
        u = n;
        pin();
      },
      F = (t, A) =>
        h(
          'fieldset',
          { class: 'dyq' },
          h('legend', null, t),
          ...A.map((i, k) => h('label', { class: 'field' }, ['Alto', 'Ancho', 'Fondo'][k], i)),
        );
    [...l, ...b].forEach((i) => i.addEventListener('input', pin));
    DZ.dia(
      '¿Cabe en la cabina?',
      h('p', { class: 'm' }, 'Compara tu maleta de mano con el límite de tu aerolínea antes de salir.'),
      DZ.gr(
        'Unidad',
        [
          ['cm', 'Centímetros'],
          ['in', 'Pulgadas'],
        ],
        u,
        cam,
      ),
      F('Tu maleta', b),
      F('Límite de tu aerolínea', l),
      ca,
      re,
      h(
        'p',
        { class: 'nota2' },
        'El límite de partida es solo un ejemplo. Cada aerolínea pone el suyo y cambia con la tarifa: búscalo en su sitio. Mide con ruedas y manillas.',
      ),
    );
    pin();
  },
};
