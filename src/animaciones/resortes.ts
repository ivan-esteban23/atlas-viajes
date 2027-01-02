import { $ } from '../nucleo/dom';
import { gp, gpClose, gpOpen, ponerGpClose, ponerGpOpen } from '../pantallas/buscador';

/* ===== afinado: resortes con la velocidad del dedo, movimientos que se pueden interrumpir y foco dentro de la ficha ===== */
export const RES = {
  /* distancia que falta en el segundo t: parte de x con velocidad v (px/s); z amortiguación, r respuesta en segundos */
  x(t, x, v, z, r) {
    const w = (2 * Math.PI) / r;
    if (z >= 1) return (x + (v + w * x) * t) * Math.exp(-w * t);
    const d = w * Math.sqrt(1 - z * z);
    return Math.exp(-z * w * t) * (x * Math.cos(d * t) + ((v + z * w * x) / d) * Math.sin(d * t));
  },
  /* un resorte por eje, desde (ax,ay) hasta (bx,by) */
  va(e, a, b, v, z, r) {
    const F = [],
      dx = a[0] - b[0],
      dy = a[1] - b[1];
    let t = 0;
    for (; t < 1.2; t += 1 / 60) {
      const x = RES.x(t, dx, v[0], z, r),
        y = RES.x(t, dy, v[1], z, r);
      F.push({
        translate: (b[0] + x).toFixed(1) + 'px ' + (b[1] + y).toFixed(1) + 'px',
        scale: (1 + 0.035 * Math.exp(-9 * t)).toFixed(4),
      });
      if (
        t > 0.12 &&
        Math.hypot(x, y) < 0.4 &&
        Math.hypot(RES.x(t + 0.05, dx, v[0], z, r), RES.x(t + 0.05, dy, v[1], z, r)) < 0.4
      )
        break;
    }
    F.push({ translate: b[0] + 'px ' + b[1] + 'px', scale: 1 });
    return e.animate(F, { duration: Math.max(120, t * 1000), fill: 'forwards' });
  },
  /* velocidad al soltar, con lo último que se movió */
  vel(H) {
    const n = performance.now(),
      q = H.filter((p) => n - p[0] < 90),
      a = q[0],
      b = q[q.length - 1];
    if (q.length < 2 || n - b[0] > 60 || b[0] - a[0] < 8) return [0, 0];
    const k = 1000 / (b[0] - a[0]),
      l = (x) => Math.max(-2600, Math.min(2600, x));
    return [l((b[1] - a[1]) * k), l((b[2] - a[2]) * k)];
  },
  /* pasado el borde, cada vez cuesta más */
  liga: (x, d) => (x * d * 0.55) / (d + 0.55 * x),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRES() {
  /* la ficha es una ventana: el foco entra, no se escapa al fondo y vuelve a donde estaba */
  {
    const sh = $('sheet');
    let de = null,
      on = false;
    sh.tabIndex = -1;
    new MutationObserver(() => {
      const y = sh.classList.contains('on');
      if (y === on) return;
      on = y;
      if (y) de = document.activeElement;
      [...document.body.children].forEach((e) => {
        if (!e.matches('#sheet,#shade,#toast,#gp,.vuelo,script')) (e as any).inert = y;
      });
      if (y) {
        if (!sh.contains(document.activeElement)) sh.focus({ preventScroll: true });
      } else {
        if (de && de.isConnected && de !== document.body && gp.hidden) de.focus({ preventScroll: true });
        de = null;
      }
    }).observe(sh, { attributes: true, attributeFilter: ['class'] });
    const ab = gpOpen,
      ci = gpClose;
    let gd = null;
    ponerGpOpen(function () {
      if (gp.hidden) gd = document.activeElement;
      ab();
    });
    ponerGpClose(function () {
      const y = !gp.hidden;
      ci();
      if (y && gd && gd.isConnected && gd !== document.body) gd.focus({ preventScroll: true });
      gd = null;
    });
  }
  /* en iPhone los botones solo responden al apretar si la página escucha el toque */
  document.addEventListener('touchstart', () => {}, { passive: true });
}
