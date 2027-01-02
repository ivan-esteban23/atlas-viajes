import { VID } from './escenas';
import { MOV } from './movimiento';
import { MVI } from './ventanas';
import { $, h, sv } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { ponerRenderComer, renderComer } from '../pantallas/comer';
import { calcCostos, ponerCalcCostos } from '../pantallas/costos';
import { ponerRenderDormir, renderDormir } from '../pantallas/dormir';
import { CAL } from '../viaje/calendario';
import { QRU } from '../viaje/codigos-qr';
import { VLO } from '../viaje/dia-del-vuelo';
import { HER } from '../viaje/herramientas';
import { LOG } from '../viaje/logros';
import { LUF } from '../viaje/luz-para-fotos';
import { PES } from '../viaje/peso-maleta';
import { REM } from '../viaje/remedios';
import { VIS } from '../viaje/vistas';
import { VOL } from '../viaje/volver-aqui';

/* ===== animaciones, cuarta tanda: fichas que se reordenan, notas que cuentan, tablero de aeropuerto, balanza de maleta,
   franja de luz y otras. Se enganchan a lo que ya existe; apagadas, todo queda en su estado final ===== */
export const MVO: any = {
  t: 0,
  vi: {},
  no: new Set(),
  ps: {},
  hr: [],
  qr: 0,
  /* verdadero una vez cada vez que se entra a una parte de Mi viaje */
  viene(k) {
    if (MOV.quieto() || VIS.v !== k || MVO.vi[k] === MVO.t) return false;
    MVO.vi[k] = MVO.t;
    return true;
  },
  capa() {
    const D = document.querySelectorAll('dialog[open]');
    return D[D.length - 1] || document.body;
  },
  /* --- fichas: al filtrar u ordenar, cada una se desliza a su nuevo lugar --- */
  orden(id, fn) {
    const c = $(id),
      k = (e) => {
        const t = e.querySelector('h3');
        return t ? t.textContent : '';
      },
      r = (e) => e.getBoundingClientRect();
    if (MOV.quieto() || !c || !c.offsetParent) {
      fn();
      return;
    }
    const A = new Map([...c.children].map((e) => [k(e), r(e)])),
      p = MVO.pa;
    MVO.pa = S.c;
    fn();
    if (p !== S.c) return;
    let n = 0;
    [...c.children].forEach((e) => {
      const b = r(e),
        a = A.get(k(e)),
        H = innerHeight;
      if (b.bottom < -200 || b.top > H + 400) return;
      if (a) {
        const x = a.left - b.left,
          y = Math.max(-H, Math.min(H, a.top - b.top));
        if (Math.abs(x) + Math.abs(y) > 2)
          e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], {
            duration: 520,
            easing: MOV.res,
          });
      } else
        e.animate(
          [
            { opacity: 0, transform: 'scale(.9)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 360, delay: Math.min(n++, 8) * 40 + 80, easing: MOV.curva, fill: 'backwards' },
        );
    });
  },
  /* --- la nota de cada alojamiento sube desde cero la primera vez que se ve --- */
  notas() {
    if (MOV.quieto()) return;
    document.querySelectorAll('#dormOut .nota10 b').forEach((e) => {
      const a = e.closest('.hot'),
        id = S.c + (a ? a.querySelector('h3').textContent : ''),
        t = e.textContent,
        v = parseFloat(t.replace(',', '.'));
      if (!(v > 0) || MVO.no.has(id)) return;
      VID.alVer(
        e,
        () => {
          MVO.no.add(id);
          const co = t.includes(','),
            t0 = performance.now(),
            f = (n) => {
              const p = Math.min(1, (n - t0) / 800);
              if (p < 1) {
                const x = (v * (1 - Math.pow(1 - p, 3))).toFixed(1);
                e.textContent = co ? x.replace('.', ',') : x;
                requestAnimationFrame(f);
              } else {
                e.textContent = t;
                e.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 320, easing: MOV.curva });
              }
            };
          requestAnimationFrame(f);
        },
        '0px 0px -4% 0px',
      );
    });
  },
  /* --- costos: las barras pasan de un reparto al otro --- */
  barras(fn) {
    const q = () => [...document.querySelectorAll('#cBar .apil i,#cNv .barra i')],
      A = q().map((e) => (e as any).style.width);
    fn();
    if (MOV.quieto() || !$('cBar').offsetParent) return;
    const B = q();
    if (B.length === A.length)
      B.forEach((e, i) => {
        if ((e as any).style.width !== A[i])
          e.animate([{ width: A[i] }, { width: (e as any).style.width }], { duration: 480, easing: MOV.curva });
      });
  },
  /* --- tablero de aeropuerto: las horas pasan cifras hasta quedar en la suya --- */
  tablero(b) {
    const E = [...b.querySelectorAll('.vlh strong,.vll b')],
      T = E.map((e) => e.textContent),
      v = MVO.viene('vuelo'),
      A = MVO.hr;
    MVO.hr = T;
    const s = E[0];
    if (s && s.matches('.vlh strong'))
      s.replaceChildren(...[...T[0]].map((x) => h('bdi', { class: x === ':' ? '' : 'mwt' }, x)));
    if (MOV.quieto()) return;
    E.forEach((e, i) => {
      if (!v && A[i] === T[i]) return;
      const C = i ? null : [...e.children],
        t = T[i];
      let n = 0;
      const pon = (x) => {
          if (C)
            C.forEach((c, j) => {
              if (c.textContent !== x[j]) {
                c.textContent = x[j];
                c.animate([{ transform: 'perspective(200px) rotateX(-80deg)' }, { transform: 'none' }], {
                  duration: 70,
                });
              }
            });
          else e.textContent = x;
        },
        iv = setInterval(() => {
          n++;
          const x = [...t]
            .map((y, j) => (y === ':' || n > 4 + i + j * 2 ? y : Math.floor(Math.random() * 10)))
            .join('');
          pon(x);
          if (n > 14 + i || !e.isConnected) {
            clearInterval(iv);
            pon(t);
          }
        }, 60);
    });
  },
  /* --- peso de la maleta: balanza con aguja que se pasa un poco y vuelve --- */
  balanza(d, V, T) {
    const s = PES.suma(V, T),
      L = [
        ['m', V.lm],
        ['b', V.lb],
      ].filter((x) => x[0] === 'm' || V.sb);
    [...d.children].forEach((e, i) => {
      const [k, l] = L[i],
        p = Math.min(1.25, Math.max(0, s[k] / l / 1000)),
        g = -90 + (p / 1.25) * 180,
        o = MVO.ps[k] == null ? -90 : MVO.ps[k],
        q = (a, b) => {
          const f = (x) => {
            const r = ((-180 + (x / 1.25) * 180) * Math.PI) / 180;
            return (60 + 50 * Math.cos(r)).toFixed(1) + ' ' + (60 + 50 * Math.sin(r)).toFixed(1);
          };
          return `M${f(a)}A50 50 0 0 1 ${f(b)}`;
        },
        ag = sv('path', { d: 'M60 60L60 20', class: 'ag' });
      ag.style.transform = `rotate(${g}deg)`;
      e.append(
        sv(
          'svg',
          { viewBox: '0 0 120 68', class: 'mwp', 'aria-hidden': 'true' },
          sv('path', { d: q(0, 0.85), class: 'a' }),
          sv('path', { d: q(0.87, 0.99), class: 'b' }),
          sv('path', { d: q(1.01, 1.25), class: 'c' }),
          ag,
          sv('circle', { cx: '60', cy: '60', r: '5' }),
        ),
      );
      if (!MOV.quieto() && Math.abs(o - g) > 0.3) {
        const m = g - o,
          z = () =>
            ag.animate(
              [0, 1.14, 0.95, 1.03, 1].map((x) => ({ transform: `rotate(${o + m * x}deg)`, easing: 'ease-in-out' })),
              { duration: 1100 },
            );
        if (MVO.ps[k] == null) VID.alVer(ag, z);
        else z();
      }
      MVO.ps[k] = g;
    });
    return d;
  },
  /* --- luz para fotos: el día entero en una franja, con el sol en camino --- */
  luz(d, x, q) {
    const f = x.f || HER.iso(new Date()),
      s = LUF.sitio(x, q),
      i = REM.inst(s.z, f, '00:00').getTime(),
      A = [];
    for (let m = 0; m <= 1440; m += 20) A.push(LUF.alto(s.la, s.lo, i + m * 6e4));
    const mx = Math.max(20, ...A.map(Math.abs)),
      co = (a) =>
        a < -12
          ? '#0a1230'
          : a < -6
            ? '#1c2c66'
            : a < -0.8
              ? '#4468c4'
              : a < 6
                ? '#f5a54a'
                : a < 14
                  ? '#bfdcee'
                  : '#8cc8f2',
      R = LUF.dia(s.la, s.lo, s.z, f),
      ah = (Date.now() - i) / 6e4,
      hoy = ah >= 0 && ah < 1440,
      fin = hoy ? ah : R.p != null ? Math.max(0, R.p - 20) : 720,
      pos = (m) => ({ left: m / 14.4 + '%', top: 50 - (34 * A[Math.min(72, Math.round(m / 20))]) / mx + '%' }),
      sol = h('i', { class: hoy && LUF.alto(s.la, s.lo, Date.now()) < -0.8 ? 'lu' : '' });
    Object.assign(sol.style, pos(fin));
    const e = h(
      'div',
      { class: 'mwl', 'aria-hidden': 'true', 'data-nt': true },
      h(
        'div',
        {
          style: `background:linear-gradient(90deg,${A.map((a, k) => co(a) + ' ' + (k / 0.72).toFixed(1) + '%').join()})`,
        },
        sol,
      ),
      ...[0, 6, 12, 18, 24].map((n) => h('small', { style: `left:${n / 0.24}%` }, String(n))),
    );
    VID.alVer(e, () => {
      const K = [];
      for (let k = 0; k <= 24; k++) K.push(pos((fin * k) / 24));
      sol.animate(K, { duration: 1700, easing: 'cubic-bezier(.3,.1,.2,1)' });
    });
    const m = d.querySelector('.lug1');
    m ? m.before(e) : d.append(e);
    return d;
  },
  /* --- brújula: la flecha busca el rumbo y se asienta --- */
  aguja(e, id) {
    const i = e.querySelector('.cek i');
    if (!i || !MVI.nuevo('agu' + id, String(VOL.yo))) return;
    const r = parseFloat(i.style.rotate) || 0;
    i.animate(
      [-230, 28, -15, 7, -3, 0].map((v) => ({ rotate: r + v + 'deg', easing: 'ease-in-out' })),
      { duration: 1500 },
    );
  },
  /* --- código QR: una línea lo va leyendo --- */
  lee(s) {
    if (!s || MOV.quieto()) return;
    const c = s.parentNode,
      l = h('i', { class: 'mwq', 'aria-hidden': 'true' });
    c.style.position = 'relative';
    c.append(l);
    const o = { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)' };
    s.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], o);
    l.animate([{ top: 0 }, { top: '100%' }], o).onfinish = () => l.remove();
  },
  /* --- equipaje: lo que marcas salta a la maleta --- */
  mt: 0,
  guarda(o, t) {
    let m = document.querySelector('.mwm');
    if (!m) {
      m = h('div', { class: 'mwm', 'aria-hidden': 'true', 'data-nt': true }, '🧳');
      document.body.append(m);
      m.animate([{ transform: 'translateY(130px)' }, { transform: 'none' }], { duration: 380, easing: MOV.res });
    }
    clearTimeout(MVO.mt);
    MVO.mt = setTimeout(() => {
      const a = m.animate([{ transform: 'none' }, { transform: 'translateY(150px)' }], {
        duration: 300,
        easing: 'ease-in',
        fill: 'forwards',
      });
      a.onfinish = a.oncancel = () => m.remove();
    }, 1700);
    const a = o.getBoundingClientRect(),
      x = innerWidth - (innerWidth < 760 ? 52 : 74),
      y = innerHeight - (innerWidth < 760 ? 118 : 74),
      p = h(
        'div',
        { class: 'mwi', 'aria-hidden': 'true', 'data-nt': true, style: `left:${a.left}px;top:${a.top}px` },
        t,
      );
    document.body.append(p);
    const w = Math.min(a.width || 160, p.offsetWidth),
      X = x - a.left - w / 2,
      Y = y - a.top - 14,
      K = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      K.push({
        transform: `translate(${X * u}px,${Y * u - Math.sin(u * Math.PI) * 90}px) scale(${1 - u * 0.8}) rotate(${u * 18}deg)`,
        opacity: u > 0.9 ? 0 : 1,
      });
    }
    p.animate(K, { duration: 620, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'forwards' }).onfinish = () => {
      p.remove();
      if (m.isConnected)
        m.animate([{ scale: '1 1' }, { scale: '1.14 .84' }, { scale: '.94 1.1' }, { scale: '1 1' }], { duration: 360 });
    };
  },
  /* --- avisos con gesto propio: monedas al sumar un gasto, avión de papel al copiar un enlace --- */
  aviso(m) {
    if (MOV.quieto() || document.hidden) return;
    if (m === 'Gasto agregado') MVO.monedas();
    else if (m === 'Enlace copiado') MVO.avion();
  },
  monedas() {
    const c = h('div', { class: 'fie', 'aria-hidden': 'true' }),
      X = innerWidth / 2,
      Y = innerHeight - 125;
    MVO.capa().append(c);
    const P = Array.from({ length: 7 }, (_, i) => {
      const e = h('i', { class: 'mwc', style: `left:${X + (i - 3) * 24 - 13}px;top:${Y}px` });
      c.append(e);
      return e.animate(
        [
          { transform: `translateY(-${260 + (i % 3) * 50}px) rotateY(0)`, opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: 'translateY(0) rotateY(900deg)', offset: 0.68, easing: 'ease-out' },
          { transform: 'translateY(-26px) rotateY(1080deg)', offset: 0.82, easing: 'ease-in' },
          { transform: 'translateY(16px) rotateY(1260deg)', opacity: 0 },
        ],
        { duration: 1100, delay: i * 70, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' },
      ).finished;
    });
    Promise.allSettled(P).then(() => c.remove());
  },
  avion() {
    const o = MVI.de,
      r = o && Date.now() - o.t < 3000 ? o.r : { left: innerWidth / 2, top: innerHeight * 0.7, width: 0, height: 0 },
      x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      e = sv(
        'svg',
        { viewBox: '0 0 48 48', class: 'mwa', 'aria-hidden': 'true' },
        sv('path', { d: 'M3 23L45 4 33 43 21 29z', fill: '#fff' }),
        sv('path', { d: 'M45 4L21 29l-1 13 6-7z', fill: '#c9d6ea' }),
        sv('path', { d: 'M45 4L21 29 3 23z', fill: '#eef3fb' }),
      );
    e.style.cssText = `left:${x - 22}px;top:${y - 22}px`;
    MVO.capa().append(e);
    const W = innerWidth - x + 80,
      H = -y - 60,
      P = [],
      n = 22;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        b = Math.sin(u * Math.PI * 2) * 70;
      P.push([W * u * u * 0.75 + W * 0.25 * u - b, H * u - Math.sin(u * Math.PI) * -60]);
    }
    e.animate(
      P.map((p, i) => {
        const q = P[Math.min(n, i + 1)],
          z = P[Math.max(0, i - 1)];
        return {
          transform: `translate(${p[0]}px,${p[1]}px) rotate(${(Math.atan2(q[1] - z[1], q[0] - z[0]) * 180) / Math.PI + 42}deg) scale(${i ? 1 : 0.3})`,
          opacity: i ? 1 : 0,
        };
      }),
      { duration: 1500, easing: 'cubic-bezier(.35,0,.7,.8)', fill: 'forwards' },
    ).onfinish = () => e.remove();
  },
  arma() {
    const ve = VIS.ver;
    VIS.ver = function (k) {
      MVO.t++;
      return ve.apply(this, arguments);
    };
    const rd = renderDormir;
    ponerRenderDormir(function () {
      MVO.orden('dormOut', rd);
      MVO.notas();
    });
    const rc = renderComer;
    ponerRenderComer(function () {
      MVO.orden('restOut', rc);
    });
    const cc = calcCostos;
    ponerCalcCostos(function () {
      MVO.barras(cc);
    });
    const lt = LUF.tabla;
    LUF.tabla = function (x, q) {
      const d = lt(x, q);
      try {
        return MVO.luz(d, x, q);
      } catch (e) {
        return d;
      }
    };
    const pb = PES.barras;
    PES.barras = (V, T) => MVO.balanza(pb(V, T), V, T);
    const vf = VOL.fila;
    VOL.fila = (x, al) => {
      const e = vf(x, al);
      MVO.aguja(e, x.id);
      return e;
    };
    const qd = QRU.dib;
    QRU.dib = function () {
      const e = qd.apply(this, arguments),
        n = Date.now(),
        v = n - MVO.qr > 2500;
      MVO.qr = n;
      if (v)
        requestAnimationFrame(() => {
          if (e.isConnected) MVO.lee(e.querySelector('svg'));
        });
      return e;
    };
    const vp = VLO.pinta;
    VLO.pinta = async function (b, q) {
      await vp.call(VLO, b, q);
      MVO.tablero(b);
    };
    /* calendario: los días del viaje se encienden uno tras otro */
    const cp = CAL.pinta;
    CAL.pinta = function (b, q) {
      const r = cp.call(CAL, b, q);
      if (MVO.viene('calendario'))
        b.querySelectorAll('.cgr [data-d]').forEach((e, i) =>
          e.animate(
            [
              { opacity: 0, transform: 'scale(.4)' },
              { opacity: 1, transform: 'scale(1.07)', offset: 0.7 },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 380, delay: 120 + Math.min(i, 40) * 45, easing: MOV.curva, fill: 'backwards' },
          ),
        );
      return r;
    };
    /* logros: las medallas ganadas giran */
    const lp = LOG.pinta;
    LOG.pinta = async function (b, q) {
      await lp.call(LOG, b, q);
      if (MVO.viene('logros'))
        b.querySelectorAll('.med.si:not(.nue) i').forEach((e, i) =>
          e.animate(
            [{ transform: 'perspective(500px) rotateY(540deg)' }, { transform: 'perspective(500px) rotateY(0)' }],
            { duration: 1300, delay: Math.min(i, 10) * 90, easing: 'cubic-bezier(.15,.7,.2,1)', fill: 'backwards' },
          ),
        );
    };
    document.addEventListener(
      'change',
      (e) => {
        const c: any = e.target,
          f = c.type === 'checkbox' && c.checked && !MOV.quieto() && c.closest('#vw-equipaje .eit');
        if (f) {
          const t = f.querySelector('label span,label b') || f;
          const x = [...t.childNodes].map((y) => y.textContent.trim()).find(Boolean) || '';
          MVO.guarda(t, x.slice(0, 28));
        }
      },
      true,
    );
    document.addEventListener('click', (e) => {
      if (MOV.quieto() || !(e.target as any).closest) return;
      const p = (e.target as any).closest('.paso button'),
        i = p && p.parentNode.querySelector('input');
      if (i) {
        const d = p.previousElementSibling ? 1 : -1;
        i.animate(
          [
            { transform: `translateY(${d * 60}%)`, opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 260, easing: MOV.curva },
        );
      }
      const g = (e.target as any).closest('.logo'),
        l = g && g.querySelector('.lg');
      if (l)
        l.animate(
          [{ transform: 'perspective(300px) rotateY(0)' }, { transform: 'perspective(300px) rotateY(360deg)' }],
          { duration: 900, easing: 'cubic-bezier(.3,.1,.2,1)' },
        );
    });
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarMVO() {
  MVO.arma();
}
