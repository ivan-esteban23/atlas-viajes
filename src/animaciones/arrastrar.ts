import { VID } from './escenas';
import { MOV } from './movimiento';
import { RES } from './resortes';
import { $, h } from '../nucleo/dom';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from '../viaje/agenda';

/* ===== arrastrar lugares entre días: la tarjeta se levanta y las demás hacen espacio ===== */
export const ARR = {
  salta: false,
  on: null,
  /* con ve, cuenta también lo que falta de un movimiento en curso */
  mide(B, ve?) {
    const o = { r: new Map(), z: new Map() },
      V = (e) => (ve ? parseFloat((getComputedStyle(e).translate || '').split(' ')[1]) || 0 : 0);
    [...B.children].forEach((e) => {
      const j = e.dataset.j;
      if (!j) return;
      const v = V(e);
      o.z.set(j, e.offsetTop - B.offsetTop + v);
      e.querySelectorAll('.itr').forEach(
        (f) => f.dataset.id && o.r.set(f.dataset.id, { y: f.offsetTop - B.offsetTop + v + V(f), z: j }),
      );
    });
    return o;
  },
  corta(e) {
    e.getAnimations().forEach((x) => x.id === 'flip' && x.cancel());
  },
  flip(B, a, d?) {
    if (VID.quieto()) return;
    const b = ARR.mide(B),
      op = { duration: d || 440, easing: MOV.res, id: 'flip' };
    [...B.children, ...B.querySelectorAll('.itr')].forEach(ARR.corta);
    if (![...b.r.keys()].some((k) => a.r.has(k))) return;
    [...B.children].forEach((e) => {
      const j = e.dataset.j,
        v = a.z.get(j);
      if (v != null && Math.abs(v - b.z.get(j)) > 1)
        e.animate([{ translate: '0 ' + (v - b.z.get(j)) + 'px' }, { translate: '0 0' }], op);
    });
    B.querySelectorAll('.itr').forEach((e) => {
      const v = a.r.get(e.dataset.id),
        n = b.r.get(e.dataset.id);
      if (!v || !n) return;
      const zj = e.parentNode.dataset.j,
        dz = a.z.has(zj) ? a.z.get(zj) - b.z.get(zj) : 0,
        dy = v.y - n.y - dz;
      if (Math.abs(dy) > 1) e.animate([{ translate: '0 ' + dy + 'px' }, { translate: '0 0' }], op);
    });
  },
  baja(e, r, id) {
    if (e.button || ARR.on) return;
    const asa = e.target.closest('.asa');
    if (e.pointerType !== 'mouse' && !asa) return;
    if (!asa && e.target.closest('select,input,a,.ita button')) return;
    if (r._fin) r._fin();
    const x0 = e.clientX,
      y0 = e.clientY,
      pi = e.pointerId,
      HV = [];
    let G = null,
      ox,
      oy,
      X = x0,
      Y = y0,
      raf = 0;
    if (asa) e.preventDefault();
    const B = $('itD'),
      lugar = () => {
        const bt = B.getBoundingClientRect().top,
          Z = [...B.children].filter((z) => z.dataset.j != null),
          top = (z) => bt + z.offsetTop - B.offsetTop;
        let z = Z.find((z) => Y < top(z) + z.offsetHeight + 6) || Z[Z.length - 1];
        if (!z) return;
        const F = [...z.querySelectorAll('.itr')].filter((f) => f !== r),
          q = F.find((f) => Y < bt + f.offsetTop - B.offsetTop + f.offsetHeight / 2) || null,
          u = F[F.length - 1],
          ya =
            r.parentNode === z &&
            (q
              ? r.nextElementSibling === q
              : !u || (u.compareDocumentPosition(r) & 4 && !F.some((f) => r.compareDocumentPosition(f) & 4)));
        B.querySelectorAll('.cae').forEach((c) => c !== z && c.classList.remove('cae'));
        z.classList.add('cae');
        if (ya) return;
        const a = ARR.mide(B, 1);
        q ? q.before(r) : (u || z.querySelector('.itt')).after(r);
        ARR.flip(B, a);
      },
      sube = () => {
        const s = r.getBoundingClientRect();
        ox = x0 - s.left;
        oy = y0 - s.top;
        G = r.cloneNode(true);
        const c = G.querySelector('select');
        if (c) c.value = r.querySelector('select').value;
        G.classList.add('fan');
        Object.assign(G.style, { width: s.width + 'px', left: s.left + 'px', top: s.top + 'px' });
        document.body.append(G);
        r.classList.add('hueco');
        document.body.classList.add('arrastra');
        ARR.on = id;
        if (!VID.quieto()) G.animate([{ scale: 1 }, { scale: 1.035 }], { duration: 180, easing: 'ease-out' });
        cicla();
      },
      cicla = () => {
        if (!G) return;
        const v = Y < 110 ? -(110 - Y) / 7 : Y > innerHeight - 120 ? (Y - innerHeight + 120) / 7 : 0;
        if (v) {
          scrollBy({ top: v, behavior: 'instant' });
          lugar();
        }
        raf = requestAnimationFrame(cicla);
      },
      mv = (q) => {
        if (q.pointerId !== pi) return;
        X = q.clientX;
        Y = q.clientY;
        HV.push([performance.now(), X, Y]);
        if (HV.length > 12) HV.shift();
        if (!G) {
          if (Math.hypot(X - x0, Y - y0) < 6) return;
          sube();
        }
        q.preventDefault();
        G.style.translate = X - x0 + 'px ' + (Y - y0) + 'px';
        lugar();
      },
      fuera = () => {
        removeEventListener('pointermove', mv);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', no);
        removeEventListener('keydown', es, true);
        cancelAnimationFrame(raf);
      },
      limpia = () => {
        G && G.remove();
        G = null;
        ARR.on = null;
        document.body.classList.remove('arrastra');
        r.classList.remove('hueco');
        B.querySelectorAll('.cae').forEach((c) => c.classList.remove('cae'));
      },
      no = () => {
        fuera();
        if (!G) return;
        limpia();
        IT.pinta();
      },
      es = (q) => {
        if (q.key === 'Escape') {
          q.stopPropagation();
          no();
        }
      },
      up = () => {
        fuera();
        if (!G) return;
        const c = (q) => {
          q.stopPropagation();
          q.preventDefault();
        };
        addEventListener('click', c, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', c, true), 60);
        const z = r.parentNode,
          j = +z.dataset.j;
        let s = r.nextElementSibling;
        while (s && !s.matches('.itr')) s = s.nextElementSibling;
        /* se guarda al soltar; la tarjeta termina de caer sola y ya se puede tomar otra */
        const f = G,
          v = RES.vel(HV);
        r.classList.remove('hueco');
        G = null;
        limpia();
        ARR.salta = true;
        try {
          IT.pon(id, j, s && s.dataset.id);
        } finally {
          ARR.salta = false;
        }
        const n = [...$('itD').querySelectorAll('.itr')].find((q) => q.dataset.id === id);
        if (!n || VID.quieto()) {
          f.remove();
          return;
        }
        const b = n.getBoundingClientRect();
        n.classList.add('hueco');
        const an = RES.va(f, [X - x0, Y - y0], [b.left - x0 + ox, b.top - y0 + oy], v, v[0] || v[1] ? 0.8 : 1, 0.4),
          fi = (n._fin = () => {
            f.remove();
            n.classList.remove('hueco');
            n._fin = null;
          });
        an.onfinish = an.oncancel = fi;
      };
    addEventListener('pointermove', mv, { passive: false });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', no);
    addEventListener('keydown', es, true);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarARR() {
  {
    const fi = IT.fila,
      pi = IT.pinta;
    IT.zona = (e, j) => {
      e.dataset.j = j;
      return e;
    };
    IT.fila = function (p, d, j, k, n) {
      const r = fi(p, d, j, k, n);
      r.removeAttribute('draggable');
      r.prepend(h('span', { class: 'asa', 'aria-hidden': 'true', title: 'Arrastrar' }));
      r.addEventListener('dragstart', (e) => e.preventDefault());
      r.addEventListener('pointerdown', (e) => ARR.baja(e, r, p.id));
      return r;
    };
    IT.pinta = function () {
      const B = $('itD'),
        a = B && B.children.length ? ARR.mide(B, 1) : null;
      pi();
      AGE.pon();
      if (a && !ARR.salta) ARR.flip($('itD'), a);
    };
  }
}
