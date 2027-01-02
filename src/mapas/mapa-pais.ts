import { MOV } from '../animaciones/movimiento';
import { ICO, catIco } from '../datos/iconos';
import { MAN } from '../datos/paises';
import { wLoad } from './mapa-mundo';
import { NEAR, kmd, nLoad, ph } from '../nucleo/datos-pais';
import { $, h, sv } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { D, PL, S, ponerCur } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { epoca } from '../nucleo/meses';
import { go } from '../nucleo/navegacion';
import { ic } from '../nucleo/piezas';
import { toggleFav } from '../nucleo/plan';
import { diasT, enKm, nCorto } from '../nucleo/texto';
import { openSheet } from '../pantallas/ficha';
import { ciudades, paradas } from '../pantallas/ruta';

/* Fiyi y Kiribati cruzan la línea de fecha: el oeste (longitud negativa) se dibuja 360° más allá, para que el país quede entero */
export const giro = () => S.c === 'FJ' || S.c === 'KI',
  LN = (x) => (x < 0 && giro() ? x + 360 : x);

export const tierra = (d, c) =>
  giro()
    ? sv('g', {}, sv('path', { d, class: c }), sv('path', { d, class: c, transform: 'translate(360,0)' }))
    : sv('path', { d, class: c });

/* vecinos con fronteras compartidas (build_vecinos.py); si falla, los de W.json */
export let VP = null;

export const vLoad = () =>
  VP ||
  (VP = fetch('data/V.json')
    .then((r) => {
      if (!r.ok) throw 0;
      return r.json();
    })
    .catch((e) => {
      VP = null;
      throw e;
    }));

