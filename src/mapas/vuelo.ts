import { GLO } from './globo';
import { kmd } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { SCL } from '../nucleo/moneda';

/* ===== vuelo desde Santiago: al entrar a un país, y después queda como píldora con la distancia ===== */
export const VUE: any = {
  c: null,
  g: null,
  ya: new Set(),
  pie: 144,
  /* distancia entre el borde de la portada y el nombre, sin contar lo que se mueve al bajar */
  alto() {
    let y = 0;
    for (let e = $('hName'); e && e.id !== 'hero'; e = e.offsetParent) y += e.offsetTop;
    return y;
  },
  /* en teléfonos, el globo del vuelo usa solo el espacio libre sobre el nombre; si no alcanza, vuela en la píldora */
  mide() {
    const e = VUE.e;
    if (innerWidth > 480) {
      e.style.removeProperty('--vg');
      return true;
    }
    const v = Math.min(132, VUE.alto() - 84 - 94);
    if (v < 64) return false;
    e.style.setProperty('--vg', v + 'px');
    return true;
  },
  arma() {
    if (VUE.e) return;
    const lz = h('span', { class: 'vgl' }),
      t = h('span', { class: 'vtx' }, h('b'), h('small', null, 'desde Santiago'));
    VUE.t = t;
    VUE.e = h('button', { class: 'vch pil2', hidden: true, on: { click: () => (VUE.parte as any)(true) } }, lz, t);
    $('hero').append(VUE.e);
    VUE.g = GLO.crea(lz, { foto: true, m: 0.46, fijo: 210 });
  },
  async entra() {
    VUE.arma();
    const c = S.c,
      e = VUE.e;
    VUE.c = c;
    VUE.p = null;
    if (c === SCL.c) {
      e.hidden = true;
      return;
    }
    let d;
    try {
      d = await VUE.g.listo;
    } catch (x) {
      e.hidden = true;
      return;
    }
    if (S.c !== c) return;
    const p = d.p[c];
    if (!p) {
      e.hidden = true;
      return;
    }
    VUE.p = p;
    VUE.km = Math.round(kmd(SCL, p) / 50) * 50;
    VUE.t.firstChild.textContent = VUE.km.toLocaleString(IDM.loc) + ' km';
    e.setAttribute(
      'aria-label',
      'A unos ' + VUE.km.toLocaleString(IDM.loc) + ' km de Santiago en línea recta. Repetir el vuelo',
    );
    e.title = 'Unos ' + VUE.km.toLocaleString(IDM.loc) + ' km en línea recta';
    e.hidden = false;
    const g = VUE.g,
      b = GLO.vec(p[0], p[1]);
    g.rutas = [{ a: GLO.vec(...(SCL as any)), b, t: 1, fin: 1, g: 7 }];
    g.pun = [{ v: b, r: 16 }];
    g.para();
    g.pon(p[0], p[1], 1);
    e.classList.add('pil2');
    VUE.quiza();
  },
  /* la primera vez que se ve la portada de cada país, el vuelo parte solo */
  quiza() {
    const c = S.c;
    if (VUE.ya.has(c) || VUE.c !== c || !VUE.p || c === SCL.c || GLO.quieto()) return;
    clearTimeout(VUE.tt);
    VUE.tt = setTimeout(() => {
      if (document.querySelector('.lente')) {
        VUE.quiza();
        return;
      }
      if (S.c !== c || S.tab !== 'explorar' || S.todo || scrollY > innerHeight * 0.5 || VUE.v) return;
      VUE.ya.add(c);
      VUE.parte();
    }, 350);
  },
  async parte() {
    const g = VUE.g,
      e = VUE.e,
      c = VUE.c;
    if (!VUE.p || VUE.v || GLO.quieto()) return;
    VUE.v = 1;
    const a = GLO.vec(...(SCL as any)),
      b = GLO.vec(VUE.p[0], VUE.p[1]),
      r = { a, b, t: 0, guia: 1, g: 3 },
      n = VUE.t.firstChild,
      f = (k) => k.toLocaleString(IDM.loc) + ' km';
    g.rutas = [r];
    g.pun = [
      { v: a, r: 5 },
      { v: b, r: 5, on: false },
    ];
    g.pon(SCL[0], SCL[1], 1);
    if (VUE.mide()) e.classList.remove('pil2');
    n.textContent = f(0);
    await new Promise((s) => setTimeout(s, 480));
    const ok = await g.anima(Math.min(2600, 1500 + VUE.km / 12), (k) => {
      r.t = k;
      const q = GLO.ll(GLO.arco(a, b, Math.min(1, k * 1.06)));
      g.pon(q[0], q[1]);
      n.textContent = f(Math.round((VUE.km * k) / 50) * 50);
    });
    if (ok && VUE.c === c) {
      g.pun = [
        { v: a, r: 5 },
        { v: b, r: 7 },
      ];
      g.pide();
      await new Promise((s) => setTimeout(s, 650));
    }
    VUE.v = 0;
    if (VUE.c === c) {
      g.rutas = [{ a, b, t: 1, fin: 1, g: 7 }];
      g.pun = [{ v: b, r: 16 }];
      g.pon(VUE.p[0], VUE.p[1], 1);
      n.textContent = f(VUE.km);
      e.classList.add('pil2');
    } else VUE.entra();
  },
};
