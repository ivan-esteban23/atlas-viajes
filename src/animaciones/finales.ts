import { VID } from './escenas';
import { MOV } from './movimiento';
import { GLO } from '../mapas/globo';
import { $, h } from '../nucleo/dom';
import { VIS } from '../viaje/vistas';

/* ===== animaciones finales: partes de Mi viaje, países visitados y cuenta regresiva ===== */
export const FIN = {
  /* países visitados: g.tin guarda los que se están pintando {t0, espera, y: true entra, false sale} */
  D: 900,
  pon(g, V) {
    const a = g.vst;
    g.vst = V;
    if (!g.tin) g.tin = new Map();
    if (MOV.quieto() || (!a && !g.o.solo)) {
      g.tin.clear();
      return;
    }
    const n = [...V].filter((c) => !a || !a.has(c)),
      s = a ? [...a].filter((c) => !V.has(c)) : [],
      p = Math.min(110, 1400 / (n.length || 1));
    n.forEach((c, i) => g.tin.set(c, { t0: 0, e: i * p, y: true }));
    s.forEach((c) => g.tin.set(c, { t0: 0, e: 0, y: false }));
  },
  /* avance de cada país, de 0 a 1; el reloj parte cuando el globo está a la vista */
  avanza(g) {
    if (!g.tin || !g.tin.size) return;
    const t = performance.now();
    g.tin.forEach((q, c) => {
      if (!q.t0) {
        if (!g.vis) {
          q.k = q.y ? 0 : 1;
          return;
        }
        q.t0 = t;
      }
      const k = Math.max(0, Math.min(1, (t - q.t0 - q.e) / FIN.D)),
        s = 1 - (1 - k) ** 3;
      q.p = k;
      q.k = q.y ? s : 1 - s;
      if (k >= 1) g.tin.delete(c);
    });
  },
  /* hasta dónde llega un país desde su parte más grande */
  largo(L) {
    if (!L.al) {
      const m = L.reduce((a, b) => (b.r > a.r ? b : a));
      L.al = { c: m.c, r: Math.min(1.57, Math.max(...L.map((a) => GLO.ang(m.c, a.c) + a.r))) };
    }
    return L.al;
  },
  /* cuenta regresiva: cada cifra rueda desde la anterior; al terminar queda el texto simple */
  n: null,
  rueda(b, v) {
    const a = FIN.n;
    FIN.n = v;
    if (a === v || VID.quieto()) return;
    VID.alVer(
      b,
      () => {
        const t = b.textContent,
          o = a == null ? null : String(a),
          baja = a == null || v < a,
          C = [...t],
          N = C.filter((x) => /\d/.test(x)).length;
        let j = 0;
        const R = C.map((x) => {
          if (!/\d/.test(x)) return document.createTextNode(x);
          const i = N - j++,
            d = +x,
            q = o == null ? (d + 5) % 10 : o.length >= i ? +o[o.length - i] : null;
          if (q === d) return document.createTextNode(x);
          const S = [];
          if (q == null) S.push('', d);
          else
            for (let z = q; ; z = (z + (baja ? 9 : 1)) % 10) {
              S.push(z);
              if (z === d) break;
            }
          const m = S.length - 1,
            s = h('span', { 'aria-hidden': 'true' }, ...(baja ? S.reverse() : S).map((z) => h('i', null, String(z)))),
            e = h('span', { class: 'rue' }, h('i', null, x), s);
          e._a = () =>
            s.animate([{ translate: '0 ' + (baja ? -m : 0) + 'em' }, { translate: '0 ' + (baja ? 0 : -m) + 'em' }], {
              duration: 760 + (N - i) * 170,
              easing: MOV.curva,
              fill: 'both',
            });
          return e;
        });
        b.replaceChildren(...R);
        Promise.all(R.filter((e) => e._a).map((e) => e._a().finished))
          .catch(() => {})
          .then(() => {
            b.textContent = t;
          });
      },
      '0px',
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarFIN() {
  {
    /* al cambiar de parte en Mi viaje, el contenido entra desde el lado del botón que se toca */
    const ve = VIS.ver;
    VIS.ver = function (k) {
      const a = VIS.v;
      ve(k);
      if (a === k || VID.quieto()) return;
      const I = VIS.L.map((x) => x[0]),
        d = (I.indexOf(k) > I.indexOf(a) ? 1 : -1) * Math.min(90, innerWidth * 0.16);
      $('vw-' + k).animate([{ translate: d + 'px 0' }, { translate: '0 0' }], { duration: 460, easing: MOV.curva });
    };
  }
}
