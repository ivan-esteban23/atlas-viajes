import { ACM4 } from '../animaciones/copiloto-5';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { VLO } from '../viaje/dia-del-vuelo';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';

/* 4. Voy atrasado */
export const ATR = {
  k: 'r5-atraso',
  M: [15, 30, 45, 60, 90, 120],
  /* corre lo propio desde el primero elegido; las reservas quedan fijas */
  plan(x, q, desde, m) {
    const L = R5.items(x, q).filter((y) => !y.he),
      F = L.filter((y) => y.r);
    return L.filter((y) => !y.r && y.s >= desde).map((y) => {
      const n = y.s + m,
        lim = (f) => (f.r.k === 'vuelo' ? ((d) => f.s - VLO.ant(d) - d.g)(VLO.dato(f.r.id)) : f.s),
        ch = F.find((f) => n + (y.e - y.s) > lim(f) && n < f.e);
      return { y, n, ch, fuera: n >= 1440 };
    });
  },
  tarde(x, q) {
    const n = R5.ahora(),
      L = R5.items(x, q).filter((y) => !y.he && !y.r),
      y = L.find((y) => n - y.s >= 20 && n - y.s <= 120);
    return y ? { y, ok: y.id + '|' + x.f + '|' + y.h, m: ATR.M.find((m) => m >= n - y.s) || 120 } : null;
  },
  aviso(X) {
    if (!X.x || !X.q || !R5.usa(X.Q)) return [];
    const t = ATR.tarde(X.x, X.q);
    if (!t || R5.lee(ATR.k).ok[t.ok]) return [];
    return R5.av('a', '🏃', '¿Vas atrasado? Todavía no marcas', R5.txt(t.y) + ' · ' + t.y.h, () => ATR.abre(), {
      b: ['Voy bien', () => R5.marca(ATR.k, t.ok, 1)],
    });
  },
  abre() {
    let m = null,
      de = null;
    return R5.abre(
      'Voy atrasado',
      'Corre de una vez las horas que te quedan hoy. Las reservas no se mueven y te aviso si alguna queda en riesgo.',
      ATR.k,
      (P, pin) => {
        const x = P.x;
        if (!x)
          return [
            R5.vacio('🧳', 'Sirve durante el viaje', 'Cuando estés de viaje, aquí podrás correr las horas del día.'),
          ];
        const L = R5.items(x, P.q).filter((y) => !y.he && !y.r);
        if (!L.length)
          return [
            R5.vacio(
              '😌',
              'No quedan horas por correr hoy',
              'Solo se mueven lugares y actividades tuyas con hora y sin marcar.',
              HER.btn('Abrir el día', () => R5.dia(P.Q, x), 'ghost'),
            ),
          ];
        const t = ATR.tarde(x, P.q),
          n = R5.ahora();
        if (m == null) m = t ? t.m : 30;
        if (de == null || !L.some((y) => y.s === de)) de = (t ? t.y : L.find((y) => y.s >= n) || L[0]).s;
        const R = ATR.plan(x, P.q, de, m),
          U = [...new Map(L.map((y) => [y.s, y])).values()];
        return [
          FZ.campo(
            'Desde',
            R5.sel(
              U.map((y) => [(y as any).s, (y as any).h + ' · ' + R5.txt(y)]),
              de,
              (v) => {
                de = v;
                pin();
              },
            ),
          ),
          h(
            'div',
            { class: 'r5chips', role: 'group', 'aria-label': 'Cuánto correr' },
            ...ATR.M.map((v) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'aria-pressed': v === m,
                  'data-nt': true,
                  on: {
                    click: () => {
                      m = v;
                      pin();
                    },
                  },
                },
                '+' + R5.du(v),
              ),
            ),
          ),
          ...R.map((r) => {
            const e = h('strong', { class: 'r5t', 'data-nt': true }, r.fuera ? '—' : MNO.hm(r.n));
            ACM4.rueda(e, 'a' + r.y.id, r.n);
            return h(
              'div',
              { class: 'r5c' },
              h('div', { class: 'r5h' }, R5.nom(r.y), e),
              R5.lin('Antes:', r.y.h),
              r.fuera
                ? h('div', null, R5.et('Pasa de medianoche: queda sin hora', 'ojo'))
                : r.ch
                  ? R5.lin('Puede chocar con', HER.nt('b', r.ch.r.t + ' · ' + r.ch.h))
                  : null,
              r.y.p ? h('div', { class: 'links' }, R5.mapa(r.y, x.c)) : null,
            );
          }),
          h(
            'div',
            { class: 'links' },
            HER.btn('Correr estas horas', () => {
              de = null;
              R5.cambia(
                x.c,
                P.q.D[x.c],
                (W) => R.forEach((r) => R5.hora(W, x.c, r.y, r.fuera ? null : r.n)),
                'Horas corridas',
                pin,
              );
            }),
          ),
        ];
      },
      {
        f: 1,
        n: [
          FZ.nota(
            'El aviso sale entre 20 minutos y 2 horas después de la hora de un plan sin marcar, solo si usas las marcas de hecho en Hoy.',
          ),
        ],
      },
    );
  },
};
