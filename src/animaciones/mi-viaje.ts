import { VID } from './escenas';
import { POR } from './portada-pais';
import { byCode } from '../datos/paises';
import { GLO } from '../mapas/globo';
import { $, h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { SCL, clp } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { IT, planWm } from '../pantallas/mi-viaje';

/* ===== Mi viaje en movimiento: de Santiago a cada país, sumando días y pesos ===== */
export const VIA: any = {
  vista: 'globo',
  visto: '',
  plan() {
    const p = Math.max(1, PLAN.pers),
      C = PLAN.order
        .filter((c) => IT.data[c])
        .map((c) => {
          const d = IT.data[c],
            n = IT.n(c, d);
          return { c, n, v: (d.dia[S.lv] + (p === 1 ? d.solo[S.lv] : 0)) * n * p };
        }),
      s = C.reduce((a, x) => a + x.v, 0);
    return { C, dias: C.reduce((a, x) => a + x.n, 0), est: s, tot: (s + PLAN.fly * p) * (1 + PLAN.imp / 100) };
  },
  async arma() {
    const wm = $('planWm');
    if (!wm || (VIA.caja && VIA.caja.isConnected)) return;
    VIA.corre = 0;
    const lz = h('div', { class: 'vgb' }),
      dia = h('b', { class: 'vdi' }),
      pa = h('span', { class: 'vpa' }),
      mo = h('b', { class: 'vmo' }),
      ml = h('span'),
      bar = h('div', { class: 'vse' }),
      bt = h('button', { class: 'btn', on: { click: () => (VIA.corre ? VIA.para() : VIA.toca()) } }),
      s = h(
        'section',
        { class: 'via', 'aria-label': 'Tu viaje en movimiento' },
        h(
          'div',
          { class: 'vhe' },
          h('h3', { class: 'sub' }, 'Tu viaje en movimiento'),
          h(
            'div',
            { class: 'gseg', role: 'group', 'aria-label': 'Tipo de mapa' },
            ...[
              ['globo', 'Globo'],
              ['mapa', 'Mapa'],
            ].map(([k, t]) => h('button', { 'data-v': k, on: { click: () => VIA.modo(k) } }, t)),
          ),
        ),
        h(
          'div',
          { class: 'vca' },
          lz,
          h('div', { class: 'vin' }, h('div', null, pa, dia), h('div', null, ml, mo)),
          h('div', { class: 'vpi' }, bt, bar),
        ),
      );
    wm.before(s);
    s.querySelector('.vca').after(wm);
    Object.assign(VIA, { caja: s, dia, pa, mo, ml, bar, bt });
    const g: any = (VIA.g = GLO.crea(lz, { la: SCL[0], lo: SCL[1], zm: 14, solo: true }));
    VIA.modo(VIA.vista);
    let d;
    try {
      d = await g.listo;
    } catch (e) {
      VIA.modo('mapa');
      s.querySelector('.gseg').hidden = true;
      return;
    }
    if (!s.isConnected) return;
    VIA.P = d.p;
    VIA.lee();
    VIA.final();
    if (GLO.quieto()) bt.hidden = true;
    else if (VIA.visto !== VIA.fir) {
      VIA.visto = VIA.fir;
      VID.alVer(lz, () => VIA.caja === s && VIA.vista === 'globo' && VIA.toca(), '0px 0px -35% 0px');
    }
  },
  modo(k) {
    VIA.vista = k;
    const m = k === 'mapa';
    if (m) VIA.para();
    VIA.caja.querySelector('.vca').hidden = m;
    $('planWm').hidden = !m;
    VIA.caja.querySelectorAll('.gseg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === k));
    VID.pildora(VIA.caja.querySelector('.gseg'), 'gvia');
    if (m && planWm) setTimeout(() => planWm.fit(), 30);
  },
  lee() {
    const q = (VIA.q = VIA.plan());
    q.C = q.C.filter((x) => VIA.P[x.c]);
    VIA.fir = q.C.map((x) => x.c).join();
    VIA.V = [GLO.vec(...(SCL as any)), ...q.C.map((x) => GLO.vec(...(VIA.P[x.c] as any)))];
    VIA.Z = VIA.V.slice(1).map((v, i) => Math.max(1, Math.min(7, 0.85 / Math.max(0.05, GLO.ang(v, VIA.V[i])))));
    VIA.bar.replaceChildren(
      ...q.C.map((x, i) =>
        h(
          'button',
          {
            'aria-label': 'Ir a ' + byCode[x.c].name,
            title: byCode[x.c].name,
            style: 'flex-grow:' + Math.max(1, x.n),
            on: {
              click: () => {
                VIA.T = i + 0.5;
                if (VIA.corre) return;
                VIA.toca(true);
              },
            },
          },
          h('i'),
        ),
      ),
    );
  },
  /* T: 0 = Santiago, i = llegada y estadía completa en el país i */
  en(T) {
    const q = VIA.q,
      n = q.C.length,
      g = VIA.g,
      i = Math.min(n - 1, Math.floor(T)),
      f = T - i,
      k = GLO.suave(Math.min(1, f / 0.55)),
      s = Math.max(0, Math.min(1, (f - 0.55) / 0.4)),
      x = q.C[i],
      a = VIA.V[i],
      b = VIA.V[i + 1];
    let dd = 0,
      vv = 0;
    for (let j = 0; j < i; j++) {
      dd += q.C[j].n;
      vv += q.C[j].v;
    }
    dd += x.n * s;
    vv += x.v * s;
    g.mark = new Set(q.C.slice(0, k > 0.98 ? i + 1 : i).map((y) => y.c));
    g.rutas = q.C.slice(0, i + 1).map((_, j) => ({ a: VIA.V[j], b: VIA.V[j + 1], t: j < i ? 1 : k, guia: j === i }));
    g.pun = [
      { v: a === VIA.V[0] ? a : VIA.V[0], r: 5, n: i === 0 && k < 0.6 ? SCL.n : '' },
      ...q.C.map((y, j) => ({
        v: VIA.V[j + 1],
        r: 11,
        t: String(j + 1),
        on: j < i || (j === i && k > 0.98),
        n: j === i || (j === i - 1 && k < 0.5) ? byCode[y.c].name : '',
      })),
    ].filter((_, j) => j <= i + 1);
    const p = GLO.ll(GLO.arco(a, b, k)),
      z0 = i ? VIA.Z[i - 1] : 1.15,
      z = Math.exp(Math.log(z0) + (Math.log(VIA.Z[i]) - Math.log(z0)) * GLO.suave(Math.min(1, k * 1.6)));
    g.pon(p[0], p[1], z);
    VIA.pa.textContent = s > 0 ? byCode[x.c].name : 'Rumbo a ' + byCode[x.c].name;
    VIA.dia.textContent = 'Día ' + Math.max(q.dias ? 1 : 0, Math.round(dd)) + ' de ' + q.dias;
    VIA.ml.textContent = 'Estadía hasta aquí';
    VIA.mo.textContent = clp(Math.round(vv));
    [...VIA.bar.children].forEach((e, j) =>
      e.style.setProperty('--v', j < i ? 1 : j === i ? Math.min(1, f).toFixed(3) : 0),
    );
  },
  vistaFin() {
    const L = VIA.V.slice(1),
      m = L.reduce((a, v) => [a[0] + v[0], a[1] + v[1], a[2] + v[2]], [0, 0, 0]),
      l = Math.hypot(...m) || 1,
      c = m.map((x) => x / l),
      r = Math.max(0.06, ...L.map((v) => GLO.ang(c, v)));
    return [...GLO.ll(c), Math.max(1, Math.min(6, 0.62 / r))];
  },
  rot() {
    VIA.bt.textContent = VIA.corre ? 'Pausar' : VIA.T > 0 && VIA.T < VIA.q.C.length ? 'Seguir' : '▶ Reproducir';
  },
  final(vuela?) {
    const q = VIA.q,
      g = VIA.g;
    if (!q.C.length) return;
    VIA.T = 0;
    VIA.corre = 0;
    g.mark = new Set(q.C.map((x) => x.c));
    g.rutas = q.C.slice(1).map((_, j) => ({ a: VIA.V[j + 1], b: VIA.V[j + 2], t: 1 }));
    g.pun = q.C.map((y, j) => ({ v: VIA.V[j + 1], r: 11, t: String(j + 1), n: byCode[y.c].name }));
    const F = VIA.vistaFin();
    vuela ? g.vuela(...F, 1100) : (g.para(), g.pon(...F));
    VIA.pa.textContent = q.C.length === 1 ? byCode[q.C[0].c].name : q.C.length + ' países';
    VIA.dia.textContent = VID.pl(q.dias, 'día', 'días');
    VIA.ml.textContent = 'Total estimado' + (PLAN.imp ? ', con imprevistos' : '');
    if (vuela) POR.cuenta(VIA.mo, q.est, q.tot);
    else {
      VIA.mo._n = (VIA.mo._n || 0) + 1;
      VIA.mo.textContent = clp(q.tot);
    }
    [...VIA.bar.children].forEach((e) => e.style.setProperty('--v', 1));
    VIA.rot();
  },
  para() {
    if (!VIA.corre) return;
    VIA.corre = 0;
    VIA.g.para();
    VIA.en(VIA.T);
    VIA.rot();
  },
  async toca(sig?) {
    const T0 = VIA.T || 0;
    if (!sig || !VIA.q) VIA.lee();
    const n = VIA.q.C.length;
    if (!n) return;
    VIA.T = T0 >= n ? 0 : T0;
    VIA.g.para();
    const tk = (VIA.corre = VIA.k = (VIA.k || 0) + 1),
      g = VIA.g,
      un = Math.max(900, Math.min(2600, 24000 / n));
    VIA.mo._n = (VIA.mo._n || 0) + 1;
    VIA.rot();
    let u = performance.now();
    const paso = () => {
      if (VIA.corre !== tk || !g.cv.isConnected) return;
      const t = performance.now();
      if (innerWidth < 700 && t - u < 28) {
        requestAnimationFrame(paso);
        return;
      }
      const dt = Math.min(120, t - u);
      u = t;
      g.mov = true;
      if (g.vis && !document.hidden) VIA.T += dt / un;
      if (VIA.T >= n) {
        VIA.final(true);
        return;
      }
      VIA.en(VIA.T);
      requestAnimationFrame(paso);
    };
    paso();
  },
};
