import { VID } from './escenas';

export const PILA = {
  arma() {
    const t = document.querySelector('#historia .tres');
    if (!t || VID.quieto() || innerHeight < 560) return;
    const C = [...t.children];
    if (C.length < 2) return;
    t.classList.add('pila');
    C.forEach((c, i) => (c as any).style.setProperty('--i', i));
    VID.mov.push({
      e: t,
      f: (r, H) => {
        const Y = C.map((c) => c.getBoundingClientRect()),
          k = C.map((c, i) =>
            i < C.length - 1 ? VID.lim(1 - (Y[i + 1].top - Y[i].top - 14) / (Y[i].height * 0.9)) : 0,
          );
        C.forEach((c, i) => {
          const s = k.slice(i).reduce((a, x) => a + x, 0),
            v = s.toFixed(3);
          if ((c as any)._k === v) return;
          (c as any)._k = v;
          (c as any).style.transform = s ? 'scale(' + (1 - s * 0.045).toFixed(4) + ')' : '';
          (c as any).style.setProperty('--k', Math.min(1, s).toFixed(3));
        });
      },
    });
  },
};
