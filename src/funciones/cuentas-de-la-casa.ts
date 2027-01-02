import { ACM8 } from '../animaciones/copiloto-9';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { PAG } from '../viaje/pagos-y-plazos';
import { mas1 } from '../viaje/utiles';

/* 4. Cuentas de la casa */
export const CSA = {
  k: 'r9-casa',
  T: {
    arr: 'Arriendo',
    luz: 'Electricidad',
    agua: 'Agua',
    gas: 'Gas',
    net: 'Internet',
    tar: 'Tarjeta de crédito',
    otr: 'Otra cuenta',
  },
  E: { pen: 'Pendiente', aut: 'Pago automático', pro: 'Programada', pag: 'Pagada' },
  R: { u: 'Una vez', m: 'Cada mes' },
  sano: (x) => {
    const f = R9.fe(x.f);
    if (!f) return null;
    const E = {};
    Object.entries(R9.ob(x.E))
      .filter(([a, b]) => R9.fe(a) && R9.de(b, CSA.E, ''))
      .slice(-60)
      .forEach(([a, b]) => (E[a] = b));
    return {
      k: R9.de(x.k, CSA.T, 'otr'),
      t: R9.tx(x.t, 80),
      p: R9.mo(x.p),
      f,
      r: R9.de(x.r, CSA.R, 'm'),
      aut: x.aut ? 1 : 0,
      E,
    };
  },
  est: (x, f) => x.E[f] || (x.aut ? 'aut' : 'pen'),
  nom: (x) => x.t || IDM.t(CSA.T[x.k]),
  /* estados nuevos al poner «s» en el vencimiento «f». El automático vale desde ahí en adelante; lo anterior queda escrito como estaba */
  fija(x, f, s, aut) {
    const E = { ...x.E };
    if (x.r === 'm' && aut !== x.aut) {
      R9.entre(x.f, 'm', mas1(FZ.hoy(), -60), mas1(f, -1), 24).forEach((g) => {
        if (!E[g]) E[g] = x.aut ? 'aut' : 'pen';
      });
      if (aut)
        Object.keys(E).forEach((k) => {
          if (k > f && E[k] === 'pen') delete E[k];
        });
    }
    E[f] = s;
    return E;
  },
  tit: (x, t = 'b') => (x.t ? R9.nt(t, x.t) : h(t, null, CSA.T[x.k])),
  /* vencimientos que importan: los atrasados sin pagar (hasta 60 días), los próximos 30 días y todo el viaje */
  lista(T) {
    const hoy = FZ.hoy(),
      fin = [mas1(hoy, 30), T ? T.b : ''].sort().pop(),
      o = [];
    R9.lee(CSA.k).L.forEach((x) => {
      let F = x.r === 'u' ? [x.f] : R9.entre(x.f, 'm', mas1(hoy, -60), fin, 24);
      if (x.r === 'm' && !F.some((f) => f >= hoy)) F.push(R9.sig(x.f, 'm', hoy));
      F.forEach((f) => {
        const e = CSA.est(x, f);
        if (f < hoy && e !== 'pen' && x.r === 'm') return;
        o.push({ x, f, e });
      });
    });
    return o.sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
  },
  ev(a, b) {
    const o = [];
    R9.lee(CSA.k).L.forEach((x) =>
      R9.entre(x.f, x.r, a, b, 14).forEach((f) => {
        const e = CSA.est(x, f);
        if (e === 'pag') return;
        o.push({
          g: 'cas',
          id: x.id,
          f,
          t: CSA.nom(x),
          p: x.p,
          i: '🏠',
          sub: e === 'pen' ? 'Cuenta de la casa' : CSA.E[e],
          calla: e !== 'pen',
          go: () => CSA.abre(),
          nt: ['pla', 'Vence una cuenta de la casa:', 'r9csa'],
        });
      }),
    );
    return o;
  },
  abre: () =>
    R9.abre(
      'Cuentas de la casa',
      'Lo que vence en casa mientras viajas, para dejarlo resuelto antes de partir.',
      (P, pin, st) => {
        const hoy = FZ.hoy(),
          T = P.T && P.T.b >= hoy ? P.T : null,
          A = CSA.lista(T),
          antes = (e) => e.f < hoy || (T ? e.f <= T.b : e.f <= mas1(hoy, 30)),
          G = A.filter(antes),
          O = A.filter((e) => !antes(e)),
          ok = G.filter((e) => e.e !== 'pen').length,
          fr = G.length ? ok / G.length : 0,
          pen = G.filter((e) => e.e === 'pen');
        const mv = G.find((e) => e.x.id + e.f === st.mov && e.e !== 'pen' && st.era);
        const pon = (e, s) => {
          st.era = e.e === 'pen';
          st.mov = e.x.id + e.f;
          st.de = fr;
          const aut = s === 'aut' ? 1 : e.x.aut;
          R9.guarda(CSA.k, { ...e.x, aut, E: CSA.fija(e.x, e.f, s, aut) }, pin, 'Estado cambiado');
        };
        const F = (x) =>
          R9.form(
            x.id ? 'Editar cuenta' : 'Nueva cuenta',
            [
              ['k', 'Tipo', 's', { O: CSA.T }],
              ['t', 'Nombre (opcional)', 't', { p: 'Ej.: cuenta del departamento' }],
              ['p', 'Monto (opcional)', 'm'],
              ['f', 'Vencimiento', 'f', { r: 1 }],
              ['r', 'Se repite', 's', { O: CSA.R }],
              ['e', 'Estado', 's', { O: CSA.E }],
            ],
            { k: 'luz', r: 'm', e: 'pen', ...x, f: x.fx || x.f },
            (r) => {
              const { e, ...y } = r,
                fx = x.fx && r.f === x.fx && r.r === x.r ? x.fx : r.f,
                E = x.id && fx === x.fx ? CSA.fija(x, fx, e, e === 'aut' ? 1 : 0) : { ...(x.E || {}), [fx]: e };
              if (x.fx && fx !== x.fx) delete E[x.fx];
              if (x.r === 'm' && r.r === 'm' && fx === x.fx) y.f = x.f;
              R9.hecho(CSA.k, { ...y, id: x.id || HER.id(), aut: e === 'aut' ? 1 : 0, E }, st, pin);
            },
            st.cierra,
          );
        const fila = (e) => {
          const he = e.e !== 'pen',
            c = h(
              'div',
              { class: 'r5c r9pl' + (he ? ' he' : '') },
              h('div', { class: 'r5h' }, CSA.tit(e.x), e.x.p ? R9.nt('b', R9.$(e.x.p)) : null),
              h(
                'div',
                { class: 'r5l' },
                e.x.t ? [h('span', null, CSA.T[e.x.k]), R9.nt('span', '·')] : null,
                R9.nt('span', R9.f(e.f) + ' ·'),
                h('span', null, he ? CSA.E[e.e] : PAG.cuando(e.f)),
              ),
              R9.tags(
                !he && R9.dentro(T, e.f) ? R5.et('Vence durante el viaje', 'ojo') : null,
                !he && e.f < hoy ? R5.et('Vencida', 'ojo') : null,
              ),
              he && st.ab !== e.x.id + e.f
                ? R9.acc(
                    R9.b('Cambiar', () => {
                      st.ab = e.x.id + e.f;
                      pin();
                    }),
                  )
                : [
                    FZ.campo(
                      'Estado',
                      R9.sel(CSA.E, e.e, (s) => {
                        st.ab = '';
                        pon(e, s);
                      }),
                    ),
                    R9.acc(
                      R9.b('Editar', () => st.edita({ ...e.x, fx: e.f, e: e.e })),
                      R9.b(e.x.r === 'm' ? 'Borrar todos los meses' : 'Borrar', () => R9.borra(CSA.k, e.x.id, pin)),
                    ),
                  ],
            );
          if (he && st.mov === e.x.id + e.f) ACM8.pliega(c, null);
          return c;
        };
        const bar = h('i', { style: `width:${fr * 100}%` });
        if (fr && (st.mov || ACM8.nuevo('c', 1))) {
          const de = st.mov ? Math.min(3, st.de / fr) : 0;
          ACM8.pliega(null, bar, de);
        }
        const r = [
          G.length
            ? h(
                'div',
                { class: 'r9casa' },
                h('div', { class: 'r5h' }, h('b', null, 'Casa lista'), R9.nt('b', ok + ' / ' + G.length)),
                h('div', { class: 'r8bar', 'aria-hidden': 'true' }, bar),
                pen.length
                  ? R9.lin('Pendiente por pagar:', R9.tot(R9.suma(pen.map((e) => e.x.p))))
                  : R9.lin('Todo está resuelto.'),
              )
            : null,
          !T && A.length ? R9.av('Sin un viaje con fecha por delante, se muestran los próximos 30 días.') : null,
          R9.alta(st, 'Agregar una cuenta', F),
          /* la recién resuelta se pliega en su lugar, para que se vea */
          G.some((e) => e.e === 'pen' || e === mv)
            ? [
                R7.tit(
                  !pen.length ? 'Resueltas' : T && T.a > hoy ? 'Para dejar resuelto antes de partir' : 'Por resolver',
                ),
                ...G.filter((e) => e.e === 'pen' || e === mv).map(fila),
              ]
            : null,
          G.some((e) => e.e !== 'pen' && e !== mv)
            ? [pen.length || !mv ? R7.tit('Resueltas') : null, ...G.filter((e) => e.e !== 'pen' && e !== mv).map(fila)]
            : null,
          O.length ? R9.det('Más adelante', O.length, ...O.map(fila)) : null,
          !A.length && !st.ed
            ? R5.vacio(
                '🏠',
                'No hay cuentas anotadas',
                'Anota el arriendo, la luz o la tarjeta que vencen mientras no estás.',
              )
            : null,
        ];
        st.mov = '';
        return r;
      },
      {
        libre: 1,
        n: [
          R9.nota(
            'Estos montos no entran al presupuesto del viaje. No escribas números de tarjeta ni datos bancarios. El pago automático vale para todos los meses; los otros estados, solo para ese vencimiento.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarCSA() {
  R9.S[CSA.k] = CSA.sano;
}
