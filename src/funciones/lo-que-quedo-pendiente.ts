import { ACM4 } from '../animaciones/copiloto-5';
import { h } from '../nucleo/dom';
import { IT } from '../pantallas/mi-viaje';
import { R5 } from '../viaje/ayudas-ronda-5';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { HOY } from '../viaje/hoy';
import { RUD } from '../viaje/ruta-del-dia';
import { mas1 } from '../viaje/utiles';

/* 3. Lo que quedó pendiente */
export const QPD = {
  k: 'r5-pendiente',
  lista(q, Q) {
    const hoy = FZ.hoy(),
      H = HER.lee('hechos'),
      n = R5.ahora(),
      o = [];
    Q.forEach((x) => {
      if (!x.f || x.f > hoy) return;
      HOY.lista(x, q).forEach((y) => {
        if (y.r || H[y.id]) return;
        if (x.f === hoy && (!y.h || n < HRR.min(y.h) + (y.p ? HRR.dura(x.c, y.p) : 60))) return;
        o.push({ x, y, key: x.c + '|' + y.id + '|' + x.f });
      });
    });
    return o;
  },
  /* días del mismo país que quedan; primero el más cercano al lugar y luego el más libre */
  destinos(q, Q, e) {
    const d = q.D[e.x.c],
      I = IT.dias(e.x.c, d),
      hoy = FZ.hoy(),
      tarde = R5.ahora() >= 18 * 60;
    return Q.filter((z) => z.c === e.x.c && z.j > e.x.j && (z.f > hoy || (z.f === hoy && !tarde)))
      .map((z) => {
        const K = e.y.p
          ? I[z.j]
              .map((id) =>
                RUD.km(
                  e.y.p,
                  d.places.find((p) => p.id === id),
                ),
              )
              .filter((k) => k != null)
          : [];
        return { z, n: I[z.j].length, km: K.length ? Math.min(...K) : null };
      })
      .sort(
        (a, b) =>
          (a.km == null ? 1e6 : Math.round(a.km / 10)) - (b.km == null ? 1e6 : Math.round(b.km / 10)) ||
          a.n - b.n ||
          a.z.j - b.z.j,
      );
  },
  aviso(X) {
    if (!X.x || !X.q || !R5.usa(X.Q)) return [];
    const V = R5.lee(QPD.k),
      ay = mas1(FZ.hoy(), -1),
      L = QPD.lista(X.q, X.Q).filter((e) => e.x.f === ay && !V.ok[e.key] && QPD.destinos(X.q, X.Q, e).length);
    return L.length
      ? R5.av('p', '↩️', 'Ayer quedó pendiente:', R5.txt(L[0].y) + (L.length > 1 ? ' +' + (L.length - 1) : ''), () =>
          QPD.abre(),
        )
      : [];
  },
  mueve(q, e, j, pin) {
    R5.cambia(
      e.x.c,
      q.D[e.x.c],
      (V, a) => {
        R5.hora(V, e.x.c, e.y, null);
        if (e.y.p) {
          a.forEach((L, i) => (a[i] = L.filter((id) => id !== e.y.p.id)));
          a[j].push(e.y.p.id);
        } else {
          const t = V.act.find((t) => t.id === e.y.a.id);
          if (t) t.j = j;
        }
      },
      'Pasado a otro día',
      pin,
    );
  },
  hecho(e, pin) {
    const H = HER.lee('hechos');
    H[e.y.id] = 1;
    if (HER.graba('hechos', H)) {
      R5.refresca();
      pin();
      HER.deshacer('Marcado como hecho', () => {
        const W = HER.lee('hechos');
        delete W[e.y.id];
        HER.graba('hechos', W);
        R5.refresca();
        pin();
      });
    }
  },
  abre: () =>
    R5.abre(
      'Lo que quedó pendiente',
      'Los lugares y actividades que no marcaste como hechos. Pásalos a otro día del mismo país con un toque.',
      QPD.k,
      (P, pin) => {
        const V = R5.lee(QPD.k),
          L = QPD.lista(P.q, P.Q)
            .filter((e) => !V.ok[e.key])
            .reverse();
        if (!L.length)
          return [
            R5.vacio(
              '🙌',
              'No hay nada pendiente',
              'Aquí aparece lo que quedó sin marcar en días anteriores, o lo de hoy cuando ya pasó su tiempo.',
            ),
          ];
        return L.slice(0, 30).map((e) => {
          const D_ = QPD.destinos(P.q, P.Q, e),
            s = D_.length
              ? R5.sel(
                  D_.map((d, i) => [
                    d.z.j,
                    FZ.corta(d.z.f) + (i ? '' : ' ★') + (d.km != null ? ' · ' + FZ.n(d.km, 0) + ' km' : ''),
                  ]),
                  D_[0].z.j,
                  () => {},
                )
              : null;
          const c = h(
            'div',
            { class: 'r5c' },
            h('div', { class: 'r5h' }, R5.nom(e.y), HER.nt('span', FZ.corta(e.x.f) + (e.y.h ? ' · ' + e.y.h : ''))),
            e.y.p && e.y.p.city ? h('div', { class: 'r5l' }, R5.ciu(e.y.p)) : null,
            s ? FZ.campo('Pasar al día', s) : R5.lin('No quedan más días en este país.'),
            h(
              'div',
              { class: 'links' },
              s
                ? HER.btn('Pasar a ese día', () => ACM4.rescata(c, () => QPD.mueve(P.q, e, +s.value, pin)), 'sm')
                : null,
              HER.btn('Sí lo hice', () => QPD.hecho(e, pin), 'ghost sm'),
              HER.btn('Dejarlo ir', () => R5.marca(QPD.k, e.key, 1, pin), 'ghost sm'),
              R5.mapa(e.y, e.x.c),
            ),
          );
          return c;
        });
      },
      {
        f: 1,
        n: [
          FZ.nota(
            'La estrella marca el día sugerido: el que tiene lugares más cerca o, si no, el más libre. Después de las 18:00 ya no se ofrece el día de hoy. Al moverlo se borra su hora. El aviso sale al día siguiente solo si usas las marcas de hecho en Hoy.',
          ),
        ],
      },
    ),
};
