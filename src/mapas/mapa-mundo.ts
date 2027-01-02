import { MAN, byCode } from '../datos/paises';
import { h, sv } from '../nucleo/dom';
import { DIA } from '../viaje/diario';

/* mapa del mundo */
export const WMD: any = {};

export const wLoad = () =>
  WMD.p ||
  (WMD.p = fetch('data/W.json')
    .then((r) => {
      if (!r.ok) throw 0;
      return r.json();
    })
    .catch((e) => {
      delete WMD.p;
      throw e;
    }));

export const WREG = {
  Mundo: [-180, 180, -60, 82],
  Europa: [-26, 48, 34, 72],
  Asia: [25, 150, -12, 58],
  África: [-26, 64, -38, 38],
  América: [-172, -30, -58, 74],
  Oceanía: [102, 215, -50, 12],
};

export function worldMap(box, o) {
  o = o || {};
  const svg = sv('svg', { role: 'group', 'aria-label': o.label || 'Mapa del mundo con los destinos del Atlas' }),
    ctl: any = {};
  let VB = { x: -180, y: -82, w: 360, h: 142 },
    W = null,
    sel = o.sel || null,
    pts = new Map(),
    drag = null,
    moved = false;
  const zin = h('button', { 'aria-label': 'Acercar', on: { click: () => zoom(0.6) } }, '+'),
    zout = h('button', { 'aria-label': 'Alejar', on: { click: () => zoom(1.6) } }, '−'),
    zfit = h(
      'button',
      { 'aria-label': 'Ver todo', style: 'font-size:14px', on: { click: () => fit(o.caja ? null : 'Mundo') } },
      '⤢',
    );
  box.replaceChildren(svg, h('div', { class: 'zoom' }, zin, zout, zfit));
  const asp = () => {
    const r = svg.getBoundingClientRect();
    return r.width && r.height ? r.width / r.height : 2.4;
  };
  function setBox(b) {
    const a = asp();
    let [x0, x1, la0, la1] = b,
      y0 = -la1,
      y1 = -la0,
      w = x1 - x0,
      hh = y1 - y0;
    if (w / hh < a) w = hh * a;
    else hh = w / a;
    VB = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - hh / 2, w, h: hh };
    draw();
  }
  function fit(k) {
    const b =
      o.caja && k == null ? o.caja : o.route && o.route.length && W && k == null ? routeBox() : WREG[k || 'Mundo'];
    setBox(b);
  }
  function routeBox() {
    const a = o.route.map((c) => W.p[c]).filter(Boolean);
    if (!a.length) return WREG.Mundo;
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    a.forEach(([la, lo]) => {
      x0 = Math.min(x0, lo);
      x1 = Math.max(x1, lo);
      y0 = Math.min(y0, la);
      y1 = Math.max(y1, la);
    });
    const px = Math.max(26, (x1 - x0) * 0.35),
      py = Math.max(12, (y1 - y0) * 0.3);
    return [Math.max(-180, x0 - px), Math.min(215, x1 + px), Math.max(-60, y0 - py), Math.min(82, y1 + py)];
  }
  function zoom(f, fx = 0.5, fy = 0.5, base?) {
    const b = base || VB,
      nw = Math.min(380, Math.max(6, b.w * f)),
      nh = (b.h * nw) / b.w;
    VB = { x: b.x + (b.w - nw) * fx, y: b.y + (b.h - nh) * fy, w: nw, h: nh };
    draw();
  }
  const pick = (c) => {
    sel = c;
    draw();
    o.onPick && o.onPick(c);
  };
  function draw() {
    if (!W) return;
    svg.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w} ${VB.h}`);
    svg.style.touchAction = VB.w < 340 ? 'none' : 'pan-y';
    const r = svg.getBoundingClientRect(),
      u = VB.w / (r.width || 600),
      mk = o.mark || new Set();
    svg.querySelectorAll('.ca').forEach((e) => {
      const c = e.dataset.c;
      e.classList.toggle('on', mk.has(c));
      e.classList.toggle('vst', !o.only && !mk.has(c) && DIA.vis().has(c));
      e.classList.toggle('sel', c === sel);
      e.classList.toggle('ot', !!o.only && !o.only.has(c));
    });
    const dg = svg.querySelector('#wd'),
      rg = svg.querySelector('#wr');
    dg.replaceChildren();
    rg.replaceChildren();
    const seq = o.route ? o.route.filter((c) => W.p[c]) : [];
    if (seq.length > 1)
      rg.append(sv('polyline', { points: seq.map((c) => W.p[c][1] + ',' + -W.p[c][0]).join(' '), class: 'rt' }));
    const lab = [];
    MAN.forEach((m) => {
      const c = m.code,
        p = W.p[c];
      if (!p || o.pts || (o.only && !o.only.has(c))) return;
      const on = mk.has(c),
        n = o.num ? seq.indexOf(c) + 1 : 0,
        rr = (o.num ? 10 : on ? 6.2 : r.width < 600 ? 2.8 : 3.8) * u;
      [0, 360].forEach((sh) => {
        const lo = p[1] + (sh && p[1] < -100 ? sh : 0);
        if (sh && p[1] >= -100) return;
        const g = sv('g', {});
        const dot = sv('circle', {
          cx: lo,
          cy: -p[0],
          r: rr,
          class: 'dot' + (on ? ' on' : !o.only && DIA.vis().has(c) ? ' vst' : '') + (c === sel ? ' sel' : ''),
          tabindex: 0,
          role: 'button',
          'aria-label': m.name,
        });
        const t = sv('title', {});
        t.textContent = m.name;
        dot.append(t);
        if (!o.static) {
          dot.addEventListener('click', () => {
            if (!moved) pick(c);
          });
          dot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') pick(c);
          });
        }
        g.append(dot);
        if (n) {
          const tx = sv('text', { x: lo, y: -p[0] + 3.6 * u, class: 'nm', style: `font-size:${11 * u}px` });
          tx.textContent = String(n);
          g.append(tx);
        }
        dg.append(g);
        if (o.num || VB.w < 70 || c === sel) lab.push([lo, -p[0], m.name, c === sel ? 2 : n ? 1 : 0]);
      });
    });
    /* puntos de lugares sueltos (Viajar por tipo de lugar) */
    if (o.pts) {
      const rr = (r.width < 600 ? 4.2 : 5) * u;
      o.pts
        .slice()
        .sort((a, b) => ((a === o.pt) as any) - ((b === o.pt) as any))
        .forEach((x) =>
          [0, 360].forEach((sh) => {
            if (sh && x.lo >= -100) return;
            const dot = sv('circle', {
              cx: x.lo + sh,
              cy: -x.la,
              r: x === o.pt ? rr * 1.5 : rr,
              class: 'dot' + (x === o.pt ? ' on sel' : ''),
              role: 'button',
              'aria-label': x.n,
            });
            if (!sh) dot.setAttribute('tabindex', 0);
            const t = sv('title', {});
            t.textContent = x.n;
            dot.append(t);
            const el = () => {
              o.pt = x;
              draw();
              o.onPt && o.onPt(x);
            };
            dot.addEventListener('click', () => {
              if (!moved) el();
            });
            dot.addEventListener('keydown', (e) => {
              if (e.key === 'Enter') el();
            });
            dg.append(dot);
          }),
        );
    }
    const placed = [];
    lab
      .sort((a, b) => b[3] - a[3])
      .forEach(([x, y, t]) => {
        const w = t.length * 6.3 * u,
          hh = 13 * u,
          bx = x + 9 * u,
          by = y - hh / 2;
        if (placed.some((q) => bx < q[0] + q[2] && bx + w > q[0] && by < q[1] + q[3] && by + hh > q[1])) return;
        placed.push([bx, by, w, hh]);
        const tx = sv('text', {
          x: bx,
          y: y + 4 * u,
          class: 'wl',
          style: `font-size:${12 * u}px;stroke-width:${3 * u}px`,
        });
        tx.textContent = t;
        dg.append(tx);
      });
  }
  ctl.fit = fit;
  ctl.draw = draw;
  ctl.puntos = (P, x, b) => {
    o.pts = P;
    o.pt = x;
    o.only = new Set(P.map((y) => y.c));
    o.caja = b;
    if (W) fit(b ? null : 'Mundo');
  };
  ctl.set = (k, v) => {
    if (k === 'mark') o.mark = v;
    if (k === 'sel') sel = v;
    draw();
  };
  ctl.region = (k) => fit(k);
  svg.addEventListener('pointerdown', (e) => {
    if (e.target.closest && e.target.closest('.zoom')) return;
    moved = false;
    pts.set(e.pointerId, e);
    drag = { x: e.clientX, y: e.clientY, vb: { ...VB }, d0: pd() };
  });
  svg.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, e);
    if (pts.size === 2 && drag && drag.d0) {
      const d = pd(),
        a = [...pts.values()],
        r = svg.getBoundingClientRect();
      moved = true;
      zoom(
        drag.d0 / d,
        ((a[0].clientX + a[1].clientX) / 2 - r.left) / r.width,
        ((a[0].clientY + a[1].clientY) / 2 - r.top) / r.height,
        drag.vb,
      );
      return;
    }
    if (pts.size === 1 && drag) {
      const r = svg.getBoundingClientRect(),
        dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
      if (moved) {
        VB.x = drag.vb.x - (dx * drag.vb.w) / r.width;
        VB.y = drag.vb.y - (dy * drag.vb.h) / r.height;
        draw();
      }
    }
  });
  const up = (e) => {
    pts.delete(e.pointerId);
    if (!pts.size) {
      drag = null;
      setTimeout(() => (moved = false), 60);
    }
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  const pd = () => {
    const a = [...pts.values()];
    return a.length === 2 ? Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY) : 0;
  };
  svg.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.shiftKey) return;
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoom(e.deltaY > 0 ? 1.25 : 0.8, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    },
    { passive: false },
  );
  new ResizeObserver(() => {
    if (W && svg.getBoundingClientRect().width) fit(o.caja || (o.route && o.route.length) ? null : ctl.cur || 'Mundo');
  }).observe(svg);
  wLoad()
    .then((w) => {
      W = w;
      const land = sv('path', { d: W.land, class: 'ln' }),
        cg = sv('g', {});
      Object.entries(W.c).forEach(([c, d]) => {
        if (!byCode[c]) return;
        const p = sv('path', { d, class: 'ca', 'data-c': c });
        if (!o.static && !o.only) {
          p.addEventListener('click', () => {
            if (!moved) pick(c);
          });
        }
        const t = sv('title', {});
        t.textContent = byCode[c].name;
        p.append(t);
        cg.append(p);
      });
      svg.append(
        sv('rect', { x: -9999, y: -9999, width: 99999, height: 99999, fill: 'var(--sea)' }),
        land,
        cg,
        sv('g', { id: 'wr' }),
        sv('g', { id: 'wd' }),
      );
      fit(o.caja || (o.route && o.route.length) ? null : 'Mundo');
    })
    .catch(() => box.append(h('div', { class: 'empty' }, 'No se pudo cargar el mapa. Revisa tu conexión.')));
  return ctl;
}
