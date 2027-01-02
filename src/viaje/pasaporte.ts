import { VID } from '../animaciones/escenas';
import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { h, sv } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HER } from './herramientas';

/* ===== pasaporte: un timbre por cada país visitado ===== */
export const PAS = {
  ya: null,
  /* nombres largos en dos líneas */
  dos(N) {
    const w = N.split(' ');
    if (w.length < 2 || IDM.largo(N) < 12) return [N];
    let k = 1,
      b = 99;
    for (let i = 1; i < w.length; i++) {
      const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length);
      if (d < b) {
        b = d;
        k = i;
      }
    }
    return [w.slice(0, k).join(' '), w.slice(k).join(' ')];
  },
  n: (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
  timbre(c, f) {
    const k = PAS.n(c + byCode[c].name),
      fo = k % 4,
      co = ['#c2410c', '#0f766e', '#1d4ed8', '#9d174d', '#15803d', '#6d28d9'][(k >>> 3) % 6],
      N = IDM.nom(c),
      l = IDM.largo(N),
      z = Math.min(17, 150 / Math.max(6, l)),
      g = ((k >>> 6) % 19) - 9,
      m =
        fo === 0
          ? [
              sv('circle', { cx: '70', cy: '70', r: '62' }),
              sv('circle', { cx: '70', cy: '70', r: '55', 'stroke-width': '1.2' }),
            ]
          : fo === 1
            ? [
                sv('rect', { x: '8', y: '24', width: '124', height: '92', rx: '12' }),
                sv('rect', { x: '14', y: '30', width: '112', height: '80', rx: '8', 'stroke-width': '1.2' }),
              ]
            : fo === 2
              ? [sv('path', { d: 'M70 6 130 38V102L70 134 10 102V38Z' })]
              : [
                  sv('ellipse', { cx: '70', cy: '70', rx: '64', ry: '48' }),
                  sv('ellipse', { cx: '70', cy: '70', rx: '57', ry: '41', 'stroke-width': '1.2' }),
                ],
      t = (y, s, x, w?) => {
        const e = sv('text', {
          x: '70',
          y: String(y),
          'text-anchor': 'middle',
          'font-size': String(s),
          'font-weight': w || '700',
          fill: 'currentColor',
          stroke: 'none',
        });
        e.textContent = x;
        return e;
      };
    return h(
      'div',
      { class: 'tim', 'data-c': c, 'data-nt': true, style: `--g:${g}deg;color:${co}`, title: N },
      sv(
        'svg',
        {
          viewBox: '0 0 140 140',
          role: 'img',
          'aria-label': N,
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '3',
        },
        ...m,
        t(52, 11, '✈ ' + c, '600'),
        ...PAS.dos(N).map((s, i, a) =>
          t(
            a.length > 1 ? 70 + i * 15 : 76,
            a.length > 1 ? Math.min(14.5, (128 / Math.max(6, IDM.largo(s))) * 1.05) : z,
            s,
          ),
        ),
        t(99, 10.5, f ? HER.largo(f, { month: 'short', year: 'numeric' }).replace('.', '') : '· · ·', '600'),
      ),
    );
  },
  pinta(C, L) {
    if (!C.length) return '';
    const X = C.map((c) => PAS.timbre(c, (L.find((e) => e.c === c) || {}).f)),
      a = PAS.ya,
      e = h(
        'section',
        { class: 'pass' },
        h(
          'div',
          { class: 'pah' },
          h('h3', null, 'Tu pasaporte'),
          h('span', { class: 'm' }, C.length === 1 ? '1 timbre' : C.length + ' timbres'),
        ),
        h('div', { class: 'tims' }, ...X),
      );
    PAS.ya = new Set(C);
    if (!MOV.quieto()) {
      const N = X.filter((x) => !a || !a.has(x.dataset.c));
      N.forEach((x) => (x.style.opacity = 0));
      if (N.length)
        VID.alVer(
          e,
          () =>
            N.forEach((x, i) => {
              x.style.opacity = '';
              x.animate(
                [
                  { opacity: 0, transform: 'rotate(calc(var(--g) - 14deg)) scale(1.9)' },
                  { opacity: 1, transform: 'rotate(var(--g)) scale(.93)', offset: 0.62 },
                  { opacity: 1, transform: 'rotate(var(--g)) scale(1)' },
                ],
                { duration: 430, delay: Math.min(i * 85, 1500), easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' },
              );
            }),
          '0px',
        );
    }
    return e;
  },
};
