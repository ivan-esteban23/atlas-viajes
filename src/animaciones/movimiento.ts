import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { go, ponerGo } from '../nucleo/navegacion';
import { closeSheet, openSheet, ponerCloseSheet, ponerOpenSheet } from '../pantallas/ficha';

/* ===== movimiento: la foto crece hasta la ficha y las pestañas entran con suavidad ===== */
export const MOV: any = {
  quieto: () => matchMedia('(prefers-reduced-motion:reduce)').matches || !Element.prototype.animate,
  curva: 'cubic-bezier(.32,.72,0,1)',
  de: null,
  /* resorte sin rebote (respuesta 0,4 s), para lo que no viene de un gesto */
  res: (() => {
    const w = 4 * Math.PI,
      p = Array.from({ length: 29 }, (_, i) => {
        const t = (i / 28) * w;
        return (1 - (1 + t) * Math.exp(-t)).toFixed(4);
      });
    p[28] = 1 as any;
    const l = 'linear(' + p.join() + ')';
    return window.CSS && CSS.supports('transition-timing-function', l) ? l : 'cubic-bezier(.32,.72,0,1)';
  })(),
  /* con las animaciones apagadas queda un fundido corto, sin desplazamiento */
  funde(e, d?) {
    if (e && e.animate)
      e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: d || 160, easing: 'ease-out', id: 'funde' });
  },
  /* foto de la que se partió, si sigue a la vista */
  foto(e) {
    const c = e && e.closest && e.closest('.card,.vc,.bf,.dph,.ef,.fo,.mvec button');
    if (!c) return null;
    return c.matches('.card') ? c.querySelector('.ph') : c.matches('.mvec button') ? c.querySelector('i') : c;
  },
  vuela(a, b, img, fin?) {
    const q = MOV.g;
    if (q && q.isConnected && q._im === img) {
      const r = q.getBoundingClientRect();
      a = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        rad: parseFloat(getComputedStyle(q).borderTopLeftRadius),
      };
      q._z();
    }
    const g = (MOV.g = h('div', { class: 'vuelo', 'aria-hidden': 'true' }));
    g.style.backgroundImage = img;
    document.body.append(g);
    const k = (r) => ({
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
      borderRadius: (r.rad || 22) + 'px',
    });
    Object.assign(g.style, k(a));
    g._im = img;
    const an = g.animate([k(a), k(b)], { duration: 500, easing: MOV.res, fill: 'forwards' }),
      z = (g._z = () => {
        if (!g.isConnected) return;
        g.remove();
        fin && fin();
      });
    an.onfinish = z;
    an.oncancel = z;
  },
  img: (e) => (e ? getComputedStyle(e).backgroundImage : 'none'),
  visible(r) {
    return r.width > 20 && r.bottom > 60 && r.top < innerHeight - 40;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMOV() {
  document.addEventListener(
    'click',
    (e) => {
      MOV.de = MOV.foto(e.target);
    },
    true,
  );
  {
    const abre: any = openSheet,
      cierra = closeSheet,
      ir = go;
    ponerOpenSheet(function (id, keep) {
      const sh = $('sheet'),
        ya = sh.classList.contains('on'),
        de = MOV.de,
        ra = !ya && de && de.isConnected ? de.getBoundingClientRect() : null,
        im = ra ? MOV.img(de) : 'none';
      if (MOV.sal) MOV.sal();
      Object.assign(openSheet, { w: abre.w, step: abre.step });
      abre(id, keep);
      if (ya || !sh.classList.contains('on')) return;
      if (MOV.quieto()) {
        MOV.funde(sh);
        return;
      }
      MOV.volver = null;
      $('shade').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      const fp = sh.querySelector('.fph .ph'),
        url = /^url\(/.test(im);
      if (ra && url && MOV.visible(ra) && fp) {
        const rb = fp.getBoundingClientRect();
        MOV.volver = de;
        fp.style.opacity = 0;
        sh.animate([{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], {
          duration: 420,
          easing: 'ease-out',
        });
        MOV.vuela(ra, rb, im, () => {
          fp.style.opacity = '';
        });
      } else
        sh.animate(
          [
            { opacity: 0, translate: '0 28px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 380, easing: MOV.curva },
        );
    });
    ponerCloseSheet(function () {
      const sh = $('sheet'),
        on = sh.classList.contains('on'),
        fp = on && sh.querySelector('.fph .ph'),
        ra = fp ? fp.getBoundingClientRect() : null,
        im = fp ? MOV.img(fp) : 'none',
        a = MOV.volver;
      const e0 = on && !MOV.quieto() ? getComputedStyle(sh) : null,
        op = e0 && e0.opacity,
        di = e0 && e0.display,
        fx = sh.classList.contains('fx');
      MOV.volver = null;
      MOV.de = null;
      cierra();
      if (e0) {
        const s = $('shade'),
          vu = a && a.isConnected && /^url\(/.test(im);
        sh.classList.add('sale');
        s.classList.add('sale');
        if (fx) sh.classList.add('fx');
        sh.style.display = di;
        const an = [
          sh.animate(
            [
              { opacity: op, translate: '0 0' },
              { opacity: 0, translate: vu ? '0 0' : '0 28px' },
            ],
            { duration: vu ? 180 : 260, easing: 'ease-out', fill: 'forwards' },
          ),
          s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }),
        ];
        const z = (MOV.sal = () => {
          if (MOV.sal !== z) return;
          MOV.sal = null;
          an.forEach((x) => x.cancel());
          sh.style.display = '';
          sh.classList.remove('sale');
          s.classList.remove('sale');
          if (!sh.classList.contains('on')) sh.classList.remove('fx');
        });
        an[1].onfinish = z;
      }
      if (!on || MOV.quieto() || !a || !a.isConnected || !ra || !/^url\(/.test(im) || MOV.img(a) !== im) return;
      const rb = a.getBoundingClientRect();
      if (MOV.visible(rb) && MOV.visible(ra)) MOV.vuela(ra, rb, im);
    });
    $('shade').onclick = () => closeSheet();
    ponerGo(function (k, n) {
      const antes = S.tab;
      ir(k, n);
      if (S.tab === antes || MOV.quieto()) return;
      [$('s-' + S.tab), $('banda'), S.tab === 'explorar' ? $('hero') : null].forEach((e) => MOV.funde(e, 180));
    });
  }
}
