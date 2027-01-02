import { ACM4 } from '../animaciones/copiloto-5';
import { h } from '../nucleo/dom';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';

/* 1. ¿A qué hora salgo? Resta el traslado y un margen a cada cosa con hora */
export const HSA = {
  k: 'r5-salir',
  M: [0, 5, 10, 15, 20, 30, 45],
  B: [10, 15, 20, 30, 45, 60, 90],
  T: [0, 5, 10, 15, 20, 30, 40, 45, 60, 75, 90, 120, 150, 180, 240],
  lista(x, q, V = R5.lee(HSA.k)) {
    const m = R5.num(V.op.m, HSA.M, 10),
      b = R5.num(V.op.b, HSA.B, 30),
      L = R5.items(x, q);
    return L.map((y, i) => {
      if (y.r && y.r.k === 'vuelo') return null;
      const id = x.c + '|' + y.id,
        est = R5.via(L[i - 1], y),
        mio = R5.num(V.op[id], HSA.T, null),
        t =
          mio != null
            ? mio
            : est != null
              ? est
              : b; /* si el plan anterior sigue sin hacer, no se avisa antes de que empiece; si ni sin margen alcanza, nc */
      const a = L[i - 1],
        pa = a && !a.he ? a.s : null;
      let sal = y.s - t - m,
        nc = false;
      if (pa != null && sal < pa) {
        if (y.s - t >= pa) sal = y.s - t;
        else nc = true;
      }
      return {
        ...y,
        key: id,
        ok: id + '|' + (x.f || '') + '|' + y.h,
        t,
        est,
        mio,
        sal,
        nc,
        av: Math.max(sal - 15, pa == null ? -1e6 : pa),
        de: a,
      };
    }).filter(Boolean);
  },
  aviso(X) {
    if (!X.x || !X.q) return [];
    const V = R5.lee(HSA.k),
      n = R5.ahora(),
      y = HSA.lista(X.x, X.q, V).find((y) => !y.he && !y.nc && !V.ok[y.ok] && n >= y.av && n < y.s);
    if (!y) return [];
    return R5.av(
      's' + y.key,
      '🚶',
      n < y.sal ? 'Pronto tienes que salir hacia' : 'Ya es hora de salir hacia',
      R5.txt(y) + ' · ' + MNO.hm(y.sal),
      () => HSA.abre(),
      { u: n >= y.sal, h: FZ.mom(X.x.f, y.h), b: ['Ya voy', () => R5.marca(HSA.k, y.ok, 1)] },
    );
  },
  abre() {
    let i = null;
    return R5.abre(
      '¿A qué hora salgo?',
      'Calcula cuándo salir hacia cada plan con hora, restando el traslado y un margen.',
      HSA.k,
      (P, pin) => {
        if (i == null) i = Math.max(0, P.Q.indexOf(P.x));
        const x = P.Q[i],
          V = R5.lee(HSA.k),
          L = HSA.lista(x, P.q, V),
          n = R5.ahora(),
          hoy = x.f === FZ.hoy(),
          op = (L, v, f, al?) =>
            R5.sel(
              L.map((m) => [m, R5.du(m)]),
              v,
              f,
              al,
            ),
          aj = (id, v) => {
            R5.op(HSA.k, id, v);
            pin();
          };
        return [
          R5.dias(P.Q, i, (v) => {
            i = v;
            pin();
          }),
          h(
            'div',
            { class: 'form' },
            FZ.campo(
              'Margen para llegar antes',
              op(HSA.M, R5.num(V.op.m, HSA.M, 10), (v) => aj('m', v)),
            ),
            FZ.campo(
              'Traslado si no hay distancia',
              op(HSA.B, R5.num(V.op.b, HSA.B, 30), (v) => aj('b', v)),
            ),
          ),
          ...(L.length
            ? (hoy ? [...L.filter((y) => n < y.s), ...L.filter((y) => n >= y.s)] : L).map((y) => {
                const ok = !!V.ok[y.ok],
                  pas = hoy && n >= y.s,
                  t = h('strong', { class: 'r5t', 'data-nt': true }, MNO.hm(y.sal));
                ACM4.rueda(t, 's' + y.key, y.sal);
                return h(
                  'div',
                  { class: 'r5c' + (ok || y.he || pas ? ' apagada' : '') },
                  h(
                    'div',
                    { class: 'r5h' },
                    R5.nom(y),
                    ok || y.he
                      ? R5.et('Listo', 'bien')
                      : !pas && y.nc
                        ? R5.et('No alcanza el traslado', 'ojo')
                        : hoy && !pas && n >= y.sal
                          ? R5.et('Sal ahora', 'ojo')
                          : pas
                            ? R5.et('Ya empezó')
                            : null,
                  ),
                  h('div', { class: 'r5l' }, h('span', null, 'Sal a las'), t),
                  y.sal < 0 ? R5.lin('Es la noche anterior') : null,
                  R5.lin('Empieza a las', y.h),
                  R5.lin(
                    y.mio != null
                      ? 'Traslado que elegiste'
                      : y.est != null
                        ? 'Traslado estimado desde el lugar anterior'
                        : 'Traslado supuesto, sin distancia',
                    R5.du(y.t),
                  ),
                  FZ.campo(
                    'Cambiar el traslado',
                    op(
                      [...new Set([...HSA.T, y.t])].sort((a, b) => a - b),
                      y.t,
                      (v) => aj(y.key, v),
                    ),
                  ),
                  h(
                    'div',
                    { class: 'links' },
                    R5.mapa(y, x.c),
                    y.mio != null ? HER.btn('Usar el cálculo', () => aj(y.key, null), 'ghost sm') : null,
                    pas && !ok ? null : R5.calla(HSA.k, y.ok, ok, pin, 'Ya voy', 'Desmarcar'),
                  ),
                );
              })
            : [
                R5.vacio(
                  '🕘',
                  'Este día no tiene planes con hora',
                  'Pon horas a tus lugares o anota una reserva.',
                  IT.dias(x.c, P.q.D[x.c])[x.j].length
                    ? HER.btn('Poner horas', () => {
                        document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
                        HRR.abre(x.c, P.q.D[x.c], x.j, x.f);
                      })
                    : HER.btn('Abrir el día', () => R5.dia(P.Q, x)),
                ),
              ]),
        ];
      },
      {
        n: [
          FZ.nota(
            'Avisa 15 minutos antes de salir, en la página y en la notificación. En la página sigue visible hasta que empieza el plan. Usa la hora de este equipo. Los traslados son aproximados y no miran el tráfico. Los vuelos se ven en Día del vuelo.',
          ),
        ],
      },
    );
  },
};
