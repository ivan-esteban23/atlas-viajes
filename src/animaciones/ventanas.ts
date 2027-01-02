import { MOV } from './movimiento';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { ponerRenderAll, renderAll } from '../nucleo/navegacion';
import { RET } from '../viaje/hora-de-volver';

/* ===== animaciones, tercera tanda: ventanas que nacen de su botón, bandera que ondea, listas que se acomodan
   y movimiento propio para las funciones nuevas de Mi viaje. Con las animaciones apagadas todo queda quieto, en su estado final ===== */
export const MVI = {
  de: null,
  k: {},
  b: {},
  /* --- ventanas: crecen desde lo último que se tocó y vuelven ahí al cerrar --- */
  sirve: () =>
    !MOV.quieto() && CSS.supports('transition-behavior', 'allow-discrete') && CSS.supports('overlay', 'auto'),
  punto(o, d, r) {
    if (!o) return null;
    let b = o.r;
    if (o.e.isConnected && !d.contains(o.e)) {
      const v = o.e.getBoundingClientRect();
      if (v.width) b = v;
    }
    return MOV.visible({ width: Math.max(21, b.width), top: b.top, bottom: b.bottom + 60 })
      ? `translate(${b.left + b.width / 2 - r.left - r.width / 2}px,${b.top + b.height / 2 - r.top - r.height / 2}px) scale(${Math.min(0.7, Math.max(0.08, b.width / r.width))})`
      : null;
  },
  entra(d) {
    if (MOV.quieto()) return;
    const o = MVI.de && Date.now() - MVI.de.t < 6000 ? MVI.de : null;
    d._mv = o;
    d.animate(
      [
        { opacity: 0, transform: MVI.punto(o, d, d.getBoundingClientRect()) || 'translateY(30px) scale(.96)' },
        { opacity: 1, offset: 0.4 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460, easing: MOV.curva },
    );
  },
  sale(d) {
    if (!MVI.sirve()) {
      d.remove();
      return;
    }
    d.inert = true;
    const o = d._mv,
      vive = o && o.e.isConnected && o.e.offsetParent,
      t = vive && MVI.punto(o, d, d.getBoundingClientRect()),
      z = () => d.remove();
    d.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: t ? 0.7 : 0, offset: 0.6 },
        { opacity: 0, transform: t || 'translateY(24px) scale(.96)' },
      ],
      { duration: t ? 300 : 220, easing: 'cubic-bezier(.4,0,.7,.3)', fill: 'forwards' },
    ).onfinish = z;
    setTimeout(z, 420);
  },
  /* --- listas: lo que se queda se desliza a su lugar y lo nuevo aparece --- */
  flip(c, s, fn) {
    if (MOV.quieto() || !c._mv) {
      c._mv = 1;
      return fn();
    }
    const k = (e) => {
        const b = e.querySelector('b');
        return b ? b.textContent : '';
      },
      A = new Map([...c.querySelectorAll(s)].map((e) => [k(e), e.getBoundingClientRect().top]));
    fn();
    [...c.querySelectorAll(s)].slice(0, 40).forEach((e) => {
      const a = A.get(k(e));
      if (a == null)
        e.animate(
          [
            { opacity: 0, transform: 'scale(.92)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 320, delay: 80, easing: MOV.curva, fill: 'backwards' },
        );
      else {
        const y = a - e.getBoundingClientRect().top;
        if (Math.abs(y) > 1)
          e.animate([{ transform: `translateY(${y}px)` }, { transform: 'none' }], { duration: 400, easing: MOV.res });
      }
    });
  },
  /* verdadero solo cuando el dato cambió: evita repetir la animación en cada tecla */
  nuevo(k, v) {
    const c = MVI.k[k] !== v;
    MVI.k[k] = v;
    return c && !MOV.quieto();
  },
  /* --- hora de volver: solo rueda la cifra que cambió, y alguien corre a la meta --- */
  cifras(ms) {
    const a = RET.cta(ms + 1000),
      b = RET.cta(ms),
      n = b.length - a.length;
    return h(
      'strong',
      { 'data-nt': true },
      ...[...b].map((x, i) => h('span', { class: a[i - n] !== x ? 'mvg' : '' }, x)),
    );
  },
  corre: (p) =>
    h(
      'div',
      { class: 'mvr', 'aria-hidden': 'true', style: '--p:' + Math.min(1, Math.max(0, p)).toFixed(4) },
      h('i'),
      h('b', { 'data-nt': true }, '🏃'),
      h('em', { 'data-nt': true }, '🏁'),
    ),
  /* --- en qué moneda pago: dos barras; el sobreprecio se ve aparte --- */
  barra(k, v, j, mx) {
    const a = (100 * Math.min(v, j)) / mx,
      x = (100 * Math.max(0, v - j)) / mx,
      i = h('i', { style: `width:${a}%` }),
      m = h('em', { style: `width:${x}%` }),
      o = MVI.b[k] || [0, 0];
    MVI.b[k] = [a, x];
    if (!MOV.quieto())
      [
        [i, o[0], a],
        [m, o[1], x],
      ].forEach(([e, p, q], n) => {
        if (Math.abs(p - q) > 0.1)
          e.animate([{ width: p + '%' }, { width: q + '%' }], {
            duration: 520,
            delay: n && !p ? 260 : 0,
            easing: MOV.curva,
            fill: 'backwards',
          });
      });
    return h('div', { class: 'mvb ' + k, 'aria-hidden': 'true' }, i, m);
  },
  /* --- preparar mañana: el sol o la luna suben hasta la hora de levantarse --- */
  alba(d) {
    const H = d.getHours() + d.getMinutes() / 60,
      sol = (t) => Math.sin(((t - 6) / 12) * Math.PI),
      dia = sol(H) > 0,
      pos = (t) => {
        const v = dia ? sol(t) : -sol(t),
          x = dia ? (t - 6) / 12 : ((t + 6) % 24) / 12;
        return { left: 8 + 84 * Math.min(1, Math.max(0, x)) + '%', bottom: -46 + Math.max(-0.2, v) * 88 + 22 + 'px' };
      },
      s = h('i', { class: dia ? '' : 'lu', style: `left:${pos(H).left};bottom:${pos(H).bottom}` }),
      e = h('div', { class: 'mva ' + (!dia ? 'no' : H < 8 ? 'am' : H > 17 ? 'ta' : ''), 'aria-hidden': 'true' }, s);
    if (MVI.nuevo('alba', H)) {
      const K = [],
        ini = dia ? Math.max(5.2, H - 5) : H - Math.min(5, ((H + 6) % 24) + 0.8);
      for (let i = 0; i <= 14; i++) K.push(pos((ini + ((H - ini) * i) / 14 + 24) % 24));
      s.animate(K, { duration: 1300, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    return e;
  },
  /* --- batería: se llena según los Wh; las marcas son los límites de 100 y 160 --- */
  pila() {
    const i = h('i'),
      e = h(
        'div',
        { class: 'mvp', 'aria-hidden': 'true' },
        i,
        h('span', { style: 'left:50%', 'data-nt': true }, '100'),
        h('span', { style: 'left:80%', 'data-nt': true }, '160'),
      );
    return {
      e,
      pon(w) {
        e.className = 'mvp ' + (w > 160 ? 'k0' : w > 100 ? 'k2' : '');
        i.style.width = Math.min(100, w / 2) + '%';
      },
    };
  },
  /* --- ideas: las tarjetas se reparten como naipes --- */
  baraja(o) {
    if (MOV.quieto()) return;
    const C = [...o.querySelectorAll('.qhc')];
    if (!C.length) return;
    const y0 = C[0].getBoundingClientRect().top;
    C.forEach((e, i) =>
      e.animate(
        [
          {
            opacity: 0,
            transform: `perspective(900px) translateY(${y0 - e.getBoundingClientRect().top - 26}px) rotate(${[-7, 5, -4][i % 3]}deg) rotateY(88deg)`,
          },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, transform: 'perspective(900px)' },
        ],
        { duration: 560, delay: i * 110, easing: MOV.res, fill: 'backwards' },
      ),
    );
  },
  /* --- viaje en auto: maneja, para a descansar y llega --- */
  camino(pa, k) {
    const n = Math.min(6, pa),
      P = Array.from({ length: n }, (_, i) => (i + 1) / (n + 1)),
      c = h('b', { 'data-nt': true }, '🚗'),
      pos = (p) => `calc(${p} * (100% - 34px))`;
    c.style.left = pos(1);
    if (MVI.nuevo('auto', k)) {
      const K: any[] = [{ left: pos(0), offset: 0 }],
        T = 1 + n * 0.35;
      P.forEach((p, i) => {
        K.push(
          { left: pos(p), offset: (p + i * 0.35) / T, easing: 'linear' },
          { left: pos(p), offset: (p + (i + 1) * 0.35) / T, easing: 'ease-in-out' },
        );
      });
      K.push({ left: pos(1), offset: 1 });
      c.animate(K, { duration: 1400 + n * 420, easing: 'linear' });
    }
    return h(
      'div',
      { class: 'mvc', 'aria-hidden': 'true' },
      ...P.map((p) => h('span', { style: `left:calc(${p} * (100% - 34px) + 17px)`, 'data-nt': true }, '☕')),
      c,
      h('em', { 'data-nt': true }, '🏁'),
    );
  },
  /* --- la bandera ondea al llegar a otro país: veintidós tiras de la misma imagen, cada una un poco después --- */
  ondea(b) {
    if (!b || MOV.quieto() || b.children.length) return;
    const n = 22,
      g = getComputedStyle(b),
      x = {
        backgroundImage: g.backgroundImage,
        backgroundPosition: g.backgroundPosition,
        backgroundSize: g.backgroundSize,
      },
      T = [];
    b.classList.add('mvo');
    for (let i = 0; i < n; i++) {
      const t = h('i');
      Object.assign(t.style, x, { clipPath: `inset(-1px ${100 - ((i + 1) * 100) / n - 0.6}% -1px ${(i * 100) / n}%)` });
      b.append(t);
      const a = 1 + i * 0.22;
      T.push(
        t.animate(
          [0, 1, -1, 0.9, -0.8, 0.5, -0.3, 0].map((v) => ({
            transform: `translateY(${(v * a).toFixed(2)}px)`,
            filter: `brightness(${(1 + v * 0.13).toFixed(2)})`,
            easing: 'ease-in-out',
          })),
          { duration: 2600, delay: i * 35, fill: 'both' },
        ).finished,
      );
    }
    Promise.allSettled(T).then(() => {
      b.replaceChildren();
      b.classList.remove('mvo');
    });
  },
  arma() {
    /* desde dónde se abrió: con teclado también llega como clic */
    addEventListener(
      'click',
      (e) => {
        const b = (e.target as any).closest && (e.target as any).closest('button,a,summary,[role=button],label');
        if (b) MVI.de = { e: b, r: b.getBoundingClientRect(), t: Date.now() };
      },
      true,
    );
    /* al marcar una casilla, su dibujo da un salto */
    document.addEventListener('change', (e) => {
      const c: any = e.target;
      if (c.type !== 'checkbox' || !c.checked || MOV.quieto()) return;
      const l = c.closest('.djl li'),
        i = l && l.querySelector('i');
      if (i)
        i.animate(
          [
            { transform: 'none' },
            { transform: 'translateY(-9px) rotate(-12deg) scale(1.2)', offset: 0.4 },
            { transform: 'none' },
          ],
          { duration: 460, easing: 'cubic-bezier(.3,.7,.3,1)' },
        );
    });
    const r = renderAll;
    let u = S.c;
    ponerRenderAll(function () {
      r();
      if (S.c !== u) {
        u = S.c;
        setTimeout(() => MVI.ondea($('hBf')), 500);
      }
    });
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'mouse' && (e.target as any).id === 'hBf') MVI.ondea(e.target);
    });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMVI() {
  MVI.arma();
}
