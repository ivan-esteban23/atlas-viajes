import { VID } from './escenas';
import { MOV } from './movimiento';
import { $, h, sv } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { go, ponerGo } from '../nucleo/navegacion';

/* ===== cinco animaciones de la página ===== */
export const MVY = {
  /* 1. cohete para volver arriba */
  cohete() {
    const b = h(
      'button',
      { type: 'button', class: 'dyu', 'aria-label': 'Volver arriba', title: 'Volver arriba' },
      sv(
        'svg',
        { viewBox: '0 0 24 32', 'aria-hidden': 'true' },
        sv('path', { class: 'fu', d: 'M9 23h6l-3 8z' }),
        sv('path', { d: 'M12 1c4 3.500 5.500 8 5.500 13L21 19v5l-5-2H8l-5 2v-5l3.500-5C6.500 9 8 4.500 12 1z' }),
        sv('circle', { cx: '12', cy: '11', r: '2.600' }),
      ),
    );
    document.body.append(b);
    let vu = 0,
      r = 0,
      uy = 0,
      sube = 0;
    const pon = () => {
      r = 0;
      const y = scrollY;
      if (Math.abs(y - uy) > 24) {
        sube = (y < uy) as any;
        uy = y;
      }
      /* en el teléfono aparece al subir, para no tapar lo que se lee */ if (!vu)
        b.classList.toggle(
          've',
          y > 1400 && (sube || innerWidth >= 900 || y + innerHeight > document.documentElement.scrollHeight - 80),
        );
    };
    addEventListener(
      'scroll',
      () => {
        if (!r) r = requestAnimationFrame(pon);
      },
      { passive: true },
    );
    b.addEventListener('click', () => {
      if (MOV.quieto()) {
        scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      if (vu) return;
      vu = 1;
      b.classList.add('pr');
      scrollTo({ top: 0, behavior: 'smooth' });
      b.animate(
        [
          { transform: 'none' },
          { transform: 'translate(-2px,3px)' },
          { transform: 'translate(2px,4px)' },
          { transform: 'translate(-1px,5px)', offset: 0.24 },
          { transform: `translateY(${-innerHeight}px)` },
        ],
        { duration: 1050, easing: 'cubic-bezier(.6,0,.9,.6)' },
      ).onfinish = () => {
        vu = 0;
        b.classList.remove('pr', 've');
        pon();
      };
    });
  },
  /* 2. un tren pasa por la ciudad dibujada al pie de la página */
  tren() {
    const f = document.querySelector('footer');
    if (!f) return;
    const E = [
      [0, 34],
      [36, 58],
      [66, 26],
      [96, 74],
      [122, 40],
      [158, 52],
      [190, 22],
      [226, 64],
      [252, 36],
      [290, 48],
      [322, 82],
      [346, 30],
      [384, 56],
      [418, 24],
      [452, 68],
      [480, 42],
      [516, 34],
      [548, 60],
    ];
    const s = (k) => E.map(([x, a], i) => `M${x + k * 580} 100v${-a}h${i % 3 === 0 ? 26 : 30}v${a}z`).join('');
    const v = sv(
      'g',
      { class: 'tr' },
      ...[0, 1, 2, 3].map((i) =>
        sv(
          'g',
          { transform: `translate(${i * 64} 0)` },
          sv('path', { d: i === 3 ? 'M0 74h40c14 0 22 8 24 20H0z' : 'M0 74h60v20H0z' }),
          ...[8, 26, 44].slice(0, i === 3 ? 2 : 3).map((x) => sv('path', { class: 've', d: `M${x} 79h10v7H${x}z` })),
        ),
      ),
    );
    f.prepend(
      h(
        'div',
        { class: 'dyj', 'aria-hidden': 'true' },
        sv(
          'svg',
          { viewBox: '0 0 1160 100', preserveAspectRatio: 'xMidYMax slice' },
          sv('path', { class: 'ci', d: s(0) + s(1) }),
          sv('path', { class: 'vi', d: 'M0 96h1160' }),
          v,
        ),
      ),
    );
  },
  /* 3. huellas que cruzan al entrar a Ruta */
  huellas(e) {
    const c = h('div', { class: 'dy3', 'aria-hidden': 'true', 'data-nt': true });
    for (let i = 0; i < 12; i++) {
      const p = sv(
        'svg',
        { viewBox: '0 0 20 34', style: `left:${4 + i * 7.8}%;top:${i % 2 ? 26 : 4}px` },
        sv('path', {
          d: 'M10 1c5 0 7 5 7 10 0 4-2 6-2 9H6c0-4-3-6-3-10C3 5 5 1 10 1zM6 23h9c1 5-1 10-4.500 10S5 29 6 23z',
        }),
      );
      c.append(p);
      p.animate(
        [
          { opacity: 0, transform: 'rotate(96deg) scale(1.5)' },
          { opacity: 0.75, transform: 'rotate(96deg) scale(1)', offset: 0.12 },
          { opacity: 0.6, transform: 'rotate(96deg)', offset: 0.6 },
          { opacity: 0, transform: 'rotate(96deg)' },
        ],
        { duration: 2600, delay: i * 170, fill: 'both' },
      );
    }
    e.before(c);
    setTimeout(() => c.remove(), 2600 + 12 * 170);
  },
  /* 4. vapor al entrar a Comer y sueño al entrar a Dormir */
  sube(e, L) {
    const r = e.getBoundingClientRect(),
      c = h('div', { class: 'dy4', 'aria-hidden': 'true', 'data-nt': true });
    document.body.append(c);
    c.style.left = Math.min(innerWidth - 84, r.left + r.width + scrollX + 4) + 'px';
    c.style.top = r.top + scrollY - (r.right + 100 > innerWidth ? 30 : 0) + 'px';
    let n = L.length;
    L.forEach((x, i) => {
      const o = typeof x === 'string' ? h('b', { style: `left:${i * 20}px;font-size:${20 + i * 8}px` }, x) : x;
      c.append(o);
      o.animate(
        [
          { opacity: 0, transform: 'translate(0,30px) scale(.6)' },
          { opacity: 0.95, offset: 0.3 },
          { transform: 'translate(9px,-10px) scale(1)', offset: 0.55 },
          { opacity: 0, transform: 'translate(-5px,-56px) scale(1.25)' },
        ],
        { duration: 2300, delay: 250 + i * 330, fill: 'both', easing: 'ease-out' },
      ).onfinish = () => {
        if (!--n) c.remove();
      };
    });
  },
  entra(k) {
    if (MOV.quieto() || document.hidden) return;
    setTimeout(() => {
      if (S.tab !== k) return;
      const s = $('s-' + k),
        v = (e) => e && e.offsetParent;
      if (k === 'ruta') {
        const t = $('tl');
        if (v(t)) VID.alVer(t, () => MVY.huellas(t));
        return;
      }
      const T = document.querySelector('#banda h2');
      if (!v(T)) return;
      const R = document.createRange();
      R.selectNodeContents(T);
      MVY.sube(
        { getBoundingClientRect: () => R.getBoundingClientRect() },
        k === 'dormir'
          ? ['z', 'Z', 'Z']
          : [0, 1, 2].map((i) =>
              sv(
                'svg',
                { viewBox: '0 0 20 50', style: `left:${i * 22}px` },
                sv('path', { d: 'M10 48C0 38 20 30 10 20S4 8 10 2' }),
              ),
            ),
      );
    }, 420);
  },
  /* 5. una maleta rueda según lo que falta para partir */
  maleta(f) {
    const p = Math.max(0.03, Math.min(1, 1 - f / 120)),
      m = h('i', { 'data-nt': true }, '🧳'),
      c = h('span', { class: 'dy5', 'aria-hidden': 'true' }, m);
    c.style.setProperty('--p', p);
    if (!MOV.quieto())
      requestAnimationFrame(() => {
        if (m.isConnected)
          m.animate(
            [
              { left: '0%', transform: 'rotate(-14deg)' },
              { transform: 'rotate(8deg)', offset: 0.8 },
              { left: p * 100 + '%', transform: 'none' },
            ],
            { duration: 1700, easing: 'cubic-bezier(.3,.7,.2,1)' },
          );
      });
    return c;
  },
  arma() {
    MVY.cohete();
    MVY.tren();
    const g = go;
    ponerGo(function (k) {
      const a = S.tab,
        r = g.apply(this, arguments);
      if (a !== S.tab && ['ruta', 'comer', 'dormir'].includes(S.tab)) MVY.entra(S.tab);
      return r;
    });
  },
};
