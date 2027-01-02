import { ACM7 } from '../animaciones/copiloto-8';
import { QPD } from './lo-que-quedo-pendiente';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RUD } from '../viaje/ruta-del-dia';
import { mas1 } from '../viaje/utiles';

/* 7. Lugar en el día equivocado */
export const LEQ = {
  k: 'r8-equivocado',
  D: [10, 20, 40],
  lista(q, Q, V = R5.lee(LEQ.k)) {
    const lim = R5.num(V.op.km, LEQ.D, 20),
      H = HER.lee('hechos'),
      hoy = FZ.hoy(),
      o = [];
    q.C.forEach((c) => {
      const D = Q.filter((x) => x.c === c && (!x.f || x.f >= hoy)).map((x) => ({ x, L: R8.pts(x, q) }));
      D.forEach((e) => {
        if (e.L.length < 2) return;
        e.L.forEach((p) => {
          if (H[c + '|' + p.id]) return;
          const k = R8.cerca(
            p,
            e.L.filter((z) => z !== p),
          );
          if (k < lim) return;
          const b = D.filter((z) => z !== e && z.L.length && (!z.x.f || z.x.f > hoy))
            .map((z) => ({ z, k: R8.cerca(p, z.L) }))
            .sort((m, n) => m.k - n.k)[0];
          if (!b || b.k > Math.min(lim, k / 3)) return;
          o.push({
            x: e.x,
            y: { p, id: c + '|' + p.id, h: AGE.hora(c, p.id) },
            p,
            k,
            z: b.z.x,
            k2: b.k,
            vec: b.z.L.slice().sort((m, n) => RUD.km(p, m) - RUD.km(p, n))[0],
            key: R8.dk(e.x) + '|' + p.id + '|' + b.z.x.j,
          });
        });
      });
    });
    /* si dos lugares se apuntan entre sí, basta con mover uno */
    const R = [];
    o.sort((a, b) => (!!V.ok[b.key] as any) - (!!V.ok[a.key] as any) || b.k - b.k2 - (a.k - a.k2)).forEach((e) => {
      if (!R.some((z) => z.x === e.z && z.z === e.x)) R.push(e);
    });
    return R;
  },
  aviso(X) {
    if (!X.Q || !X.Q.length || !X.q || FZ.hoy() >= X.fin) return [];
    const hoy = FZ.hoy(),
      d = FZ.entre(hoy, X.Q[0].f);
    if (d > 60) return [];
    const V = R5.lee(LEQ.k),
      L = LEQ.lista(X.q, X.Q, V).filter((o) => !V.ok[o.key] && (d > 0 || o.x.f === mas1(hoy, 1)));
    if (!L.length) return [];
    return R8.av(
      'l',
      '📍',
      'Este lugar queda más cerca de otro día:',
      R7.mas(L, (o) => R7.nom(o.p)),
      () => LEQ.abre(),
      L.length > 1 ? {} : R8.no(LEQ.k, L[0].key),
    );
  },
  abre: () =>
    R8.abre(
      'Lugar en el día equivocado',
      'Lugares que quedaron lejos del resto de su día y cerca de lo que harás otro día.',
      LEQ.k,
      (P, pin, pon) => {
        if (!R5.prox(P.Q).length) return [R8.fin()];
        const V = R5.lee(LEQ.k),
          A = LEQ.lista(P.q, P.Q, V),
          L = A.filter((o) => !V.ok[o.key]),
          F = [];
        const cab = FZ.campo(
          'Revisar desde',
          R5.sel(
            R7.num(LEQ.D, (n) => n + ' km'),
            R5.num(V.op.km, LEQ.D, 20),
            (v) => R7.aj(LEQ.k, 'km', v, pin),
          ),
        );
        if (!L.length)
          return [
            cab,
            R5.vacio(
              '✅',
              'Cada lugar parece estar en buen día',
              'No hay lugares lejos de su día que queden mucho más cerca de otro.',
            ),
          ];
        pon(L[0].x.c, L[0].x.f);
        const C = L.slice(0, 20).map((o) => {
          const f = h('i', { 'aria-hidden': 'true', 'data-nt': true }, '→');
          F.push(f);
          return h(
            'div',
            { class: 'r5c' },
            h('div', { class: 'r5h' }, R5.lug(o.p), R5.ciu(o.p)),
            h(
              'div',
              { class: 'r8salto' },
              h('div', null, h('small', null, 'Ahora'), HER.nt('b', R7.fecha(o.x)), HER.nt('span', RUD.fkm(o.k))),
              f,
              h(
                'div',
                null,
                h('small', null, 'Día sugerido'),
                HER.nt('b', R7.fecha(o.z)),
                HER.nt('span', RUD.fkm(o.k2)),
              ),
            ),
            R5.lin('Quedaría cerca de:', R7.nom(o.vec)),
            h(
              'div',
              { class: 'links' },
              HER.btn('Pasar a ese día', () => QPD.mueve(P.q, o, o.z.j, pin), 'sm'),
              R7.mapa(o.p),
              HER.btn('Está bien así', () => R7.marca(LEQ.k, o.key, 1, pin, 'Aviso silenciado'), 'ghost sm'),
            ),
          );
        });
        if (ACM7.nuevo('w', V.op.km)) ACM7.empuja(F);
        return [cab, ...C];
      },
      {
        n: [
          R6.fuente(
            'ubicaciones de las fichas del Atlas, revisadas el 29 de diciembre de 2026, y los lugares que agregaste tú.',
          ),
          FZ.nota(
            'Distancias en línea recta hasta el lugar más cercano de cada día. Algunas fichas usan el centro de la ciudad. Al mover un lugar se borra su hora. Avisa antes de partir y, durante el viaje, el día anterior.',
          ),
        ],
      },
    ),
};
