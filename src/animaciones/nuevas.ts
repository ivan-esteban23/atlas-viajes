import { INI } from './apertura';
import { VID } from './escenas';
import { MOV } from './movimiento';
import { byCode } from '../datos/paises';
import { $, h, sv } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { go, ponerGo } from '../nucleo/navegacion';
import { planCodes, ponerToggleFav, toggleFav } from '../nucleo/plan';
import { ponerRenderMundo, renderMundo } from '../pantallas/mundo';
import { ponerRenderHero, renderHero } from '../pantallas/portada';
import { MNO } from '../viaje/a-mano';
import { AGE } from '../viaje/agenda';
import { CAL } from '../viaje/calendario';
import { COM } from '../viaje/compartir';
import { HAL } from '../viaje/encontrar-destino';
import { FRA } from '../viaje/frases';
import { HER } from '../viaje/herramientas';
import { VJ } from '../viaje/preparar';
import { RSV } from '../viaje/reservas';
import { TRA } from '../viaje/tramites';
import { VIS } from '../viaje/vistas';
import { VOZ } from '../viaje/voz';

/* ===== animaciones nuevas ===== */
export const ANI: any = {
  /* anillo de avance */
  anillo() {
    const c = sv('circle', {
        cx: '36',
        cy: '36',
        r: '31',
        class: 'av',
        pathLength: '100',
        'stroke-dasharray': '0 100',
      }),
      t = HER.nt('b'),
      e = h(
        'div',
        { class: 'ani' },
        sv('svg', { viewBox: '0 0 72 72', 'aria-hidden': 'true' }, sv('circle', { cx: '36', cy: '36', r: '31' }), c),
        t,
      );
    let a = null;
    return {
      e,
      pon(v) {
        const n = Math.round(v * 100);
        t.textContent = n + '%';
        const f = () => c.setAttribute('stroke-dasharray', n + ' 100');
        if (a == null && !MOV.quieto()) requestAnimationFrame(() => requestAnimationFrame(f));
        else f();
        a = n;
        e.classList.toggle('lis', n === 100);
      },
    };
  },
  /* papel picado, corto y desde el elemento */
  fiesta(e, n?) {
    if (MOV.quieto() || !e || document.hidden) return;
    const r = e.getBoundingClientRect(),
      X = r.left + r.width / 2,
      Y = r.top + r.height / 2,
      co = ['#0a84ff', '#ff9f0a', '#30d158', '#ff375f', '#bf5af2', '#ffd60a'],
      c = h('div', { class: 'fie', 'aria-hidden': 'true' });
    (e.closest('dialog') || document.body).append(c);
    const A = Array.from({ length: n || 34 }, (_, i) => {
      const p = h('i', { style: `background:${co[i % 6]};left:${X}px;top:${Y}px;${i % 3 ? '' : 'border-radius:50%'}` }),
        g = Math.random() * Math.PI * 2,
        d = 70 + Math.random() * 150,
        x = Math.cos(g) * d,
        y = Math.sin(g) * d - 90;
      c.append(p);
      return p.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
          {
            transform: `translate(${x}px,${y}px) rotate(${Math.random() * 400 - 200}deg)`,
            opacity: 1,
            offset: 0.45,
            easing: 'cubic-bezier(.4,0,.9,.6)',
          },
          { transform: `translate(${x * 1.15}px,${y + 230}px) rotate(${Math.random() * 900 - 450}deg)`, opacity: 0 },
        ],
        { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' },
      ).finished;
    });
    Promise.allSettled(A).then(() => c.remove());
  },
  /* la foto del lugar vuela hasta Mi viaje */
  vuela(o, u) {
    if (MOV.quieto() || !o || !u) return;
    const B = [...document.querySelectorAll('[data-k=viaje]'), $('masB')].find(
        (b) => b && b.offsetParent && b.getBoundingClientRect().width,
      ),
      a = o.getBoundingClientRect();
    if (!B || a.width < 20) return;
    const b = B.getBoundingClientRect(),
      w = Math.min(a.width, 190),
      X = a.left + a.width / 2,
      Y = Math.min(innerHeight - 60, Math.max(60, a.top + a.height / 2)),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2,
      f = h('div', {
        class: 'vue1',
        'aria-hidden': 'true',
        style: `width:${w}px;height:${w}px;left:${X - w / 2}px;top:${Y - w / 2}px;background-image:${u}`,
      });
    document.body.append(f);
    const K = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16,
        q = (1 - t) * (1 - t),
        p = 2 * t * (1 - t),
        cx = (X + x) / 2,
        cy = Math.min(Y, y) - Math.min(160, innerHeight * 0.18);
      K.push({
        transform: `translate(${q * X + p * cx + t * t * x - X}px,${q * Y + p * cy + t * t * y - Y}px) scale(${1 - t * 0.86})`,
        borderRadius: 14 + 36 * t + '%',
        opacity: t > 0.9 ? 0.4 : 1,
      });
    }
    const an = f.animate(K, { duration: 780, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    an.onfinish = an.oncancel = () => {
      f.remove();
      B.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], {
        duration: 420,
        easing: MOV.res,
      });
    };
  },
  /* tarjetas que se inclinan hacia el cursor, solo con mouse */
  incl: '.cont .cg>button,.haf,#cards .card,.carr .card',
  inclina() {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    let e = null,
      r = null,
      raf = 0,
      x = 0,
      y = 0;
    const sale = () => {
      if (e) {
        e.classList.remove('inc');
        ['--rx', '--ry', '--bx', '--by'].forEach((k) => e.style.removeProperty(k));
        e = null;
      }
    };
    document.addEventListener(
      'pointermove',
      (v) => {
        if (v.pointerType !== 'mouse') return;
        const t = (v.target as any).closest && (v.target as any).closest(ANI.incl);
        if (t !== e) {
          sale();
          if (!t || MOV.quieto()) return;
          e = t;
          r = t.getBoundingClientRect();
          if (r.width > 620) {
            e = null;
            return;
          }
          e.classList.add('inc');
        }
        if (!e) return;
        x = v.clientX;
        y = v.clientY;
        raf =
          raf ||
          requestAnimationFrame(() => {
            raf = 0;
            if (!e) return;
            r = e.getBoundingClientRect();
            const a = Math.max(0, Math.min(1, (x - r.left) / r.width)),
              b = Math.max(0, Math.min(1, (y - r.top) / r.height));
            e.style.setProperty('--ry', ((a - 0.5) * 9).toFixed(2) + 'deg');
            e.style.setProperty('--rx', ((0.5 - b) * 9).toFixed(2) + 'deg');
            e.style.setProperty('--bx', (a * 100).toFixed(0) + '%');
            e.style.setProperty('--by', (b * 100).toFixed(0) + '%');
          });
      },
      { passive: true },
    );
    document.addEventListener('pointerleave', sale);
    addEventListener('scroll', sale, { passive: true });
  },
  /* reservas: salen como de una impresora; al borrar se cortan por la línea de puntos */
  pases(b, id) {
    if (MOV.quieto()) return;
    const P = [...b.querySelectorAll('.pases>.pase')],
      N = id ? P.filter((e) => e.dataset.id === id) : ANI.pv ? [] : P.slice(0, 8);
    ANI.pv = 1;
    N.forEach((e, i) =>
      e.animate(
        [
          { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-34px)' },
          { clipPath: 'inset(0 0 -20px 0)', transform: 'none' },
        ],
        { duration: 620, delay: i * 90, easing: MOV.curva, fill: 'backwards' },
      ),
    );
  },
  async corta(e) {
    if (MOV.quieto()) return;
    const o = { duration: 420, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' },
      a = e.querySelector('.pa1').animate([{}, { transform: 'translate(-26px,10px) rotate(-3deg)', opacity: 0 }], o),
      b = e.querySelector('.pa2').animate([{}, { transform: 'translate(34px,26px) rotate(7deg)', opacity: 0 }], o);
    await Promise.allSettled([a.finished, b.finished]);
  },
  /* el calendario se enciende día por día, solo al abrirlo */
  cal(b) {
    if (MOV.quieto()) return;
    [...b.querySelectorAll('.cgr>[data-d]')].slice(0, 60).forEach((e, i) =>
      e.animate(
        [
          { opacity: 0.15, transform: 'scale(.72)' },
          { opacity: 1, transform: 'scale(1.05)', offset: 0.7 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, delay: i * 26, easing: MOV.curva, fill: 'backwards' },
      ),
    );
  },
  /* rueda de gastos por categoría */
  rueda(C, t) {
    let u = 0;
    const P = C.map(([c, v], i) => {
        const k = (v / t) * 100,
          e = sv('circle', {
            cx: '60',
            cy: '60',
            r: '48',
            pathLength: '100',
            class: 'p' + (i % 8),
            'stroke-dasharray': `${Math.max(0.6, k - 1.2)} 100`,
            'stroke-dashoffset': String(-u),
          });
        u += k;
        return e;
      }),
      e = h('div', { class: 'rug', 'aria-hidden': 'true' }, sv('svg', { viewBox: '0 0 120 120' }, ...P));
    if (!MOV.quieto() && !ANI.rg) {
      ANI.rg = 1;
      VID.alVer(
        e,
        () =>
          P.forEach((p, i) =>
            p.animate([{ strokeDasharray: '0 100' }, { strokeDasharray: p.getAttribute('stroke-dasharray') }], {
              duration: 620,
              delay: i * 110,
              easing: MOV.curva,
              fill: 'backwards',
            }),
          ),
        '0px',
      );
    }
    return e;
  },
  w: (c) =>
    c <= 1
      ? 'sol'
      : c <= 3
        ? 'nub'
        : c <= 48
          ? 'nie'
          : c <= 67 || (c > 77 && c <= 82)
            ? 'llu'
            : c <= 86
              ? 'niv'
              : 'tor',
  /* hora de allá en la portada del país */
  async hora() {
    let e = $('hHor');
    if (!e) {
      e = h('div', { class: 'hhor', id: 'hHor' });
      $('hP').after(e);
    }
    let J;
    try {
      J = await MNO.lee();
    } catch (x) {
      e.replaceChildren();
      return;
    }
    const c = S.c,
      o = J[c];
    if (!o) return;
    const b = HER.nt('b'),
      i = h('i', { 'aria-hidden': 'true' }),
      d = h('span', { class: 'hd' });
    const p = () => {
      const t = new Date(),
        l = MNO.luz(o, t);
      b.textContent = MNO.hora(o.z, t);
      i.className = l.k < 0.35 ? 'lu' : 'so';
      d.textContent = MNO.dif(o.z, t);
    };
    p();
    e.replaceChildren(i, b, h('span', null, o.n), d);
    clearInterval(ANI.hi);
    ANI.hi = setInterval(() => {
      if (!document.hidden && e.offsetParent) p();
    }, 15000);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarANI() {
  /* ===== enganches de esta tanda ===== */
  {
    const S_: any = HER.sano,
      o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}),
      tx = (s, n) => (typeof s === 'string' ? s.slice(0, n) : ''),
      ga = S_.gastos,
      ug = HER.une['atlas-gastos'],
      lista = (a, b) => {
        const y = new Set(a.map((x) => x.id));
        return a.concat(b.filter((x) => !y.has(x.id)));
      };
    S_.gastos = (v) => {
      const r: any = ga(v);
      r.gente = (v && Array.isArray(v.gente) ? v.gente : [])
        .filter((g) => g && typeof g.id === 'string' && typeof g.n === 'string' && g.n.trim())
        .slice(0, 30)
        .map((g) => ({ id: g.id, n: g.n.slice(0, 24) }));
      const G = new Set(r.gente.map((g) => g.id));
      r.L.forEach((e) => {
        if (e.pg != null && !G.has(e.pg)) delete e.pg;
        if (e.en != null && !(Array.isArray(e.en) && (e.en = e.en.filter((i) => G.has(i))).length)) delete e.en;
      });
      return r;
    };
    HER.une['atlas-gastos'] = (a, b) => {
      const G = lista((S_.gastos(a) as any).gente, (S_.gastos(b) as any).gente);
      return { ...ug(a, b), gente: G };
    };
    S_.tramites = (v) => {
      v = o(v);
      return {
        chk: o(v.chk),
        off: o(v.off),
        own: (Array.isArray(v.own) ? v.own : [])
          .filter((x) => x && typeof x.t === 'string' && typeof x.id === 'string' && TRA.G[x.n])
          .map((x) => ({ id: x.id, n: x.n, t: x.t.slice(0, 80) })),
      };
    };
    HER.une['atlas-tramites'] = (a, b) => {
      a = S_.tramites(a);
      b = S_.tramites(b);
      return { chk: { ...b.chk, ...a.chk }, off: { ...b.off, ...a.off }, own: lista(a.own, b.own) };
    };
    S_.reservas = (v) => {
      v = o(v);
      return {
        L: (Array.isArray(v.L) ? v.L : [])
          .filter((x) => x && typeof x.id === 'string' && RSV.K[x.k] && typeof x.t === 'string' && HER.esF(x.f))
          .map((x) => {
            const y: any = {
              id: x.id,
              k: x.k,
              t: tx(x.t, 80),
              f: x.f,
              h: AGE.RE.test(x.h) ? x.h : '',
              f2: HER.esF(x.f2) ? x.f2 : '',
              cod: tx(x.cod, 40),
              nota: tx(x.nota, 200),
              c: byCode[x.c] ? x.c : '',
            };
            if (typeof x.dir === 'string' && x.dir.trim()) y.dir = tx(x.dir, 120);
            if (typeof x.u === 'string' && /^https:\/\/[^\s]+$/.test(x.u)) y.u = x.u.slice(0, 300);
            if (typeof x.m === 'number' && isFinite(x.m) && x.m > 0) {
              y.m = x.m;
              if (/^[A-Z]{3}$/.test(x.cur)) y.cur = x.cur;
            }
            return y;
          }),
        pas: HER.esF(v.pas) ? v.pas : '',
      };
    };
    HER.une['atlas-reservas'] = (a, b) => {
      a = S_.reservas(a);
      b = S_.reservas(b);
      return { L: lista(a.L, b.L), pas: a.pas || b.pas };
    };
    const hy = HER.hay;
    HER.hay = () =>
      hy() ||
      HER.lee('reservas').L.length ||
      HER.lee('reservas').pas ||
      HER.lee('tramites').own.length ||
      Object.keys(HER.lee('tramites').chk).length;
    const cp = CAL.pinta;
    CAL.pinta = function (b, q) {
      const n = !b.querySelector('.cgr');
      cp(b, q);
      if (n || ANI.cv !== VIS.ab) {
        ANI.cv = VIS.ab;
        ANI.cal(b);
      }
    };
    const ve = VIS.ver;
    VIS.ver = function (k) {
      VOZ.para();
      VIS.ab = (VIS.ab || 0) + 1;
      ve(k);
    };
    const ir = go;
    ponerGo(function (k, n) {
      VOZ.para();
      ir(k, n);
    });
    const mu = renderMundo;
    ponerRenderMundo(function () {
      mu();
      HAL.arma();
    });
    const he = renderHero;
    ponerRenderHero(function () {
      he();
      ANI.hora();
    });
    const tf = toggleFav;
    let ult = null;
    document.addEventListener(
      'click',
      (e) => {
        ult = e.target;
      },
      true,
    );
    ponerToggleFav(function (id) {
      const y = S.favs.has(id),
        t = ult && ult.closest && ult.closest('.card,#sheet');
      let e = null,
        u = '';
      if (!y && t)
        for (const x of [t, ...t.querySelectorAll('*')]) {
          const b = getComputedStyle(x).backgroundImage;
          if (b.includes('url(') && x.offsetWidth > 60) {
            e = x;
            u = b;
            break;
          }
        }
      tf(id);
      if (e && S.favs.has(id)) ANI.vuela(e, u.match(/url\((?:"[^"]*"|[^)]*)\)/)[0]);
    });
    const lt = VJ.archivos;
    VJ.archivos = () => {
      const L = new Set<string>();
      if (FRA.J) planCodes().forEach((c) => (FRA.J.P[c] || []).forEach((t) => !VOZ.sin.includes(t) && L.add('V-' + t)));
      return [...lt(), 'MANO', ...L];
    };
    const gu = VJ.guardar;
    VJ.guardar = async function () {
      try {
        FRA.J = await FRA.lee();
      } catch (e) {}
      return gu();
    };
    const g = document.querySelector('#vjBox .vjg');
    if (g)
      g.append(
        h(
          'div',
          { class: 'box' },
          h('h3', null, 'Compartir tu plan'),
          h(
            'p',
            { class: 'm' },
            'Un texto con tu ruta y un enlace para que otra persona vea los mismos países y días.',
          ),
          h('div', { class: 'links' }, HER.btn('Compartir', COM.abre, 'sm')),
        ),
      );
    const ac = document.querySelector('footer .wrap>p:last-child');
    if (ac)
      ac.append(
        ' ',
        h('span', null, 'Voces de las frases: sintéticas, hechas con modelos abiertos.'),
        ' ',
        h('a', { class: 'lnk', href: 'data/VOCES.txt', target: '_blank', rel: 'noopener' }, 'Ver autores y licencias'),
      );
    addEventListener('storage', (e) => {
      if (
        /^atlas-(tramites|reservas)$/.test(e.key || '') &&
        S.tab === 'viaje' &&
        !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)
      )
        VIS.pinta();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) VOZ.para();
    });
    ANI.inclina();
    let n = 0;
    const es = setInterval(() => {
      if ((D && !INI.on) || ++n > 80) {
        clearInterval(es);
        COM.llega();
        ANI.hora();
      }
    }, 150);
  }
}