export function mapaPro(box, o?) {
  o = o || {};
  let vb = { x: 0, y: 0, w: 10, h: 10 },
    L = [],
    sel = null,
    hov = null,
    modo = o.modo || 'lugares',
    R = [],
    raf = 0,
    fw = 10,
    out = [],
    auto = true,
    k = 1;
  const s = sv('svg', { role: 'group', 'aria-label': o.label || 'Mapa con los lugares' }),
    card = h('div', { class: 'mcard', hidden: true }),
    esc = h('div', { class: 'mesc', 'aria-hidden': 'true' }, h('i'), h('span')),
    lej = h('div', { class: 'mlej' }),
    falta = h('div', { class: 'mfal' }),
    sw = h('div', { class: 'mmodo', role: 'group', 'aria-label': 'Qué muestra el mapa' });
  const bt = (l, x, f) => h('button', { 'aria-label': l, title: l, on: { click: f } }, x);
  const full = bt('Ampliar el mapa', ic('ampliar'), () => {
    const y = box.classList.toggle('full');
    document.body.classList.toggle('mfull', y);
    full.setAttribute('aria-label', y ? 'Reducir el mapa' : 'Ampliar el mapa');
    if (!sel) requestAnimationFrame(() => fit());
  });
  box.replaceChildren(
    s,
    sw,
    h(
      'div',
      { class: 'zoom' },
      bt('Acercar', '+', () => zoom(0.55, 0.5, 0.5, 1)),
      bt('Alejar', '−', () => zoom(1.8, 0.5, 0.5, 1)),
      bt('Ver todo', ic('todo'), () => {
        cerrar();
        fit(1);
      }),
      o.foco ? null : full,
    ),
    lej,
    esc,
    falta,
    card,
  );
  if (!o.foco)
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && box.classList.contains('full') && !$('sheet').classList.contains('on')) full.click();
    });
  const X = (p) => LN(p.lng) * k,
    Y = (p) => -p.lat,
    rc = () => s.getBoundingClientRect(),
    px = () => vb.w / (rc().width || 600);
  let gR, gP;
  function base() {
    k = Math.max(0.2, Math.cos(((o.foco ? o.foco.lat : D.meta.lat0) * Math.PI) / 180));
    const own = (c) => tierra(D.meta.path, c),
      g = sv('g', { transform: `scale(${k},-1)` }, own('h3'), own('h2'), own('h1')),
      vec = sv('g', { transform: `scale(${k},1)` }),
      g2 = sv('g', { transform: `scale(${k},-1)` }, own('tierra'));
    gR = sv('g', {});
    gP = sv('g', {});
    s.replaceChildren(g, vec, g2, gR, gP);
    const c0 = S.c;
    vLoad()
      .then((V) => {
        if (S.c !== c0 || !vec.isConnected) return;
        vec.append(tierra(Object.values(V).join(''), 'vec'));
      })
      .catch(() =>
        wLoad()
          .then((W) => {
            if (S.c === c0 && vec.isConnected)
              vec.append(
                tierra(
                  W.land +
                    Object.entries(W.c)
                      .filter(([c]) => c !== c0)
                      .map((x) => x[1])
                      .join(''),
                  'vec',
                ),
              );
          })
          .catch(() => {}),
      );
    wLoad()
      .then((W) => {
        if (S.c !== c0 || !vec.isConnected) return;
        VEC = W.p;
        pinta();
      })
      .catch(() => {});
    R = o.foco ? [] : paradas();
    if (!NEAR && !o.foco)
      nLoad().then(() => {
        if (S.c === c0) {
          R = paradas();
          modos();
          if (modo === 'ruta') fit();
          else pinta();
        }
      });
    if (modo === 'ruta' && !o.modo) modo = 'lugares';
    cerrar(1);
    modos();
  }
  let VEC = null;
  function modos() {
    if (o.foco || o.modo || R.length < 2) {
      sw.replaceChildren();
      return;
    }
    sw.replaceChildren(
      ...[
        ['lugares', 'Lugares'],
        ['ruta', 'Ruta de ' + D.itin.length + ' días'],
      ].map(([m, l]) =>
        h(
          'button',
          {
            'aria-pressed': modo === m,
            on: {
              click: () => {
                modo = m;
                cerrar(1);
                modos();
                fit(1);
              },
            },
          },
          l,
        ),
      ),
    );
  }
  /* encuadre: los lugares muy lejanos no achican el resto, quedan señalados en el borde */
  function encuadre() {
    if (o.foco) {
      const p = o.foco,
        d = PL.filter((q) => q !== p && q.lat != null)
          .map((q) => Math.hypot(X(q) - X(p), q.lat - p.lat))
          .filter((x) => x > 0.01)
          .sort((a, b) => a - b),
        r = Math.min(3.2, Math.max(D.meta.step >= 2 ? 0.6 : 0.15, (d[Math.min(2, d.length - 1)] || 0.8) * 1.25));
      out = [];
      return [X(p) - r, X(p) + r, Y(p) - r, Y(p) + r];
    }
    let A = modo === 'ruta' && R.length ? R : (L.length ? L : PL).filter((p) => p.lat != null);
    out = [];
    const caja = (a) => {
        const x = a.map(X),
          y = a.map(Y);
        return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
      },
      t = (b) => Math.max(b[1] - b[0], b[3] - b[2]);
    if (modo !== 'ruta' && A.length >= 6) {
      let B = A,
        C = A.slice();
      for (let n = Math.floor(A.length * 0.18); n > 0; n--) {
        const mx = C.map(X).sort((a, b) => a - b)[C.length >> 1],
          my = C.map(Y).sort((a, b) => a - b)[C.length >> 1],
          f = C.reduce((a, p) => (Math.hypot(X(p) - mx, Y(p) - my) > Math.hypot(X(a) - mx, Y(a) - my) ? p : a));
        C = C.filter((p) => p !== f);
        if (t(caja(C)) < t(caja(B)) * 0.66) B = C;
        else if (S.c !== 'US') break;
      }
      /* EE. UU.: Alaska y Hawái se evalúan juntos */ out = A.filter((p) => !B.includes(p));
      A = B;
    }
    return A.length ? caja(A) : [0, 1, 0, 1];
  }
  function fit(anim?) {
    const r = rc();
    if (!r.width) return;
    let [x0, x1, y0, y1] = encuadre();
    const mn = o.foco ? 0 : D.meta.step >= 5 ? 2.5 : D.meta.step >= 2 ? 1 : 0.25,
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2;
    let w = Math.max(x1 - x0, mn),
      hh = Math.max(y1 - y0, mn);
    const m = o.foco
        ? [0, 0, 0, 0]
        : r.width < 600
          ? [30, sw.childElementCount ? 68 : 30, 80, 46]
          : [56, sw.childElementCount ? 76 : 44, 96, 64],
      iw = r.width - m[0] - m[2],
      ih = r.height - m[1] - m[3];
    const q = o.foco ? Math.min(w / iw, hh / ih) : Math.max(w / iw, hh / ih);
    w = r.width * q;
    hh = r.height * q;
    const dx = ((m[2] - m[0]) / 2) * q,
      dy = ((m[3] - m[1]) / 2) * q;
    fw = w;
    auto = true;
    a_({ x: cx - w / 2 + dx, y: cy - hh / 2 + dy, w, h: hh }, anim);
  }
  function a_(t, anim) {
    cancelAnimationFrame(raf);
    desl = false;
    if (!anim || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      vb = t;
      pinta();
      return;
    }
    const f = { ...vb },
      t0 = performance.now(),
      paso = (n) => {
        const q = Math.min(1, (n - t0) / 420),
          e = 1 - Math.pow(1 - q, 3);
        vb = { x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e, w: f.w + (t.w - f.w) * e, h: f.h + (t.h - f.h) * e };
        pinta();
        if (q < 1) raf = requestAnimationFrame(paso);
      };
    raf = requestAnimationFrame(paso);
  }
  function zoom(f, fx, fy, anim?, b0?) {
    const b = b0 || vb,
      w = Math.min(fw * 4, Math.max(0.08, b.w * f)),
      hh = (b.h * w) / b.w;
    auto = false;
    a_({ x: b.x + (b.w - w) * fx, y: b.y + (b.h - hh) * fy, w, h: hh }, anim);
  }
  function centra(p, w, anim) {
    const nw = Math.min(vb.w, w || vb.w),
      nh = (vb.h * nw) / vb.w;
    auto = false;
    a_({ x: X(p) - nw / 2, y: Y(p) - nh / 2, w: nw, h: nh }, anim);
  }
  const act = (e, f) => {
    e.addEventListener('click', () => {
      if (!movido) f();
    });
    e.addEventListener('keydown', (x) => {
      if (x.key === 'Enter' || x.key === ' ') {
        x.preventDefault();
        f();
      }
    });
    return e;
  };
  const txt = (x, y, t, c, sz, u, an) => {
    const e = sv('text', {
      x,
      y,
      class: c,
      'text-anchor': an || 'start',
      style: `font-size:${sz * u}px;stroke-width:${3.6 * u}px`,
    });
    e.textContent = t;
    return e;
  };
  let tm = 0;
  const corre = () => {
    s.classList.add('mv');
    clearTimeout(tm);
    tm = setTimeout(() => s.classList.remove('mv'), 140);
  };
  function pinta() {
    if (!gP) return;
    const r = rc();
    if (!r.width) return;
    const nv = `${vb.x} ${vb.y} ${vb.w} ${vb.h}`;
    if (nv !== s.getAttribute('viewBox')) {
      corre();
      s.setAttribute('viewBox', nv);
    }
    const u = vb.w / r.width,
      W = r.width,
      H = r.height,
      ix = (p) => (X(p) - vb.x) / u,
      iy = (p) => (Y(p) - vb.y) / u,
      foc =
        document.activeElement && gP.contains(document.activeElement)
          ? (document.activeElement as any).dataset.i
          : null;
    gR.replaceChildren();
    gP.replaceChildren();
    const oc = [],
      lab = [];
    const choca = (x, y, w, hh) =>
      x < 4 ||
      x + w > W - 4 ||
      y < 4 ||
      y + hh > H - 4 ||
      oc.some((q) => x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + hh > q[1]);
    const rot = (x, y, rad, t, c, sz) => {
      const w = t.length * sz * 0.56 + 4,
        hh = sz + 4;
      for (const [a, b, an] of [
        [x + rad + 5, y - hh / 2, 'start'],
        [x - rad - 5 - w, y - hh / 2, 'end'],
        [x - w / 2, y + rad + 3, 'middle'],
        [x - w / 2, y - rad - hh - 3, 'middle'],
      ])
        if (!choca(a, b, w, hh)) {
          oc.push([a, b, w, hh]);
          const tx = an === 'start' ? a : an === 'end' ? a + w : a + w / 2;
          gP.append(txt(vb.x + tx * u, vb.y + (b + hh * 0.78) * u, t, c, sz, u, an));
          return;
        }
    };
    oc.push([W - 58, 0, 58, o.foco ? 150 : 195]);
    if (sw.childElementCount) oc.push([0, 0, 250, 56]);
    oc.push([0, H - 36, 130, 36]);
    if (modo === 'ruta' && R.length > 1) {
      R.slice(1).forEach((b, i) => {
        const a = R[i],
          x1 = X(a),
          y1 = Y(a),
          x2 = X(b),
          y2 = Y(b),
          d = 0.13;
        gR.append(
          sv('path', {
            d: `M${x1},${y1}Q${(x1 + x2) / 2 + (y2 - y1) * d},${(y1 + y2) / 2 - (x2 - x1) * d} ${x2},${y2}`,
            class: 'tramo',
          }),
        );
      });
      const P = R.map((p) => ({ p, x: ix(p), y: iy(p) }));
      P.forEach((q) => {
        (q as any).a = q.x;
        (q as any).b = q.y;
      });
      for (let n = 0; n < 60; n++)
        for (let i = 0; i < P.length; i++)
          for (let j = i + 1; j < P.length; j++) {
            const A = P[i],
              B = P[j];
            let dx = B.x - A.x,
              dy = B.y - A.y,
              d = Math.hypot(dx, dy);
            if (d < 30) {
              if (d < 0.1) {
                dx = 1;
                dy = 0.4;
                d = 1.1;
              }
              const m = (30 - d) / 2 / d;
              A.x -= dx * m;
              A.y -= dy * m;
              B.x += dx * m;
              B.y += dy * m;
            }
          }
      P.forEach((q) => oc.push([q.x - 14, q.y - 14, 28, 28]));
      P.forEach((q) => {
        const cx = vb.x + q.x * u,
          cy = vb.y + q.y * u,
          on = sel === q.p;
        if (Math.hypot(q.x - (q as any).a, q.y - (q as any).b) > 4)
          gR.append(
            sv('line', { x1: X(q.p), y1: Y(q.p), x2: cx, y2: cy, class: 'guia' }),
            sv('circle', { cx: X(q.p), cy: Y(q.p), r: 2.5 * u, class: 'pto' }),
          );
        const g = sv(
          'g',
          {
            class: 'mp par0' + (on ? ' on' : ''),
            tabindex: 0,
            role: 'button',
            'aria-label': 'Parada ' + (q.p.i + 1) + ': ' + q.p.c,
            'data-i': 'r' + q.p.i,
          },
          sv('circle', { cx, cy, r: 22 * u, class: 'toque' }),
          sv('circle', { cx, cy, r: (on ? 16 : 13) * u, class: 'cu' }),
          txt(cx, cy + 4.8 * u, String(q.p.i + 1), 'num', 14, u, 'middle'),
        );
        gP.append(act(g, () => parada(q.p)));
        lab.push([q.x, q.y, on ? 16 : 13, nCorto(q.p.c), on]);
      });
    } else {
      const V = (o.foco ? PL : L).filter((p) => p.lat != null && p !== o.foco),
        G = [];
      if (o.foco) {
        const p = o.foco;
        G.push({ x: ix(p), y: iy(p), m: [p], f: 1 });
      }
      V.slice()
        .sort(
          (a, b) =>
            ((b.id === sel) as any) - ((a.id === sel) as any) || (S.favs.has(b.id) as any) - (S.favs.has(a.id) as any),
        )
        .forEach((p) => {
          const x = ix(p),
            y = iy(p);
          if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return;
          const q = G.find((g) => Math.hypot(g.x - x, g.y - y) < (g.f ? 31 : 25));
          if (q) {
            if (!q.f && !(q.m[0].id === sel)) q.m.push(p);
            else (q.h = q.h || []).push(p);
          } else G.push({ x, y, m: [p] });
        });
      G.forEach((g) => oc.push([g.x - 14, g.y - 14, 28, 28]));
      G.slice()
        .reverse()
        .forEach((g) => {
          const p = g.m[0],
            n = g.m.length,
            cx = vb.x + g.x * u,
            cy = vb.y + g.y * u,
            on = g.f || g.m.some((q) => q.id === sel || q.id === hov),
            fav = n === 1 && S.favs.has(p.id),
            rad = g.f ? 18 : n > 1 ? 15 : on ? 16 : 13;
          const e = sv('g', {
            class:
              'mp' +
              (n > 1 ? ' gru' : '') +
              (on ? ' on' : '') +
              (fav ? ' fav' : '') +
              (n === 1 && p.approx ? ' apr' : ''),
            tabindex: g.f ? -1 : 0,
            role: g.f ? 'img' : 'button',
            'aria-label': n > 1 ? n + ' lugares: ' + g.m.map((q) => q.n).join(', ') : p.n + (fav ? ', guardado' : ''),
            'data-i': p.id,
          });
          if (on) e.append(sv('circle', { cx, cy, r: (rad + 8) * u, class: 'halo' }));
          e.append(
            sv('circle', { cx, cy, r: 22 * u, class: 'toque' }),
            sv('circle', { cx, cy, r: rad * u, class: 'cu' }),
          );
          if (n > 1) e.append(txt(cx, cy + 4.8 * u, String(n), 'num', 14, u, 'middle'));
          else {
            const z = (g.f ? 0.95 : on ? 0.8 : 0.66) * u,
              i = sv('g', { class: 'gl', transform: `translate(${cx - 12 * z},${cy - 12 * z}) scale(${z})` });
            i.innerHTML = ICO[fav ? 'viaje' : (catIco(p) as any)];
            e.append(i);
          }
          if (!g.f) act(e, () => (n > 1 ? grupo(g.m) : o.foco ? openSheet(p.id) : lugar(p)));
          gP.append(e);
          if (n === 1) lab.push([g.x, g.y, rad, nCorto(p.n), on]);
        });
    }
    lab
      .sort((a, b) => b[4] - a[4])
      .forEach((l) => rot(l[0], l[1], l[2], l[3], 'rot' + (l[4] ? ' on' : ''), l[4] ? 14 : 13));
    if (VEC)
      MAN.forEach((m) => {
        const q = VEC[m.code];
        if (!q || m.code === S.c || m.code === 'XI') return;
        const x = (LN(q[1]) * k - vb.x) / u,
          y = (-q[0] - vb.y) / u,
          w = m.name.length * 8;
        if (x < w / 2 + 6 || x > W - w / 2 - 6 || y < 16 || y > H - 16 || choca(x - w / 2, y - 9, w, 18)) return;
        oc.push([x - w / 2, y - 9, w, 18]);
        gP.prepend(txt(vb.x + x * u, vb.y + (y + 5) * u, m.name, 'pais', 16, u, 'middle'));
      });
    const km = u * 111.32 * 96,
      e10 = Math.pow(10, Math.floor(Math.log10(km))),
      v = [5, 2, 1].find((z) => z * e10 <= km) * e10;
    esc.firstChild.style.width = v / (u * 111.32) + 'px';
    esc.lastChild.textContent = v < 1 ? Math.round(v * 1000) + ' m' : v.toLocaleString(IDM.loc) + ' km';
    const fl =
      modo === 'ruta'
        ? ciudades()
            .filter((g, i) => !R.some((q) => q.i === i))
            .map((g) => g.c)
        : [];
    falta.textContent = fl.length ? 'Sin un punto exacto en el mapa: ' + [...new Set(fl)].join(', ') + '.' : '';
    lej.replaceChildren(
      ...(modo === 'ruta' ? [] : out)
        .map((p) => [p, ix(p), iy(p)])
        .filter(([, x, y]) => x < 0 || y < 0 || x > W || y > H)
        .slice(0, 3)
        .map(([p, x, y], i) => {
          const an = (Math.atan2(y - H / 2, x - W / 2) * 180) / Math.PI,
            b = h(
              'button',
              {
                on: {
                  click: () => {
                    centra(p, fw * 0.6, 1);
                    lugar(p, 1);
                  },
                },
              },
              h('i', { style: `transform:rotate(${an}deg)` }, '→'),
              nCorto(p.n, 22),
            );
          const der = x > W / 2,
            ab = y > H / 2;
          const an_ = nCorto(p.n, 22).length * 7.6 + 48,
            bx = der ? W - 12 - an_ : 12,
            mi = der ? 206 : 66,
            mx = H - 84,
            t0 = ab ? mx - i * 46 : mi + i * 46;
          /* el aviso busca el hueco más cercano, sin tapar puntos ni nombres */
          let t = t0;
          for (let j = 0; j < 60; j++) {
            const z = t0 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 12;
            if (
              z < mi ||
              z > mx ||
              oc.some((q) => bx < q[0] + q[2] && bx + an_ > q[0] && z < q[1] + q[3] && z + 38 > q[1])
            )
              continue;
            t = z;
            break;
          }
          oc.push([bx, t - 4, an_, 46]);
          b.style[der ? 'right' : 'left'] = '12px';
          b.style.top = t + 'px';
          return b;
        }),
    );
    if (foc) {
      const e = gP.querySelector(`[data-i="${CSS.escape(foc)}"]`);
      e && e.focus({ preventScroll: true });
    }
  }
  /* tarjeta al pie del mapa */
  function cerrar(q?) {
    card.hidden = true;
    box.classList.remove('cta');
    sel = null;
    if (!q) pinta();
  }
  function abre(...c) {
    card.replaceChildren(
      ...c.filter(Boolean),
      h('button', { class: 'mx', 'aria-label': 'Cerrar', on: { click: () => cerrar() } }, '×'),
    );
    card.hidden = false;
    box.classList.add('cta');
  }
  const foto = (f, f2, l) =>
    h('button', {
      class: 'mf',
      'aria-label': l,
      style: f ? `background-image:url("${f.f}")` : null,
      on: { click: f2 },
    });
  function visible(p) {
    const r = rc(),
      u = px(),
      x = (X(p) - vb.x) / u,
      y = (Y(p) - vb.y) / u,
      b = r.height - (card.offsetHeight || 0) - 46;
    if (x < 40 || x > r.width - 60 || y < 50 || y > b) {
      const cy = Math.max(60, b * 0.5);
      auto = false;
      a_({ ...vb, x: X(p) - vb.w / 2, y: Y(p) - cy * u }, 1);
    } else pinta();
  }
  function lugar(p, q?) {
    sel = p.id;
    const fav = h(
      'button',
      {
        class: 'btn ghost sm',
        on: {
          click: () => {
            toggleFav(p.id);
            const y = S.favs.has(p.id);
            fav.textContent = y ? '★ Guardado' : '☆ Guardar';
            const c = document.querySelector(`#cards [data-id="${p.id}"] .star`);
            c && c.setAttribute('aria-pressed', y as any);
            pinta();
          },
        },
      },
      S.favs.has(p.id) ? '★ Guardado' : '☆ Guardar',
    );
    abre(
      foto(ph(p), () => openSheet(p.id), 'Abrir ' + p.n),
      h(
        'div',
        { class: 'mt' },
        h('h4', null, p.n),
        h('p', null, p.cat + ', ' + p.city + '. ' + epoca(p) + '.' + (p.approx ? ' Punto aproximado.' : '')),
        h(
          'div',
          { class: 'links' },
          h('button', { class: 'btn sm', on: { click: () => openSheet(p.id) } }, 'Ver ficha'),
          fav,
          h('a', { class: 'lnk', href: maps(p.q), target: '_blank', rel: 'noopener' }, 'Google Maps'),
        ),
      ),
    );
    if (!q) visible(p);
  }
  function grupo(m) {
    const x = m.map(X),
      y = m.map(Y),
      w = Math.max(Math.max(...x) - Math.min(...x), ((Math.max(...y) - Math.min(...y)) * vb.w) / vb.h),
      r = rc();
    if ((w / 0.08) * r.width < 60 || w < 0.004) {
      abre(
        h(
          'div',
          { class: 'mt' },
          h('h4', null, m.length + ' lugares en este punto'),
          h(
            'div',
            { class: 'mli' },
            ...m.map((p) => h('button', { class: 'lnk', on: { click: () => lugar(p) } }, p.n)),
          ),
        ),
      );
      return;
    }
    const nw = Math.max(0.08, Math.min(vb.w * 0.7, w * 2.4)),
      nh = (nw * vb.h) / vb.w;
    auto = false;
    a_(
      {
        x: (Math.min(...x) + Math.max(...x)) / 2 - nw / 2,
        y: (Math.min(...y) + Math.max(...y)) / 2 - nh / 2,
        w: nw,
        h: nh,
      },
      1,
    );
  }
  function parada(p) {
    sel = p;
    const i = R.indexOf(p),
      a = R[i - 1],
      b = R[i + 1],
      ir = (q) =>
        h(
          'button',
          {
            class: 'mnav',
            'aria-label': (q === a ? 'Parada anterior: ' : 'Parada siguiente: ') + (q ? q.c : ''),
            disabled: q ? null : true,
            on: { click: () => q && parada(q) },
          },
          q === a && a ? '←' : q ? '→' : i ? '→' : '←',
        );
    abre(
      p.f ? foto(p.f, () => irDias(p.i), 'Ver los días en ' + p.c) : null,
      h(
        'div',
        { class: 'mt' },
        h('h4', null, p.i + 1 + '. ' + p.c),
        h(
          'p',
          null,
          diasT(p.d) +
            (a && a.i === p.i - 1
              ? '. En línea recta, ' + enKm(kmd([a.lat, a.lng], [p.lat, p.lng])) + ' de ' + nCorto(a.c) + '.'
              : p.i
                ? '.'
                : '. Aquí empieza la ruta.'),
        ),
        h(
          'div',
          { class: 'links' },
          ir(a),
          ir(b),
          h(
            'button',
            { class: 'btn sm', on: { click: () => irDias(p.i) } },
            p.d.length === 1 ? 'Ver el día' : 'Ver los días',
          ),
        ),
      ),
    );
    visible(p);
  }
  const irDias = (i) => {
    if (box.classList.contains('full')) full.click();
    if (S.tab !== 'ruta') go('ruta');
    setTimeout(() => {
      const e = $('par' + i);
      e && e.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };
  /* gestos: en la ficha y en Ruta un dedo desplaza la página y dos mueven el mapa */
  let pts = new Map(),
    dr = null,
    movido = false,
    vx = 0,
    vy = 0,
    tv = 0,
    desl = false;
  const libre = () => !(o.foco || o.modo) || box.classList.contains('full');
  const pin = () => {
    const a = [...pts.values()],
      r = rc();
    return a.length < 2
      ? null
      : {
          d: Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY),
          x: ((a[0].clientX + a[1].clientX) / 2 - r.left) / r.width,
          y: ((a[0].clientY + a[1].clientY) / 2 - r.top) / r.height,
        };
  };
  /* impulso al soltar: v en px/ms, con el roce del globo; si el centro se aleja de los lugares, frena mucho antes */
  function desliza() {
    const P = PL.filter((p) => p.lat != null),
      x = P.map(X),
      y = P.map(Y),
      B = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
    let u = performance.now();
    desl = true;
    const paso = (t) => {
      const dt = Math.min(120, Math.max(0, t - u)),
        r = rc();
      u = t;
      if (!desl || !r.width || MOV.quieto()) {
        desl = false;
        return;
      }
      const q = vb.w / r.width,
        cx = vb.x + vb.w / 2,
        cy = vb.y + vb.h / 2,
        fx = (vx > 0 && cx < B[0]) || (vx < 0 && cx > B[1]),
        fy = (vy > 0 && cy < B[2]) || (vy < 0 && cy > B[3]);
      vb = { ...vb, x: vb.x - vx * dt * q, y: vb.y - vy * dt * q };
      vx *= Math.exp(-dt / (fx ? 60 : 320));
      vy *= Math.exp(-dt / (fy ? 60 : 320));
      pinta();
      if (Math.hypot(vx, vy) > 0.02) raf = requestAnimationFrame(paso);
      else desl = false;
    };
    raf = requestAnimationFrame(paso);
  }
  s.addEventListener('pointerdown', (e) => {
    cancelAnimationFrame(raf);
    const ib = desl;
    desl = false;
    vx = vy = 0;
    pts.set(e.pointerId, e);
    if (pts.size === 1) movido = ib;
    /* el toque que lo frena no abre un lugar */ dr = { x: e.clientX, y: e.clientY, vb: { ...vb }, p: pin() };
  });
  addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, e);
    const r = rc();
    if (pts.size === 2 && dr && dr.p) {
      const q = pin();
      movido = true;
      auto = false;
      const f = dr.p.d / q.d,
        w = Math.min(fw * 4, Math.max(0.08, dr.vb.w * f)),
        hh = (dr.vb.h * w) / dr.vb.w;
      vb = { x: dr.vb.x + dr.vb.w * dr.p.x - w * q.x, y: dr.vb.y + dr.vb.h * dr.p.y - hh * q.y, w, h: hh };
      pinta();
      return;
    }
    if (pts.size === 1 && dr && !dr.p && (e.pointerType !== 'touch' || libre())) {
      const dx = e.clientX - dr.x,
        dy = e.clientY - dr.y;
      if (Math.hypot(dx, dy) > 5) movido = true;
      if (movido) {
        const t = e.timeStamp,
          dt = Math.max(8, t - tv),
          l = (v) => Math.max(-2.6, Math.min(2.6, v)),
          m = dt > 90 ? 0 : 0.5;
        if (tv) {
          vx = vx * m + l((e.clientX - dr.ux) / dt) * (1 - m);
          vy = vy * m + l((e.clientY - dr.uy) / dt) * (1 - m);
        }
        tv = t;
        dr.ux = e.clientX;
        dr.uy = e.clientY;
        auto = false;
        vb = { ...vb, x: dr.vb.x - (dx * vb.w) / r.width, y: dr.vb.y - (dy * vb.h) / r.height };
        pinta();
      }
    }
  });
  const fin = (e) => {
    if (!pts.delete(e.pointerId)) return;
    if (pts.size) {
      const q = [...pts.values()][0];
      dr = { x: q.clientX, y: q.clientY, vb: { ...vb }, p: null };
      vx = vy = tv = 0;
    } else {
      const va =
        e.type === 'pointerup' &&
        movido &&
        dr &&
        !dr.p &&
        tv &&
        e.timeStamp - tv <= 90 &&
        !MOV.quieto() &&
        Math.hypot(vx, vy) > 0.05;
      dr = null;
      tv = 0;
      if (va) desliza();
      setTimeout(() => (movido = false), 60);
    }
  };
  addEventListener('pointerup', fin);
  addEventListener('pointercancel', fin);
  s.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.shiftKey && !box.classList.contains('full')) return;
      e.preventDefault();
      const r = rc();
      zoom((e.deltaY || e.deltaX) > 0 ? 1.18 : 0.85, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    },
    { passive: false },
  );
  s.addEventListener('dblclick', (e) => {
    const r = rc();
    zoom(0.5, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1);
  });
  new ResizeObserver(() => {
    const r = rc();
    if (!r.width) return;
    if (auto) fit();
    else {
      vb.h = (vb.w * r.height) / r.width;
      pinta();
    }
  }).observe(box);
  return {
    base,
    fit,
    pinta,
    lista(a) {
      if (modo === 'ruta' && a.length !== L.length && L.length) {
        modo = 'lugares';
        sel = null;
        cerrar(1);
        modos();
      }
      L = a;
      if (sel && !a.some((p) => p.id === sel)) cerrar(1);
      fit();
    },
    hover(i) {
      if (hov !== i) {
        hov = i;
        if (modo === 'lugares') pinta();
      }
    },
    cerrar,
  };
}

