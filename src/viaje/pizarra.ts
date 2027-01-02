import { MOV } from '../animaciones/movimiento';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { DY } from './ayudas-dia';

/* --- pizarra: dibujar con el dedo --- */
export const PIZ = {
  C: ['#111111', '#d32f2f', '#1565c0', '#2e7d32'],
  abre() {
    let co = PIZ.C[0],
      g = 6,
      T = [],
      ac = null,
      W = 0,
      H = 0;
    const cv = h('canvas', { 'aria-label': 'Pizarra para dibujar', role: 'img' }),
      x = cv.getContext('2d'),
      tr = (t) => {
        x.strokeStyle = t.c;
        x.lineWidth = t.g;
        x.lineCap = x.lineJoin = 'round';
        x.beginPath();
        const P = t.p;
        x.moveTo(P[0][0] * W, P[0][1] * H);
        if (P.length < 2) x.lineTo(P[0][0] * W + 0.1, P[0][1] * H);
        for (let i = 1; i < P.length; i++) {
          const a = P[i - 1],
            b = P[i];
          x.quadraticCurveTo(a[0] * W, a[1] * H, ((a[0] + b[0]) / 2) * W, ((a[1] + b[1]) / 2) * H);
        }
        x.stroke();
      },
      todo = () => {
        x.fillStyle = '#fff';
        x.fillRect(0, 0, W, H);
        T.forEach(tr);
      },
      mide = () => {
        const r = cv.getBoundingClientRect(),
          k = Math.min(2, devicePixelRatio || 1);
        W = r.width;
        H = r.height;
        cv.width = W * k;
        cv.height = H * k;
        x.setTransform(k, 0, 0, k, 0, 0);
        todo();
      },
      pt = (e) => {
        const r = cv.getBoundingClientRect();
        return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
      };
    cv.addEventListener('pointerdown', (e) => {
      if (e.button || ac) return;
      e.preventDefault();
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (z) {}
      ac = { c: co, g, p: [pt(e)], id: e.pointerId };
      T.push(ac);
      tr(ac);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!ac || ac.id !== e.pointerId) return;
      (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((y) =>
        ac.p.push(pt(y)),
      );
      todo();
    });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (ac = null));
    const cs = h(
        'div',
        { class: 'dyc', role: 'group', 'aria-label': 'Color' },
        ...PIZ.C.map((c, i) =>
          h('button', {
            type: 'button',
            'aria-label': IDM.t('Color') + ' ' + (i + 1),
            'aria-pressed': !i,
            style: 'background:' + c,
            on: {
              click: (e) => {
                co = c;
                [...cs.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
              },
            },
          }),
        ),
      ),
      borra = () => {
        if (!T.length) return;
        const s = () => {
          T = [];
          todo();
        };
        if (MOV.quieto()) {
          s();
          return;
        }
        cv.animate(
          [
            { transform: 'none' },
            { transform: 'translateX(-14px) rotate(-1deg)' },
            { transform: 'translateX(14px) rotate(1deg)' },
            { transform: 'translateX(-9px)' },
            { transform: 'none' },
          ],
          { duration: 420 },
        );
        setTimeout(s, 210);
      },
      d = DY.llena(
        'dyz',
        'Pizarra',
        cv,
        h(
          'div',
          { class: 'dyb' },
          cs,
          h(
            'div',
            { class: 'links' },
            h(
              'button',
              {
                type: 'button',
                class: 'btn ghost sm',
                on: {
                  click: () => {
                    T.pop();
                    todo();
                  },
                },
              },
              'Deshacer',
            ),
            h('button', { type: 'button', class: 'btn ghost sm', on: { click: borra } }, 'Borrar todo'),
            h('button', { type: 'button', class: 'btn sm', on: { click: () => d.close() } }, 'Cerrar'),
          ),
        ),
      );
    mide();
    addEventListener('resize', mide);
    d.addEventListener('close', () => removeEventListener('resize', mide));
    DY.pan(d);
  },
};
