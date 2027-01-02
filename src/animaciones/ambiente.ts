import { VID } from './escenas';
import { $, h } from '../nucleo/dom';
import { PL, S } from '../nucleo/estado';
import { MES, mesesDe } from '../nucleo/meses';
import { verEst } from '../pantallas/cuando';

/* ===== ambiente: nieve, lluvia, hojas, pétalos o sol según el mes ===== */
export const AMB: any = {
  mes: [],
  i: -1,
  raf: 0,
  FN: {
    nieve: ['#223a55', '#7f9db9'],
    lluvia: ['#1b2839', '#566b82'],
    hojas: ['#43210f', '#b9672c'],
    petalos: ['#55284a', '#c47b9d'],
    sol: ['#0f5aa3', '#7cc0ee'],
    frio: ['#22344a', '#6a8399'],
  },
  NB: { nieve: 'Nieve', lluvia: 'Lluvias', hojas: 'Hojas de otoño', petalos: 'Flores', frio: 'Frío' },
  /* se deduce del texto de la estación, el mes y la latitud del país */
  tipo(i) {
    const x = AMB.mes[i];
    if (!x) return 'sol';
    const s = String(x.e.j[1]).toLowerCase(),
      R = mesesDe(x.e.m),
      la = PL.reduce((a, p) => a + (p.lat || 0), 0) / (PL.length || 1),
      t = /(-|−)?(\d+)\s*(?:a|–|-)\s*(-|−)?(\d+)\s*°/.exec(s),
      mx = t ? (t[3] ? -1 : 1) * +t[4] : null,
      es = (la < 0 ? [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 1] : [3, 3, 4, 4, 4, 1, 1, 1, 2, 2, 2, 3])[i],
      tem = Math.abs(la) >= 28;
    const llueve = s.split(/[.;:]/).some((f) => {
      if (
        !/lluvi|llueve|monz[oó]n|chubasc|tif[oó]n|cicl[oó]n|hurac[aá]n/.test(f) ||
        /antes de (las? )?(temporada de )?lluvi|monz[oó]n seco|baja la lluvi|lluvia disminuye|sin lluvi|poca lluvi|pocas lluvi|menos lluvi|lluvia escasa|casi no llueve|no llueve|fin de(l| las?)? (lluvi|monz)|tras las? lluvi|despu[eé]s de las? lluvi/.test(
          f,
        )
      )
        return false;
      const q = [...f.matchAll(new RegExp(MES.join('|'), 'g'))].map((m) => [
        MES.indexOf(m[0]),
        f.slice(Math.max(0, m.index - 10), m.index),
      ]);
      if (!q.length) return true;
      const de = q.find((y) => /desde|partir/.test(y[1] as any)),
        p = R.indexOf(i);
      if (de && R.includes(de[0])) return p >= R.indexOf(de[0]);
      const a = R.indexOf(q[0][0]);
      if (a < 0) return true;
      if (q.length > 1) {
        const b = R.indexOf(q[1][0]);
        return b < a
          ? p >= a
          : / a $|hasta (fines de )?$/.test(q[1][1] as any)
            ? p >= a && p <= b
            : q.some((y) => y[0] === i);
      }
      return /desde|partir/.test(q[0][1] as any) ? p >= a : /hasta/.test(q[0][1] as any) ? p <= a : p === a;
    });
    if (
      (mx != null && mx <= 2) ||
      (es === 3 && /niev|nevad/.test(s) && !/sin nieve/.test(s) && (mx == null || mx <= 16))
    )
      return 'nieve';
    if (llueve) return 'lluvia';
    if (es === 4 && /cerezo|flores|en flor|jacarand|tulipan/.test(s)) return 'petalos';
    if (es === 2 && tem && (mx == null || mx <= 26)) return 'hojas';
    if ((mx != null && mx <= 11) || (es === 3 && tem && mx != null && mx <= 15)) return 'frio';
    return 'sol';
  },
  pon(i, quieto?) {
    const x = AMB.mes[i],
      b = $('amb');
    if (!b) return;
    AMB.i = i;
    const k = (AMB.k = AMB.tipo(i));
    document.querySelectorAll('#anio button').forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
    const cv = h('canvas', { 'aria-hidden': 'true' }),
      tx = h(
        'div',
        { class: 'atx' },
        h('h4', null, MES[i][0].toUpperCase() + MES[i].slice(1)),
        x ? h('p', null, x.e.j[1]) : h('p', null, 'Sin datos para este mes.'),
        x && x.n
          ? h(
              'button',
              { class: 'btn', on: { click: () => verEst(x.e.k) } },
              x.n === 1 ? 'Ver 1 lugar en su mejor época' : 'Ver ' + x.n + ' lugares en su mejor época',
            )
          : null,
      );
    const c = h(
        'div',
        { class: 'aca ' + k, style: '--a1:' + AMB.FN[k][0] + ';--a2:' + AMB.FN[k][1] },
        cv,
        AMB.NB[k] ? h('span', { class: 'ati' }, AMB.NB[k]) : null,
        tx,
      ),
      v = b.lastElementChild;
    if (quieto || !v || VID.quieto()) b.replaceChildren(c);
    else {
      [...b.children].slice(0, -1).forEach((e) => e.remove());
      b.append(c);
      c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' }).onfinish = () => v.remove();
      VID.entra(tx.children, { y: 18, p: 60, d: 560 });
    }
    AMB.cae(cv, k);
  },
  cae(cv, k) {
    cancelAnimationFrame(AMB.raf);
    AMB.cv = cv;
    if (VID.quieto() || !cv.isConnected) return;
    const x = cv.getContext('2d'),
      dp = Math.min(1.5, devicePixelRatio || 1),
      R = Math.random;
    let w = 0,
      H = 0,
      P = [],
      u = 0;
    const n = () =>
        Math.round(
          Math.min(
            110,
            (w * H) /
              (k === 'lluvia' ? 3600 : k === 'nieve' ? 4200 : k === 'sol' ? 14000 : k === 'frio' ? 16000 : 9000),
          ),
        ),
      C = { hojas: ['#f2a65a', '#e0632f', '#ffd08a', '#b8401f'], petalos: ['#ffd9e6', '#ffc0d6', '#fff'] }[k],
      nace = (y?) => ({
        x: R() * w * 1.2 - w * 0.1,
        y: y == null ? -20 : y,
        z: 0.4 + R() * 0.9,
        f: R() * 6.3,
        g: R() * 6.3,
        v: 0.6 + R() * 0.8,
        c: C ? C[(R() * C.length) | 0] : 0,
      }),
      mi = () => {
        const a = cv.clientWidth,
          b = cv.clientHeight;
        if (!a || (a === w && b === H)) return;
        w = a;
        H = b;
        cv.width = w * dp;
        cv.height = H * dp;
        P = Array.from({ length: n() }, () => nace(R() * H));
      };
    mi();
    let ve = true;
    const ob = new IntersectionObserver((e) => {
      const a = ve;
      ve = e[e.length - 1].isIntersecting;
      if (ve && !a) {
        u = 0;
        AMB.raf = requestAnimationFrame(f);
      }
    });
    ob.observe(cv);
    const f = (t) => {
      if (AMB.cv !== cv || !cv.isConnected) {
        ob.disconnect();
        return;
      }
      if (VID.quieto()) {
        ob.disconnect();
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, cv.width, cv.height);
        return;
      }
      if (!ve) return;
      const dt = u ? Math.min(48, t - u) / 16.7 : 1;
      u = t;
      if (!w) mi();
      x.setTransform(dp, 0, 0, dp, 0, 0);
      x.clearRect(0, 0, w, H);
      if (k === 'lluvia') {
        x.strokeStyle = '#dcebfa';
        x.lineCap = 'round';
        for (const z of [0, 1]) {
          x.globalAlpha = z ? 0.5 : 0.25;
          x.lineWidth = z ? 1.5 : 1;
          x.beginPath();
          P.forEach((p) => {
            if ((p.z > 0.85 ? 1 : 0) !== z) return;
            p.y += (9 + p.z * 9) * dt;
            p.x -= (1.4 + p.z) * dt;
            if (p.y > H + 20) Object.assign(p, nace());
            x.moveTo(p.x, p.y);
            x.lineTo(p.x + 1.6 * p.z, p.y - 13 * p.z);
          });
          x.stroke();
        }
      } else if (k === 'nieve') {
        x.fillStyle = '#fff';
        P.forEach((p) => {
          p.f += 0.018 * dt;
          p.y += (0.5 + p.z * 1.1) * dt;
          p.x += Math.sin(p.f) * 0.5 * dt;
          if (p.y > H + 8) Object.assign(p, nace());
          x.globalAlpha = 0.35 + p.z * 0.45;
          x.beginPath();
          x.arc(p.x, p.y, 1 + p.z * 2.2, 0, 6.3);
          x.fill();
        });
      } else if (C) {
        P.forEach((p) => {
          p.f += 0.022 * p.v * dt;
          p.g += 0.03 * p.v * dt;
          p.y += (0.6 + p.z * 0.9) * dt;
          p.x += (Math.sin(p.f) * 1.2 - 0.35) * dt;
          if (p.y > H + 16) Object.assign(p, nace());
          const s = (k === 'hojas' ? 7 : 4.5) * (0.6 + p.z * 0.6);
          x.save();
          x.translate(p.x, p.y);
          x.rotate(p.g);
          x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.f * 1.4)));
          x.globalAlpha = 0.55 + p.z * 0.32;
          x.fillStyle = p.c;
          x.beginPath();
          x.moveTo(-s, 0);
          x.quadraticCurveTo(0, -s * 0.95, s, 0);
          x.quadraticCurveTo(0, s * 0.95, -s, 0);
          x.fill();
          x.restore();
        });
      } else if (k === 'sol') {
        const a = x.createRadialGradient(
          w * 0.84,
          H * 0.2,
          4,
          w * 0.84,
          H * 0.2,
          H * (0.95 + Math.sin(t / 1700) * 0.05),
        );
        a.addColorStop(0, '#fff6d8e6');
        a.addColorStop(0.16, '#ffe2a099');
        a.addColorStop(1, '#ffd27a00');
        x.globalAlpha = 1;
        x.fillStyle = a;
        x.fillRect(0, 0, w, H);
        x.fillStyle = '#fff4cf';
        P.forEach((p) => {
          p.f += 0.012 * dt;
          p.y -= (0.12 + p.z * 0.22) * dt;
          p.x += Math.sin(p.f) * 0.25 * dt;
          if (p.y < -6) {
            Object.assign(p, nace());
            p.y = H + 4;
          }
          x.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(p.f * 2));
          x.beginPath();
          x.arc(p.x, p.y, 1 + p.z * 1.5, 0, 6.3);
          x.fill();
        });
      } else
        P.forEach((p) => {
          p.x += 0.25 * p.v * dt;
          const r = H * 0.32 * (0.7 + p.z * 0.5);
          if (p.x - r > w) p.x = -r;
          const y = H * 0.3 + p.y * 0.75,
            a = x.createRadialGradient(p.x, y, 0, p.x, y, r);
          a.addColorStop(0, '#ffffff26');
          a.addColorStop(1, '#ffffff00');
          x.fillStyle = a;
          x.globalAlpha = 1;
          x.fillRect(p.x - r, y - r, r * 2, r * 2);
        });
      x.globalAlpha = 1;
      AMB.raf = requestAnimationFrame(f);
    };
    AMB.raf = requestAnimationFrame(f);
  },
  arma() {
    if (!$('amb')) $('anio').before(h('div', { class: 'amb', id: 'amb' }));
    const m = Math.max(0, ...AMB.mes.map((x) => (x ? x.n : 0)));
    let i = AMB.c === S.c && AMB.i >= 0 ? AMB.i : AMB.mes.findIndex((x) => x && x.n === m);
    AMB.c = S.c;
    AMB.pon(i < 0 ? 0 : i, true);
  },
};
