import { ACM6 } from '../animaciones/copiloto-7';
import { h } from '../nucleo/dom';
import { IT } from '../pantallas/mi-viaje';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { BUS } from '../viaje/buscar-reservar';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RUD } from '../viaje/ruta-del-dia';

/* 8. Guardados que te faltan */
export const GCH = {
  k: 'r7-guardados',
  D: [10, 25, 50, 100],
  sueltos(c, q) {
    const d = q.D[c],
      H = HER.lee('hechos');
    return IT.sueltos(c, d)
      .map((id) => d.places.find((p) => p.id === id))
      .filter((p) => p && !H[c + '|' + p.id]);
  },
  cerca(x, q, r) {
    const g = R7.donde(x, q);
    return g
      ? GCH.sueltos(x.c, q)
          .map((p) => ({ p, k: RUD.km(g, p) }))
          .filter((o) => o.k != null && o.k <= r)
          .sort((a, b) => a.k - b.k)
      : [];
  },
  /* lugares que hoy quedan cerca y ningún día posterior vuelve a tener cerca */
  ultimos(X, V) {
    const x = X.x,
      r = R5.num(V.op.r, GCH.D, 25),
      D = X.Q.filter((y) => y.c === x.c && y.j > x.j).map((y) => R7.donde(y, X.q));
    return GCH.cerca(x, X.q, r).filter(
      (o) =>
        !V.ok[x.c + '|' + o.p.id] &&
        !D.some((g) => {
          const k = RUD.km(g, o.p);
          return k != null && k <= r;
        }),
    );
  },
  aviso(X) {
    if (!X.x || !X.q) return [];
    const n = R5.ahora();
    if (n < 8 * 60 || n >= 13 * 60) return [];
    const L = GCH.ultimos(X, R5.lee(GCH.k));
    if (!L.length) return [];
    return R7.av(
      's',
      '⭐',
      'Último día cerca de un lugar guardado:',
      R7.mas(L, (o) => R7.nom(o.p)),
      () => GCH.abre(),
      L.length > 1
        ? {}
        : { b: ['Dejarlo ir', () => R7.marca(GCH.k, X.x.c + '|' + L[0].p.id, 1, null, 'Aviso silenciado')] },
    );
  },
  abre() {
    let i = null;
    return R7.abre(
      'Guardados que te faltan',
      'Lugares que guardaste y todavía no tienen día, ordenados por cercanía a donde estarás.',
      GCH.k,
      (P, pin, pon) => {
        if (i == null) i = R7.ini(P);
        const x = P.Q[i],
          d = P.q.D[x.c],
          V = R5.lee(GCH.k),
          r = R5.num(V.op.r, GCH.D, 25),
          g = R7.donde(x, P.q),
          pas = x.f && x.f < FZ.hoy(),
          H = [];
        pon(x.c, x.f);
        const L = GCH.sueltos(x.c, P.q)
            .filter((p) => !V.ok[x.c + '|' + p.id])
            .map((p) => ({ p, k: g ? RUD.km(g, p) : null }))
            .sort((a, b) => (a.k == null ? 1e9 : a.k) - (b.k == null ? 1e9 : b.k)),
          A = L.filter((o) => o.k != null && o.k <= r),
          B = L.filter((o) => !A.includes(o));
        const fila = (o) => {
          const a = h('i');
          if (o.k != null && o.k <= r) H.push(a);
          return h(
            'div',
            { class: 'fzi' },
            h('span', { class: 'r7pt' + (o.k != null && o.k <= r ? '' : ' le'), 'aria-hidden': 'true' }, a),
            h(
              'div',
              null,
              R5.lug(o.p),
              h(
                'small',
                null,
                R5.ciu(o.p),
                o.k != null ? HER.nt('span', (o.p.city ? ' · ' : '') + RUD.fkm(o.k)) : null,
              ),
              R6.mapa(o.p.q || o.p.n, 'Abrir en Google Maps'),
            ),
            h(
              'div',
              { class: 'links' },
              pas
                ? null
                : HER.btn(
                    'Sumar a este día',
                    () =>
                      R5.cambia(
                        x.c,
                        d,
                        (W, I) => {
                          I[x.j].push(o.p.id);
                        },
                        'Agregado a este día',
                        pin,
                      ),
                    'sm',
                  ),
              HER.btn('Dejarlo ir', () => R7.marca(GCH.k, x.c + '|' + o.p.id, 1, pin), 'ghost sm'),
            ),
          );
        };
        const fa = A.map(fila),
          fb = B.slice(0, 20).map(fila);
        if (ACM6.nuevo('s', i + '|' + r)) ACM6.halo(H);
        return [
          h(
            'div',
            { class: 'form' },
            R5.dias(P.Q, i, (v) => {
              i = v;
              pin();
            }),
            FZ.campo(
              'Distancia máxima',
              R5.sel(
                R7.num(GCH.D, (n) => n + ' km'),
                r,
                (v) => R7.aj(GCH.k, 'r', v, pin),
              ),
            ),
          ),
          g
            ? h('div', { class: 'r5l' }, h('span', null, 'Ese día estás en:'), R7.ciu(g, 'b'), R6.mapa(BUS.lug(g)))
            : h('p', { class: 'm' }, 'Pon al menos un lugar en los días de este país para medir distancias.'),
          !L.length
            ? R5.vacio(
                '⭐',
                'No te faltan lugares guardados',
                'Todos los lugares que guardaste en este país ya tienen día.',
              )
            : null,
          A.length
            ? h('div', { class: 'fzl' }, ...fa)
            : L.length && g
              ? h('p', { class: 'm' }, 'No hay lugares guardados sin día a esa distancia.')
              : null,
          B.length ? R7.tit(g ? 'Más lejos o sin ubicación' : 'Sin día asignado') : null,
          B.length ? h('div', { class: 'fzl' }, ...fb) : null,
        ];
      },
      {
        n: [
          R6.fuente(
            'ubicaciones de las fichas del Atlas, revisadas el 29 de diciembre de 2026, y los lugares que agregaste tú.',
          ),
          FZ.nota(
            'Distancias en línea recta. «Dejarlo ir» solo lo oculta aquí: sigue guardado. Avisa entre las 8:00 y las 13:00 cuando es el último día de tu viaje cerca de ese lugar.',
          ),
        ],
      },
    );
  },
};
