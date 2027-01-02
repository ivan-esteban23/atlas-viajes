import { ACM7 } from '../animaciones/copiloto-8';
import { PTR } from './proximo-traslado';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RUD } from '../viaje/ruta-del-dia';

/* 6. Ruta sin volver atrás: otro orden para los días de un país */
export const RVA = {
  k: 'r8-ruta',
  M: new Map(),
  de(c, q, Q, V = R5.lee(RVA.k)) {
    const k = JSON.stringify([c, FZ.hoy(), V.op.fin, PTR.firma(q), HER.lee('reservas').L]);
    if (!RVA.M.has(k)) {
      if (RVA.M.size > 20) RVA.M.clear();
      RVA.M.set(k, RVA.busca(c, q, Q, V));
    }
    return RVA.M.get(k);
  },
  busca(c, q, Q, V) {
    const hoy = FZ.hoy(),
      D = Q.filter((x) => x.c === c && (!x.f || x.f > hoy)).map((x) => ({ x, p: R8.pts(x, q)[0] || null })),
      M = D.map((e, i) => (e.p ? i : -1)).filter((i) => i >= 0);
    const R = HER.lee('reservas').L,
      fijo = (e) => e.x.f && R.some((r) => r.f === e.x.f && /^(tour|comida)$/.test(r.k)),
      fin = V.op.fin === 1,
      S_ = M.filter((i, n) => n > 0 && !(fin && n === M.length - 1) && !fijo(D[i])).slice(0, 25);
    const km = (A) => {
        let s = 0,
          a = null;
        A.forEach((e) => {
          if (e.p) {
            if (a) s += RUD.km(a, e.p);
            a = e.p;
          }
        });
        return s;
      },
      arma = (O) => {
        const A = [...D];
        S_.forEach((i, n) => (A[i] = O[n]));
        return A;
      };
    let O = S_.map((i) => D[i]),
      best = km(D);
    const a = best;
    /* prueba intercambios e inversiones hasta que nada mejora */
    for (let it = 0, mej = true; mej && it < 20; it++) {
      mej = false;
      const pr = (N) => {
        const k = km(arma(N));
        if (k < best - 0.5) {
          best = k;
          O = N;
          mej = true;
        }
      };
      for (let i = 0; i < O.length; i++)
        for (let j = i + 1; j < O.length; j++) {
          const N = [...O];
          [N[i], N[j]] = [N[j], N[i]];
          pr(N);
          if (j > i + 1) pr([...O.slice(0, i), ...O.slice(i, j + 1).reverse(), ...O.slice(j + 1)]);
        }
      for (let i = 0; i < O.length; i++)
        for (let j = 0; j < O.length; j++)
          if (i !== j) {
            const N = [...O],
              [e] = N.splice(i, 1);
            N.splice(j, 0, e);
            pr(N);
          }
    }
    const N = arma(O),
      ah = a - best;
    return {
      c,
      D,
      N,
      a,
      b: best,
      ah,
      n: M.length,
      vale: ah >= Math.max(40, a * 0.1),
      fijos: M.length - S_.length,
      H:
        D.length && D[0].x.f
          ? R.filter((r) => /^(hotel|tren|vuelo)$/.test(r.k) && r.f >= D[0].x.f && r.f <= D[D.length - 1].x.f)
          : [],
      key: c + '|' + R8.hu(D.map((e) => [e.x.f, e.p && e.p.id])),
    };
  },
  aplica(o, q, pin) {
    R5.cambia(
      o.c,
      q.D[o.c],
      (W, I) => {
        const n = I.length,
          A = I.map((L) => [...L]),
          map = {};
        o.D.forEach((e, i) => {
          const de = o.N[i].x.j;
          I[e.x.j] = A[de];
          map[de] = e.x.j;
        });
        W.act.forEach((t) => {
          if (t.c !== o.c) return;
          const j = Math.min(t.j, n - 1);
          if (map[j] != null) t.j = map[j];
        });
      },
      'Orden de los días cambiado',
      pin,
    );
  },
  aviso(X) {
    if (!X.Q || !X.Q.length || !X.Q[0] || !X.q) return [];
    const d = FZ.entre(FZ.hoy(), X.Q[0].f);
    if (d < 1 || d > 60) return [];
    const V = R5.lee(RVA.k),
      o = X.q.C.map((c) => RVA.de(c, X.q, X.Q, V)).find(
        (o) => o.vale && o.ah >= 100 && !V.ok[o.key] && !o.H.some((r) => r.k === 'hotel'),
      );
    return o
      ? R8.av(
          'r',
          '🪢',
          'Otro orden de tus días ahorraría',
          RUD.fkm(o.ah) + ' · ' + IDM.nom(o.c),
          () => RVA.abre(o.c),
          R8.no(RVA.k, o.key),
        )
      : [];
  },
  abre(c0?) {
    let i = null;
    return R8.abre(
      'Ruta sin volver atrás',
      'Busca un orden de tus días con menos kilómetros entre una ciudad y la siguiente.',
      RVA.k,
      (P, pin, pon) => {
        if (!R5.prox(P.Q).length) return [R8.fin()];
        const V = R5.lee(RVA.k),
          C = P.q.C.filter((c) => P.Q.some((x) => x.c === c && (!x.f || x.f > FZ.hoy())));
        if (!C.length)
          return [R5.vacio('🪢', 'No quedan días para reordenar', 'Solo se reordenan días posteriores a hoy.')];
        if (i == null) {
          i = C.indexOf(c0);
          if (i < 0)
            i = Math.max(
              0,
              C.findIndex((c) => RVA.de(c, P.q, P.Q, V).vale),
            );
        }
        const c = C[i],
          o = RVA.de(c, P.q, P.Q, V),
          ok = !!V.ok[o.key];
        pon(c, o.D[0].x.f);
        const cab = h(
          'div',
          { class: 'form' },
          C.length > 1
            ? FZ.campo(
                'País',
                R8.sel(
                  C.map((k, n) => [n, IDM.nom(k)]),
                  i,
                  (v) => {
                    i = v;
                    pin();
                  },
                ),
              )
            : null,
          FZ.campo(
            'Último día',
            R7.sel(
              [
                [0, 'Se puede mover'],
                [1, 'Dejarlo fijo'],
              ],
              V.op.fin === 1 ? 1 : 0,
              (v) => R7.aj(RVA.k, 'fin', v, pin),
            ),
          ),
        );
        if (o.n < 3)
          return [
            cab,
            R5.vacio(
              '🪢',
              'Faltan días con lugares',
              'Pon lugares en al menos tres días de este país para comparar recorridos.',
              HER.btn('Ir al plan', () => R5.ir('plan'), 'ghost sm'),
            ),
          ];
        if (!o.vale)
          return [
            cab,
            R5.vacio('✅', 'Tu ruta ya va en buen orden', 'No encontramos otro orden que ahorre un tramo importante.'),
            R5.lin('Recorrido entre días:', o.a < 1 ? '0 km' : RUD.fkm(o.a)),
          ];
        const pt = (A) => A.filter((e) => e.p).map((e, n) => ({ id: e.x.j, lat: e.p.lat, lng: e.p.lng, num: n + 1 })),
          M = R6.esquema(pt(o.N), { antes: pt(o.D), alto: 300, t: 'Mapa del nuevo orden de los días' });
        if (M) {
          M.e.classList.add('r8map');
          if (ACM7.nuevo('r', o.key + o.b)) ACM7.endereza(M.e.querySelector('.r6old'), M.r);
        }
        return [
          cab,
          h(
            'div',
            { class: 'r6cif' },
            R7.cif('Ahora', RUD.fkm(o.a)),
            R7.cif('Con el orden nuevo', RUD.fkm(o.b)),
            R7.cif('Ahorro', RUD.fkm(o.ah), 'bien'),
          ),
          M ? M.e : null,
          h(
            'div',
            { class: 'fzl' },
            ...o.D.map((e, n) => {
              const z = o.N[n],
                mv = z !== e,
                L = AGE.lista(c, P.q.D[c], z.x.j);
              return h(
                'div',
                { class: 'fzi' },
                h(
                  'div',
                  null,
                  HER.nt('b', R7.fecha(e.x)),
                  L.length
                    ? h('small', null, HER.nt('span', L.map(R5.txt).join(' · ')))
                    : h('small', null, 'Día libre'),
                  mv ? h('small', null, h('span', null, 'Viene del día:'), HER.nt('span', ' ' + R7.fecha(z.x))) : null,
                  z.p ? R8.lugar(z.p) : null,
                ),
                mv ? R5.et('Cambia') : null,
              );
            }),
          ),
          o.H.length
            ? h(
                'div',
                { class: 'r6avi' },
                h(
                  'p',
                  null,
                  'Tus alojamientos y traslados reservados no se mueven. Revisa que calcen con el orden nuevo.',
                ),
                ...o.H.slice(0, 6).map((r) =>
                  h(
                    'p',
                    null,
                    HER.nt('b', FZ.corta(r.f) + ' · ' + r.t),
                    r.k === 'vuelo' ? null : HER.nt('span', ' · '),
                    R8.res(r, c),
                  ),
                ),
              )
            : null,
          h(
            'div',
            { class: 'links' },
            HER.btn('Aplicar el orden nuevo', () => RVA.aplica(o, P.q, pin)),
            R7.calla(RVA.k, o.key, ok, pin),
          ),
        ];
      },
      {
        n: [
          R6.fuente(
            'ubicaciones de las fichas del Atlas, revisadas el 29 de diciembre de 2026, y los lugares que agregaste tú.',
          ),
          FZ.nota(
            'Distancias en línea recta entre el primer lugar de cada día. El primer día, los días sin lugares y los que tienen un tour o restaurante reservado quedan fijos. Cada día se mueve completo, con sus horas. Avisa antes de partir si el ahorro es de 100 km o más y aún no reservas alojamiento en esos días.',
          ),
        ],
      },
    );
  },
};
