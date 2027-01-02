import { VID } from '../animaciones/escenas';
import { FIN } from '../animaciones/finales';
import { MOV } from '../animaciones/movimiento';
import { RES } from '../animaciones/resortes';
import { MAN, byCode } from '../datos/paises';
import { wLoad } from './mapa-mundo';
import { store } from '../nucleo/almacen';
import { contOf } from '../nucleo/apariencia';
import { getData, openCountry } from '../nucleo/datos-pais';
import { $, h, root } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { SCL } from '../nucleo/moneda';
import { miniL } from '../nucleo/piezas';
import { markSet } from '../nucleo/plan';
import { showW } from '../pantallas/mundo';

export const GLO: any = {
  tok: 0,
  dat: null,
  G: null,
  quieto: () => MOV.quieto(),
  vec(la, lo) {
    const r = Math.PI / 180,
      c = Math.cos(la * r);
    return [c * Math.sin(lo * r), Math.sin(la * r), c * Math.cos(lo * r)];
  },
  ll: (v) => [(Math.asin(Math.max(-1, Math.min(1, v[1]))) * 180) / Math.PI, (Math.atan2(v[0], v[2]) * 180) / Math.PI],
  ang: (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))),
  /* punto a la fracción t del arco más corto entre dos puntos */
  arco(a, b, t) {
    const w = GLO.ang(a, b),
      s = Math.sin(w);
    if (s < 1e-4) return b;
    const p = Math.sin((1 - t) * w) / s,
      q = Math.sin(t * w) / s;
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
  },
  suave: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  /* contornos como puntos de la esfera, una sola vez para todos los globos */
  datos() {
    return (
      GLO.dat ||
      (GLO.dat = wLoad()
        .then((w) => {
          const an = (d) =>
            d
              .split('M')
              .map((r) => {
                const p = r
                  .replace('Z', '')
                  .split('L')
                  .map((x) => x.split(',').map(Number))
                  .filter((x) => x.length === 2 && !isNaN(x[0] + x[1]));
                if (p.length < 3) return null;
                const o = [];
                p.forEach((a, i) => {
                  const b = p[(i + 1) % p.length],
                    n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5) || 1;
                  for (let k = 0; k < n; k++)
                    o.push(...GLO.vec(-(a[1] + ((b[1] - a[1]) * k) / n), a[0] + ((b[0] - a[0]) * k) / n));
                });
                const c = [0, 0, 0];
                for (let i = 0; i < o.length; i += 3) {
                  c[0] += o[i];
                  c[1] += o[i + 1];
                  c[2] += o[i + 2];
                }
                const l = Math.hypot(...c) || 1;
                c.forEach((q, i) => (c[i] = q / l));
                let m = 1;
                for (let i = 0; i < o.length; i += 3) m = Math.min(m, o[i] * c[0] + o[i + 1] * c[1] + o[i + 2] * c[2]);
                return { v: new Float32Array(o), p, c, r: Math.acos(Math.max(-1, m)) };
              })
              .filter(Boolean);
          return {
            land: an(w.land),
            c: Object.fromEntries(
              Object.entries(w.c)
                .filter((x) => byCode[x[0]])
                .map(([c, d]) => [c, an(d)]),
            ),
            p: w.p,
          };
        })
        .catch((e) => {
          GLO.dat = null;
          throw e;
        }))
    );
  },
  crea(box, o) {
    o = o || {};
    const cv = h('canvas', { 'aria-hidden': 'true' }),
      x = cv.getContext('2d'),
      g: any = {
        cv,
        o,
        la: o.la == null ? SCL[0] : o.la,
        lo: o.lo == null ? SCL[1] : o.lo,
        z: o.z || 1,
        mark: new Set(),
        sel: null,
        rutas: [],
        pun: [],
        nave: null,
        vis: true,
        vl: 0,
        vb: 0,
        gira: 0,
      };
    let D_ = null,
      raf = 0,
      w = 0,
      H = 0,
      dp = 1,
      anim = null,
      col = null,
      ult = 0;
    box.append(cv);
    const lee = () => {
      const s = getComputedStyle(root),
        v = (k) => s.getPropertyValue(k).trim(),
        cl = root.dataset.modo === 'claro';
      col = o.foto
        ? {
            s1: '#16314ae6',
            s2: '#081420f2',
            ld: '#ffffff2e',
            at: '#ffffffc9',
            bd: '#0b1b2a80',
            al: '#8ec5ff',
            ac: '#fff',
            red: '#ff6961',
            ink: '#fff',
            bg: '#0a1622',
          }
        : cl
          ? {
              s1: '#e3f1fb',
              s2: '#a9cfec',
              ld: '#ffffffb8',
              at: v('--ac'),
              bd: '#ffffffb0',
              al: '#7db7ea',
              ac: v('--ac'),
              red: v('--red'),
              ink: '#1d1d1f',
              bg: '#fff',
              ta: 0.5,
            }
          : {
              s1: '#123150',
              s2: '#050f1c',
              ld: '#ffffff24',
              at: v('--ac'),
              bd: '#00000080',
              al: '#3f8fdc',
              ac: v('--ac'),
              red: '#ff6961',
              ink: '#f5f5f7',
              bg: '#050f1c',
              ta: 0.55,
            };
    };
    g.lee = () => {
      lee();
      g.pide();
    };
    const rad = () => Math.min(w, H) * (o.m || 0.43) * g.z;
    g.rad = rad;
    let cl_ = 1,
      sl_ = 0,
      cb = 1,
      sb = 0;
    const pr = (v) => {
      const X = v[0] * cl_ - v[2] * sl_,
        Z = v[0] * sl_ + v[2] * cl_;
      return [X, v[1] * cb - Z * sb, v[1] * sb + Z * cb];
    };
    const giro = () => {
      const r = Math.PI / 180;
      cl_ = Math.cos(g.lo * r);
      sl_ = Math.sin(g.lo * r);
      cb = Math.cos(g.la * r);
      sb = Math.sin(g.la * r);
    };
    /* lo que queda detrás se pega al borde de la esfera */
    const anillos = (L, R, cx, cy) => {
      const lim = (Math.hypot(w, H) / 2 + 30) / R,
        va = lim < 1 ? Math.asin(lim) : 1.571;
      for (const a of L) {
        const c = a.c;
        if (Math.acos(Math.max(-1, Math.min(1, c[1] * sb + (c[0] * sl_ + c[2] * cl_) * cb))) > va + a.r) continue;
        const v = a.v,
          n = v.length,
          gr = g.mov ? (g.z < 2.4 ? (n > 240 ? 12 : n > 90 ? 6 : 3) : n > 150 ? 6 : 3) : g.z < 1.7 && n > 150 ? 6 : 3,
          st = gr;
        if (g.mov && n < 18 && g.z < 2) continue;
        for (let i = 0; i < n; i += st) {
          let X = v[i] * cl_ - v[i + 2] * sl_,
            Z = v[i] * sl_ + v[i + 2] * cl_,
            Y = v[i + 1] * cb - Z * sb;
          if (v[i + 1] * sb + Z * cb < 0) {
            const q = Math.hypot(X, Y) || 1;
            X /= q;
            Y /= q;
          }
          if (lim < 1) {
            X = Math.max(-lim * 1.6, Math.min(lim * 1.6, X));
            Y = Math.max(-lim * 1.6, Math.min(lim * 1.6, Y));
          }
          i ? x.lineTo(cx + X * R, cy - Y * R) : x.moveTo(cx + X * R, cy - Y * R);
        }
        x.closePath();
      }
    };
    function pinta() {
      if (!D_ || !w) return;
      if (!col) lee();
      giro();
      const R = rad(),
        cx = w / 2,
        cy = H / 2,
        T = Math.PI * 2;
      x.setTransform(dp, 0, 0, dp, 0, 0);
      x.clearRect(0, 0, w, H);
      if (R < Math.hypot(w, H) / 2) {
        const a = x.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.16);
        a.addColorStop(0, col.al + '70');
        a.addColorStop(1, col.al + '00');
        x.fillStyle = a;
        x.beginPath();
        x.arc(cx, cy, R * 1.16, 0, T);
        x.fill();
      }
      const s = x.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      s.addColorStop(0, col.s1);
      s.addColorStop(1, col.s2);
      x.fillStyle = s;
      x.beginPath();
      x.arc(cx, cy, R, 0, T);
      x.fill();
      x.beginPath();
      anillos(D_.land, R, cx, cy);
      x.fillStyle = col.ld;
      x.fill();
      x.beginPath();
      for (const c in D_.c) if (!g.mark.has(c) && c !== g.sel) anillos(D_.c[c], R, cx, cy);
      x.globalAlpha = col.ta || 1;
      x.fillStyle = col.at;
      x.fill();
      x.globalAlpha = 1;
      if (w > 120 && !(g.mov && w < 600)) {
        x.strokeStyle = col.bd;
        x.lineWidth = 0.6;
        x.stroke();
      }
      FIN.avanza(g);
      const tin = g.tin || new Map(),
        oro = (c) => !!g.vst && g.vst.has(c) && !g.mark.has(c) && !tin.has(c);
      if (g.mark.size || g.sel) {
        x.beginPath();
        new Set([...g.mark, g.sel]).forEach((c) => D_.c[c] && !oro(c) && anillos(D_.c[c], R, cx, cy));
        x.globalAlpha = 0.85;
        x.fillStyle = g.mark.size && !g.sel && !o.solo ? col.red : col.ac;
        x.fill();
        x.globalAlpha = 1;
      }
      if (g.vst && g.vst.size) {
        x.beginPath();
        g.vst.forEach((c) => oro(c) && D_.c[c] && anillos(D_.c[c], R, cx, cy));
        x.fillStyle = '#f5b301';
        x.fill();
      }
      tin.forEach((q, c) => {
        const L = D_.c[c];
        if (!L || !L.length || !q.k || g.mark.has(c)) return;
        const l = FIN.largo(L),
          u = pr(l.c);
        x.save();
        x.beginPath();
        anillos(L, R, cx, cy);
        x.clip();
        x.beginPath();
        x.arc(cx + u[0] * R, cy - u[1] * R, R * l.r * q.k * 1.05 + 1, 0, T);
        x.fillStyle = '#f5b301';
        x.fill();
        x.restore();
      });
      if (g.sel && oro(g.sel) && D_.c[g.sel]) {
        x.beginPath();
        anillos(D_.c[g.sel], R, cx, cy);
        x.strokeStyle = col.ac;
        x.lineWidth = 2;
        x.stroke();
      }
      const pt = (v) => {
        const q = pr(v);
        return [cx + q[0] * R, cy - q[1] * R, q[2], Math.hypot(q[0], q[1])];
      };
      g.rutas.forEach((r) => {
        const n = 48,
          alt = Math.min(0.32, GLO.ang(r.a, r.b) * 0.16),
          A = (t) => {
            const v = GLO.arco(r.a, r.b, t),
              k = 1 + alt * Math.sin(Math.PI * t);
            return pt([v[0] * k, v[1] * k, v[2] * k]);
          },
          tr = (a, b) => {
            x.beginPath();
            let on = false;
            for (let i = 0; i <= n; i++) {
              const t = a + ((b - a) * i) / n,
                p = A(t);
              if (p[2] < 0 && p[3] < 1) {
                on = false;
                continue;
              }
              on ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]);
              on = true;
            }
            x.stroke();
          };
        x.lineCap = 'round';
        if (r.guia) {
          x.strokeStyle = col.ink;
          x.globalAlpha = 0.28;
          x.lineWidth = 1.5;
          x.setLineDash([2, 6]);
          tr(r.t, 1);
          x.setLineDash([]);
          x.globalAlpha = 1;
        }
        if (r.t > 0) {
          x.strokeStyle = o.foto ? '#fff' : col.ink;
          x.lineWidth = r.g || 2.4;
          tr(0, r.t);
        }
        if (r.t > 0 && r.t < 1 && !r.fin) {
          const p = A(r.t),
            b = A(Math.min(1, r.t + 0.012));
          if (p[2] >= 0 || p[3] > 1) {
            x.fillStyle = o.foto ? '#fff' : col.ink;
            x.save();
            x.translate(p[0], p[1]);
            x.rotate(Math.atan2(b[1] - p[1], b[0] - p[0]));
            x.beginPath();
            x.moveTo(11, 0);
            x.lineTo(2, -2.4);
            x.lineTo(-3, -9);
            x.lineTo(-5.5, -9);
            x.lineTo(-2.5, -2);
            x.lineTo(-7.5, -1.5);
            x.lineTo(-10, -4.5);
            x.lineTo(-11.5, -4.5);
            x.lineTo(-10.3, 0);
            x.lineTo(-11.5, 4.5);
            x.lineTo(-10, 4.5);
            x.lineTo(-7.5, 1.5);
            x.lineTo(-2.5, 2);
            x.lineTo(-5.5, 9);
            x.lineTo(-3, 9);
            x.lineTo(2, 2.4);
            x.closePath();
            x.lineJoin = 'round';
            x.lineWidth = 3;
            x.strokeStyle = col.bg;
            x.stroke();
            x.fill();
            x.restore();
          }
        }
      });
      const lab = [];
      if (o.puntos)
        MAN.forEach((m) => {
          const p = D_.p[m.code];
          if (!p) return;
          const q = pt(p.v || (p.v = GLO.vec(p[0], p[1])));
          if (q[2] < 0.03 || q[0] < -20 || q[0] > w + 20 || q[1] < -20 || q[1] > H + 20) return;
          const on = g.mark.has(m.code),
            se = m.code === g.sel,
            ti = on ? null : tin.get(m.code),
            rr = se ? 7 : on ? 6 : w < 600 ? 3 : 3.4;
          if (ti && ti.y && ti.p > 0) {
            x.beginPath();
            x.arc(q[0], q[1], rr + 22 * ti.k, 0, T);
            x.strokeStyle = '#f5b301';
            x.lineWidth = 2.5;
            x.globalAlpha = 1 - ti.k;
            x.stroke();
            x.globalAlpha = 1;
          }
          x.beginPath();
          x.arc(q[0], q[1], rr + (ti && ti.y ? 3 * Math.sin(Math.PI * (ti.p || 0)) : 0), 0, T);
          x.fillStyle = on
            ? col.red
            : ti
              ? ti.k > 0
                ? '#f5b301'
                : col.ac
              : g.vst && g.vst.has(m.code)
                ? '#f5b301'
                : col.ac;
          x.fill();
          x.lineWidth = 1.4;
          x.strokeStyle = col.bg;
          x.stroke();
          if (se || on || g.z > 2.1 || m.code === g.sob)
            lab.push([q[0], q[1], IDM.nom(m.code), se || m.code === g.sob ? 3 : on ? 2 : q[2]]);
        });
      g.pun.forEach((p) => {
        const q = pt(p.v);
        if (q[2] < 0.03) return;
        const r = p.r || 5;
        x.beginPath();
        x.arc(q[0], q[1], r, 0, T);
        x.fillStyle = p.on === false ? col.bg : o.foto ? '#fff' : col.ink;
        x.fill();
        x.lineWidth = 2;
        x.strokeStyle = p.on === false ? col.ink : col.bg;
        x.stroke();
        if (p.t) {
          x.fillStyle = p.on === false ? col.ink : col.bg;
          x.font = '700 12px Inter,system-ui,sans-serif';
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(p.t, q[0], q[1] + 0.5);
        }
        if (p.n) lab.push([q[0], q[1] - r - 11, IDM.t(p.n), 2, 1]);
      });
      x.font = '600 13px Inter,system-ui,sans-serif';
      x.textAlign = 'left';
      x.textBaseline = 'middle';
      x.lineJoin = 'round';
      const oc = [];
      lab
        .sort((a, b) => b[3] - a[3])
        .forEach(([X, Y, t, _, ar]) => {
          const an = x.measureText(t).width;
          let l = ar ? Math.max(6, Math.min(w - an - 6, X - an / 2)) : X + 11;
          if (!ar && l + an > w - 6) l = X - 11 - an;
          if (oc.some((q) => l < q[0] + q[2] && l + an > q[0] && Math.abs(Y - q[1]) < 16)) return;
          oc.push([l, Y, an]);
          x.lineWidth = 4;
          x.strokeStyle = col.bg;
          x.globalAlpha = 0.85;
          x.strokeText(t, l, Y);
          x.globalAlpha = 1;
          x.fillStyle = col.ink;
          x.fillText(t, l, Y);
        });
    }
    const ZM = o.zm || 9,
      pon = (la, lo, z?, el?) => {
        const s = Math.abs(la) - 82;
        g.la = s > 0 ? Math.sign(la) * (82 + (el ? RES.liga(s, 14) : 0)) : la;
        g.lo = ((((lo + 540) % 360) + 360) % 360) - 180;
        if (z)
          g.z =
            z < 1 ? 1 - (el ? RES.liga(1 - z, 0.35) : 0) : z > ZM ? ZM * (1 + (el ? RES.liga(z / ZM - 1, 0.4) : 0)) : z;
      };
    g.pon = (la, lo, z) => {
      pon(la, lo, z);
      g.pide();
    };
    function tic(t) {
      raf = 0;
      const dt = Math.min(50, t - ult || 16);
      ult = t;
      let sig = false;
      if (anim) {
        const k = Math.min(1, (t - anim.t0) / anim.d),
          e = anim.lin ? k : GLO.suave(k);
        anim.f(e, k);
        if (k >= 1) {
          const a = anim;
          anim = null;
          a.fin(true);
        } else sig = true;
      } else if (!arr && Math.abs(g.vl) + Math.abs(g.vb) > 0.004) {
        pon(g.la + g.vb * dt, g.lo + g.vl * dt);
        const f = Math.exp(-dt / 320);
        g.vl *= f;
        g.vb *= f;
        sig = true;
      } else if (g.gira > 0 && !arr) {
        g.gira -= dt;
        pon(g.la, g.lo + dt * 0.005 * Math.min(1, g.gira / 1500));
        sig = true;
      }
      if (!anim && !arr) {
        const s = Math.abs(g.la) - 82,
          f = Math.exp(-dt / 85);
        if (s > 0) {
          g.vb = 0;
          g.la = Math.sign(g.la) * (82 + (s < 0.05 ? 0 : s * f));
          sig = true;
        }
        if (g.z < 1 || g.z > ZM) {
          const l = g.z < 1 ? 1 : ZM,
            q = (g.z - l) * f;
          g.z = l + (Math.abs(q) < 0.002 ? 0 : q);
          sig = true;
        }
      }
      g.mov = sig || !!arr;
      pinta();
      if ((sig || anim || (g.tin && g.tin.size)) && g.vis && cv.isConnected) g.pide();
      else if (anim && !cv.isConnected) {
        const a = anim;
        anim = null;
        a.fin(false);
      }
    }
    g.pide = () => {
      if (!raf) raf = requestAnimationFrame(tic);
    };
    g.para = () => {
      g.mov = false;
      if (anim) {
        const a = anim;
        anim = null;
        a.fin(false);
      }
      g.vl = g.vb = 0;
      g.gira = 0;
    };
    /* f(0..1) durante d ms; la promesa dice si llegó al final */
    g.anima = (d, f, lin) => {
      g.para();
      if (GLO.quieto() || d <= 0) {
        f(1, 1);
        g.pide();
        return Promise.resolve(true);
      }
      return new Promise((fin) => {
        anim = { t0: performance.now(), d, f, fin, lin };
        g.pide();
      });
    };
    g.vuela = (la, lo, z, d) => {
      const a = GLO.vec(g.la, g.lo),
        b = GLO.vec(la, lo),
        z0 = g.z,
        h_ = GLO.ang(a, b) > 1 && z0 > 1.2 ? 0.35 : 0;
      return g.anima(d, (e) => {
        const q = GLO.ll(GLO.arco(a, b, e));
        pon(q[0], q[1], Math.exp(Math.log(z0) + (Math.log(z) - Math.log(z0)) * e) * (1 - h_ * Math.sin(Math.PI * e)));
      });
    };
    g.en = (X, Y, tol) => {
      if (!D_) return null;
      giro();
      const R = rad(),
        cx = w / 2,
        cy = H / 2;
      let b = null,
        bd = tol;
      MAN.forEach((m) => {
        const p = D_.p[m.code];
        if (!p) return;
        const q = pr(p.v || (p.v = GLO.vec(p[0], p[1])));
        if (q[2] < 0.03) return;
        const d = Math.hypot(cx + q[0] * R - X, cy - q[1] * R - Y);
        if (d < bd) {
          bd = d;
          b = m.code;
        }
      });
      if (b) return b;
      const px = (X - cx) / R,
        py = (cy - Y) / R,
        rr = px * px + py * py;
      if (rr > 1) return null;
      const z = Math.sqrt(1 - rr),
        y1 = py * cb + z * sb,
        z1 = z * cb - py * sb,
        la = (Math.asin(y1) * 180) / Math.PI;
      let lo = g.lo + (Math.atan2(px, z1) * 180) / Math.PI;
      lo = ((((lo + 540) % 360) + 360) % 360) - 180;
      const de = (r) => {
        let s = false;
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const [a, A] = r[i],
            [c, C] = r[j];
          if (-A > la !== -C > la && lo < ((c - a) * (la + A)) / (-C + A) + a) s = !s;
        }
        return s;
      };
      for (const c in D_.c) if (D_.c[c].some((a) => de(a.p))) return c;
      return null;
    };
    /* dedo o mouse: girar con inercia, acercar con dos dedos, tocar un país */
    let arr = null;
    const pts = new Map(),
      dos = () => {
        const a = [...pts.values()];
        return a.length === 2 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0;
      };
    if (o.toca) {
      cv.style.touchAction = 'pan-y';
      cv.style.cursor = 'grab';
      cv.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        o.toma && o.toma();
        g.para();
        try {
          cv.setPointerCapture(e.pointerId);
        } catch (_) {}
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        arr = {
          x: e.clientX,
          y: e.clientY,
          la: g.la,
          lo: g.lo,
          z: g.z,
          d: dos(),
          m: arr ? arr.m : false,
          t: performance.now(),
          ux: e.clientX,
          uy: e.clientY,
        };
      });
      cv.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) {
          if (e.pointerType === 'mouse') {
            const b = cv.getBoundingClientRect(),
              s = g.en(e.clientX - b.left, e.clientY - b.top, 14);
            if (s !== g.sob) {
              g.sob = s;
              cv.style.cursor = s ? 'pointer' : 'grab';
              g.pide();
            }
          }
          return;
        }
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (!arr) return;
        if (pts.size === 2 && arr.d) {
          arr.m = true;
          pon(g.la, g.lo, (arr.z * dos()) / arr.d, 1);
          g.pide();
          return;
        }
        const dx = e.clientX - arr.x,
          dy = e.clientY - arr.y;
        if (!arr.m && Math.hypot(dx, dy) < 6) return;
        arr.m = true;
        const k = 57.3 / rad(),
          t = performance.now(),
          dt = Math.max(8, t - arr.t);
        g.vl = g.vl * 0.5 - (((e.clientX - arr.ux) * k) / dt) * 0.5;
        g.vb = g.vb * 0.5 + (((e.clientY - arr.uy) * k) / dt) * 0.5;
        arr.t = t;
        arr.ux = e.clientX;
        arr.uy = e.clientY;
        pon(arr.la + dy * k, arr.lo - dx * k, 0, 1);
        g.pide();
      });
      const su = (e) => {
        if (!pts.delete(e.pointerId)) return;
        if (pts.size) {
          const p = [...pts.values()][0];
          arr = { x: p.x, y: p.y, la: g.la, lo: g.lo, z: g.z, m: true, t: performance.now(), ux: p.x, uy: p.y };
          return;
        }
        const a = arr;
        arr = null;
        if (!a) return;
        if (performance.now() - a.t > 90 || GLO.quieto()) g.vl = g.vb = 0;
        if (!a.m && e.type === 'pointerup') {
          const b = cv.getBoundingClientRect(),
            c = g.en(e.clientX - b.left, e.clientY - b.top, e.pointerType === 'mouse' ? 14 : 26);
          if (c) o.toca(c);
        }
        g.pide();
      };
      cv.addEventListener('pointerup', su);
      cv.addEventListener('pointercancel', su);
      cv.addEventListener('pointerleave', () => {
        if (g.sob) {
          g.sob = null;
          g.pide();
        }
      });
      cv.addEventListener(
        'wheel',
        (e) => {
          if (!e.ctrlKey && !e.shiftKey) return;
          e.preventDefault();
          g.para();
          pon(g.la, g.lo, g.z * (e.deltaY > 0 || e.deltaX > 0 ? 0.85 : 1.18));
          g.pide();
        },
        { passive: false },
      );
    }
    const mide = () => {
      const b = cv.getBoundingClientRect(),
        W_ = cv.clientWidth,
        H_ = cv.clientHeight;
      if (o.fijo ? w : !W_) return;
      w = o.fijo || W_;
      H = o.fijo || H_;
      dp = o.fijo ? 2 : Math.min(w < 600 ? 1.75 : 2, devicePixelRatio || 1);
      cv.width = Math.round(w * dp);
      cv.height = Math.round(H * dp);
      pinta();
    };
    new ResizeObserver(mide).observe(cv);
    new IntersectionObserver((e) => {
      g.vis = e[e.length - 1].isIntersecting;
      if (g.vis) g.pide();
    }).observe(cv);
    const mo = new MutationObserver(() => {
      cv.isConnected ? g.lee() : mo.disconnect();
    });
    mo.observe(root, { attributes: true, attributeFilter: ['data-modo', 'style'] });
    g.listo = GLO.datos().then((d) => {
      D_ = d;
      mide();
      g.pide();
      return d;
    });
    return g;
  },

  /* --- pestaña Mundo --- */
  REG: {
    Mundo: [-15, -65, 1],
    Europa: [50, 14, 2.9],
    Asia: [26, 95, 1.7],
    África: [2, 20, 1.9],
    América: [6, -82, 1.2],
    Oceanía: [-20, 162, 1.7],
  },
  mundo() {
    const W_ = document.querySelector('.wmw');
    if (!GLO.G) {
      const b = h('div', { class: 'glo', id: 'glo' }),
        av = h('p', { class: 'gav', 'aria-live': 'polite' }),
        z = (t, l, f) => h('button', { 'aria-label': l, on: { click: f } }, t);
      W_.prepend(b);
      const g: any = (GLO.G = GLO.crea(b, {
        puntos: true,
        la: -18,
        lo: -66,
        toma: () => {
          GLO.tok++;
          av.textContent = '';
        },
        toca: (c) => GLO.elige(c),
      }));
      GLO.av = av;
      b.append(
        h(
          'div',
          { class: 'zoom' },
          z('+', 'Acercar', () => g.vuela(g.la, g.lo, g.z * 1.7, 350)),
          z('−', 'Alejar', () => g.vuela(g.la, g.lo, Math.max(1, g.z / 1.7), 350)),
          z('⤢', 'Ver todo el globo', () => g.vuela(g.la, g.lo, 1, 500)),
        ),
        av,
      );
      g.listo.catch(() => {
        store.set('mundo', 'mapa');
        GLO.vista('mapa');
      });
      const s = h(
        'div',
        { class: 'gseg', role: 'group', 'aria-label': 'Tipo de mapa' },
        ...[
          ['globo', 'Globo'],
          ['mapa', 'Mapa'],
        ].map(([k, t]) =>
          h(
            'button',
            {
              'data-v': k,
              on: {
                click: () => {
                  store.set('mundo', k);
                  GLO.vista(k);
                },
              },
            },
            t,
          ),
        ),
      );
      W_.append(s);
      $('wReg').addEventListener('click', (e) => {
        const r = GLO.REG[e.target.dataset.r];
        if (r && !b.hidden) {
          GLO.tok++;
          av.textContent = '';
          g.vuela(...r, 900);
        }
      });
      GLO.vista(store.get('mundo', 'globo'));
      if (!GLO.quieto()) g.gira = 14000;
    }
    const g = GLO.G;
    g.mark = markSet();
    g.sel = null;
    if (g.z > 2.8) g.z = 1.6;
    g.pide();
  },
  vista(k) {
    const m = k === 'mapa';
    $('glo').hidden = m;
    $('wm').hidden = !m;
    document
      .querySelectorAll('.gseg button')
      .forEach((b) => b.setAttribute('aria-pressed', String((b as any).dataset.v === k)));
    if (VID.pildora) VID.pildora(document.querySelector('.gseg'), 'gseg');
    if (!m) $('wInfo').replaceChildren();
  },
  async elige(c) {
    const g = GLO.G,
      p = (await g.listo).p[c],
      m = byCode[c],
      tk = ++GLO.tok;
    $('wInfo').replaceChildren();
    if (!p) {
      openCountry(c, 'explorar');
      return;
    }
    g.sel = c;
    GLO.av.textContent = 'Volando a ' + m.name + '. Toca el globo para quedarte.';
    getData(c).catch(() => {});
    const j = miniL(contOf(m.reg));
    await g.vuela(p[0], p[1], Math.max(g.z, 3.4), 1150);
    GLO.av.textContent = '';
    if (tk !== GLO.tok || S.tab !== 'mundo') {
      g.pide();
      if (S.tab === 'mundo') showW(c);
      return;
    }
    GLO.entra(c, (await j)[c]);
  },
  /* la foto del país se abre como un lente desde el globo y deja ver la portada */
  async entra(c, f) {
    if (GLO.quieto()) {
      await openCountry(c, 'explorar');
      return;
    }
    const r = $('glo').getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      v = h('div', { class: 'lente', 'aria-hidden': 'true' });
    if (f) v.style.backgroundImage = 'url("' + f.f + '")';
    document.body.append(v);
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    try {
      await v.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], {
        duration: 560,
        easing: 'cubic-bezier(.5,0,.2,1)',
        fill: 'forwards',
      }).finished;
      GLO.abre = true;
      await openCountry(c, 'explorar');
    } catch (e) {}
    GLO.abre = false;
    try {
      await v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' })
        .finished;
    } catch (e) {}
    v.remove();
  },
};
