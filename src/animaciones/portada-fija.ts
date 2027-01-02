import { VID } from './escenas';
import { $, h } from '../nucleo/dom';

/* ===== segunda tanda: portada fija, tarjetas que se apilan, niveles, menú, modo y apertura ===== */
export const ZOO: any = {
  w: null,
  d: null,
  S: [],
  arma() {
    if (ZOO.w || VID.quieto()) return;
    const he = $('hero'),
      w = (ZOO.w = h('div', { class: 'escn', id: 'escn' }));
    he.before(w);
    w.append(he);
    he.append((ZOO.d = h('div', { class: 'hdi' })));
  },
  /* la frase no puede pasar del alto de la pantalla: se achica si hace falta */
  cabe() {
    const p = ZOO.d && ZOO.d.firstChild;
    if (!p || !p.offsetHeight) return;
    let f = 1;
    do {
      p.style.setProperty('--f', f.toFixed(2));
      f -= 0.06;
    } while (p.offsetHeight > innerHeight - 190 && f > 0.5);
  },
  pinta() {
    const w = ZOO.w;
    if (!w || !w.offsetHeight) return;
    const he = $('hero'),
      H = he.offsetHeight,
      L = w.offsetHeight - H,
      y = scrollY;
    if (y > L + H * 1.2 && ZOO.z === 1 && ZOO.f === 1) return;
    const t = VID.lim(y / L),
      q = VID.lim((t - 0.38) / 0.46),
      f = VID.lim((y - L) / (H * 0.75));
    ZOO.z = t;
    ZOO.f = f;
    he.style.setProperty('--z', t.toFixed(4));
    he.style.setProperty('--he', f.toFixed(3));
    w.classList.toggle('pas', y > H * 0.52);
    ZOO.d.style.setProperty('--o', VID.lim((t - 0.1) / 0.26).toFixed(3));
    if (ZOO.d.firstChild) ZOO.d.firstChild.style.opacity = VID.lim((t - 0.31) / 0.1).toFixed(3);
    const n = q * (ZOO.S.length + 3);
    ZOO.S.forEach((e, i) => {
      const o = (0.16 + 0.84 * VID.lim((n - i) / 3)).toFixed(2);
      if (e._o !== o) e.style.opacity = e._o = o;
    });
  },
};
