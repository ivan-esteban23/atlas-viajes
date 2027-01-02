import { MOV } from './movimiento';
import { POD } from './podio';
import { $, h } from '../nucleo/dom';
import { openSheet, ponerOpenSheet } from '../pantallas/ficha';
import { AVI } from '../viaje/avisos';
import { VIS } from '../viaje/vistas';

/* ===== Ronda 5: 10 animaciones (ACM4) y 10 funciones (171 -> 181) que conectan lo ya guardado ===== */
export const ACM4: any = {
  m: {},
  /* verdadero solo si el valor cambió; la memoria vive aquí porque los elementos se reemplazan */
  cambia(k, v) {
    const c = ACM4.m[k] !== v;
    ACM4.m[k] = v;
    return c;
  },
  an(e, K, o, id) {
    return e.animate(K, Object.assign({ duration: 320, easing: MOV.curva }, o, { id: 'acm4-' + id }));
  },
  /* 1. ficha de un lugar: el contenido entra desde el lado de la flecha */
  pasa(sh, dir) {
    if (MOV.quieto()) return;
    const f = sh.querySelector('.fph'),
      t = sh.querySelector('.ftx');
    if (f)
      [...f.children].forEach((e) =>
        ACM4.an(
          e,
          [
            { transform: `translateX(${dir * 36}px)`, opacity: 0.3 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 360 },
          'pasa',
        ),
      );
    if (t)
      [...t.children]
        .filter((e) => !e.classList.contains('ctl'))
        .slice(0, 5)
        .forEach((e) =>
          ACM4.an(
            e,
            [
              { transform: `translateX(${dir * 20}px)`, opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 320 },
            'pasa',
          ),
        );
  },
  /* 2. buscador de funciones: solo se mueven los resultados que acaban de aparecer */
  nuevos(L) {
    if (MOV.quieto()) return;
    L.slice(0, 8).forEach((e, i) =>
      ACM4.an(
        e,
        [
          { transform: 'translateX(-14px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 260, delay: i * 25, fill: 'backwards' },
        'nuevos',
      ),
    );
  },
  /* 3. estrella de acceso: gira al fijar, baja al quitar */
  fija(e, on) {
    if (MOV.quieto()) return;
    if (!e) return;
    ACM4.an(
      e,
      on
        ? [
            { transform: 'rotate(-72deg) scale(.6)', opacity: 0.4 },
            { transform: 'rotate(8deg) scale(1.15)', opacity: 1, offset: 0.65 },
            { transform: 'none', opacity: 1 },
          ]
        : [
            { transform: 'translateY(-8px)', opacity: 0.3 },
            { transform: 'none', opacity: 1 },
          ],
      { duration: 380 },
      'fija',
    );
  },
  /* 4. avisos: cuando uno se resuelve, los demás suben a ocupar su lugar */
  suben(L) {
    if (MOV.quieto()) return;
    L.forEach(([e, dy]) =>
      ACM4.an(
        e,
        [{ transform: `translateY(${dy}px)` }, { transform: 'none' }],
        { duration: 420, easing: MOV.res },
        'suben',
      ),
    );
  },
  /* 5. reservas: una copia del código se despega hacia arriba */
  copia(b) {
    if (MOV.quieto()) return;
    if (!b || b._c) return;
    const r = b.getBoundingClientRect();
    if (!r.width) return;
    const c = h(
      'span',
      { class: 'acm4-copia', 'aria-hidden': 'true', 'data-nt': true, style: `left:${r.left}px;top:${r.top}px` },
      document.createTextNode(b.textContent),
    );
    (b.closest('dialog') || document.body).append(c);
    b._c = 1;
    const z = () => {
      c.remove();
      b._c = 0;
    };
    const a = ACM4.an(
      c,
      [
        { transform: 'none', opacity: 0.9 },
        { transform: 'translate(10px,-26px) scale(.92)', opacity: 0 },
      ],
      { duration: 620, fill: 'forwards' },
      'copia',
    );
    a.onfinish = a.oncancel = z;
    setTimeout(z, 900);
  },
  /* 6. rankings: al filtrar, lo que sigue se desliza a su nuevo lugar */
  filtra(A, B) {
    if (MOV.quieto()) return;
    let n = 0;
    for (const [e, r] of B) {
      if (n >= 14) break;
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const a = A.get(e);
      n++;
      if (!a)
        ACM4.an(
          e,
          [
            { transform: 'scale(.96)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 280 },
          'filtra',
        );
      else {
        const x = a.left - r.left,
          y = Math.max(-innerHeight, Math.min(innerHeight, a.top - r.top));
        if (Math.abs(x) + Math.abs(y) > 2)
          ACM4.an(
            e,
            [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }],
            { duration: 420, easing: MOV.res },
            'filtra',
          );
      }
    }
  },
  /* 7. una hora que cambia rueda hacia donde se movió */
  rueda(e, k, v) {
    if (MOV.quieto()) return;
    const a = ACM4.m['r' + k];
    ACM4.m['r' + k] = v;
    if (a == null || a === v || !e) return;
    ACM4.an(
      e,
      [
        { transform: `translateY(${v > a ? 12 : -12}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300 },
      'rueda',
    );
  },
  /* 8. choque: los dos planes se acercan una sola vez */
  choca(par, k) {
    if (MOV.quieto()) return;
    if (!ACM4.cambia('c' + k, 1)) return;
    const [a, b] = par.children;
    if (!a || !b) return;
    ACM4.an(
      a,
      [
        { transform: 'translateY(-10px)', opacity: 0.4 },
        { transform: 'translateY(3px)', opacity: 1, offset: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 520, delay: 200, fill: 'backwards' },
      'choca',
    );
    ACM4.an(
      b,
      [
        { transform: 'translateY(10px)', opacity: 0.4 },
        { transform: 'translateY(-3px)', opacity: 1, offset: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 520, delay: 200, fill: 'backwards' },
      'choca',
    );
  },
  /* 9. lugar rescatado: la tarjeta se levanta y se guarda dentro del día elegido */
  rescata(e, fin) {
    if (MOV.quieto()) return fin();
    if (e._r) return;
    e._r = 1;
    let ya = 0;
    const z = () => {
      if (ya) return;
      ya = 1;
      fin();
    };
    const a = ACM4.an(
      e,
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translateY(-8px) scale(1.02)', opacity: 1, offset: 0.35 },
        { transform: 'translateY(24px) scale(.55)', opacity: 0 },
      ],
      { duration: 420, fill: 'forwards' },
      'rescata',
    );
    a.onfinish = a.oncancel = z;
    setTimeout(z, 600);
  },
  /* 10. cruce de país: la flecha avanza del actual al siguiente */
  cruza(e, k) {
    if (MOV.quieto()) return;
    if (!ACM4.cambia('x', k)) return;
    ACM4.an(
      e,
      [
        { transform: 'translateX(-22px)', opacity: 0 },
        { transform: 'translateX(5px)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 650, delay: 220, fill: 'backwards' },
      'cruza',
    );
  },
  arma() {
    let dir = 0;
    document.addEventListener(
      'click',
      (e) => {
        const b = (e.target as any).closest && (e.target as any).closest('#sheet [data-a],#sheet [data-n]');
        if (b) {
          dir = b.hasAttribute('data-n') ? 1 : -1;
          setTimeout(() => (dir = 0));
        }
      },
      true,
    );
    const os: any = openSheet;
    ponerOpenSheet(function (id, k) {
      const d = dir;
      dir = 0;
      const r = os.apply(this, arguments);
      Object.assign(openSheet, { w: os.w, step: os.step });
      if (d && !k) ACM4.pasa($('sheet'), d);
      return r;
    });
    document.addEventListener('input', (e) => {
      const q: any = e.target,
        d = q.closest && q.closest('dialog.fud'),
        c = d && d.querySelector('.fug');
      if (!c || c.hasAttribute('aria-live')) return;
      if (!q.value.trim()) {
        d._a = null;
        return;
      }
      const L = [...c.querySelectorAll('.fuf')],
        P = d._a;
      d._a = new Set(L.map((x) => x.dataset.k));
      ACM4.nuevos(P ? L.filter((x) => !P.has(x.dataset.k)) : L);
    });
    document.addEventListener(
      'click',
      (e) => {
        const b = (e.target as any).closest && (e.target as any).closest('.fup');
        if (!b) return;
        const f = b.closest('.fuf'),
          k = f.dataset.k,
          c = f.closest('dialog') || $('vw-tema'),
          on = b.getAttribute('aria-pressed') === 'true';
        setTimeout(() => {
          const n = [...c.querySelectorAll('.fuf')].find((x) => x.dataset.k === k),
            s = n && n.querySelector('.fup');
          if (s && (s.getAttribute('aria-pressed') === 'true') !== on) ACM4.fija(s, !on);
        });
      },
      true,
    );
    const re = AVI.re;
    AVI.re = async function () {
      const e = $('aviL'),
        v = VIS.v,
        K = (x) => x.textContent,
        A = e && !MOV.quieto() ? [...e.querySelectorAll('.fza')].map((x) => [K(x), x.offsetTop]) : [];
      await re.apply(this, arguments);
      if (!A.length || v !== VIS.v || e.hidden) return;
      const B = [...e.querySelectorAll('.fza')],
        M = new Map(A as any);
      if (B.length < A.length || ACM4.res) {
        ACM4.res = 0;
        ACM4.suben(
          B.filter((x) => M.has(K(x)) && M.get(K(x)) > x.offsetTop).map((x) => [x, (M.get(K(x)) as any) - x.offsetTop]),
        );
      }
    };
    document.addEventListener(
      'click',
      (e) => {
        if ((e.target as any).closest && (e.target as any).closest('#aviL .fza>.btn')) {
          ACM4.res = 1;
          setTimeout(() => (ACM4.res = 0), 1500);
        }
        const c = (e.target as any).closest && (e.target as any).closest('.pase .cod');
        if (c && navigator.clipboard) ACM4.copia(c.querySelector('b'));
      },
      true,
    );
    const rf = $('rkF');
    if (rf) {
      let A = null;
      const foto = () =>
        new Map(
          [...$('rkOut').querySelectorAll('.grid>.card')]
            .filter((x) => x.style.display !== 'none')
            .slice(0, 80)
            .map((x) => [x, x.getBoundingClientRect()]),
        );
      ['input', 'change', 'click'].forEach((t) => {
        document.addEventListener(
          t,
          (e) => {
            if (rf.contains(e.target) && !MOV.quieto() && (t !== 'click' || (e.target as any).closest('button'))) {
              $('rkOut')
                .getAnimations({ subtree: true })
                .filter((a) => a.id === 'acm4-filtra')
                .forEach((a) => a.cancel());
              A = foto();
            }
          },
          true,
        );
        rf.addEventListener(t, () => {
          if (!A) return;
          POD.ve();
          const P = A;
          A = null;
          const B = foto();
          if (B.size !== P.size || [...B.keys()].some((x) => !P.has(x))) ACM4.filtra(P, B);
        });
      });
    }
  },
};
