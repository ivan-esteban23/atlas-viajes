import { ACM4 } from '../animaciones/copiloto-5';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { R5 } from '../viaje/ayudas-ronda-5';
import { VLO } from '../viaje/dia-del-vuelo';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';

/* 2. Horarios que chocan */
export const CHO = {
  k: 'r5-choques',
  /* la hora libre más cercana que no crea otro choque */
  /* cabe con su visita completa y el traslado desde y hacia los vecinos */
  cabe(L, y, m) {
    const du = y.e - y.s,
      O = L.filter((z) => z.id !== y.id);
    return (
      O.every((z) => (z.s <= m ? z.e + (R5.via(z, y) || 0) <= m : m + du + (R5.via(y, z) || 0) <= z.s)) &&
      !CHO.de(
        null,
        null,
        O.concat({ ...y, s: m, e: m + du, h: MNO.hm(m) }).sort((a, b) => a.s - b.s),
      ).some((z) => z.a.id === y.id || z.b.id === y.id)
    );
  },
  sug(x, q, c, mov) {
    const L = R5.items(x, q).filter((y) => !y.he),
      base = mov === c.b ? Math.ceil(c.b.s / 15) * 15 : Math.floor(c.a.s / 15) * 15,
      d = mov === c.b ? 15 : -15;
    for (let i = 1; i <= 24; i++) {
      const m = base + d * i;
      if (
        m < 0 ||
        m >= 1440 ||
        (d < 0 && m < 7 * 60) ||
        (d > 0 && m > 23 * 60) ||
        (x.f === FZ.hoy() && m <= R5.ahora())
      )
        break;
      if (CHO.cabe(L, mov, m)) return m;
    }
    return -1;
  },
  de(x, q, L0?) {
    const L = L0 || R5.items(x, q).filter((y) => !y.he),
      o = [],
      p = (a, b, t, v) => o.push({ a, b, t, v, key: (x ? x.c : '') + '|' + a.id + '|' + a.h + '|' + b.id + '|' + b.h });
    L.forEach((b, i) => {
      const a = L[i - 1];
      if (b.r && b.r.k === 'vuelo') {
        const d = VLO.dato(b.r.id),
          s = b.s - VLO.ant(d) - d.g;
        L.forEach((y) => {
          if (y !== b && !(y.r && y.r.k === 'vuelo') && y.s >= s && y.s <= b.s) p(y, b, 'v', s);
        });
        return;
      }
      if (!a || (a.r && a.r.k === 'vuelo')) return;
      const g = b.s - a.s,
        v = R5.via(a, b);
      if (g < 30) p(a, b, 'j', g);
      else if (v != null && v > g) p(a, b, 't', v);
      else if (a.p && b.p && g < a.e - a.s && g < 60) p(a, b, 'c', a.e - a.s);
    });
    return o;
  },
  aviso(X) {
    if (!X.q || !X.Q) return [];
    const V = R5.lee(CHO.k),
      n = R5.ahora();
    for (const [d, t] of [
      [0, 'Hoy chocan dos planes:'],
      [1, 'Mañana chocan dos planes:'],
    ]) {
      if (d && n < 17 * 60) continue;
      const x = X.Q.find((y) => y.f === mas1(FZ.hoy(), d));
      if (!x) continue;
      const c = CHO.de(x, X.q).find((c) => !V.ok[c.key] && (d || c.b.s > n));
      if (c) return R5.av('c' + d, '⚠️', t, c.a.h + ' / ' + c.b.h, () => CHO.abre());
    }
    return [];
  },
  abre: () =>
    R5.abre(
      'Horarios que chocan',
      'Busca en tus días planes demasiado juntos, traslados que no caben y planes que caen cuando ya deberías ir al aeropuerto.',
      CHO.k,
      (P, pin) => {
        const V = R5.lee(CHO.k),
          o = [];
        R5.prox(P.Q).forEach((x) => {
          const L = CHO.de(x, P.q).filter((c) => x.f !== FZ.hoy() || c.b.s > R5.ahora());
          if (!L.length) return;
          o.push(R5.cab(x));
          L.forEach((c) => {
            const ok = !!V.ok[c.key],
              par = h('div', { class: 'r5par' }, ...[c.a, c.b].map((y) => h('div', null, HER.nt('b', y.h), R5.nom(y))));
            if (!ok) ACM4.choca(par, c.key);
            const mov = [c.b, c.a].find((y) => !y.r),
              sug = mov ? CHO.sug(x, P.q, c, mov) : -1;
            o.push(
              h(
                'div',
                { class: 'r5c' + (ok ? ' apagada' : '') },
                h(
                  'div',
                  null,
                  ok
                    ? R5.et('Está bien así', 'bien')
                    : R5.et(
                        {
                          j: 'Demasiado juntos',
                          t: 'No alcanza el traslado',
                          v: 'Choca con la ida al aeropuerto',
                          c: 'Poco tiempo para la visita',
                        }[c.t],
                        'ojo',
                      ),
                ),
                par,
                c.t === 'v'
                  ? R5.lin('Salida hacia el aeropuerto:', MNO.hm(c.v))
                  : c.t === 't'
                    ? R5.lin('Traslado estimado:', R5.du(c.v))
                    : c.t === 'c'
                      ? R5.lin('Visita habitual:', R5.du(c.v))
                      : R5.lin('Tiempo entre ambos:', R5.du(c.v)),
                mov && !ok && sug >= 0 && sug < 1440
                  ? R5.lin('Hora sugerida:', R5.txt(mov) + ' · ' + MNO.hm(sug))
                  : null,
                h(
                  'div',
                  { class: 'links' },
                  mov && !ok && sug >= 0 && sug < 1440
                    ? HER.btn('Usar la hora sugerida', () => R5.pon(x, P.q, mov, sug, pin), 'sm')
                    : null,
                  HER.btn('Abrir el día', () => R5.dia(P.Q, x), 'ghost sm'),
                  R5.mapa(c.a, x.c),
                  R5.calla(CHO.k, c.key, ok, pin),
                ),
              ),
            );
          });
        });
        return o.length
          ? o
          : [
              R5.vacio(
                '✅',
                'No hay horarios que choquen',
                'Solo se revisan los planes y reservas que tienen hora.',
                HER.btn('Abrir el plan', () => R5.ir('plan'), 'ghost'),
              ),
            ];
      },
      {
        n: [
          FZ.nota(
            'Avisa en la página el mismo día y, desde las 17:00, por el día siguiente. La notificación llega solo a las 17:00 del día anterior. Marca planes con menos de 30 minutos entre sí, visitas seguidas con menos de una hora y menos de lo habitual, y traslados estimados que no caben. Las reservas no se mueven desde aquí. Solo se sugiere una hora cercana que no choque con otro plan.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarCHO() {
  R5.hora = (V, c, y, m) => {
    const t = m == null ? '' : MNO.hm(m);
    if (y.p) {
      if (t) V.hr[c][y.p.id] = t;
      else delete V.hr[c][y.p.id];
    } else {
      const a = V.act.find((a) => a.id === y.a.id);
      if (a) a.h = t;
    }
  };
  R5.pon = (x, q, y, m, pin) =>
    R5.cambia(
      x.c,
      q.D[x.c],
      (V, a) => {
        R5.hora(V, x.c, y, m);
        const L = a[x.j],
          H = V.hr[x.c],
          K = L.map((id, i) => (H[id] ? i : -1)).filter((i) => i >= 0),
          S_ = K.map((i) => L[i]).sort((u, w) => (H[u] < H[w] ? -1 : H[u] > H[w] ? 1 : 0));
        K.forEach((i, z) => (L[i] = S_[z]));
      },
      'Hora cambiada',
      pin,
    );
}
