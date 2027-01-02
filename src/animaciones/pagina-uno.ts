import { MOV } from './movimiento';
import { ponerSetLv, setLv } from '../nucleo/apariencia';
import { $, h, sv } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { go, ponerGo } from '../nucleo/navegacion';
import { VJ } from '../viaje/preparar';

/* ===== cinco animaciones de la página ===== */
export const MVX = {
  /* 1. un avión cruza el borde superior según cuánto bajaste */
  avion() {
    const a = h(
      'div',
      { class: 'dzz', 'aria-hidden': 'true' },
      sv(
        'svg',
        { viewBox: '0 0 24 24' },
        sv('path', {
          d: 'M21 12c0-.9-.7-1.6-1.6-1.6h-5L9 2.5H7l2.4 7.9H5L3.2 8H1.8l1 4-1 4h1.4L5 13.6h4.4L7 21.5h2l5.400-7.900h5c.9 0 1.600-.7 1.600-1.600z',
        }),
      ),
    );
    document.body.append(a);
    let r = 0,
      y0 = 0,
      t = 0;
    const pon = () => {
      r = 0;
      const H = document.documentElement.scrollHeight - innerHeight,
        y = scrollY,
        f = H > 300 ? Math.min(1, y / H) : 0;
      if (y !== y0) a.classList.toggle('at', y < y0);
      y0 = y;
      a.style.setProperty('--x', f * (document.documentElement.clientWidth - 26) + 'px');
      a.classList.toggle('ve', f > 0.004 && !MOV.quieto());
      clearTimeout(t);
      t = setTimeout(() => a.classList.remove('ve'), 1400);
    };
    addEventListener(
      'scroll',
      () => {
        if (!r) r = requestAnimationFrame(pon);
      },
      { passive: true },
    );
  },
  /* 2. una onda sale del punto que se toca */
  onda(e) {
    if (MOV.quieto() || e.button) return;
    const b = e.target.closest && e.target.closest('.btn,.chip');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(),
      d = Math.max(r.width, r.height) * 2.2,
      o = h(
        'span',
        { class: 'dzm', 'aria-hidden': 'true', 'data-nt': true },
        h('i', { style: `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${d}px;height:${d}px` }),
      );
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.append(o);
    o.firstChild.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 0.34 },
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 },
      ],
      { duration: 620, easing: 'ease-out', fill: 'forwards' },
    ).onfinish = () => o.remove();
  },
  /* 3. al cambiar de sección, el icono de la barra de abajo da un salto */
  salta(k) {
    if (MOV.quieto()) return;
    const b = document.querySelector('#bottom [data-k="' + k + '"] svg');
    if (b && b.getBoundingClientRect().width)
      b.animate(
        [
          { transform: 'none' },
          { transform: 'translateY(-9px) scale(1.16) rotate(-8deg)', offset: 0.35 },
          { transform: 'translateY(2px) scale(.94)', offset: 0.7 },
          { transform: 'none' },
        ],
        { duration: 520, easing: 'ease-out' },
      );
  },
  /* 4. al cambiar de nivel (Low, Mid o Luxury), los precios que se ven dan la vuelta como un letrero */
  precios() {
    if (MOV.quieto()) return;
    const L = [];
    const w = document.createTreeWalker(document.querySelector('.sec.on') || document.body, 4, {
      acceptNode: (n) => (/(\p{Sc}|CLP|USD)\s?\d/u.test((n as any).data) ? 1 : 3),
    });
    while (w.nextNode() && L.length < 36) {
      const e = w.currentNode.parentElement,
        r = e.getBoundingClientRect();
      if (
        !e.offsetParent ||
        r.bottom < 0 ||
        r.top > innerHeight ||
        r.height > 130 ||
        L.some((x) => x.contains(e) || e.contains(x))
      )
        continue;
      L.push(e);
    }
    L.forEach((e, i) =>
      e.animate(
        [
          { transform: 'perspective(500px) rotateX(90deg)', opacity: 0 },
          { transform: 'perspective(500px) rotateX(-18deg)', opacity: 1, offset: 0.7 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 560, delay: Math.min(i, 16) * 38, easing: 'ease-out', fill: 'backwards' },
      ),
    );
    return L.length;
  },
  /* 5. en la portada: estrellas fugaces de noche y un destello de sol de día */
  cielo() {
    const H = $('hero');
    if (
      !H ||
      document.hidden ||
      MOV.quieto() ||
      document.querySelector('dialog[open]') ||
      !H.offsetParent ||
      H.getBoundingClientRect().bottom < 200
    )
      return;
    const no = document.documentElement.dataset.modo !== 'claro',
      e = h('i', { class: no ? 'dz5' : 'dz6', 'aria-hidden': 'true' });
    H.append(e);
    if (no) {
      e.style.left = 30 + Math.random() * 55 + '%';
      e.style.top = 10 + Math.random() * 18 + '%';
      e.animate(
        [
          { transform: 'rotate(152deg) translateX(0) scaleX(.1)', opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: 'rotate(152deg) translateX(min(48vw,460px)) scaleX(1)', opacity: 0 },
        ],
        { duration: 1150, easing: 'ease-in' },
      ).onfinish = () => e.remove();
    } else
      e.animate(
        [
          { transform: 'translateX(-60%) skewX(-18deg)', opacity: 0 },
          { opacity: 1, offset: 0.4 },
          { transform: 'translateX(260%) skewX(-18deg)', opacity: 0 },
        ],
        { duration: 2400, easing: 'ease-in-out' },
      ).onfinish = () => e.remove();
  },
  arma() {
    MVX.avion();
    document.addEventListener('pointerdown', MVX.onda, { passive: true });
    const g = go;
    ponerGo(function (k) {
      const a = S.tab,
        r = g.apply(this, arguments);
      if (a !== S.tab) MVX.salta(S.tab);
      return r;
    });
    const v = setLv;
    ponerSetLv(function (i) {
      const a = S.lv,
        r = v.apply(this, arguments);
      if (a !== i) requestAnimationFrame(() => requestAnimationFrame(MVX.precios));
      return r;
    });
    setTimeout(MVX.cielo, 3500);
    setInterval(MVX.cielo, 11000);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMVX() {
  VJ.propias.push('atlas-etiqueta', 'atlas-grupo');
  MVX.arma();
}
