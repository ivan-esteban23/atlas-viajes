import { ACM7 } from '../animaciones/copiloto-8';
import { BVU } from './buscar-un-vuelo';
import { RIT } from './ritmo-de-tus-dias';
import { VHT } from './volver-al-hotel';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { AGE } from '../viaje/agenda';
import { R4 } from '../viaje/ayudas-ronda-4';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { BUS } from '../viaje/buscar-reservar';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RET } from '../viaje/hora-de-volver';
import { HRR } from '../viaje/horario-del-dia';
import { RUD } from '../viaje/ruta-del-dia';
import { TRS } from '../viaje/traslados';
import { mas1 } from '../viaje/utiles';

/* 4. Excursión por el día: vas lejos y vuelves a dormir al mismo lugar */
export const EXD = {
  k: 'r8-excursion',
  D: [30, 50, 80],
  V: [1200, 1260, 1320, 1380],
  /* la base es la zona donde pasas más días de esa estadía */
  base(x, q, Q) {
    const r = x.f ? VHT.noche(x.f) : null;
    if (r) {
      if (r.f === x.f) return null;
      const E = Q.filter((z) => z.c === x.c && z.f >= r.f && z.f < (r.f2 || mas1(r.f, 1)))
        .map((z) => ({ z, p: R8.pts(z, q)[0] }))
        .filter((e) => e.p);
      const n = (e) => E.filter((o) => RUD.km(o.p, e.p) <= 25).length,
        b = [...E].sort((a, c) => n(c) - n(a) || a.z.j - c.z.j)[0];
      return b && b.z !== x && n(b) > n(E.find((e) => e.z === x) || { p: {} }) ? { p: b.p, r } : null;
    }
    const i = Q.indexOf(x),
      bu = (s) => {
        for (let k = i + s; Q[k] && Q[k].c === x.c; k += s) {
          const p = R8.pts(Q[k], q)[0];
          if (p) return p;
        }
        return null;
      },
      a = bu(-1),
      b = bu(1);
    return a && b && RUD.km(a, b) <= 25 ? { p: a, r: null } : null;
  },
  de(x, q, Q, V = R5.lee(EXD.k)) {
    const L = R8.pts(x, q);
    if (!L.length) return null;
    const B = EXD.base(x, q, Q);
    if (!B) return null;
    const lim = R5.num(V.op.km, EXD.D, 50),
      km = Math.max(...L.map((p) => RUD.km(B.p, p)));
    if (km < lim) return null;
    const lejos = L.filter((p) => RUD.km(B.p, p) >= lim),
      pt = (p) => ({ c: x.c, n: p.city || p.n, lat: p.lat, lng: p.lng }),
      a = pt(B.p),
      b = pt(lejos[0]);
    let o = null;
    if (TRS.J) {
      const R = TRS.op(a, b),
        u = HER.lee('traslados').k[TRS.id(a, b)] || {};
      o = R.O.find((y) => y.k === u.m) || R.O.find((y) => y.k === R.de) || null;
    }
    const tr = (m, n) => (o && RUD.km(m, n) >= lim ? Math.round((o.ho * 60) / 5) * 5 : HRR.via(m, n)),
      ida = tr(B.p, L[0]),
      vue = tr(L[L.length - 1], B.p),
      c = RIT.carga(AGE.lista(x.c, q.D[x.c], x.j), x.c),
      H = R5.items(x, q),
      p1 = H.find((y) => y.p),
      pz = H.filter((y) => y.p).sort((m, n) => n.e - m.e)[0],
      tot = ida + c.m + vue,
      sal = p1 ? p1.s - tr(B.p, p1.p) : 480,
      lle = pz ? Math.max(pz.e + tr(pz.p, B.p), sal + tot) : sal + tot,
      tope = R5.num(V.op.v, EXD.V, 1320);
    return {
      x,
      B,
      L,
      lejos,
      km,
      o,
      a,
      b,
      ida,
      vue,
      vis: c.m,
      tot,
      sal,
      lle,
      fijo: !!p1,
      tope,
      tarde: lle > tope,
      key: R8.dk(x) + '|' + R8.hu([L.map((p) => p.id), H.map((y) => y.h)]),
    };
  },
  lista: (Q, q, V) =>
    R5.prox(Q)
      .map((x) => EXD.de(x, q, Q, V))
      .filter(Boolean),
  /* con el alojamiento anotado, la ida y la vuelta de una excursión no son un cambio de ciudad */
  X: null,
  cubre(t) {
    const X = EXD.X;
    if (!X || !X.Q || !X.q || !t.f || t.a.c !== t.b.c) return false;
    const i = X.Q.findIndex((x) => x.f === t.f && x.c === t.b.c);
    if (i < 0) return false;
    const de = (x) => {
        const o = x && EXD.de(x, X.q, X.Q);
        return o && o.B.r ? o : null;
      },
      h = de(X.Q[i]),
      a = de(X.Q[i - 1]),
      k = a && RUD.km(a.B.p, t.b);
    return !!h || (k != null && k <= 25);
  },
  aviso(X) {
    if (!X.Q || !X.q) return [];
    const n = R5.ahora(),
      V = R5.lee(EXD.k),
      hoy = FZ.hoy();
    for (const d of [0, 1]) {
      if (d && n < 16 * 60) continue;
      const x = X.Q.find((y) => y.f === mas1(hoy, d)),
        o = x && EXD.de(x, X.q, X.Q, V);
      if (!o || V.ok[o.key] || (!d && n >= Math.max(o.sal, 600))) continue;
      return R8.av(
        'e',
        '🏞️',
        d ? 'Mañana tienes una excursión por el día:' : 'Hoy tienes una excursión por el día:',
        R7.nom(o.lejos[0]),
        () => EXD.abre(),
        R8.no(EXD.k, o.key, 'Entendido'),
      );
    }
    return [];
  },
  abre() {
    return R8.abre(
      'Excursión por el día',
      'Los días en que vas lejos y vuelves a dormir al mismo lugar, con el tiempo de ida y vuelta.',
      EXD.k,
      (P, pin, pon) => {
        const V = R5.lee(EXD.k),
          L = EXD.lista(P.Q, P.q, V),
          cab = h(
            'div',
            { class: 'form' },
            FZ.campo(
              'Desde una distancia de',
              R5.sel(
                R7.num(EXD.D, (n) => n + ' km'),
                R5.num(V.op.km, EXD.D, 50),
                (v) => R7.aj(EXD.k, 'km', v, pin),
              ),
            ),
            FZ.campo(
              'Quiero volver antes de las',
              R5.sel(R7.num(EXD.V, MNO.hm as any), R5.num(V.op.v, EXD.V, 1320), (v) => R7.aj(EXD.k, 'v', v, pin)),
            ),
          );
        if (!L.length)
          return [
            cab,
            R5.vacio(
              '🏞️',
              'No hay excursiones por delante',
              'Aparecen cuando un día vas lejos y esa noche duermes en el mismo alojamiento, o vuelves a la misma zona al día siguiente.',
            ),
          ];
        pon(L[0].x.c, L[0].x.f);
        const nuevo = ACM7.nuevo('e', L.map((o) => o.key + o.tope).join());
        return [
          cab,
          ...L.slice(0, 20).flatMap((o) => {
            const ok = !!V.ok[o.key],
              pt = h('span', null, h('i')),
              g = (p) => (p.city ? R6.ciu(p.city, p.mio, o.x.c) : R7.nom(p)),
              K = o.o && TRS.K[o.o.k],
              aire = o.o && /^(avion|barco)$/.test(o.o.k),
              pr = (u) => R6.clp(Math.max(1000, R6.mil(u * 2)));
            if (nuevo) ACM7.ida(pt);
            return [
              R5.cab(o.x),
              h(
                'div',
                { class: 'r5c' + (ok ? ' apagada' : '') },
                h(
                  'div',
                  { class: 'r7tra' },
                  HER.nt('b', g(o.B.p)),
                  h('div', { class: 'r7via r8ida', 'aria-hidden': 'true' }, pt),
                  HER.nt('b', g(o.lejos[0])),
                ),
                h(
                  'div',
                  { class: 'r7tag' },
                  ok
                    ? R5.et('Entendido', 'bien')
                    : o.tarde
                      ? R5.et('Volverías tarde', 'ojo')
                      : R5.et('Cabe en el día', 'bien'),
                ),
                o.B.r ? R5.lin('Duermes en:', o.B.r.t) : null,
                R5.lin('Distancia en línea recta:', RUD.fkm(o.km)),
                K
                  ? h(
                      'div',
                      { class: 'r5l' },
                      h('span', null, 'Cómo ir:'),
                      h(
                        'b',
                        null,
                        o.o.si ? (o.o.k === 'tren' ? 'Tren, si hay línea' : 'Barco, si hay servicio') : K[0],
                      ),
                    )
                  : null,
                R5.lin('Ida:', R5.du(o.ida)),
                R5.lin('Visitas:', R5.du(o.vis)),
                R5.lin('Vuelta:', R5.du(o.vue)),
                R5.lin(
                  o.fijo ? 'Sal a las' : 'Si sales a las',
                  o.sal < 0 ? h('b', null, 'Es la noche anterior') : MNO.hm(o.sal),
                ),
                R5.lin('Volverías cerca de las', MNO.hm(o.lle)),
                o.lle >= 1440 ? R5.lin('Sería pasada la medianoche.') : null,
                o.o
                  ? R5.lin(
                      o.o.v
                        ? 'Costo estimado por auto, ida y vuelta, sin arriendo:'
                        : 'Costo estimado por persona, ida y vuelta:',
                      pr(o.o.u[0]) + ' – ' + pr(o.o.u[1]),
                    )
                  : null,
                h(
                  'div',
                  { class: 'r5par' },
                  ...o.L.map((p) => h('div', { style: 'flex-wrap:wrap' }, R5.lug(p, 'span'), R8.lugar(p))),
                ),
                h(
                  'div',
                  { class: 'links' },
                  aire
                    ? R4.mapa(o.lejos[0].q || o.lejos[0].n)
                    : BUS.ir(
                        'Abrir ruta en Google Maps',
                        RUD.url([o.B.p, o.lejos[0]], o.o && o.o.k === 'auto' ? 'driving' : 'transit'),
                        ' ghost',
                      ),
                  o.o && o.o.k === 'avion'
                    ? HER.btn(
                        'Skyscanner y LATAM',
                        () => BVU.abre({ a: o.a, b: o.b, f: o.x.f || undefined }),
                        'ghost sm',
                      )
                    : null,
                  HER.btn('Hora de volver', () => RET.abre(), 'ghost sm'),
                  HER.btn('Abrir este día', () => R5.dia(P.Q, o.x), 'ghost sm'),
                  R7.calla(EXD.k, o.key, ok, pin, 'Entendido'),
                ),
              ),
            ];
          }),
        ];
      },
      {
        pre: () => Promise.all([TRS.lee().catch(() => {}), MNO.lee().catch(() => {})]),
        n: [
          R6.fuente(
            'estimaciones por distancia de la sección Traslados del Atlas, revisadas el 29 de diciembre de 2026. No son precios en venta.',
          ),
          R7.cambio(),
          FZ.nota(
            'Como las reservas no guardan ubicación, la base se deduce de los lugares de los otros días de esa estadía. Sin hora anotada se supone una salida a las 8:00. Revisa el horario real del último regreso. Avisa desde las 16:00 del día anterior y esa mañana.',
          ),
        ],
      },
    );
  },
};
