import { ACM6 } from '../animaciones/copiloto-7';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { openPlace } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { IT } from '../pantallas/mi-viaje';
import { R4 } from './ayudas-ronda-4';
import { R5 } from './ayudas-ronda-5';
import { R6 } from './ayudas-ronda-6';
import { BUS } from './buscar-reservar';
import { PSD } from './datos-dia-a-dia';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { VIS } from './vistas';

export const R7 = {
  K: [
    'r7-comer',
    'r7-proyeccion',
    'r7-repetidos',
    'r7-ritmo',
    'r7-traslado',
    'r7-noches',
    'r7-consejos',
    'r7-guardados',
    'r7-intercambio',
    'r7-volver',
  ],
  /* ventana común: carga lo que haga falta antes de pintar y suma vuelos y bancos al pie */
  async abre(t, p, k, fn, o = {}) {
    ACM6.m = {};
    let c = S.c,
      f = '';
    try {
      const P = await PSD.hoy();
      c = P.c;
      f = P.x ? P.x.f : P.Q[0] ? P.Q[0].f : '';
      if ((o as any).pre && P.Q.length) await (o as any).pre(P);
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    const d = await R5.abre(
      t,
      p,
      k,
      (P, pin) => {
        return fn(P, pin, (c2, f2) => {
          c = c2;
          f = f2 || '';
        });
      },
      {
        f: (o as any).f,
        libre: (o as any).libre,
        n: [
          ...((o as any).n || []),
          R7.pie(
            () => c,
            () => f,
          ),
        ],
      },
    );
    if (d) d.classList.add('r6d', 'r7d');
    return d;
  },
  pie(c, f) {
    const e = R6.pie(c),
      b = e.querySelector('button');
    b.replaceWith(
      HER.btn(
        '🛫 Buscar un vuelo (Skyscanner / LATAM)',
        () => R6.vuelo(c(), f() && f() >= FZ.hoy() ? f() : undefined),
        'ghost sm',
      ),
    );
    return e;
  },
  av(k, i, t, d, go, o = {}) {
    const L = R5.av(k, i, t, d, go, o);
    L[0].k = 'r7' + k;
    return L;
  },
  /* marcar con Deshacer */
  marca(k, ids, on, pin?, m?) {
    ids = [].concat(ids);
    const pon = (v) => {
      const V = R5.lee(k);
      ids.forEach((id) => (v ? (V.ok[id] = 1) : delete V.ok[id]));
      const r = R5.gr(k, V);
      if (r && pin) pin();
      return r;
    };
    if (pon(on)) HER.deshacer(m || (on ? 'Marcado' : 'Marca quitada'), () => pon(!on));
  },
  calla: (k, id, on, pin, a?, b?) =>
    HER.btn(
      on ? b || 'Volver a avisar' : a || 'Está bien así',
      () => R7.marca(k, id, !on, pin, on ? 'Aviso reactivado' : 'Aviso silenciado'),
      'ghost sm',
    ),
  aj(k, id, v, pin) {
    R5.op(k, id, v);
    pin();
  },
  /* selector con textos que se traducen */
  sel(L, v, fn) {
    const s = h('select', { on: { change: () => fn(+s.value) } }, ...L.map(([n, t]) => h('option', { value: n }, t)));
    s.value = v;
    return s;
  },
  num: (L: any[], f: (n: any) => string = String) => L.map((n) => [n, f(n)]),
  cif: (t, v, cl?) => h('div', { class: cl || null }, h('span', null, t), HER.nt('b', String(v))),
  tit: (t) => h('h4', { class: 'fzq' }, t),
  /* de la moneda elegida a pesos, sin cambiarla */
  clp: (v) => (MON.c === 'CLP' ? v : (v / MON.f) * S.rates.USD),
  $: (v) => R6.clp(v),
  $m: (v) => R6.clp(Math.round(v / 1000) * 1000),
  cambio() {
    const t = store.get('cambio-dia', null),
      ok = typeof t === 'number' && t > 1e12 && t < 1e13;
    return h(
      'p',
      { class: 'nota2' },
      h('span', null, 'Montos en pesos chilenos, con el cambio que usa el Atlas:'),
      HER.nt(
        'span',
        ' US$ 1 = ' +
          R6.clp(S.rates.USD) +
          (ok ? ' · ' + HER.largo(HER.iso(new Date(t)), { day: 'numeric', month: 'long', year: 'numeric' }) : '') +
          '. ',
      ),
      h('span', null, 'Los gastos ya anotados conservan el cambio del día en que se anotaron.'),
    );
  },
  lugares: (x, q) => {
    const d = q.D[x.c];
    return (IT.dias(x.c, d)[x.j] || []).map((id) => d.places.find((p) => p.id === id)).filter(Boolean);
  },
  /* dónde estás ese día, con el mismo criterio que CLI.grupos pero sin esperar */
  donde(x, q) {
    const d = q.D[x.c],
      p = R7.lugares(x, q).find((p) => p.lat != null);
    if (p) return { c: x.c, n: p.city, lat: p.lat, lng: p.lng, mio: !!p.mio };
    const S_ = VJ.paradas(x.c, d, IT.n(x.c, d)),
      s = S_.find((y) => y.d.includes(x.j)) || [...S_].reverse().find((y) => y.d[0] <= x.j) || S_[0];
    if (s && s.lat != null) return { c: x.c, n: s.c, lat: s.lat, lng: s.lng };
    const z = d.places.find((y) => y.lat != null);
    return z ? { c: x.c, n: z.city, lat: z.lat, lng: z.lng, mio: !!z.mio } : null;
  },
  ciu: (g, t = 'b') => HER.nt(t, g.n ? R6.ciu(g.n, g.mio, g.c) : IDM.nom(g.c)),
  grupo(G, x) {
    return (G || []).find((g) => g.X.some((y) => y.c === x.c && y.j === x.j));
  },
  /* el día con que se abre: hoy, el primero que viene o el primero */
  ini(P) {
    const i = P.x ? P.Q.indexOf(P.x) : P.Q[0] && P.Q[0].f ? P.Q.findIndex((x) => x.f >= FZ.hoy()) : 0;
    return Math.max(0, i);
  },
  fecha: (x) => (x.f ? FZ.corta(x.f) : IDM.nom(x.c) + ' · ' + (x.j + 1)),
  anota(f) {
    document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
    if (S.tab !== 'viaje') {
      VIS.abre('reservas');
    }
    BUS.anota(f);
  },
  ficha(c, id) {
    document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
    openPlace(c, id).catch(() => toast('No se pudo cargar. Revisa tu conexión.'));
  },
  mapa: (p) => R4.mapa(p.q || p.n),
  fuente: () => R6.fuente('fichas del Atlas de cada país, revisadas el 29 de diciembre de 2026.'),
  mas: (L, f) => f(L[0]) + (L.length > 1 ? ' +' + (L.length - 1) : ''),
  nom: (p) => (p.mio ? p.n : IDM.t(p.n)),
};
