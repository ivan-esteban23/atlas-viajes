import { TLB } from '../funciones/tiempo-libre';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { AVI } from './avisos';
import { R4 } from './ayudas-ronda-4';
import { PSD } from './datos-dia-a-dia';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { HRR } from './horario-del-dia';
import { HOY } from './hoy';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* ayudas comunes de la ronda 5 */
export const R5: any = {
  K: [
    'r5-salir',
    'r5-choques',
    'r5-pendiente',
    'r5-atraso',
    'r5-luz',
    'r5-espera',
    'r5-cruce',
    'r5-antes',
    'r5-gastos',
    'r5-efectivo',
  ],
  /* cada función guarda sus marcas en ok y sus ajustes en op */
  lee(k) {
    const v = FZ.obj(k),
      o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    return {
      ok: Object.fromEntries(
        Object.entries(o(v.ok))
          .filter(([a, b]) => b === 1 && a.length < 200)
          .slice(-200),
      ),
      op: { ...o(v.op) },
    };
  },
  gr(k, V) {
    V.ok = Object.fromEntries(Object.entries(V.ok).slice(-200));
    return FZ.gr(k, V);
  },
  marca(k, id, on, pin?) {
    const V = R5.lee(k);
    on ? (V.ok[id] = 1) : delete V.ok[id];
    if (R5.gr(k, V) && pin) pin();
  },
  op(k, id, v) {
    const V = R5.lee(k);
    if (v == null) delete V.op[id];
    else V.op[id] = v;
    const E = Object.entries(V.op);
    if (E.length > 200) V.op = Object.fromEntries(E.slice(-200));
    return R5.gr(k, V);
  },
  num: (v, L, d) => (L.includes(v) ? v : d),
  ahora() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  },
  du: (n) => {
    n = Math.max(0, Math.round(n));
    return n < 60 ? n + ' min' : TLB.du(n);
  },
  /* lo que tiene hora en un día, en orden */
  items(x, q) {
    const H = HER.lee('hechos');
    return HOY.lista(x, q)
      .filter((y) => y.h && AGE.RE.test(y.h))
      .map((y) => {
        const s = HRR.min(y.h);
        return { ...y, s, e: s + (y.p ? HRR.dura(x.c, y.p) : 60), he: !!H[y.id] };
      })
      .sort((a, b) => a.s - b.s);
  },
  txt: (y) => (y.r ? y.r.t : y.p ? (y.p.mio ? y.p.n : IDM.t(y.p.n)) : y.a.t),
  nom: (y, t = 'b') => (y.p && !y.p.mio ? h(t, null, y.p.n) : HER.nt(t, y.r ? y.r.t : y.p ? y.p.n : y.a.t)),
  lug: (p, t = 'b') => (p.mio ? HER.nt(t, p.n) : h(t, null, p.n)),
  ciu: (p, t = 'span') => (p.city ? (p.mio ? HER.nt(t, p.city) : h(t, null, p.city)) : null),
  mapa(y, c) {
    const q = y.p ? y.p.q || y.p.n : y.r && y.r.k !== 'vuelo' ? y.r.t + ', ' + IDM.nom(y.r.c || c) : '';
    return q ? R4.mapa(q) : null;
  },
  /* traslado conocido solo entre dos lugares con punto */
  via: (a, b) => (a && b && a.p && b.p && a.p.lat != null && b.p.lat != null ? HRR.via(a.p, b.p) : null),
  usa: (Q) => {
    const H = HER.lee('hechos'),
      C = new Set(Q.map((x) => x.c));
    return Object.keys(H).some((k) => C.has(k.split('|')[0]));
  },
  lin: (t, v?) =>
    h('div', { class: 'r5l' }, h('span', null, t), v == null ? null : v.nodeType ? v : HER.nt('b', String(v))),
  et: (t, c?) => h('span', { class: 'r5e' + (c ? ' ' + c : '') }, t),
  vacio: (i, t, p, ...b) =>
    h(
      'div',
      { class: 'fzv' },
      HER.nt('i', i),
      h('b', null, t),
      p ? h('p', { class: 'm' }, p) : null,
      b.filter(Boolean).length ? h('div', { class: 'links' }, ...b) : null,
    ),
  ir(k, pre?) {
    document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
    if (pre) pre();
    if (S.tab !== 'viaje') VIS.abre(k);
    else VIS.ver(k);
  },
  dia: (Q, x) =>
    R5.ir('hoy', () => {
      HOY.k = Math.max(
        0,
        Q.findIndex((y) => y.c === x.c && y.j === x.j),
      );
    }),
  refresca() {
    AVI.re();
    if (S.tab === 'viaje' && VIS.v !== 'inicio' && VIS.v !== 'tema') {
      if (VIS.v === 'plan') IT.pinta();
      else VIS.pinta();
    }
  },
  av: (k, i, t, d, go, o = {}) => [
    {
      k: 'r5' + k,
      i,
      u: (o as any).u ? 1 : 0,
      h: (o as any).h,
      n: [h('span', null, t), d ? HER.nt('b', ' ' + d) : null].filter(Boolean),
      b: (o as any).b || ['Abrir', go],
      go,
    },
  ],
  cuando: (f) => {
    const n = FZ.entre(FZ.hoy(), f);
    return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Ayer' : '';
  },
  cab(x) {
    const c = x.f ? R5.cuando(x.f) : '';
    return h(
      'h4',
      { class: 'fzq' },
      c ? h('span', null, c) : null,
      c ? HER.nt('span', ' · ') : null,
      x.f ? HER.nt('span', FZ.corta(x.f) + ' · ') : null,
      HER.nt('span', IDM.nom(x.c) + (x.f ? '' : ' · ' + (x.j + 1))),
    );
  },
  fuente: (n, u) =>
    h(
      'p',
      { class: 'nota2' },
      h('span', null, 'Fuente:'),
      HER.nt('span', ' '),
      h('a', { class: 'lnk', href: u, target: '_blank', rel: 'noopener' }, n),
      HER.nt('span', '. '),
      h('span', null, 'Revisado el 29 de diciembre de 2026.'),
    ),
  /* botón para callar o reactivar un caso */
  calla: (k, id, on, pin, a?, b?) =>
    HER.btn(on ? b || 'Volver a avisar' : a || 'Está bien así', () => R5.marca(k, id, !on, pin), 'ghost sm'),
  pie(k, pin) {
    const V = R5.lee(k);
    return Object.keys(V.ok).length || Object.keys(V.op).length
      ? h(
          'div',
          { class: 'links r5pie' },
          HER.btn(
            'Borrar mis ajustes de aquí',
            () => {
              const A = R5.lee(k);
              if (R5.gr(k, { ok: {}, op: {} })) {
                pin();
                HER.deshacer('Ajustes borrados', () => {
                  R5.gr(k, A);
                  pin();
                });
              }
            },
            'ghost sm',
          ),
        )
      : '';
  },
  /* guarda agenda y días, aplica el cambio y ofrece deshacer */
  cambia(c, d, fn, m, pin) {
    const A = JSON.stringify(AGE.lee()),
      I = JSON.stringify(IT.dias(c, d)),
      V = AGE.lee(),
      a = IT.dias(c, d);
    V.hr[c] = V.hr[c] || {};
    fn(V, a);
    if (!AGE.graba(V)) return false;
    IT.guarda(c, a);
    R5.refresca();
    pin();
    HER.deshacer(m, () => {
      AGE.graba(JSON.parse(A));
      IT.guarda(c, JSON.parse(I));
      R5.refresca();
      pin();
    });
    return true;
  },
  /* abre una ventana con el viaje cargado. fecha: exige día de partida */
  async abre(t, p, k, fn, o = {}) {
    let P;
    try {
      P = await PSD.hoy();
      if ((o as any).m) await MNO.lee();
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    const c = h('div'),
      pin = () => {
        try {
          c.replaceChildren(...[].concat(fn(P, pin)).filter(Boolean), R5.pie(k, pin));
        } catch (e) {
          console.error(e);
          c.replaceChildren(h('p', { class: 'm' }, 'No se pudo cargar esta parte'));
        }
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
    else if ((o as any).f && !P.Q[0].f)
      c.replaceChildren(
        R5.vacio(
          '📅',
          'Falta la fecha de partida',
          'Sin ella no se sabe qué día es cada cosa.',
          HER.btn('Poner la fecha', () => R5.ir('calendario')),
        ),
      );
    else pin();
    return DZ.dia(t, h('p', { class: 'm' }, p), c, ...((o as any).n || []));
  },
  sel(L, v, fn, al?) {
    const s = h(
      'select',
      { 'aria-label': al || null, on: { change: () => fn(+s.value) } },
      ...L.map(([n, t]) => h('option', { value: n, 'data-nt': true }, document.createTextNode(t))),
    );
    s.value = v;
    return s;
  },
  dias: (Q, i, fn) =>
    FZ.campo(
      'Día del viaje',
      R5.sel(
        Q.map((x, j) => [j, (x.f ? FZ.corta(x.f) + ' · ' : '') + IDM.nom(x.c) + ' · ' + (x.j + 1)]),
        i,
        fn,
      ),
    ),
  /* días que todavía importan */
  prox: (Q) => (Q[0] && Q[0].f ? Q.filter((x) => x.f >= FZ.hoy()) : Q),
};