export let MP = null,
  MR = null;

export function initMap() {
  MP = mapaPro($('mapBox'));
  MR = mapaPro($('rutaMapa'), { modo: 'ruta', label: 'Mapa de la ruta sugerida' });
  const c = $('cards');
  c.addEventListener('mouseover', (e) => {
    const x = e.target.closest('[data-id]');
    MP.hover(x ? x.dataset.id : null);
  });
  c.addEventListener('mouseleave', () => MP.hover(null));
}

export function buildMapBase() {
  MP.base();
  MR.base();
  nLoad().then(verRM);
  verRM();
}

export const verRM = () => {
  $('rutaMapa').hidden = paradas().length < 2;
  MR.fit();
};

export function fitMap() {
  MP && MP.fit();
}

export function drawPins(L_) {
  ponerCur(L_);
  MP && MP.lista(L_);
}

export function refreshPins() {
  MP && MP.pinta();
}

export function draw() {
  MP && MP.pinta();
}

/* ficha: mapa cercano, recuadro del país y lugares vecinos con foto */
export function mapaFicha(p) {
  const box = h('div', { class: 'mapbox mfic' }),
    m = mapaPro(box, { foco: p, label: 'Mapa de ' + p.n + ' y sus alrededores' });
  m.base();
  const A = PL.filter((q) => q.lat != null),
    k = Math.max(0.2, Math.cos((D.meta.lat0 * Math.PI) / 180)),
    x = A.map((q) => LN(q.lng) * k),
    y = A.map((q) => -q.lat),
    a = Math.max(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y), 0.4) * 1.3,
    cx = (Math.min(...x) + Math.max(...x)) / 2,
    cy = (Math.min(...y) + Math.max(...y)) / 2;
  box.append(
    h(
      'div',
      { class: 'mloc', 'aria-hidden': 'true' },
      sv(
        'svg',
        { viewBox: `${cx - a / 2} ${cy - a / 2} ${a} ${a}` },
        sv('g', { transform: `scale(${k},-1)` }, tierra(D.meta.path, 'tierra')),
        sv('circle', { cx: LN(p.lng) * k, cy: -p.lat, r: a * 0.055, class: 'aqui' }),
      ),
    ),
  );
  const N = A.filter((q) => q !== p)
    .map((q) => ({ q, d: kmd([p.lat, p.lng], [q.lat, q.lng]) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);
  return h(
    'div',
    null,
    box,
    N.length ? h('h3', null, 'Lugares cercanos') : null,
    N.length
      ? h(
          'div',
          { class: 'mvec' },
          ...N.map(({ q, d }) => {
            const f = ph(q);
            return h(
              'button',
              { on: { click: () => openSheet(q.id) } },
              h('i', { style: f ? `background-image:url("${f.f}")` : null }, f ? null : ic(catIco(q))),
              h('b', null, nCorto(q.n, 34)),
              h('small', null, enKm(d).replace(/^a u/, 'A u').replace(/^a m/, 'A m')),
            );
          }),
        )
      : null,
  );
}
