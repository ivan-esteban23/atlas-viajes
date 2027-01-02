import { ACM8 } from '../animaciones/copiloto-9';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { CACHE, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { AGE } from './agenda';
import { AVI } from './avisos';
import { DY } from './ayudas-dia';
import { R5 } from './ayudas-ronda-5';
import { R7 } from './ayudas-ronda-7';
import { PSD } from './datos-dia-a-dia';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { R9L } from './llevar-a-otro-equipo';
import { mas1 } from './utiles';
import { TRI } from './varios-viajes';
import { DZ } from './ventana';

export const R9 = {
  K: [
    'r9-fechas',
    'r9-suscripciones',
    'r9-casa',
    'r9-cuotas',
    'r9-vales',
    'r9-boletas',
    'r9-ruta',
    'r9-versiones',
    'r9-imprescindibles',
    'r9-avisos',
  ],
  S: {},
  MAX: 300,
  /* --- validación --- */
  ob: (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
  tx: (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : ''),
  id: (v) => (typeof v === 'string' && /^[\w|.:-]{1,100}$/.test(v) && v !== '__proto__' ? v : ''),
  ref: (v) => (typeof v === 'string' && v.length <= 100 ? v : ''),
  fe: (v) => (HER.esF(v) && v >= '1900-01-01' && v <= '2200-12-31' && HER.iso(HER.fecha(v)) === v ? v : ''),
  ho: (v) => (typeof v === 'string' && AGE.RE.test(v) ? v : ''),
  en: (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d),
  de: (v, O, d) => (typeof v === 'string' && Object.hasOwn(O, v) ? v : d),
  pa: (v) => (typeof v === 'string' && Object.hasOwn(byCode, v) ? v : ''),
  mo(v) {
    v = R9.ob(v);
    const n = (x) => typeof x === 'number' && isFinite(x) && x >= 0 && x < 1e15;
    return n(v.m) && v.m > 0 && n(v.u) && n(v.k) && typeof v.cur === 'string' && /^[A-Z]{3}$/.test(v.cur)
      ? { m: v.m, cur: v.cur, u: v.u, k: v.k }
      : null;
  },
  /* --- datos --- */
  sano(k, v) {
    v = R9.ob(v);
    const f = R9.S[k],
      ya = new Set(),
      L = [];
    if (f)
      (Array.isArray(v.L) ? v.L : []).forEach((x) => {
        if (L.length >= R9.MAX || !x || typeof x !== 'object' || !R9.id(x.id) || ya.has(x.id)) return;
        let y = null;
        try {
          y = f(x);
        } catch (e) {}
        if (y) {
          ya.add(x.id);
          L.push({ id: x.id, ...y });
        }
      });
    return {
      L,
      ok: Object.fromEntries(
        Object.entries(R9.ob(v.ok))
          .filter(([a, b]) => b === 1 && a.length < 200 && a !== '__proto__')
          .slice(-300),
      ),
    };
  },
  lee: (k) => R9.sano(k, store.get(k, null)),
  gr: (k, V) => FZ.gr(k, V),
  v: () => TRI.lee().act,
  mios: (k) => {
    const v = R9.v();
    return R9.lee(k).L.filter((x) => x.v === v);
  },
  /* cambia la lista y ofrece deshacer exacto */
  cambia(k, fn, m, pin) {
    const A = localStorage.getItem('atlas-' + k),
      V = R9.lee(k),
      r = fn(V);
    if (r === false) return false;
    if (V.L.length > R9.MAX) {
      toast('Borra alguno antes de agregar otro');
      return false;
    }
    if (!R9.gr(k, V)) return false;
    if (pin) pin();
    if (m)
      HER.deshacer(m, () => {
        R9.pon(k, A);
        AVI.re();
        if (pin) pin();
      });
    return true;
  },
  pon(k, A) {
    try {
      A == null ? localStorage.removeItem('atlas-' + k) : localStorage.setItem('atlas-' + k, A);
    } catch (e) {
      toast('No se pudo guardar: falta espacio en este navegador');
    }
  },
  guarda: (k, o, pin, m?) =>
    R9.cambia(
      k,
      (V) => {
        const i = V.L.findIndex((x) => x.id === o.id);
        if (i >= 0) V.L[i] = o;
        else V.L.push(o);
      },
      m == null ? 'Guardado' : m,
      pin,
    ),
  borra: (k, id, pin) =>
    R9.cambia(
      k,
      (V) => {
        V.L = V.L.filter((x) => x.id !== id);
      },
      'Borrado',
      pin,
    ),
  marca: (ids, on, pin?, m?) =>
    R9.cambia(
      'r9-avisos',
      (V) => {
        [].concat(ids).forEach((i) => (on ? (V.ok[i] = 1) : delete V.ok[i]));
      },
      m || (on ? 'Aviso silenciado' : 'Aviso reactivado'),
      pin,
    ),
  calla: (ids, on, pin, t?) =>
    HER.btn(
      on ? 'Volver a avisar' : t || 'No avisar mientras esto no cambie',
      () => R9.marca(ids, !on, pin),
      'ghost sm',
    ),
  /* --- fechas --- */
  F: {
    u: ['Una vez', 0],
    s: ['Cada semana', 0],
    m: ['Cada mes', 1],
    t: ['Cada 3 meses', 3],
    x: ['Cada 6 meses', 6],
    a: ['Cada año', 12],
  },
  ymd: (y, m, d) => String(y).padStart(4, '0') + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'),
  largoMes: (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(),
  /* la vez número n, siempre desde la fecha original: si el mes es más corto se usa su último día */
  vez(f, r, n) {
    if (r === 'u') return n === 0 ? f : '';
    if (r === 's') return mas1(f, 7 * n);
    const [y, m, d] = f.split('-').map(Number),
      t = y * 12 + m - 1 + n * R9.F[r][1],
      Y = Math.floor(t / 12),
      M = (t % 12) + 1;
    return R9.ymd(Y, M, Math.min(d, R9.largoMes(Y, M)));
  },
  /* índice de la primera vez que cae en «desde» o después */
  ix(f, r, desde) {
    if (desde <= f || r === 'u') return 0;
    let n =
      r === 's'
        ? Math.ceil(FZ.entre(f, desde) / 7)
        : Math.max(
            0,
            Math.floor(
              ((+desde.slice(0, 4) - +f.slice(0, 4)) * 12 + (+desde.slice(5, 7) - +f.slice(5, 7))) / R9.F[r][1],
            ) - 1,
          );
    while (R9.vez(f, r, n) < desde) n++;
    return n;
  },
  sig(f, r, desde) {
    const g = R9.vez(f, r, R9.ix(f, r, desde));
    return g >= desde ? g : '';
  },
  entre(f, r, a, b, max = 60) {
    const o = [];
    for (let n = R9.ix(f, r, a); o.length < max; n++) {
      const g = R9.vez(f, r, n);
      if (!g || g > b) break;
      if (g >= a) o.push(g);
    }
    return o;
  },
  ajustada: (f, g) => f.slice(8) !== g.slice(8),
  f: (g) =>
    g.slice(0, 4) === FZ.hoy().slice(0, 4)
      ? FZ.corta(g)
      : HER.largo(g, { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, ''),
  mes: (g) => HER.largo(g.slice(0, 7) + '-01', { month: 'short', year: 'numeric' }).replace(/\./g, ''),
  falta(g) {
    const n = FZ.entre(FZ.hoy(), g);
    return n === 0
      ? 'Hoy'
      : n === 1
        ? 'Mañana'
        : n === -1
          ? 'Ayer'
          : n > 1
            ? 'En ' + n + ' días'
            : 'Hace ' + -n + ' días';
  },
  viaje(Q) {
    return Q && Q.length && Q[0].f ? { a: Q[0].f, b: Q[Q.length - 1].f } : null;
  },
  dentro: (T, g) => !!T && g >= T.a && g <= T.b,
  /* --- dinero --- */
  $: (p) => GAS.plata(p.m, p.cur),
  tot: (v) => GAS.fmt(v),
  suma: (L) => L.reduce((a, p) => a + (p ? GAS.val(p) : 0), 0),
  /* --- piezas --- */
  lin: (...a) => R5.lin(...(a as any)),
  nt: (t, c) => HER.nt(t, String(c)),
  tags: (...L) => {
    L = L.filter(Boolean);
    return L.length ? h('div', { class: 'r7tag' }, ...L) : null;
  },
  acc: (...L) => h('div', { class: 'links' }, ...L),
  b: (t, f, c?) => HER.btn(t, f, c || 'ghost sm'),
  av: (t, ...L) => h('div', { class: 'r6avi' }, h('p', null, t), ...L),
  sel(O, v, fn?) {
    const s = h(
      'select',
      { on: fn ? { change: () => fn(s.value) } : null },
      ...(Array.isArray(O) ? O : Object.entries(O)).map(([k, t]) =>
        h('option', { value: k }, Array.isArray(t) ? t[0] : t),
      ),
    );
    s.value = v;
    return s;
  },
  /* selector con textos ya traducidos; la primera opción vacía se traduce */
  selN(L, v, vacio?, fn?) {
    const s = h(
      'select',
      { on: fn ? { change: () => fn(s.value) } : null },
      vacio ? h('option', { value: '' }, vacio) : null,
      ...L.map(([k, t]) => h('option', { value: k, 'data-nt': true }, document.createTextNode(t))),
    );
    s.value = v;
    if (s.selectedIndex < 0) s.selectedIndex = 0;
    return s;
  },
  monedas(v, c) {
    const l = c && CACHE[c] && CACHE[c].meta && (CACHE[c].meta.cur || [])[0],
      T = [...new Set([MON.c, l, 'CLP', 'USD', 'EUR', v].filter(Boolean))],
      R = [...new Set([...Object.keys(S.rates), ...Object.keys(MON.B)])]
        .filter((x) => /^[A-Z]{3}$/.test(x) && !T.includes(x))
        .sort();
    return R9.selN(
      T.concat(R).map((x) => [x, x]),
      v || MON.c,
    );
  },
  num: (v, a, b) =>
    h('input', {
      type: 'number',
      inputmode: 'numeric',
      min: String(a),
      max: String(b),
      step: '1',
      value: v == null ? null : String(v),
    }),
  chk: (t, on) => {
    const i = h('input', { type: 'checkbox', checked: on ? '' : null });
    return [i, h('label', { class: 'trc r9w' }, i, h('span', null, t))];
  },
  det(t, n, ...L) {
    return h(
      'details',
      { class: 'r9det' },
      h('summary', null, h('span', null, t), R9.nt('span', ' (' + n + ')')),
      ...L,
    );
  },
  gnom: (e) => (e.t || IDM.t(e.cat)) + ' · ' + R9.$(e) + ' · ' + R9.f(e.f),
  gastos: () =>
    HER.lee('gastos')
      .L.slice()
      .sort((a, b) => (a.f < b.f ? 1 : a.f > b.f ? -1 : 0)),
  /* enlaces a datos de un viaje: «viaje~id» */
  enl: (id) => (id ? R9.v() + '~' + id : ''),
  enlOk: (v) => (typeof v === 'string' && v.length < 220 && v.indexOf('~') > 0 ? v : ''),
  suelto(e) {
    const p = R9.v() + '~';
    return e && e.startsWith(p) ? e.slice(p.length) : '';
  },
  /* --- formulario común. C: [[clave, etiqueta, tipo, opciones]] --- */
  form(t, C, o, ok, no, extra?) {
    const I = {},
      E = {},
      er = h('div', { class: 'err r9w', role: 'alert' }),
      N = [];
    C.forEach(([k, l, ty, q = {}]) => {
      const v = o[k];
      let e, w;
      if (ty === 't') e = FZ.txt((q as any).m || 80, (q as any).p, v);
      else if (ty === 'f') e = FZ.fecha(v);
      else if (ty === 'h') e = FZ.hora(v);
      else if (ty === 'n') e = R9.num(v, (q as any).a, (q as any).b);
      else if (ty === 's') e = R9.sel((q as any).O, v);
      else if (ty === 'S') e = R9.selN((q as any).O, v, (q as any).z);
      else if (ty === 'c') {
        [e, w] = R9.chk(l, v);
      } else if (ty === 'm') {
        e = DY.num(v ? String(v.m).replace('.', IDM.l === 'es' ? ',' : '.') : null);
        I[k + '_c'] = R9.monedas(v ? v.cur : (q as any).c, (q as any).pa);
        N.push(FZ.campo(l, e), FZ.campo('Moneda', I[k + '_c']));
        I[k] = e;
        return;
      } else if (ty === 'x') {
        N.push((q as any).e);
        return;
      }
      I[k] = e;
      E[k] = w || ((q as any).w ? FZ.ancho(l, e) : FZ.campo(l, e));
      N.push(E[k]);
    });
    const mal = (k, m) => {
      er.textContent = m;
      if (I[k]) I[k].focus();
      return false;
    };
    const lee = () => {
      const r = {};
      for (const [k, , ty, q = {}] of C) {
        const e = I[k];
        if (!e) continue;
        const s = e.value.trim();
        if (ty === 'c') r[k] = e.checked ? 1 : 0;
        else if (ty === 't') {
          if (q.r && !s) return mal(k, 'Escribe un nombre.');
          r[k] = s;
        } else if (ty === 'f') {
          r[k] = R9.fe(s);
          if ((q.r || s) && !r[k]) return mal(k, 'Elige una fecha.');
        } else if (ty === 'h') r[k] = R9.ho(s);
        else if (ty === 'n') {
          const n = s === '' && q.d != null ? q.d : Number(s);
          if ((s === '' && q.d == null) || !Number.isInteger(n) || n < q.a || n > q.b)
            return mal(k, 'Escribe un número entre ' + q.a + ' y ' + q.b + '.');
          r[k] = n;
        } else if (ty === 'm') {
          if (!s && !q.r) {
            r[k] = null;
            continue;
          }
          const n = GAS.num(s),
            c = I[k + '_c'].value,
            p = o[k] && o[k].m === n && o[k].cur === c ? o[k] : n > 0 && n < 1e12 ? GAS.arma(n, c) : null;
          if (!p) return mal(k, 'Escribe un monto mayor que cero.');
          r[k] = p;
        } else r[k] = e.value;
      }
      return r;
    };
    let oc = 0;
    const F = h(
      'form',
      {
        class: 'form',
        novalidate: true,
        on: {
          submit: async () => {
            if (oc) return;
            er.textContent = '';
            const r = lee();
            if (!r) return;
            oc = 1;
            try {
              await ok(r, mal);
            } finally {
              oc = 0;
            }
          },
        },
      },
      ...N,
      er,
      h(
        'div',
        { class: 'links r9w' },
        h('button', { class: 'btn', type: 'submit' }, 'Guardar'),
        HER.btn('Cancelar', no, 'ghost'),
      ),
    );
    F.addEventListener('submit', (e) => e.preventDefault());
    const z = h('section', { class: 'r9f' }, h('h4', null, t), F);
    if (extra) extra(I, E, z);
    return z;
  },
  /* --- ventana común --- */
  async abre(t, p, fn, o = {}) {
    ACM8.m = {};
    let P;
    try {
      P = await PSD.hoy();
    } catch (e) {
      if (!(o as any).libre) {
        toast('No se pudo cargar. Revisa tu conexión.');
        return;
      }
      P = { q: { C: [], D: {} }, Q: [], c: S.c };
    }
    if ((o as any).pre)
      try {
        await (o as any).pre(P);
      } catch (e) {}
    const c = h('div', { class: 'r9body' }),
      st: any = { ed: null, foco: '' };
    const pin = () => {
      try {
        P.Q = HER.dias(P.q);
        P.x = P.Q.find((y) => y.f === FZ.hoy());
        P.T = R9.viaje(P.Q);
        c.replaceChildren(
          ...[]
            .concat(fn(P, pin, st))
            .flat(4)
            .filter(Boolean),
        );
        st.nuevo = '';
        if (st.foco) {
          const e = c.querySelector(st.foco);
          st.foco = '';
          if (e) requestAnimationFrame(() => e.scrollIntoView({ block: 'nearest' }));
        }
      } catch (e) {
        console.error(e);
        c.replaceChildren(h('p', { class: 'm' }, 'No se pudo cargar esta parte'));
      }
    };
    st.edita = (x) => {
      st.ed = x;
      st.foco = '.r9f';
      pin();
    };
    st.cierra = () => {
      st.ed = null;
      pin();
    };
    if (!(o as any).libre && !P.Q.length)
      c.replaceChildren(
        R5.vacio(
          '🗺️',
          'Primero arma tu viaje',
          'Esta ayuda usa lo que ya guardaste en tu plan.',
          HER.btn('Ir al plan', () => R5.ir('plan')),
        ),
      );
    else pin();
    const d = DZ.dia(
      t,
      h('p', { class: 'm' }, p),
      c,
      ...((o as any).n || []),
      (o as any).sin ? null : R9L.pie(pin),
      R7.pie(
        () => P.c,
        () => (P.Q[0] ? P.Q[0].f : ''),
      ),
    );
    d.classList.add('r6d', 'r7d', 'r9d');
    if ((o as any).fin) d.addEventListener('close', (o as any).fin);
    return d;
  },
  /* botón para agregar, o el formulario si está abierto */
  alta: (st, t, F) => (st.ed ? F(st.ed) : R9.acc(HER.btn(t, () => st.edita({})))),
  ed: (k, x, st, pin) => [
    R9.b('Editar', () => st.edita(x)),
    R9.b('Borrar', () => {
      if (st.ed && st.ed.id === x.id) st.ed = null;
      R9.borra(k, x.id, pin);
    }),
  ],
  hecho(k, o, st, pin, m?) {
    const a = st.ed;
    st.ed = null;
    if (!R9.guarda(k, o, pin, m)) {
      st.ed = a;
      return false;
    }
    return true;
  },
  nota: (t) => FZ.nota(t),
};
