import { ACM8 } from '../animaciones/copiloto-9';
import { ULP } from './antes-de-dejar-el-pais';
import { RIT } from './ritmo-de-tus-dias';
import { nLoad } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { CACHE } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { norm } from '../nucleo/texto';
import { AGE } from '../viaje/agenda';
import { AVI } from '../viaje/avisos';
import { R9A } from '../viaje/avisos-ronda-9';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { R9 } from '../viaje/ayudas-ronda-9';
import { CPR } from '../viaje/compras';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';

/* 8. Compras en tu ruta. L guarda dos cosas: {k:'a'} dónde va una compra de la lista y {k:'p'} una compra previa al viaje */
export const CRU = {
  k: 'r9-ruta',
  sano: (x) => {
    const v = R9.id(x.v);
    if (!v) return null;
    if (x.k === 'a') {
      const r = R9.ref(x.r),
        ci = R9.tx(x.ci, 80);
      return r && ci ? { v, k: 'a', r, ci, j: R9.en(x.j, -1, 400, -1) } : null;
    }
    const t = R9.tx(x.t, 80),
      f = R9.fe(x.f);
    return x.k === 'p' && t && f ? { v, k: 'p', t, f, d: R9.tx(x.d, 80), p: R9.mo(x.p), ok: x.ok ? 1 : 0 } : null;
  },
  /* ciudad de cada día. Un día vacío sigue en la ciudad anterior del mismo país; si no hay lugares, se usa la ruta sugerida */
  dias(q, Q) {
    const o = Q.map((x) => {
      const L = R7.lugares(x, q).filter((p) => p.city),
        n = {};
      L.forEach((p) => (n[p.city] = (n[p.city] || 0) + 1));
      const ci = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || '';
      return { x, ci, L, m: RIT.carga(AGE.lista(x.c, q.D[x.c], x.j), x.c).m };
    });
    q.C.forEach((c) => {
      const D = o.filter((e) => e.x.c === c);
      if (D.some((e) => e.ci)) {
        let a = D.find((e) => e.ci).ci;
        D.forEach((e) => {
          if (e.ci) a = e.ci;
          else e.ci = a;
        });
      } else
        D.forEach((e) => {
          const g = R7.donde(e.x, q);
          e.ci = (g && g.n) || '';
        });
    });
    return o;
  },
  en: (e, ci) => e.ci === ci || e.L.some((p) => p.city === ci),
  cn: (ci, c) => {
    const d = CACHE[c],
      p = d && d.places.find((p) => p.city === ci);
    return R6.ciu(ci, !!(p && p.mio), c);
  },
  /* busca en «Dónde» una ciudad o un lugar conocido del país */
  ubica(x, d) {
    const t =
      ' ' +
      norm(x.d)
        .replace(/[^a-z0-9]+/g, ' ')
        .trim() +
      ' ';
    if (t.trim().length < 3) return null;
    const n = (s) =>
        norm(s)
          .replace(/[^a-z0-9]+/g, ' ')
          .trim(),
      hay = (s) => {
        s = n(s);
        return s.length >= 3 && t.includes(' ' + s + ' ');
      },
      nom = (s) => [s, IDM.t(s)];
    const P = d.places
      .filter((p) => p.city)
      .map((p) => ({
        p,
        s: nom(p.n)
          .map(n)
          .find((s) => s.length >= 4 && (hay(s) || (t.trim().length >= 5 && (' ' + s + ' ').includes(t)))),
      }))
      .filter((e) => e.s)
      .sort((a, b) => b.s.length - a.s.length)[0];
    if (P) return { ci: P.p.city, p: P.p };
    const C = [...new Set(d.places.map((p) => p.city).filter(Boolean))]
      .filter((c) => nom(c).some(hay))
      .sort((a, b) => (b as any).length - (a as any).length)[0];
    return C ? { ci: C } : null;
  },
  de(q, Q) {
    const D = CRU.dias(q, Q),
      A = R9.mios(CRU.k),
      hoy = FZ.hoy(),
      uso = {},
      o = { D, L: [], falta: [], fuera: [] };
    CPR.lee()
      .L.filter((x) => !x.ok && q.C.includes(x.c))
      .forEach((x) => {
        const a = A.find((a) => a.k === 'a' && a.r === x.id),
          u = CRU.ubica(x, q.D[x.c]),
          ci = a ? a.ci : u ? u.ci : '',
          p = u && u.ci === ci ? u.p : null;
        if (!ci) {
          o.falta.push(x);
          return;
        }
        const T = D.filter((e) => e.x.c === x.c && (ci === '*' || CRU.en(e, ci))),
          V = T.filter((e) => !e.x.f || e.x.f >= hoy);
        if (!V.length) {
          o.fuera.push({ x, ci, a, paso: T.length > 0 });
          return;
        }
        const man = a && V.find((e) => e.x.j === a.j),
          exa = p && V.find((e) => e.L.includes(p)),
          /* se prefiere un día liviano y anterior al último, para tener margen */
          sc = (e) =>
            e.m +
            (uso[e.x.c + e.x.j] || 0) * 90 +
            (V.length > 1 && e === V[V.length - 1] ? 120 : 0) +
            (e.ci !== ci && ci !== '*' ? 60 : 0),
          e = man || exa || V.slice().sort((m, n) => sc(m) - sc(n) || m.x.j - n.x.j)[0];
        uso[e.x.c + e.x.j] = (uso[e.x.c + e.x.j] || 0) + 1;
        o.L.push({ x, ci, a, p, e, V, u: V[V.length - 1] });
      });
    o.L.sort((m, n) => D.indexOf(m.e) - D.indexOf(n.e));
    return o;
  },
  tarde: (x, T) => !x.ok && !!T && x.f >= T.a,
  previas: () =>
    R9.mios(CRU.k)
      .filter((x) => x.k === 'p')
      .sort((a, b) => a.ok - b.ok || (a.f < b.f ? -1 : 1)),
  ev(a, b, T) {
    return T && T.b >= FZ.hoy()
      ? CRU.previas()
          .filter((x) => !x.ok && x.f >= a && x.f <= b)
          .map((x) => ({
            g: 'ent',
            id: x.id,
            f: x.f,
            t: x.t,
            p: x.p,
            i: '📦',
            sub: CRU.tarde(x, T) ? 'Llegaría cuando ya partiste' : 'Entrega estimada',
            go: () => CRU.abre(),
            nt: ['rec', 'Hoy debería llegar una compra:', 'r9cru'],
          }))
      : [];
  },
  casos(X) {
    const T = R9.viaje(X.Q),
      hoy = FZ.hoy(),
      v = R9.v();
    if (!T || !X.q || hoy > T.b) return null;
    const P =
      hoy < T.a
        ? CRU.previas()
            .filter((x) => CRU.tarde(x, T))
            .map((x) => ({ id: 'c' + R8.hu([v, x.id, x.f, T.a, x.p && x.p.m]), t: x.t }))
        : CRU.previas()
            .filter((x) => !x.ok && x.f === hoy)
            .map((x) => ({ id: 'e' + R8.hu([v, x.id, x.f, x.p && x.p.m]), t: x.t }));
    if (P.length)
      return { t: hoy < T.a ? 'Compras que llegarían cuando ya partiste:' : 'Hoy debería llegar una compra:', L: P };
    if (!X.x) return null;
    const u = ULP.de(X.q, X.Q, X.x.c);
    if (FZ.entre(hoy, u.z.f) <= 1) return null;
    const L = CRU.de(X.q, X.Q)
      .L.filter((e) => e.ci !== '*' && e.u.x.f === hoy)
      .map((e) => ({ id: 'u' + R8.hu([v, e.x.id, hoy, e.x.p && e.x.p.m]), t: e.x.t }));
    return L.length ? { t: 'Hoy es tu última oportunidad para comprar:', L } : null;
  },
  aviso(X) {
    const c = CRU.casos(X);
    return c ? R9A.uno('c', '🛍️', c.t, c.L, () => CRU.abre()) : [];
  },
  abre: () =>
    R9.abre(
      'Compras en tu ruta',
      'Reparte tu lista de compras entre los días en que estarás cerca, y revisa lo que debe llegar antes de partir.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          T = P.T,
          fin = T && T.b < hoy,
          o = CRU.de(P.q, P.Q),
          v = R9.v(),
          A = CRU.previas(),
          K = CRU.casos(P);
        const asigna = (x, a, ci, j) =>
          R9.guarda(CRU.k, { id: a ? a.id : HER.id(), v, k: 'a', r: x.id, ci, j }, pin, 'Compra ubicada');
        const ciu = (c, val, fn) =>
          R9.selN(
            [
              ...[
                ...new Set(
                  o.D.filter((e) => e.x.c === c)
                    .flatMap((e) => [e.ci, ...e.L.map((p) => p.city)])
                    .filter(Boolean),
                ),
              ].map((z) => [z, CRU.cn(z, c)]),
              ['*', IDM.t('En cualquier ciudad de este país')],
            ],
            val,
            'Elige una ciudad',
            fn,
          );
        const donde = (x) =>
          x.d
            ? h('div', { class: 'r5l' }, R9.nt('span', x.d), R6.mapa(x.d + ', ' + IDM.nom(x.c), 'Abrir en Google Maps'))
            : null;
        const F = (x) =>
          R9.form(
            x.id ? 'Editar compra previa' : 'Nueva compra previa al viaje',
            [
              ['t', 'Qué compras', 't', { r: 1, w: 1, p: 'Ej.: adaptador de enchufe' }],
              ['f', 'Entrega estimada', 'f', { r: 1 }],
              ['d', 'Tienda (opcional)', 't'],
              ['p', 'Monto (opcional)', 'm'],
            ],
            x,
            (r) => {
              R9.hecho(CRU.k, { ...r, id: x.id || HER.id(), v, k: 'p', ok: x.ok || 0 }, st, pin);
            },
            st.cierra,
          );
        const pre = (x) => {
          const t = CRU.tarde(x, T);
          return h(
            'div',
            { class: 'r5c' + (x.ok ? ' apagada' : '') },
            h('div', { class: 'r5h' }, R9.nt('b', x.t), x.p ? R9.nt('b', R9.$(x.p)) : null),
            h(
              'div',
              { class: 'r5l' },
              h('span', null, 'Entrega estimada:'),
              R9.nt('b', R9.f(x.f)),
              x.d ? R9.nt('span', '· ' + x.d) : null,
            ),
            R9.tags(
              x.ok
                ? R5.et('Recibida', 'bien')
                : t
                  ? R5.et(x.f === T.a ? 'Llega el mismo día en que partes' : 'Llegaría después de partir', 'ojo')
                  : x.f < hoy
                    ? R5.et('Atrasada', 'ojo')
                    : null,
            ),
            R9.acc(
              R9.b(x.ok ? 'Marcar pendiente' : 'Ya llegó', () =>
                R9.guarda(CRU.k, { ...x, ok: x.ok ? 0 : 1 }, pin, 'Marcado'),
              ),
              ...R9.ed(CRU.k, x, st, pin),
            ),
          );
        };
        const M = [],
          G = [...new Set(o.L.map((e) => e.e))].map((g) =>
            h(
              'div',
              { class: 'r9dia' },
              h(
                'div',
                { class: 'r9cab' },
                R9.nt('b', R7.fecha(g.x) + (g.ci ? ' · ' + CRU.cn(g.ci, g.x.c) : '')),
                o.L.some((e) => e.e === g && e.u === g) ? R5.et('Última oportunidad', 'ojo') : null,
              ),
              h(
                'div',
                { class: 'fzl' },
                ...o.L.filter((e) => e.e === g).map((e) => {
                  const cur = ((P.q.D[e.x.c].meta || {}).cur || [])[0],
                    ed = st.ab === e.x.id,
                    r = h(
                      'div',
                      { class: 'fzi' },
                      h(
                        'div',
                        null,
                        R9.nt('b', e.x.t),
                        donde(e.x),
                        h(
                          'small',
                          null,
                          h('span', null, 'Última oportunidad:'),
                          R9.nt('span', ' ' + R7.fecha(e.u.x) + (e.ci === '*' ? '' : ' · ' + CRU.cn(e.ci, e.x.c))),
                        ),
                        ed
                          ? [
                              FZ.campo(
                                'Día',
                                R9.selN(
                                  e.V.map((z) => [String(z.x.j), R7.fecha(z.x)]),
                                  String(g.x.j),
                                  '',
                                  (j) => {
                                    st.ab = '';
                                    asigna(e.x, e.a, e.ci, +j);
                                  },
                                ),
                              ),
                              FZ.campo(
                                'Ciudad',
                                ciu(e.x.c, e.ci, (ci) => {
                                  if (ci) {
                                    st.ab = '';
                                    asigna(e.x, e.a, ci, -1);
                                  }
                                }),
                              ),
                              e.a
                                ? R9.b('Quitar mi elección', () => {
                                    st.ab = '';
                                    R9.borra(CRU.k, e.a.id, pin);
                                  })
                                : null,
                            ]
                          : null,
                      ),
                      R9.acc(
                        R9.b('Comprado', () =>
                          CPR.paga(e.x, cur).addEventListener('close', () => {
                            AVI.re();
                            pin();
                          }),
                        ),
                        R9.b(ed ? 'Cerrar' : 'Cambiar', () => {
                          st.ab = ed ? '' : e.x.id;
                          pin();
                        }),
                      ),
                    );
                  M.push(r);
                  return r;
                }),
              ),
            ),
          );
        if (ACM8.nuevo('r', o.L.map((e) => e.x.id + e.e.x.j).join())) ACM8.desliza(M);
        const preg = (x, t, a?) =>
          h(
            'div',
            { class: 'r5c' },
            h('div', { class: 'r5h' }, R9.nt('b', x.t), R9.nt('span', IDM.nom(x.c))),
            donde(x),
            t ? R9.lin(t) : null,
            FZ.campo(
              '¿En qué ciudad lo compras?',
              ciu(x.c, '', (ci) => {
                if (ci) asigna(x, a, ci, -1);
              }),
            ),
          );
        return [
          fin
            ? R8.fin()
            : [
                o.L.length || o.falta.length || o.fuera.length
                  ? null
                  : R5.vacio(
                      '🛍️',
                      'No hay compras pendientes en tu ruta',
                      'Anota lo que quieres comprar y aquí se reparte entre tus días.',
                    ),
                o.falta.length
                  ? [
                      R7.tit('Falta saber dónde'),
                      ...o.falta.map((x) => preg(x, x.d ? 'No reconocemos ese lugar.' : '')),
                    ]
                  : null,
                o.fuera.length
                  ? [
                      R7.tit('Fuera de tu ruta'),
                      ...o.fuera.map((e) =>
                        preg(e.x, e.paso ? 'Ya pasaste por esa ciudad.' : 'Tu ruta no pasa por esa ciudad.', e.a),
                      ),
                    ]
                  : null,
                G.length ? [R7.tit('Compras por día'), ...G] : null,
                R9.acc(R9.b('Abrir Compras', () => R5.ir('compras'))),
              ],
          R7.tit('Compras antes de partir'),
          T ? R9.lin('Partes el:', R9.f(T.a)) : R9.lin('Pon la fecha de partida para saber si llegan a tiempo.'),
          R9.alta(st, 'Agregar una compra previa', F),
          A.map(pre),
          R9A.boton(K, pin),
        ];
      },
      {
        pre: () => nLoad(),
        n: [
          R7.fuente(),
          R9.nota(
            'La ciudad sale de lo escrito en «Dónde». Se prefieren días livianos y con otro día de margen. En días sin lugares se usa la ciudad del día anterior. Las compras previas no se suman a Gastos.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarCRU() {
  R9.S[CRU.k] = CRU.sano;
}
