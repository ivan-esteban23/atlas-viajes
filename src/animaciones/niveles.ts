import { VID } from './escenas';
import { MOV } from './movimiento';
import { h } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { MON, clp } from '../nucleo/moneda';

export const NIV = {
  v: null,
  c: null,
  arma() {
    const s = document.querySelector('#historia .seg3');
    if (!s) return;
    const B = [...s.querySelectorAll('[data-lv]')],
      V = B.map((_, i) => D.dia[i]),
      M = Math.max(...V) || 1,
      q = B.map((b, i) => ({ a: Math.max(18, (V[i] / M) * 82), g: i === S.lv ? 1.7 : 1, r: i === S.lv ? 40 : 20 })),
      an = NIV.c === S.c ? NIV.v : null;
    const n = h(
      'div',
      { class: 'niv', role: 'group', 'aria-label': 'Nivel de presupuesto' },
      ...B.map((b, i) => {
        const l = b.textContent;
        b.replaceChildren(h('b', null, clp(MON.mil(V[i]))), h('i', { style: 'height:' + q[i].a + '%' }, l));
        b.setAttribute('aria-label', l + ', ' + clp(V[i]) + ' por persona al día');
        return b;
      }),
    );
    s.replaceWith(n);
    NIV.v = q;
    NIV.c = S.c;
    if (VID.quieto()) return;
    const mu = (de, o) =>
      B.forEach((b, i) => {
        const w = { duration: 560, easing: MOV.res, fill: 'backwards', delay: o * i };
        b.animate([{ flexGrow: de[i].g }, { flexGrow: q[i].g }], w as any);
        (b.lastChild as any).animate(
          [
            { height: de[i].a + '%', borderRadius: de[i].r + 'px' },
            { height: q[i].a + '%', borderRadius: q[i].r + 'px' },
          ],
          w,
        );
      });
    if (an) {
      if (an.some((x, i) => x.g !== q[i].g || x.a !== q[i].a)) mu(an, 0);
    } else
      VID.alVer(
        n,
        () =>
          mu(
            q.map((x) => ({ a: 0, g: 1, r: 20 })),
            110,
          ),
        '0px 0px -20% 0px',
      );
  },
};
