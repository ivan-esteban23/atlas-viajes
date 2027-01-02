import { VID } from './escenas';
import { MOV } from './movimiento';
import { $, h } from '../nucleo/dom';

/* un panel crece desde el botón que lo abre y vuelve a él al cerrarse */
export const ISL = {
  caja: (e) => {
    const r = e.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  },
  pasa(a, b, ra, rb, d, z, p) {
    const q = p._e;
    if (q && q.isConnected) {
      a = ISL.caja(q);
      ra = parseFloat(getComputedStyle(q).borderTopLeftRadius);
      q.remove();
    }
    const e = (p._e = h('div', { class: 'isl', 'aria-hidden': 'true' }));
    if (z) e.style.zIndex = z;
    document.body.append(e);
    const k = (r, x) => ({
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
      borderRadius: x + 'px',
    });
    Object.assign(e.style, k(a, ra));
    return [e, e.animate([k(a, ra), k(b, rb)], { duration: d, easing: MOV.res, fill: 'forwards' })];
  },
  boton() {
    return (
      [document.activeElement, $('lupa')].find(
        (b) => b && b.matches && b.matches('#cBtn,#lupa,#mBuscar') && b.offsetParent,
      ) || $('lupa')
    );
  },
  abre(b, p, I, z?) {
    if (VID.quieto()) {
      MOV.funde(p);
      return;
    }
    if (!b || !b.offsetParent) return;
    p._b = b;
    const [e, a] = ISL.pasa(
      ISL.caja(b),
      ISL.caja(p),
      b.offsetHeight / 2,
      parseFloat(getComputedStyle(p).borderTopLeftRadius) || 28,
      500,
      z,
      p,
    );
    p.animate([{ opacity: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 1 }], { duration: 500 });
    I.forEach((x, i) =>
      x.animate(
        [
          { opacity: 0, translate: '0 14px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 420, delay: 230 + Math.min(i, 8) * 34, easing: MOV.curva, fill: 'backwards' },
      ),
    );
    a.onfinish = a.oncancel = () => e.remove();
  },
  /* se llama antes de ocultar el panel */
  cierra(p, z?) {
    const b = p._b;
    if (VID.quieto() || !b || !b.isConnected || !b.offsetParent || !p.offsetHeight) return;
    p._b = null;
    const [e, a] = ISL.pasa(ISL.caja(p), ISL.caja(b), 28, b.offsetHeight / 2, 420, z, p);
    e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 420, fill: 'forwards' });
    a.onfinish = () => e.remove();
  },
};
