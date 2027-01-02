import { ACM6 } from '../animaciones/copiloto-7';
import { ICD } from './intercambiar-dos-dias';
import { QPD } from './lo-que-quedo-pendiente';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { RUD } from '../viaje/ruta-del-dia';
import { mas1 } from '../viaje/utiles';

/* 4. Ritmo de tus días: horas de visita y traslado */
export const RIT = {
  k: 'r7-ritmo',
  T: [360, 480, 600],
  carga(L, c) {
    let v = 0,
      t = 0,
      a = null;
    L.forEach((y) => {
      v += y.p ? HRR.dura(c, y.p) : 60;
      if (y.p && y.p.lat != null) {
        if (a) t += HRR.via(a, y.p);
        a = y.p;
      }
    });
    return { v, t, m: v + t };
  },
  de(x, q, V = R5.lee(RIT.k)) {
    const L = AGE.lista(x.c, q.D[x.c], x.j),
      lim = R5.num(V.op.t, RIT.T, 480),
      o = RIT.carga(L, x.c);
    return { x, L, lim, ...o, pe: o.m > lim, su: o.m <= lim / 2, key: x.c + '|' + x.j + '|' + (x.f || '') };
  },
  /* tres o más días seguidos sobre el 80 % del límite */
  racha(L) {
    let n = 0,
      m = 0;
    L.forEach((o) => {
      n = o.m >= o.lim * 0.8 ? n + 1 : 0;
      m = Math.max(m, n);
    });
    return m;
  },
  aviso(X) {
    if (!X.Q || !X.q || R5.ahora() < 17 * 60) return [];
    const x = X.Q.find((y) => y.f === mas1(FZ.hoy(), 1));
    if (!x) return [];
    const V = R5.lee(RIT.k),
      o = RIT.de(x, X.q, V);
    if (!o.pe || V.ok[o.key]) return [];
    return R7.av('r', '🥵', 'Mañana tienes un día pesado:', R5.du(o.m), () => RIT.abre(x.c, x.j), {
      b: ['Está bien así', () => R7.marca(RIT.k, o.key, 1, null, 'Aviso silenciado')],
    });
  },
  /* el día cercano del mismo país donde ese lugar suma menos y cabe */
  destino(o, y, A) {
    const H = HER.lee('hechos');
    if (H[o.x.c + '|' + y.p.id]) return null;
    return (
      A.filter((z) => z !== o && z.x.c === o.x.c && Math.abs(z.x.j - o.x.j) <= 2)
        .map((z) => {
          const P = z.L.filter((w) => w.p && w.p.lat != null),
            K = P.map((w) => RUD.km(w.p, y.p)).filter((k) => k != null),
            n = RIT.carga([...z.L, y], z.x.c).m;
          return { z, n, s: n - z.m, k: K.length ? Math.min(...K) : 0 };
        })
        .filter((w) => w.n <= w.z.lim && w.k <= 60)
        .sort((a, b) => a.s - b.s || a.n - b.n)[0] || null
    );
  },
  abre(c0?, j0?) {
    let i = null;
    return R7.abre(
      'Ritmo de tus días',
      'Suma el tiempo de visita y de traslado de cada día para que veas cuáles vienen pesados.',
      RIT.k,
      (P, pin, pon) => {
        const V = R5.lee(RIT.k),
          Q = R5.prox(P.Q),
          A = (Q.length ? Q : P.Q).map((x) => RIT.de(x, P.q, V));
        if (!A.some((o) => o.m))
          return [
            R5.vacio(
              '🌿',
              'Tus días aún están vacíos',
              'Pon lugares en los días de tu plan y aquí verás cuánto carga cada uno.',
              HER.btn('Ir al plan', () => R5.ir('plan')),
            ),
          ];
        if (i == null) {
          i = c0 ? A.findIndex((o) => o.x.c === c0 && o.x.j === j0) : -1;
          if (i < 0)
            i = Math.max(
              0,
              A.findIndex((o) => o.pe),
            );
        }
        i = Math.min(i, A.length - 1);
        const o = A[i],
          x = o.x,
          d = P.q.D[x.c],
          mx = Math.max(o.lim * 1.25, ...A.map((z) => z.m)),
          B = [],
          ra = RIT.racha(A),
          ok = !!V.ok[o.key];
        pon(x.c, x.f);
        const col = h(
          'div',
          { class: 'r7col', role: 'group', 'aria-label': 'Carga de cada día' },
          ...A.map((z, n) => {
            const b = h('i', { style: `height:${Math.max(3, (z.m / mx) * 100)}%` });
            B.push(b);
            return h(
              'button',
              {
                type: 'button',
                class: z.pe ? 'pe' : z.su ? 'su' : null,
                'aria-pressed': n === i,
                'aria-label': R7.fecha(z.x) + ' · ' + R5.du(z.m),
                'data-nt': true,
                on: {
                  click: () => {
                    i = n;
                    pin();
                  },
                },
              },
              h('span', null, b, h('em', { style: `bottom:${(z.lim / mx) * 100}%` })),
              document.createTextNode(z.x.f ? String(+z.x.f.slice(8)) : String(z.x.j + 1)),
            );
          }),
        );
        if (ACM6.nuevo('r', A.map((z) => z.m).join() + o.lim)) ACM6.sube(B);
        requestAnimationFrame(() => {
          const b = col.children[i];
          if (b) col.scrollLeft = b.offsetLeft - col.offsetLeft - col.clientWidth / 2;
        });
        return [
          FZ.campo(
            'Un día es pesado sobre',
            R5.sel(R7.num(RIT.T, R5.du as any), o.lim, (v) => R7.aj(RIT.k, 't', v, pin)),
          ),
          h(
            'div',
            { class: 'r6cif' },
            R7.cif('Días pesados', A.filter((z) => z.pe).length),
            R7.cif('Días livianos', A.filter((z) => z.su).length),
            R7.cif('Promedio por día', R5.du(Math.round(A.reduce((a, z) => a + z.m, 0) / A.length / 5) * 5)),
          ),
          col,
          ra >= 3
            ? h(
                'div',
                { class: 'r6avi' },
                h(
                  'p',
                  null,
                  h('span', null, 'Días intensos seguidos:'),
                  HER.nt('b', ' ' + ra + '. '),
                  h('span', null, 'Conviene dejar uno más tranquilo entre medio.'),
                ),
              )
            : null,
          R5.cab(x),
          h(
            'div',
            { class: 'r5c' },
            h(
              'div',
              { class: 'r5h' },
              h('strong', { class: 'r5t', 'data-nt': true }, R5.du(o.m)),
              o.pe ? R5.et('Día pesado', 'ojo') : o.su ? R5.et('Día liviano', 'bien') : R5.et('Día equilibrado'),
            ),
            R5.lin('Visitas:', R5.du(o.v)),
            R5.lin('Traslados:', R5.du(o.t)),
            ...o.L.map((y) => {
              const w = y.p && o.pe ? RIT.destino(o, y, A) : null;
              return h(
                'div',
                { class: 'fzi' },
                h(
                  'div',
                  null,
                  R5.nom(y),
                  h('small', null, HER.nt('span', (y.h ? y.h + ' · ' : '') + R5.du(y.p ? HRR.dura(x.c, y.p) : 60))),
                  y.p ? R6.mapa(y.p.q || y.p.n, 'Abrir en Google Maps') : null,
                ),
                w
                  ? h(
                      'div',
                      { class: 'links' },
                      HER.btn('Pasar a otro día', () => QPD.mueve(P.q, { x, y }, w.z.x.j, pin), 'ghost sm'),
                      HER.nt('small', '→ ' + R7.fecha(w.z.x)),
                    )
                  : null,
              );
            }),
            h(
              'div',
              { class: 'links' },
              HER.btn('Abrir este día', () => R5.dia(P.Q, x), 'ghost sm'),
              A.filter((z) => z.x.c === x.c).length > 1
                ? HER.btn('Intercambiar dos días', () => ICD.abre(x.c, x.j), 'ghost sm')
                : null,
              o.pe && x.f ? R7.calla(RIT.k, o.key, ok, pin) : null,
            ),
          ),
        ];
      },
      {
        n: [
          R6.fuente(
            'duraciones aproximadas por tipo de lugar y distancias entre fichas del Atlas, revisadas el 29 de diciembre de 2026.',
          ),
          FZ.nota(
            'Cada actividad propia cuenta una hora. Se sugiere pasar un lugar a un día del mismo país, a dos días o menos, donde quede a 60 km o menos de lo demás. Al moverlo se borra su hora. Avisa desde las 17:00 del día anterior.',
          ),
        ],
      },
    );
  },
};
