import { ACM5 } from '../animaciones/copiloto-6';
import { VIA } from '../animaciones/mi-viaje';
import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { CDO } from './comparar-dos-destinos';
import { CLL } from './modo-en-la-calle';
import { ODI } from './ordenar-mi-dia';
import { ALC } from './para-donde-me-alcanza';
import { wLoad } from '../mapas/mapa-mundo';
import { vLoad } from '../mapas/mapa-pais';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { $, h, sv } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from '../viaje/a-mano';
import { ALB } from '../viaje/album';
import { ARM } from '../viaje/armar-viaje';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { CLI } from '../viaje/clima';
import { HAL } from '../viaje/encontrar-destino';
import { FZ } from '../viaje/formularios';
import { FOT } from '../viaje/fotos';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { VJ } from '../viaje/preparar';
import { RUD } from '../viaje/ruta-del-dia';
import { VIS } from '../viaje/vistas';

/* 5. Película del viaje: amplía «Tu viaje en movimiento» (VIA) y el resumen (ALB). Las fotos se leen del equipo y no se envían */
export const PEL = {
  k: 'r6-pelicula',
  async guion(q) {
    const G = [],
      esc = [];
    let N;
    if (q.C.length) {
      const [R, C] = await Promise.all([ALB.junta(q), CLI.grupos(q)]);
      N = R.N;
      C.forEach((g) => {
        const d = q.D[g.c],
          A = IT.dias(g.c, d),
          L = [...new Set(g.X.flatMap((x) => A[x.j] || []))]
            .map((id) => d.places.find((p) => p.id === id))
            .filter(Boolean);
        G.push({
          c: g.c,
          n: g.n || byCode[g.c].name,
          mio: L.some((p) => p.mio && p.city === g.n),
          lat: g.lat,
          lng: g.lng,
          X: g.X,
          L,
          N: [],
        });
      });
      N.forEach((e) => {
        const M = G.filter((g) => g.c === e.c);
        if (!M.length) {
          const g = PEL.pais(e.c, q.D[e.c]);
          if (g) {
            G.push(g);
            g.N.push(e);
          }
          return;
        }
        (
          M.find((g) => g.X.some((x) => x.f === e.f)) || (M[0].X[0].f && e.f > M[0].X[0].f ? M[M.length - 1] : M[0])
        ).N.push(e);
      });
    } else {
      N = HER.lee('diario')
        .filter((e) => e.t || e.ph.length)
        .sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
      for (const e of N) {
        let g = G[G.length - 1];
        if (!g || g.c !== e.c) {
          g = PEL.pais(e.c, await getData(e.c));
          if (!g) continue;
          G.push(g);
        }
        g.N.push(e);
      }
    }
    G.forEach((g, gi) => {
      esc.push({ g, gi, f: g.X[0] ? g.X[0].f : g.N[0] && g.N[0].f, ini: 1 });
      g.N.forEach((e) => {
        if (!e.ph.length) esc.push({ g, gi, f: e.f, t: e.t });
        else e.ph.forEach((ph, n) => esc.push({ g, gi, f: e.f, t: e.t, ph, n, de: e.ph.length }));
      });
    });
    return { G, esc, N };
  },
  pais(c, d) {
    const o = MNO.J && MNO.J[c],
      p = d && d.places.find((z) => z.lat != null);
    if (!o && !p) return null;
    return { c, n: byCode[c].name, pais: 1, lat: o ? o.la : p.lat, lng: o ? o.lo : p.lng, X: [], L: [], N: [] };
  },
  nom: (g) => (g.pais ? IDM.nom(g.c) : R6.ciu(g.n, g.mio, g.c)),
  /* solo imágenes guardadas en el equipo: nunca una dirección de internet */
  async foto(id) {
    const v = await FOT.lee(id);
    return typeof v === 'string' && v.startsWith('data:image/') ? v : null;
  },
  async mapa(G) {
    let T = null;
    try {
      T = await vLoad();
    } catch (e) {
      try {
        const W = await wLoad();
        T = { _: W.land, ...W.c };
      } catch (x) {}
    }
    const lo = G.map((g) => g.lng),
      gi = Math.max(...lo) - Math.min(...lo) > 180,
      la = G.reduce((s, g) => s + g.lat, 0) / G.length,
      k = Math.max(0.5, Math.cos((la * Math.PI) / 180)),
      P = G.map((g) => [(gi && g.lng < 0 ? g.lng + 360 : g.lng) * k, -g.lat]),
      xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]),
      W = 600,
      H = 450,
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys),
      todo = Math.max((x1 - x0) * 1.5, ((y1 - y0) * 1.5 * W) / H, 6),
      cer = Math.max(5, Math.min(todo, todo * 0.6, 14)),
      V = new Set(G.map((g) => g.c)),
      cam = sv('g'),
      pts = (A) => A.map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(' ');
    if (T) {
      const todoT = Object.values(T).join(''),
        vis = Object.entries(T)
          .filter(([c]) => V.has(c))
          .map((z) => z[1])
          .join('');
      (gi ? [0, 360] : [0]).forEach((o) =>
        cam.append(
          sv(
            'g',
            { transform: `translate(${o * k},0) scale(${k},1)` },
            sv('path', { d: todoT, class: 'r6tie' }),
            sv('path', { d: vis, class: 'r6tie r6vis' }),
          ),
        ),
      );
    }
    const ruta = sv('polyline', { class: 'r6rut r6fx' }),
      capa = sv('g');
    cam.append(sv('polyline', { points: pts(P), class: 'r6old r6fx' }), ruta);
    const s = sv(
        'svg',
        {
          viewBox: `0 0 ${W} ${H}`,
          preserveAspectRatio: 'xMidYMid slice',
          role: 'img',
          'aria-label': 'Mapa de tu ruta',
        },
        cam,
        capa,
      ),
      e = h('div', { class: 'r6map' }, s);
    let v = [(x0 + x1) / 2, (y0 + y1) / 2, todo],
      raf = 0,
      act = -1;
    const pinta = () => {
      const z = W / v[2],
        X = (p) => (p[0] - v[0]) * z + W / 2,
        Y = (p) => (p[1] - v[1]) * z + H / 2;
      cam.setAttribute(
        'transform',
        `translate(${(W / 2 - v[0] * z).toFixed(2)},${(H / 2 - v[1] * z).toFixed(2)}) scale(${z.toFixed(4)})`,
      );
      const o = [];
      P.forEach((p, i) => {
        if (i !== act)
          o.push(
            sv('circle', {
              cx: X(p).toFixed(1),
              cy: Y(p).toFixed(1),
              r: 6,
              class: 'r6dot' + (act < 0 || i < act ? ' ya' : ''),
            }),
          );
      });
      if (act >= 0) {
        const a = X(P[act]).toFixed(1),
          b = Y(P[act]);
        o.push(
          sv('circle', { cx: a, cy: b.toFixed(1), r: 20, class: 'r6halo' }),
          sv('circle', { cx: a, cy: b.toFixed(1), r: 9, class: 'r6dot ya' }),
          R6.txt('text', PEL.nom(G[act]), { x: a, y: (b - 30).toFixed(1), class: 'r6lab' }),
        );
      }
      capa.replaceChildren(...o);
    };
    const va = (i) => {
      cancelAnimationFrame(raf);
      const de = act;
      act = i;
      ruta.setAttribute('points', pts(i < 0 ? P : P.slice(0, i + 1)));
      const fin =
        i < 0 || (G.length === 1 && todo === cer) ? [(x0 + x1) / 2, (y0 + y1) / 2, todo] : [P[i][0], P[i][1], cer];
      if (de === i && i >= 0) {
        v = fin;
        pinta();
        return;
      }
      if (MOV.quieto()) {
        v = fin;
        pinta();
        return;
      }
      const a = v.slice(),
        t0 = performance.now(),
        dist = Math.hypot(fin[0] - a[0], fin[1] - a[1]),
        alto = Math.max(0, dist * 1.3 - Math.max(a[2], fin[2]));
      const paso = (n) => {
        if (!e.isConnected) return;
        const u = Math.max(0, Math.min(1, (n - t0) / 1300)),
          m = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        v = [
          a[0] + (fin[0] - a[0]) * m,
          a[1] + (fin[1] - a[1]) * m,
          a[2] + (fin[2] - a[2]) * m + Math.sin(Math.PI * m) * alto,
        ];
        pinta();
        if (u < 1) raf = requestAnimationFrame(paso);
      };
      pinta();
      raf = requestAnimationFrame(paso);
    };
    pinta();
    return { e, va, para: () => cancelAnimationFrame(raf) };
  },
  async abre() {
    let R, M;
    try {
      const q = await HER.datos();
      await MNO.lee().catch(() => null);
      R = await PEL.guion(q);
      if (R.G.length) M = await PEL.mapa(R.G);
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    const t = 'Película del viaje',
      priv = FZ.nota('Tus fotos y notas se leen de este equipo. La película no las sube ni las comparte.'),
      diario = () => R5.ir('diario');
    if (!M)
      return R6.dia(
        t,
        '',
        R5.vacio(
          '🎬',
          'Tu película aún está vacía',
          'Arma un viaje o escribe en tu diario para recorrerla aquí.',
          HER.btn('Ir al plan', () => R5.ir('plan')),
          HER.btn('Abrir mi diario', diario, 'ghost'),
        ),
        priv,
        R6.pie(),
      );
    const E = R.esc,
      V = [3000, 5000, 8000];
    let ms = R5.num(R5.lee(PEL.k).op.ms, V, 5000),
      i = 0,
      corre = false,
      tm = 0,
      an = null,
      tk = 0,
      fin = false;
    const tar = h('div', { class: 'r6esc2' }),
      bar = h('i'),
      cnt = HER.nt('b', ''),
      corta = () => {
        clearTimeout(tm);
        if (an) {
          an.cancel();
          an = null;
        }
      },
      dur = () => {
        const e = E[i];
        return ms + (e.t && !e.n ? Math.min(5000, e.t.length * 20) : 0);
      },
      rot = () => {
        bt.textContent = IDM.t(corre ? 'Pausar' : fin ? 'Otra vez' : i ? 'Seguir' : '▶ Reproducir');
        cnt.textContent = i + 1 + ' / ' + E.length;
      },
      anda = () => {
        corta();
        bar.style.transform = `scaleX(${(i + 1) / E.length})`;
        if (!corre) return;
        const d = dur();
        an = ACM5.avance(bar, d, i / E.length, (i + 1) / E.length);
        tm = setTimeout(() => {
          if (document.hidden) {
            para();
            return;
          }
          if (i < E.length - 1) muestra(i + 1);
          else {
            fin = true;
            corre = false;
            corta();
            M.va(-1);
            rot();
          }
        }, d);
      },
      para = () => {
        corre = false;
        anda();
        rot();
      },
      muestra = async (n) => {
        i = Math.max(0, Math.min(E.length - 1, n));
        fin = false;
        const z = ++tk,
          e = E[i],
          g = e.g;
        corta();
        rot();
        M.va(e.gi);
        const src = e.ph ? await PEL.foto(e.ph) : null;
        if (z !== tk) return;
        const im = src ? h('img', { src, alt: 'Foto del diario' }) : null,
          fecha = e.f ? HER.largo(e.f, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        tar.replaceChildren(
          ...[
            im ? h('div', { class: 'r6foto' }, im) : null,
            h(
              'div',
              { class: 'r5l' },
              fecha ? HER.nt('b', fecha) : e.ini && g.X.length ? h('span', null, 'Día ' + (g.X[0].j + 1)) : null,
              g.pais ? null : h('span', null, byCode[g.c].name),
            ),
            HER.nt('h4', PEL.nom(g)),
            e.ini && g.X.length ? h('p', { class: 'm' }, g.X.length + (g.X.length === 1 ? ' día' : ' días')) : null,
            e.ini && g.L.length
              ? h(
                  'div',
                  { class: 'reu' },
                  ...g.L.slice(0, 6).map((p) => R5.lug(p, 'span')),
                  g.L.length > 6 ? HER.nt('span', '+' + (g.L.length - 6)) : null,
                )
              : null,
            e.t ? HER.nt('p', e.t) : null,
            e.ph && !src ? FZ.nota('Esta foto no está en este equipo.') : null,
            h(
              'div',
              { class: 'links' },
              R6.mapa(g.pais ? IDM.nom(g.c) : PEL.nom(g) + ', ' + IDM.nom(g.c), 'Google Maps'),
            ),
          ].filter(Boolean),
        );
        const nt = tar.querySelector('p[data-nt]');
        if (nt) nt.className = 'r6nota';
        ACM5.escena(tar, im, dur());
        anda();
      };
    const bt = HER.btn('▶ Reproducir', () => {
        if (corre) return para();
        corre = true;
        if (fin) muestra(0);
        else {
          anda();
          rot();
        }
      }),
      salta = (d) => {
        corre = false;
        muestra(i + d);
      },
      vel = R5.sel(
        [
          [8000, IDM.t('Lenta')],
          [5000, IDM.t('Normal')],
          [3000, IDM.t('Rápida')],
        ],
        ms,
        (v) => {
          ms = v;
          R5.op(PEL.k, 'ms', v);
          anda();
        },
        'Velocidad',
      );
    const dl = R6.dia(
      t,
      'r6big',
      h('div', { class: 'r6cine' }, M.e, tar),
      h('div', { class: 'r6prog', 'aria-hidden': 'true' }, bar),
      h(
        'div',
        { class: 'r6nav' },
        h(
          'div',
          { class: 'links r6pas' },
          HER.btn('← Anterior', () => salta(-1), 'ghost sm'),
          bt,
          HER.btn('Siguiente →', () => salta(1), 'ghost sm'),
          cnt,
        ),
        h('div', { class: 'field' }, vel),
      ),
      R.N.length
        ? null
        : h(
            'div',
            { class: 'r6avi' },
            h('p', null, 'Todavía no hay notas ni fotos en tu diario. Agrégalas y aparecerán en la película.'),
            h('div', { class: 'links', style: 'margin:8px 0 0' }, HER.btn('Abrir mi diario', diario, 'ghost sm')),
          ),
      priv,
      R6.pie(() => E[i].g.c),
    );
    dl.addEventListener('keydown', (ev) => {
      if (/^(SELECT|INPUT|TEXTAREA)$/.test(ev.target.tagName)) return;
      if (ev.key === 'ArrowRight') salta(1);
      if (ev.key === 'ArrowLeft') salta(-1);
    });
    dl.addEventListener('close', () => {
      tk++;
      corre = false;
      corta();
      M.para();
    });
    /* con «reducir movimiento» se avanza a mano */
    corre = !MOV.quieto();
    await muestra(0);
    return dl;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarPEL() {
  /* accesos desde las funciones que esta ronda amplía */
  {
    VJ.propias.push(...R6.K.map((k) => 'atlas-' + k));
    ARM.dias = function () {
      const c = IT.c,
        d = IT.data[c],
        B = $('itD');
      if (!B || !d) return;
      const A = IT.dias(c, d);
      B.querySelectorAll('[data-j]').forEach((z) => {
        const j = +z.dataset.j,
          e = z.querySelector('.iap');
        if (!e || !(j >= 0) || !A[j] || A[j].length < 3 || e.querySelector('[data-odi]')) return;
        if (!ODI.previo(c, d, j) && !ODI.plan(c, d, j, new Set(), false).ok) return;
        e.append(
          h(
            'button',
            { class: 'itv', type: 'button', 'data-odi': 1, on: { click: () => ODI.abre(c, j) } },
            'Ordenar mi día',
          ),
        );
      });
    };
    const rd = RUD.dia;
    RUD.dia = function (c, d, j, f) {
      rd(c, d, j, f);
      const D_: any = [...document.querySelectorAll('dialog.dlg[open]')].pop();
      if (D_ && IT.dias(c, d)[j].length >= 3)
        D_.append(
          h(
            'div',
            { class: 'links' },
            HER.btn(
              '🧭 Ordenar mi día',
              () => {
                D_.close();
                ODI.abre(c, j);
              },
              'ghost sm',
            ),
          ),
        );
    };
    const ha = HAL.arma;
    HAL.arma = async function () {
      await ha();
      const z = document.querySelector('#hal .hal1');
      if (z && !$('alcB')) {
        const b = HER.btn('💰 ¿Para dónde me alcanza?', () => ALC.abre(HAL.f.m), 'ghost sm');
        b.id = 'alcB';
        z.after(
          h(
            'div',
            { class: 'links' },
            b,
            HER.btn('⚖️ Comparar dos destinos', () => CDO.abre(HAL.cmp[0], HAL.cmp[1], HAL.f.m, S.lv), 'ghost sm'),
          ),
        );
      }
    };
    const hc = HAL.compara;
    HAL.compara = async function () {
      const C = [...HAL.cmp];
      await hc();
      const D_: any = [...document.querySelectorAll('dialog.dlg[open]')].pop(),
        l = D_ && D_.querySelector('.cmt') && D_.querySelector('.links');
      if (l && C.length >= 2)
        l.prepend(
          HER.btn(
            'Comparar clima y visa',
            () => {
              D_.close();
              CDO.abre(C[0], C[1], HAL.f.m, S.lv);
            },
            'sm',
          ),
        );
    };
    const hp = HOY.pinta;
    HOY.pinta = async function (b, q) {
      await hp.call(HOY, b, q);
      if (VIS.v !== 'hoy') return;
      const Q = HER.dias(q),
        x = Q[HOY.k] || Q[0],
        l = b.querySelector('.hol .links');
      if (l && x && !l.querySelector('[data-cll]')) {
        const e = HER.btn('🚶 Modo en la calle', () => CLL.abre(x.c, x.j), 'ghost sm');
        e.dataset.cll = 1;
        l.append(e);
      }
    };
    const ap = ALB.pinta;
    ALB.pinta = async function (b, q) {
      await ap.call(ALB, b, q);
      const c = VIS.v === 'resumen' && q.C.length && b.querySelector('.cab');
      if (c && !b.querySelector('[data-pel]')) {
        const e = HER.btn('🎬 Película del viaje', () => PEL.abre(), 'ghost sm');
        e.dataset.pel = 1;
        c.after(h('div', { class: 'links', style: 'margin:0 0 14px' }, e));
      }
    };
    const va = VIA.arma;
    VIA.arma = async function () {
      const r = va.call(VIA),
        s = VIA.caja;
      if (s && s.isConnected && !s.querySelector('[data-pel]')) {
        const e = HER.btn(
          '🎬 Película del viaje',
          () => {
            VIA.para();
            PEL.abre();
          },
          'ghost sm',
        );
        e.dataset.pel = 1;
        s.append(h('div', { class: 'links' }, e));
      }
      return r;
    };
  }
}
