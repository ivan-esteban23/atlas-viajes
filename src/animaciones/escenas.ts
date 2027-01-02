import { MOV } from './movimiento';
import { POR } from './portada-pais';
import { ph } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { D, PL, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { clp } from '../nucleo/moneda';
import { go, ponerGo } from '../nucleo/navegacion';
import { fotosBanda } from '../pantallas/banda';
import { openSheet } from '../pantallas/ficha';
import { ciudades, fotosRuta } from '../pantallas/ruta';

/* ===== vida: escenas al bajar, números que cuentan, meses que se encienden ===== */
export const VID = {
  raf: 0,
  mov: [],
  quieto: () => MOV.quieto() || !('IntersectionObserver' in window),
  lim: (x) => Math.max(0, Math.min(1, x)),
  pl: (n, a, b) => n + ' ' + (n === 1 ? a : b),
  /* f(e) una sola vez, al entrar en pantalla; ya:false deja todo en su estado final */
  alVer(e, f, m?) {
    if (!e || VID.quieto()) return;
    const o = new IntersectionObserver(
      (x) => {
        if (x.some((y) => y.isIntersecting)) {
          o.disconnect();
          f(e);
        }
      },
      { rootMargin: m || '0px 0px -12% 0px' },
    );
    o.observe(e);
  },
  tic() {
    if (!VID.raf)
      VID.raf = requestAnimationFrame(() => {
        VID.raf = 0;
        VID.pinta();
      });
  },
  pinta() {
    const H = innerHeight,
      he = $('hero');
    if (VID.quieto()) {
      he.style.removeProperty('--hp');
      return;
    }
    if (he.offsetHeight) he.style.setProperty('--hp', VID.lim(scrollY / (he.offsetHeight * 0.75)).toFixed(3));
    if ($('historia').hidden) return;
    VID.mov = VID.mov.filter((m) => m.e.isConnected);
    VID.mov.forEach((m) => {
      const r = m.e.getBoundingClientRect();
      if ((r.bottom > -H * 0.5 && r.top < H * 1.5) || !m.ya) {
        m.ya = 1;
        m.f(r, H);
      }
    });
  },
  entra(L, o) {
    if (VID.quieto()) return;
    [...L].forEach(
      (e, i) =>
        e &&
        e.animate(
          [
            { opacity: 0, translate: '0 ' + ((o && o.y) || 34) + 'px' },
            { opacity: 1, translate: '0 0' },
          ],
          {
            duration: (o && o.d) || 800,
            delay: ((o && o.t) || 0) + i * ((o && o.p) || 90),
            easing: MOV.curva,
            fill: 'backwards',
          },
        ),
    );
  },
  /* la píldora de la opción elegida se desliza hasta la nueva */
  pos: {},
  pildora(c, k) {
    IDM.ya(c);
    const b = c && c.querySelector('[aria-current=true],[aria-pressed=true]');
    if (!c) return;
    let p = c.querySelector(':scope>.pil');
    if (!b || !b.offsetWidth) {
      if (p) p.remove();
      c.classList.remove('cp');
      delete VID.pos[k];
      return;
    }
    if (!p) {
      p = h('i', { class: 'pil', 'aria-hidden': 'true' });
      c.prepend(p);
    }
    c.classList.add('cp');
    const n = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, a: b.offsetHeight },
      v = VID.pos[k];
    Object.assign(p.style, { left: n.x + 'px', top: n.y + 'px', width: n.w + 'px', height: n.a + 'px' });
    VID.pos[k] = n;
    if (v && (v.x !== n.x || v.w !== n.w) && !VID.quieto())
      p.animate(
        [
          { left: v.x + 'px', width: v.w + 'px' },
          { left: n.x + 'px', width: n.w + 'px' },
        ],
        { duration: 500, easing: MOV.res },
      );
  },
  frase() {
    const n = D.itin.length,
      N = D.meta.name,
      l = PL.length,
      r = D.rest.length,
      a = D.aloj.length,
      c = new Set(D.itin.map((d) => d.c.split(' / ')[0])).size,
      g = PL.filter((p) => p.g === 'Hidden gems').length;
    const u = (n, a, b) => VID.pl(n, a, b).replace(' ', '\u00a0'),
      Y = [r && u(r, 'restaurante', 'restaurantes'), a && u(a, 'alojamiento', 'alojamientos')]
        .filter(Boolean)
        .join(' y ');
    const t = [
      N + (n ? ' en ' + u(n, 'día', 'días') : '') + '.',
      u(l, 'lugar', 'lugares') + (c ? ' y ' + u(c, 'parada', 'paradas') : '') + '.',
      Y && Y + '.',
      g && 'Y ' + u(g, 'rincón', 'rincones') + ' para salirse de la ruta.',
    ].filter(Boolean);
    const e = h('p', { 'data-nt': true }, ...IDM.corta(IDM.junta(t)).flatMap((w) => [h('span', null, w), IDM.sep()])),
      s = h('section', { class: 'esc dicho' }, h('div', { class: 'wrap' }, e));
    if (!VID.quieto()) {
      s.classList.add('mv');
      const S = [...e.children];
      VID.mov.push({
        e,
        f: (r, H) => {
          const q = VID.lim((H * 0.86 - r.top) / (r.height + H * 0.36)) * (S.length + 3);
          S.forEach((x, i) => (x.style.opacity = (0.14 + 0.86 * VID.lim((q - i) / 3)).toFixed(2)));
        },
      });
    }
    return s;
  },
  pasos() {
    const G = ciudades(),
      F = fotosRuta();
    if (G.length < 2) return '';
    const dias = (g) =>
      g.d.length === 1 ? 'Día ' + (g.d[0] + 1) : 'Días ' + (g.d[0] + 1) + ' a ' + (g.d[g.d.length - 1] + 1);
    const T = G.map((g) =>
        h(
          'div',
          null,
          h('p', { class: 'rot' }, dias(g)),
          h('h3', null, g.c.split(' / ')[0]),
          h(
            'ul',
            null,
            ...g.d.slice(0, 4).map((j) => h('li', null, h('b', null, String(j + 1)), D.itin[j].t)),
            g.d.length > 4
              ? h('li', null, 'Y ' + VID.pl(g.d.length - 4, 'día más', 'días más') + ' en el itinerario')
              : null,
          ),
        ),
      ),
      I = G.map((g) => {
        const p = g.d.map((j) => F[j]).find(Boolean);
        return p
          ? h(
              'button',
              {
                'aria-label': 'Abrir ' + p.n,
                style: 'background-image:url("' + ph(p).f + '")',
                on: { click: () => openSheet(p.id) },
              },
              h('span', null, p.n),
            )
          : h('div', { 'aria-hidden': 'true', style: 'display:grid;place-items:center' }, String(g.d[0] + 1));
      }),
      A = h('div', { class: 'av', 'aria-hidden': 'true' }, ...G.map(() => h('i'))),
      s = h(
        'section',
        { class: 'pasos', 'aria-label': 'La ruta, parada por parada', style: '--n:' + (G.length - 1) },
        h(
          'div',
          { class: 'marco' },
          h(
            'div',
            { class: 'wrap caja' },
            h('div', null, h('div', { class: 'tx' }, ...T), A),
            h('div', { class: 'fo2' }, ...I),
          ),
        ),
      );
    if (VID.quieto() || innerHeight < 560) return s;
    s.classList.add('fijo');
    let act = -1;
    const n = G.length - 1,
      su = (x) => {
        x = VID.lim((x - 0.22) / 0.56);
        return x * x * (3 - 2 * x);
      };
    VID.mov.push({
      e: s,
      f: (r, H) => {
        const q = VID.lim(-r.top / (r.height - H)) * n,
          b = Math.min(n, Math.floor(q)),
          z = b + su(q - b),
          k = Math.round(z);
        I.forEach((e, i) => {
          const d = z - i;
          e.style.transform =
            d < 0
              ? 'translateY(' + (Math.min(1, -d) * 104).toFixed(2) + '%)'
              : 'scale(' + (1 - Math.min(1, d) * 0.07).toFixed(4) + ')';
          e.style.visibility = d <= -1 || d >= 1.02 ? 'hidden' : '';
        });
        [...A.children].forEach((e, i) => e.style.setProperty('--v', VID.lim(z - i + 1).toFixed(3)));
        if (k !== act) {
          act = k;
          T.forEach((e, i) => {
            e.className = i === k ? 'on' : i < k ? 'ya' : '';
            e.inert = i !== k;
          });
          I.forEach((e, i) => (e.inert = i !== k));
        }
      },
    });
    return s;
  },
  mosaico() {
    const B: any = fotosBanda(),
      tm = new Set(POR.top()),
      gem = PL.filter((p) => p.g === 'Hidden gems'),
      fg = gem.find((p) => ph(p) && !tm.has(p) && !Object.values(B).includes(p)) || gem.find(ph),
      ab = (L, n) => L.slice(0, n).flatMap((x, i) => (i ? [', ', x] : [x])),
      lo = D.aloj.length ? Math.min(...D.aloj.map((a) => a.p).filter((x) => x > 0)) : 0;
    const X = [
      D.rest.length && [
        B.comer,
        VID.pl(D.rest.length, 'restaurante', 'restaurantes'),
        ab(
          D.rest.map((r) => r.n),
          3,
        ),
        () => go('comer'),
      ],
      D.aloj.length && [
        B.dormir,
        VID.pl(D.aloj.length, 'alojamiento', 'alojamientos'),
        isFinite(lo) && lo ? 'Desde ' + clp(lo) + ' la noche para dos' : '',
        () => go('dormir'),
      ],
      gem.length && [
        fg || B.cuando,
        gem.length === 1 ? '1 hidden gem' : gem.length + ' hidden gems',
        ab(
          gem.map((p) => p.n),
          3,
        ),
        () => {
          S.grupo = 'Hidden gems';
          POR.ver(true);
        },
      ],
      [B.costos, 'Tu viaje, a tu manera', 'Guarda lugares con la estrella y arma tus días', () => go('viaje')],
    ].filter(Boolean);
    const L = X.map(([p, t, s, f]) => {
      const fd = h('i', { class: 'fd' }),
        i = p && ph(p);
      if (i) fd.style.backgroundImage = 'url("' + i.f + '")';
      const b = h('button', { on: { click: f } }, fd, h('b', null, t), s ? h('small', null, ...[].concat(s)) : null);
      if (!VID.quieto())
        VID.mov.push({
          e: b,
          f: (r, H) => {
            fd.style.transform =
              'translateY(' + ((VID.lim((r.top + r.height) / (H + r.height)) * 2 - 1).toFixed(3) as any) * -7 + '%)';
          },
        });
      return b;
    });
    return h(
      'section',
      { class: 'esc mos' },
      h('div', { class: 'wrap' }, h('h2', null, 'De un vistazo'), h('div', { class: 'mosa' }, ...L)),
    );
  },
  /* historia ya armada: suma las escenas y prepara lo que se anima al verlo */
  arma(nuevo) {
    const H = $('historia'),
      E = [...H.children],
      di = E.find((e) => e.querySelector('.par2')),
      me = H.querySelector('.mes2'),
      im = H.querySelector('.impd');
    VID.mov = [];
    H.prepend(VID.frase());
    if (di) di.after(VID.pasos());
    H.append(VID.mosaico());
    const m1 = H.querySelector('.enorme.med');
    if (m1 && m1.textContent.length > 20) m1.classList.add('lar');
    if (me) {
      [...me.children].forEach((e, i) => e.style.setProperty('--i', i));
      if (nuevo && !VID.quieto()) {
        me.classList.add('esp');
        VID.alVer(me, () => me.classList.remove('esp'), '0px 0px -22% 0px');
      }
    }
    if (nuevo) {
      const d = di && di.querySelector('.enorme');
      if (d) {
        const n = D.itin.length;
        VID.alVer(d, () => VID.numero(d, n, (k) => k + (k === 1 ? ' día' : ' días')));
      }
      const g = H.querySelector('.gasto .enorme'),
        v = POR.val;
      VID.alVer(g, () => {
        if (POR.val === v && g.isConnected) POR.cuenta(g, v * 0.35, v);
      });
      document
        .querySelectorAll('#gal .fila')
        .forEach((f) =>
          VID.alVer(f, () => VID.entra([...f.querySelectorAll('.card')].slice(0, 6), { y: 0, p: 70, d: 700 })),
        );
      VID.portada();
    }
    document.querySelectorAll('#gal .carr').forEach(VID.carr);
    VID.pildora(H.querySelector('.seg3'), 'seg3');
    VID.pinta();
  },
  numero(e, n, f) {
    const t0 = performance.now(),
      p = (t) => {
        const k = Math.min(1, (t - t0) / 800);
        e.textContent = f(Math.max(1, Math.round(n * (1 - (1 - k) ** 3))));
        if (k < 1 && e.isConnected) requestAnimationFrame(p);
      };
    requestAnimationFrame(p);
  },
  portada() {
    if (VID.quieto() || scrollY > 200 || S.tab !== 'explorar' || S.todo) return;
    const he = $('hero');
    VID.entra([$('hName'), $('hP'), ...he.querySelectorAll('.acts>*')], { y: 46, d: 1000, t: 80 });
    he.animate([{ scale: 1.07 }, { scale: 1 }], { duration: 1400, easing: 'cubic-bezier(.2,.7,.2,1)' });
  },
  /* las fotos del carrusel se corren más lento que las tarjetas */
  carr(c) {
    if (VID.quieto()) return;
    let r = 0;
    const f = () => {
      r = 0;
      const W = innerWidth;
      [...c.children].forEach((k) => {
        const b = k.getBoundingClientRect(),
          p = k.querySelector('.ph');
        if (b.right < -80 || b.left > W + 80 || !p.style.backgroundImage) return;
        p.style.backgroundPositionX = (50 + ((b.left + b.width / 2 - W / 2) / W) * 46).toFixed(1) + '%';
      });
    };
    c.addEventListener(
      'scroll',
      () => {
        r = r || requestAnimationFrame(f);
      },
      { passive: true },
    );
    f();
  },
  mapa(b) {
    if (!b || VID.quieto()) return;
    const s = b.querySelector('svg.mapa,svg');
    if (!s) return;
    s.querySelectorAll('.tramo').forEach((p, i) => {
      p.setAttribute('pathLength', 1);
      p.animate(
        [
          { strokeDasharray: '1 1', strokeDashoffset: 1 },
          { strokeDasharray: '1 1', strokeDashoffset: 0 },
        ],
        { duration: 520, delay: 200 + i * 260, easing: 'ease-in-out', fill: 'backwards' },
      ).onfinish = () => p.removeAttribute('pathLength');
    });
    const ru = s.querySelector('.tramo');
    s.querySelectorAll('.mp').forEach((g, i) => {
      const o = { duration: 460, delay: 120 + i * (ru ? 260 : 26), easing: MOV.res, fill: 'backwards' };
      g.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, easing: 'ease-out' });
      g.querySelectorAll('.cu').forEach((c) => {
        c.style.transformBox = 'fill-box';
        c.style.transformOrigin = 'center';
        c.animate([{ scale: 0.2 }, { scale: 1 }], o);
      });
    });
  },
  pestana(k) {
    if (VID.quieto()) return;
    const s = $('s-' + k);
    if (k === 'cuando') {
      const m = matchMedia('(max-width:760px)').matches;
      s.querySelectorAll('.anio i').forEach((e, i) =>
        e.animate([{ transform: m ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], {
          duration: 760,
          delay: 120 + i * 45,
          easing: MOV.curva,
          fill: 'backwards',
        }),
      );
    }
    if (k === 'ruta') {
      setTimeout(() => VID.mapa([...s.querySelectorAll('.mapbox')].find((e) => e.offsetHeight)), 90);
      s.querySelectorAll('.par').forEach((p) =>
        VID.alVer(p, () => VID.entra(p.querySelectorAll('.day'), { y: 30, p: 80, d: 650 }), '0px 0px -4% 0px'),
      );
    }
    if (k === 'comer' || k === 'dormir' || k === 'costos')
      VID.entra([...s.children].filter((e) => e.offsetHeight).slice(0, 5), { y: 26, p: 70, d: 620 });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarVID() {
  {
    const pi = POR.pinta,
      ir = go;
    let pais = null;
    POR.pinta = function () {
      const nuevo = pais !== S.c;
      pais = S.c;
      pi.call(POR);
      VID.arma(nuevo);
      if (nuevo)
        VID.alVer(
          document.querySelector('#s-explorar .mapbox'),
          (e) => setTimeout(() => VID.mapa(e), 120),
          '0px 0px -25% 0px',
        );
    };
    ponerGo(function (k, n) {
      const a = S.tab;
      ir(k, n);
      VID.pildora($('nav'), 'nav');
      if (S.tab !== a) VID.pestana(S.tab);
      VID.tic();
    });
    addEventListener('scroll', VID.tic, { passive: true });
    let an = innerWidth;
    addEventListener('resize', () => {
      VID.pildora($('nav'), 'nav');
      if (innerWidth !== an) {
        an = innerWidth;
        VID.pildora(document.querySelector('#historia .seg3'), 'seg3');
      }
      VID.tic();
    });
    if (document.fonts)
      document.fonts.ready.then(() => {
        delete (VID.pos as any).nav;
        if ($('nav').children.length) VID.pildora($('nav'), 'nav');
      });
  }
}
