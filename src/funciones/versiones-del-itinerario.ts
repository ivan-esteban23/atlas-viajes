import { ACM8 } from '../animaciones/copiloto-9';
import { refreshPins } from '../mapas/mapa-pais';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { CACHE, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf, planCodes } from '../nucleo/plan';
import { IT, renderFav } from '../pantallas/mi-viaje';
import { AGE } from '../viaje/agenda';
import { AVI } from '../viaje/avisos';
import { R9A } from '../viaje/avisos-ronda-9';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { R9 } from '../viaje/ayudas-ronda-9';
import { CAL } from '../viaje/calendario';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { RSV } from '../viaje/reservas';
import { mas1 } from '../viaje/utiles';
import { VIS } from '../viaje/vistas';

/* 9. Versiones del itinerario */
export const VER = {
  k: 'r9-versiones',
  MAX: 10,
  ids: (L) => (Array.isArray(L) ? L.filter((i) => typeof i === 'string' && i && i.length < 100).slice(0, 500) : []),
  sano: (x) => {
    const v = R9.id(x.v),
      t = R9.tx(x.t, 60),
      s = R9.ob(x.s),
      C = (Array.isArray(s.C) ? s.C : []).filter((c, i, a) => R9.pa(c) && a.indexOf(c) === i);
    if (!v || !C.length || !(t || x.au)) return null;
    const it = {},
      fv = {};
    C.forEach((c) => {
      const D = R9.ob(s.it)[c];
      it[c] = (Array.isArray(D) ? D : []).slice(0, 400).map(VER.ids);
      fv[c] = VER.ids(R9.ob(s.fv)[c]);
    });
    const A = (HER.sano as any).agenda({ hr: s.hr, act: s.act }),
      nm = {};
    Object.entries(R9.ob(s.nm))
      .slice(0, 1500)
      .forEach(([k, n]) => {
        if (k !== '__proto__' && typeof n === 'string') nm[k] = n.slice(0, 100);
      });
    return {
      v,
      t,
      au: x.au ? 1 : 0,
      ts: R9.en(x.ts, 1, 1e14, 1),
      s: { C, ini: R9.fe(s.ini), it, fv, hr: A.hr, act: A.act.filter((a) => C.includes(a.c)), nm },
    };
  },
  foto(q) {
    const C = [...q.C],
      A = AGE.lee(),
      it = {},
      fv = {},
      hr = {},
      nm = {};
    C.forEach((c) => {
      const d = q.D[c];
      it[c] = IT.dias(c, d);
      fv[c] = [...favsOf(c)];
      if (A.hr[c]) hr[c] = { ...A.hr[c] };
      it[c].flat().forEach((id) => {
        const p = d.places.find((p) => p.id === id);
        if (p) nm[c + '|' + id] = p.n;
      });
    });
    return {
      C,
      ini: R9.fe(PLAN.ini),
      it,
      fv,
      hr,
      act: A.act.filter((a) => C.includes(a.c)).map((a) => ({ ...a })),
      nm,
    };
  },
  lista: () => R9.mios(VER.k).sort((a, b) => b.ts - a.ts),
  nom: (x) => (x.au ? IDM.t('Copia automática') + (x.t ? ' · ' + x.t : '') : x.t),
  dias(s) {
    const o = [];
    s.C.forEach((c) => s.it[c].forEach((L, j) => o.push({ c, j, L, f: s.ini ? mas1(s.ini, o.length) : '' })));
    return o;
  },
  items(s) {
    const M = new Map(),
      D = VER.dias(s);
    D.forEach((d) =>
      d.L.forEach((id) =>
        M.set('p|' + d.c + '|' + id, {
          c: d.c,
          id,
          d,
          n: s.nm[d.c + '|' + id] || id,
          h: (s.hr[d.c] || {})[id] || '',
          pl: 1,
        }),
      ),
    );
    s.act.forEach((a) => {
      const n = s.it[a.c].length,
        d = D.find((d) => d.c === a.c && d.j === Math.min(a.j, n - 1));
      if (d) M.set('a|' + a.id, { c: a.c, id: a.id, d, n: a.t, h: a.h });
    });
    return M;
  },
  dif(a, b) {
    const A = VER.items(a),
      B = VER.items(b),
      o: any = { mas: [], menos: [], mov: [], hora: [] };
    B.forEach((y, k) => {
      const x = A.get(k);
      if (!x) o.mas.push(y);
      else if (x.c !== y.c || x.d.j !== y.d.j) o.mov.push({ x, y });
      else if (x.h !== y.h) o.hora.push({ x, y });
    });
    A.forEach((x, k) => {
      if (!B.has(k)) o.menos.push(x);
    });
    o.ruta = a.ini !== b.ini || a.C.map((c) => c + a.it[c].length).join() !== b.C.map((c) => c + b.it[c].length).join();
    o.n = o.mas.length + o.menos.length + o.mov.length + o.hora.length + (o.ruta ? 1 : 0);
    return o;
  },
  /* reservas que quedarían fuera de las fechas o en otro país */
  choques(s) {
    const D = VER.dias(s);
    if (!D.length || !s.ini) return [];
    return HER.lee('reservas')
      .L.filter((r) => {
        const d = D.find((d) => d.f === r.f);
        return !d || (r.k === 'hotel' && r.f2 && r.f2 > D[D.length - 1].f) || (r.c && r.k !== 'vuelo' && d.c !== r.c);
      })
      .sort(RSV.ord);
  },
  async carga(s) {
    const D = await Promise.all(s.C.map(getData));
    return { C: [...s.C], D: Object.fromEntries(s.C.map((c, i) => [c, D[i]])) };
  },
  /* aplica una versión y devuelve cómo deshacerla exactamente */
  aplica(s, nueva) {
    const C = [...new Set([...planCodes(), ...s.C])],
      K = ['atlas-plan', 'atlas-agenda', 'atlas-' + VER.k, ...C.map((c) => 'atlas-favs-' + c)],
      raw = K.map((k) => [k, localStorage.getItem(k)]),
      P0 = JSON.stringify(PLAN);
    const re = () => {
      CAL.sel = -1;
      HOY.k = null;
      const c = $('calIni');
      if (c) c.value = PLAN.ini || '';
      refreshPins();
      if (S.tab === 'viaje') renderFav();
      AVI.re();
      if (VIS.v !== 'plan' && VIS.v !== 'inicio' && VIS.v !== 'tema') VIS.pinta();
    };
    const vuelve = () => {
      raw.forEach(([k, v]) => (v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v)));
      Object.keys(PLAN).forEach((k) => delete PLAN[k]);
      Object.assign(PLAN, JSON.parse(P0));
      S.favs = new Set(store.get('favs-' + S.c, []));
    };
    try {
      const set = (k, v) => localStorage.setItem('atlas-' + k, JSON.stringify(v));
      set(VER.k, nueva);
      C.forEach((c) => {
        const L = s.C.includes(c) ? [...new Set([...favsOf(c), ...s.fv[c], ...s.it[c].flat()])] : [];
        set('favs-' + c, L);
        if (c === S.c) S.favs = new Set(L);
      });
      PLAN.order = [...s.C];
      PLAN.days = { ...PLAN.days };
      PLAN.it = { ...(PLAN.it || {}) };
      C.forEach((c) => {
        if (s.C.includes(c)) {
          PLAN.days[c] = s.it[c].length;
          PLAN.it[c] = s.it[c].map((L) => [...L]);
        } else {
          delete PLAN.days[c];
          delete PLAN.it[c];
        }
      });
      PLAN.ini = s.ini;
      set('plan', {
        order: PLAN.order,
        days: PLAN.days,
        pers: PLAN.pers,
        imp: PLAN.imp,
        fly: PLAN.fly,
        it: PLAN.it,
        ini: PLAN.ini,
        notas: String(PLAN.notas || '').slice(0, 801),
      });
      const A = AGE.lee();
      s.C.forEach((c) => {
        if (s.hr[c]) A.hr[c] = s.hr[c];
        else delete A.hr[c];
      });
      set('agenda', { hr: A.hr, act: [...A.act.filter((a) => !s.C.includes(a.c)), ...s.act] });
    } catch (e) {
      vuelve();
      toast('No se pudo guardar: falta espacio en este navegador');
      return null;
    }
    re();
    return () => {
      vuelve();
      re();
      raw.forEach(([k, v]) => (v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v)));
    };
  },
  casos(X) {
    const T = R9.viaje(X.Q),
      hoy = FZ.hoy();
    if (!T || !X.q || hoy > T.b) return null;
    const u = VER.lista()[0];
    if (!u) return null;
    const a = VER.foto(X.q),
      d: any = VER.dif(u.s, a);
    if (!d.n) return null;
    const ya = new Set(VER.choques(u.s).map((r) => r.id)),
      R = VER.choques(a).filter((r) => !ya.has(r.id) && r.f >= hoy);
    return R.length
      ? {
          t: 'Al cambiar tu itinerario, una reserva quedó fuera:',
          L: R.map((r) => ({ id: 'v' + R8.hu([R9.v(), r.id, r.f, T.a, T.b]), t: r.t })),
        }
      : null;
  },
  aviso(X) {
    const c = VER.casos(X);
    return c ? R9A.uno('v', '🗃️', c.t, c.L, () => VER.abre()) : [];
  },
  abre: () =>
    R9.abre(
      'Versiones del itinerario',
      'Guarda copias de tus días, lugares, actividades y horas para compararlas o volver atrás.',
      (P, pin, st) => {
        const L = VER.lista(),
          act = { id: '', s: VER.foto(P.q) },
          todas = [act, ...L],
          bu = (id) => todas.find((x) => x.id === id),
          nom = (x) => (x.id ? VER.nom(x) : IDM.t('Itinerario actual')),
          llena = L.length >= VER.MAX;
        const cuando = (x) =>
          new Date(x.ts).toLocaleString(IDM.loc, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          });
        const res = (s) => {
          const D = VER.dias(s);
          return (
            s.C.map((c) => IDM.nom(c) + ' (' + s.it[c].length + ')').join(' → ') +
            (s.ini && D.length ? ' · ' + R9.f(s.ini) + ' – ' + R9.f(D[D.length - 1].f) : '')
          );
        };
        const dia = (d) => (d.f ? R9.f(d.f) : IDM.nom(d.c) + ' · ' + (d.j + 1));
        const F = (x) =>
          R9.form(
            x.id ? 'Cambiar nombre' : 'Nueva versión',
            [['t', 'Nombre de la versión', 't', { r: 1, w: 1, m: 60, p: 'Ej.: plan tranquilo' }]],
            x,
            (r) => {
              R9.hecho(
                VER.k,
                x.id
                  ? { ...x, t: r.t, au: 0 }
                  : { id: HER.id(), v: R9.v(), t: r.t, au: 0, ts: Date.now(), s: VER.foto(P.q) },
                st,
                pin,
              );
            },
            st.cierra,
          );
        const restaura = async (x) => {
          let q;
          try {
            q = await VER.carga(x.s);
          } catch (e) {
            toast('No se pudo cargar. Revisa tu conexión.');
            return;
          }
          const V = R9.lee(VER.k),
            v = R9.v(),
            M = V.L.filter((y) => y.v === v);
          if (M.length >= VER.MAX) {
            const z = M.filter((y) => y.au && y.id !== x.id).sort((a, b) => a.ts - b.ts)[0];
            if (!z) {
              toast('Borra una versión para dejar espacio a la copia automática');
              return;
            }
            V.L = V.L.filter((y) => y !== z);
          }
          V.L.push({ id: HER.id(), v, t: VER.nom(x).slice(0, 60), au: 1, ts: Date.now(), s: VER.foto(P.q) });
          const q0 = P.q,
            des = VER.aplica(x.s, V);
          if (!des) return;
          P.q = q;
          st.res = '';
          pin();
          HER.deshacer('Versión restaurada', () => {
            des();
            P.q = q0;
            pin();
          });
        };
        const conf = (x) => {
          const R = VER.choques(x.s),
            sale = P.q.C.filter((c) => !x.s.C.includes(c));
          return h(
            'div',
            { class: 'r6avi r9conf' },
            h('p', null, 'Se restaurará esta versión. Antes se guarda una copia automática de lo actual.'),
            R.length
              ? [
                  h('p', null, h('b', null, 'Estas reservas quedarían fuera de las fechas o del país:')),
                  ...R.slice(0, 8).map((r) => h('p', null, R9.nt('span', R9.f(r.f) + ' · ' + r.t))),
                ]
              : null,
            sale.length
              ? h('p', null, h('span', null, 'Salen del plan:'), R9.nt('b', ' ' + sale.map(IDM.nom).join(', ')))
              : null,
            h(
              'div',
              { class: 'links', style: 'margin-top:8px' },
              HER.btn('Sí, restaurar', () => restaura(x), 'sm'),
              R9.b('Cancelar', () => {
                st.res = '';
                pin();
              }),
            ),
          );
        };
        let cmp = null;
        if (L.length) {
          if (!bu(st.a) || st.a === undefined) st.a = L[0].id;
          if (st.b === undefined || !bu(st.b)) st.b = '';
          const a = bu(st.a),
            b = bu(st.b),
            d: any = VER.dif(a.s, b.s),
            op = todas.map((x) => [x.id || '~', nom(x)]),
            sel = (k, v) =>
              R9.selN(op, v || '~', '', (z) => {
                st[k] = z === '~' ? '' : z;
                pin();
              }),
            X = [];
          const it = (y) => {
              const p = y.pl && CACHE[y.c] && CACHE[y.c].places.find((p) => p.id === y.id);
              return p ? (p.mio ? R9.nt('b', p.n) : h('b', null, p.n)) : R9.nt('b', y.n);
            },
            mp = (y) => {
              if (!y.pl) return null;
              const p = CACHE[y.c] && CACHE[y.c].places.find((p) => p.id === y.id);
              return p ? R8.lugar(p) : R6.mapa(y.n + ', ' + IDM.nom(y.c), 'Abrir en Google Maps');
            };
          const gr = (t, G, f) =>
              G.length
                ? [R7.tit(t), ...G.slice(0, 40).map(f), G.length > 40 ? R9.nt('p', '+' + (G.length - 40)) : null]
                : null,
            uno = (y) =>
              h(
                'div',
                { class: 'fzi' },
                h('div', null, it(y), R9.nt('small', dia(y.d) + (y.h ? ' · ' + y.h : '')), mp(y)),
              );
          const dos = (m, f) => {
            const i = h('div', null, R9.nt('small', nom(a)), R9.nt('b', f(m.x))),
              j = h('div', null, R9.nt('small', nom(b)), R9.nt('b', f(m.y)));
            X.push([i, j]);
            return h('div', { class: 'r5c' }, it(m.y), h('div', { class: 'r9cru' }, i, R9.nt('i', '→'), j), mp(m.y));
          };
          cmp = [
            R7.tit('Comparar'),
            h(
              'div',
              { class: 'form' },
              FZ.campo('Versión anterior', sel('a', st.a)),
              FZ.campo('Versión nueva', sel('b', st.b)),
            ),
            d.n
              ? [
                  h(
                    'div',
                    { class: 'r6cif' },
                    R7.cif('Agregados', d.mas.length),
                    R7.cif('Quitados', d.menos.length),
                    R7.cif('Cambiaron de día', d.mov.length),
                  ),
                  d.ruta ? h('div', { class: 'r5c' }, R9.lin('Antes:', res(a.s)), R9.lin('Después:', res(b.s))) : null,
                  gr('Cambiaron de día', d.mov, (m) => dos(m, (y) => dia(y.d))),
                  gr('Cambiaron de hora', d.hora, (m) => dos(m, (y) => y.h || IDM.t('Sin hora'))),
                  gr('Agregados', d.mas, (y) => h('div', { class: 'fzl' }, uno(y))),
                  gr('Quitados', d.menos, (y) => h('div', { class: 'fzl' }, uno(y))),
                ]
              : h('p', { class: 'm' }, 'Estas dos versiones son iguales.'),
          ];
          if (ACM8.nuevo('v', st.a + '>' + st.b + d.n)) ACM8.cruza(X);
        }
        return [
          llena && !st.ed
            ? R9.av('Ya tienes 10 versiones de este viaje. Borra una para guardar otra.')
            : R9.alta(st, 'Guardar una versión', F),
          L.length
            ? L.map((x) =>
                h(
                  'div',
                  { class: 'r5c' },
                  h('div', { class: 'r5h' }, R9.nt('b', VER.nom(x)), R9.nt('span', cuando(x))),
                  h('div', { class: 'r5l' }, R9.nt('span', res(x.s))),
                  st.res === x.id
                    ? conf(x)
                    : R9.acc(
                        R9.b(
                          'Restaurar',
                          () => {
                            st.res = x.id;
                            pin();
                          },
                          'sm',
                        ),
                        R9.b('Comparar', () => {
                          st.a = x.id;
                          st.b = '';
                          pin();
                        }),
                        ...R9.ed(VER.k, x, st, pin),
                      ),
                ),
              )
            : st.ed
              ? null
              : R5.vacio('🗃️', 'Todavía no hay versiones', 'Guarda cómo está tu itinerario antes de probar cambios.'),
          cmp ? h('div', null, ...cmp.flat(3).filter(Boolean)) : null,
          R9A.boton(VER.casos(P), pin),
        ];
      },
      {
        pre: () => Promise.allSettled(VER.lista().map((x) => VER.carga(x.s))),
        n: [
          R9.nota(
            'Hasta 10 versiones por viaje. Restaurar no toca reservas, gastos ni diario. Si un país no está en la versión, sale del plan con sus lugares guardados; la copia automática los conserva.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarVER() {
  R9.S[VER.k] = VER.sano;
}
