import { ACM6 } from '../animaciones/copiloto-7';
import { BVU } from './buscar-un-vuelo';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { R4 } from '../viaje/ayudas-ronda-4';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { BUS } from '../viaje/buscar-reservar';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LUG } from '../viaje/lugares-propios';
import { RUD } from '../viaje/ruta-del-dia';
import { TRS } from '../viaje/traslados';
import { mas1 } from '../viaje/utiles';

/* 5. Próximo traslado */
export const PTR = {
  k: 'r7-traslado',
  T: null,
  s: '',
  firma: (q) => JSON.stringify([PLAN.ini, PLAN.it, PLAN.days, PLAN.pers, q.C, q.C.map(favsOf), LUG.n]),
  async carga(q) {
    const s = PTR.firma(q);
    if (PTR.T && PTR.s === s) return PTR.T;
    await Promise.all([TRS.lee(), MNO.lee().catch(() => {})]);
    const T = (await TRS.tramos(q)).filter((t) => !t.a.casa && !t.b.casa);
    T.forEach((t) => ((t as any).R = TRS.op(t.a, t.b)));
    PTR.T = T;
    PTR.s = s;
    return T;
  },
  de(t) {
    const x = HER.lee('traslados').k[t.k] || {},
      o = t.R.O.find((y) => y.k === x.m) || t.R.O.find((y) => y.k === t.R.de) || null,
      R = t.f ? HER.lee('reservas').L : [],
      r =
        R.find((r) => /^(vuelo|tren)$/.test(r.k) && r.f === t.f) ||
        R.find((r) => r.k === 'auto' && r.f <= t.f && t.f <= (r.f2 || r.f)) ||
        (o && o.k === 'avion' ? R.find((r) => r.k === 'vuelo' && Math.abs(FZ.entre(r.f, t.f)) === 1) : null) ||
        null;
    return { ...t, o, u: x.u, r, key: (t.k + '|' + t.f).slice(-190) };
  },
  pide: (t, V) => !t.r && !V.ok[t.key] && (t.R.d >= 80 || t.a.c !== t.b.c),
  ruta: (t) => IDM.t(t.a.n) + ' → ' + IDM.t(t.b.n),
  aviso(X) {
    if (!X.Q || !X.q || !PTR.T || PTR.s !== PTR.firma(X.q)) return [];
    const hoy = FZ.hoy(),
      V = R5.lee(PTR.k);
    if (V.ok[hoy]) return [];
    const t = PTR.T.filter((t) => (t.f === hoy && R5.ahora() < 18 * 60) || t.f === mas1(hoy, 1))
      .map(PTR.de)
      .find((t) => PTR.pide(t, V));
    if (!t) return [];
    return R7.av(
      't',
      '🧳',
      t.f === hoy
        ? 'Hoy cambias de ciudad y no hay traslado anotado:'
        : 'Mañana cambias de ciudad y no hay traslado anotado:',
      PTR.ruta(t),
      () => PTR.abre(),
      { b: ['Hoy no avisar', () => R7.marca(PTR.k, hoy, 1, null, 'Aviso silenciado')] },
    );
  },
  precio(t) {
    if (t.u) return R7.$(t.u.k);
    const r = (u) => R6.clp(Math.max(1000, R6.mil(u)));
    return r(t.o.u[0]) + ' – ' + r(t.o.u[1]);
  },
  abre() {
    let T = [];
    return R7.abre(
      'Próximo traslado',
      'El siguiente cambio de ciudad de tu viaje, cómo hacerlo y si ya lo tienes reservado.',
      PTR.k,
      (P, pin, pon) => {
        const V = R5.lee(PTR.k),
          hoy = FZ.hoy(),
          L = T.filter((t) => !t.f || t.f >= hoy).map(PTR.de),
          ir = HER.btn('Abrir traslados', () => R5.ir('traslados'), 'ghost sm');
        if (!L.length)
          return [
            R5.vacio(
              '🧳',
              T.length ? 'No quedan traslados' : 'Tu plan tiene una sola parada',
              T.length
                ? 'Ya pasaron todos los cambios de ciudad de este viaje.'
                : 'Pon lugares de otra ciudad en tus días y aparecerá el traslado.',
              ir,
            ),
          ];
        pon(L[0].b.c, L[0].f);
        const t = L[0],
          o = t.o,
          ok = !!V.ok[t.key],
          K = o ? TRS.K[o.k] : ['', '🧭'],
          v = h('span', null, HER.nt('i', K[1]));
        if (ACM6.nuevo('t', t.key)) ACM6.viaja(v);
        const es = (p) =>
          encodeURIComponent(
            (p.n.replace(/\s*\(.*?\)|\s*\/.*$/g, '') + (IDM.es[p.c] && p.c !== 'XI' ? ' ' + IDM.es[p.c] : '')).replace(
              /[\s,]+/g,
              '-',
            ),
          );
        return [
          t.f ? R5.cab({ c: t.b.c, f: t.f }) : null,
          h(
            'div',
            { class: 'r5c' },
            h(
              'div',
              { class: 'r7tra' },
              h('b', null, t.a.n),
              h('div', { class: 'r7via', 'aria-hidden': 'true' }, v),
              h('b', null, t.b.n),
            ),
            h(
              'div',
              { class: 'r7tag' },
              t.r ? R5.et('Con reserva', 'bien') : ok ? R5.et('Resuelto', 'bien') : R5.et('Sin reserva anotada', 'ojo'),
            ),
            t.r ? R5.lin('Reserva:', t.r.t + (t.r.h ? ' · ' + t.r.h : '')) : null,
            R5.lin('Distancia en línea recta:', RUD.fkm(t.R.d)),
            o
              ? h(
                  'div',
                  { class: 'r5l' },
                  h('span', null, 'Cómo ir:'),
                  h('b', null, o.si ? (o.k === 'tren' ? 'Tren, si hay línea' : 'Barco, si hay servicio') : K[0]),
                )
              : h('p', { class: 'm' }, 'No encontramos una forma directa. Revisa las opciones en Rome2Rio.'),
            o ? R5.lin('Tiempo estimado:', TRS.horas(o.h)) : null,
            o
              ? R5.lin(
                  t.u
                    ? 'Precio anotado por persona:'
                    : o.v
                      ? 'Costo estimado por auto, sin arriendo:'
                      : 'Costo estimado por persona:',
                  PTR.precio(t),
                )
              : null,
            h(
              'div',
              { class: 'links' },
              t.r
                ? HER.btn('Abrir reservas', () => R5.ir('reservas'), 'sm')
                : HER.btn(
                    'Anotar reserva',
                    () =>
                      R7.anota({
                        k: o ? { avion: 'vuelo', tren: 'tren', bus: 'tren', auto: 'auto' }[o.k] || 'otro' : 'tren',
                        t: PTR.ruta(t).slice(0, 80),
                        f: t.f || hoy,
                        c: t.b.c,
                      }),
                    'sm',
                  ),
              o && /^(avion|barco)$/.test(o.k)
                ? R4.mapa(BUS.lug(t.b))
                : BUS.ir(
                    'Abrir ruta en Google Maps',
                    RUD.url([t.a, t.b], o && o.k === 'auto' ? 'driving' : 'transit'),
                    ' ghost',
                  ),
              o && o.k === 'avion'
                ? HER.btn('Skyscanner y LATAM', () => BVU.abre({ a: t.a, b: t.b, f: t.f }), 'ghost sm')
                : BUS.ir('Rome2Rio', 'https://www.rome2rio.com/map/' + es(t.a) + '/' + es(t.b), ' ghost'),
              t.r ? null : R7.calla(PTR.k, t.key, ok, pin, 'Ya lo tengo resuelto'),
            ),
          ),
          L.length > 1 ? R7.tit('Después') : null,
          L.length > 1
            ? h(
                'div',
                { class: 'fzl' },
                ...L.slice(1, 8).map((z) =>
                  h(
                    'div',
                    { class: 'fzi' },
                    HER.nt('i', z.o ? TRS.K[z.o.k][1] : '🧭'),
                    h(
                      'div',
                      null,
                      HER.nt('b', PTR.ruta(z)),
                      h(
                        'small',
                        null,
                        HER.nt('span', (z.f ? FZ.corta(z.f) + ' · ' : '') + (z.o ? TRS.horas(z.o.h) + ' · ' : '')),
                        h('span', null, z.r || V.ok[z.key] ? 'Resuelto' : 'Sin reserva anotada'),
                      ),
                      h(
                        'a',
                        {
                          class: 'lnk',
                          href:
                            z.o && /^(avion|barco)$/.test(z.o.k)
                              ? maps(BUS.lug(z.b))
                              : RUD.url([z.a, z.b], z.o && z.o.k === 'auto' ? 'driving' : 'transit'),
                          target: '_blank',
                          rel: 'noopener',
                        },
                        'Abrir en Google Maps',
                      ),
                    ),
                  ),
                ),
              )
            : null,
          h('div', { class: 'links' }, ir),
        ];
      },
      {
        pre: async (P) => {
          T = await PTR.carga(P.q);
        },
        n: [
          R6.fuente(
            'estimaciones por distancia de la sección Traslados del Atlas, revisadas el 29 de diciembre de 2026. No son precios en venta.',
          ),
          R7.cambio(),
          FZ.nota(
            'Cuenta como resuelto un vuelo, tren o bus reservado ese día, o un auto arrendado en esas fechas. Avisa el día anterior y el mismo día hasta las 18:00 por tramos de 80 km o más, o entre países.',
          ),
        ],
      },
    );
  },
};
