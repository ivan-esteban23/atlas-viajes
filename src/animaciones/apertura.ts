import { VID } from './escenas';
import { ISL } from './isla';
import { MOV } from './movimiento';
import { NIV } from './niveles';
import { PILA } from './pila';
import { ZOO } from './portada-fija';
import { POR } from './portada-pais';
import { GLO } from '../mapas/globo';
import { VUE } from '../mapas/vuelo';
import { setModo } from '../nucleo/apariencia';
import { $, h, root } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { SCL } from '../nucleo/moneda';
import { go, masClose, masOpen, ponerGo, ponerMasClose, ponerMasOpen } from '../nucleo/navegacion';
import { gp, gpClose, gpOpen, ponerGpClose, ponerGpOpen } from '../pantallas/buscador';
import { calcCostos, ponerCalcCostos } from '../pantallas/costos';

/* apertura: el globo vuela desde Santiago y se abre sobre la portada, o se acomoda en Mundo */
export const INI = {
  on: false,
  ok: null,
  async corre() {
    const e = $('ini');
    if (!e || e.hidden || VID.quieto()) {
      if (e) e.remove();
      return;
    }
    INI.on = true;
    const b = h('div', { class: 'igl' }),
      t = e.querySelector('b'),
      li = new Promise((r) => (INI.ok = r));
    e.querySelector('.ibg').after(b);
    b.style.opacity = 0;
    const g: any = GLO.crea(b, { m: 0.46 });
    const fin = () => {
        if (!INI.on) return;
        INI.on = false;
        g.para();
        ['wheel', 'keydown', 'touchmove'].forEach((k) => removeEventListener(k, fin));
        if (GLO.G) {
          GLO.G.cv.style.opacity = '';
          if (S.tab === 'mundo') {
            GLO.G.gira = 14000;
            GLO.G.pide();
          }
        }
        e.remove();
        VUE.quiza();
      },
      es = (p, ms) =>
        Promise.race([
          p.then(
            () => true,
            () => false,
          ),
          new Promise((r) => setTimeout(r, ms, false)),
        ]);
    e.addEventListener('pointerdown', fin);
    ['wheel', 'keydown', 'touchmove'].forEach((k) => addEventListener(k, fin, { passive: true }));
    t.animate(
      [
        { opacity: 0, translate: '0 14px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 600, easing: MOV.curva },
    );
    const si = await es(Promise.all([g.listo, li]), 4500);
    if (!INI.on) return;
    const sale = async () => {
      try {
        await e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).finished;
      } catch (x) {}
      fin();
    };
    if (!si || !D || !['mundo', 'explorar'].includes(S.tab) || S.todo) return sale();
    const c = S.c,
      p = (await g.listo).p[c];
    b.style.opacity = '';
    b.animate(
      [
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 620, easing: MOV.curva },
    );
    if (S.tab === 'mundo') {
      const G = GLO.G,
        mp = !G || $('glo').hidden;
      if (G) G.para();
      const L = G ? G.lo : -66,
        A = G ? G.la : -18;
      g.pon(A, L - 150);
      await g.anima(1150, (k) => g.pon(A, L - 150 * (1 - k)));
      if (!INI.on) return;
      const r = G && G.cv.getBoundingClientRect();
      if (mp || r.bottom < 200 || r.top > innerHeight - 120) return sale();
      const q = b.getBoundingClientRect(),
        d = r.left + r.width / 2 - q.left - q.width / 2 + 'px,' + (r.top + r.height / 2 - q.top - q.height / 2) + 'px',
        o = { duration: 760, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'forwards' };
      e.querySelector('.ibg').animate([{ opacity: 1 }, { opacity: 0 }], o);
      G.cv.style.opacity = 0;
      t.animate([{ opacity: 1 }, { opacity: 0 }], { ...o, duration: 300 });
      VID.entra([...document.querySelectorAll('#s-mundo .mh>*')], { t: 260 });
      try {
        await b.animate(
          [{ transform: 'none' }, { transform: 'translate(' + d + ') scale(' + (G.rad() / g.rad()).toFixed(4) + ')' }],
          o,
        ).finished;
      } catch (x) {}
      return fin();
    }
    if (c === SCL.c || !p) {
      const q = p || SCL;
      g.pon(q[0], q[1] - 150);
      await g.anima(1100, (k) => g.pon(q[0], q[1] - 150 * (1 - k)));
    } else {
      VUE.ya.add(c);
      const a = GLO.vec(...(SCL as any)),
        z = GLO.vec(p[0], p[1]),
        r = { a, b: z, t: 0, guia: 1, g: 3 };
      g.rutas = [r];
      g.pun = [
        { v: a, r: 5 },
        { v: z, r: 6, on: false },
      ];
      g.pon(SCL[0], SCL[1]);
      await g.anima(1450, (k) => {
        r.t = k;
        const q = GLO.ll(GLO.arco(a, z, Math.min(1, k * 1.06)));
        g.pon(q[0], q[1]);
      });
    }
    if (!INI.on) return;
    t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    e.classList.add('abre');
    VID.portada();
    try {
      await e.animate(
        [{ '--r': '0px' }, { '--r': Math.ceil(Math.hypot(innerWidth / 2, innerHeight * 0.54) + 20) + 'px' }],
        { duration: 760, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' },
      ).finished;
    } catch (x) {}
    fin();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarINI() {
  /* ===== enganches de la segunda tanda ===== */
  {
    const fr = VID.frase,
      pi = VID.pinta,
      ar = VID.arma,
      mo = POR.modo,
      qz = VUE.quiza,
      ab = gpOpen,
      ci = gpClose,
      ma = masOpen,
      mc = masClose,
      cc = calcCostos,
      ir = go;
    ZOO.arma();
    VID.frase = () => {
      if (!ZOO.w) return fr();
      const n = VID.mov.length,
        p = fr().querySelector('p');
      VID.mov.length = n;
      ZOO.S = [...p.children];
      ZOO.d.replaceChildren(p);
      ZOO.cabe();
      return '';
    };
    VID.pinta = function () {
      pi.call(VID);
      ZOO.pinta();
    };
    VID.arma = function (n) {
      ar.call(VID, n);
      PILA.arma();
      NIV.arma();
      VID.pinta();
    };
    POR.modo = function () {
      mo.call(POR);
      if (ZOO.w) {
        const a = ZOO.w.style.display;
        ZOO.w.style.display = $('hero').style.display;
        if (a && !ZOO.w.style.display) ZOO.cabe();
      }
    };
    addEventListener('resize', ZOO.cabe);
    if (document.fonts) document.fonts.ready.then(ZOO.cabe);
    VUE.quiza = function () {
      if (!INI.on) qz();
    };
    ponerGpOpen(function () {
      if (!gp.hidden) return;
      const b = ISL.boton();
      ab();
      ISL.abre(b, gp.querySelector('.gpin'), [gp.querySelector('.gph'), ...$('gpr').children]);
      if (!VID.quieto()) gp.animate([{ backgroundColor: 'rgb(0 0 0/0)' }, {}], { duration: 320 });
    });
    ponerGpClose(function () {
      if (!gp.hidden) ISL.cierra(gp.querySelector('.gpin'));
      ci();
    });
    $('cBtn').onclick = $('lupa').onclick = $('mBuscar').onclick = () => gpOpen();
    $('gpx').onclick = () => gpClose();
    ponerMasOpen(function () {
      ma();
      ISL.abre($('masB'), $('mas'), [...$('mas').children], 60);
    });
    ponerMasClose(function () {
      if (!$('mas').hidden) ISL.cierra($('mas'), 60);
      mc();
    });
    ponerCalcCostos(function () {
      const a = [...$('cNv').querySelectorAll('.bar i')].map((e) => e.style.width);
      cc();
      if (S.tab === 'costos' && a.length && !VID.quieto())
        $('cNv')
          .querySelectorAll('.bar i')
          .forEach(
            (e, i) =>
              a[i] !== e.style.width &&
              e.animate([{ width: a[i] }, { width: e.style.width }], { duration: 520, easing: MOV.curva }),
          );
    });
    $('modo').onclick = () => {
      const m = root.dataset.modo === 'claro' ? 'oscuro' : 'claro';
      if (!document.startViewTransition || VID.quieto()) {
        setModo(m);
        return;
      }
      const r = $('modo').getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2,
        R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 10;
      root.classList.add('sint');
      const t = document.startViewTransition(() => setModo(m));
      t.ready
        .then(() =>
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
            { duration: 680, easing: 'cubic-bezier(.45,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
          ),
        )
        .catch(() => {});
      t.finished.finally(() => root.classList.remove('sint'));
    };
    ponerGo(function (k, n) {
      ir(k, n);
      if (INI.ok) {
        INI.ok();
        INI.ok = null;
      }
    });
    INI.corre();
  }
}
