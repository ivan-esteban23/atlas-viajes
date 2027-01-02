import { ABO } from '../funciones/archivador-de-boletas';
import { CRU } from '../funciones/compras-en-tu-ruta';
import { CSA } from '../funciones/cuentas-de-la-casa';
import { CUO } from '../funciones/cuotas-del-viaje';
import { FIM } from '../funciones/fechas-importantes';
import { LQV } from '../funciones/lo-que-viene';
import { SUS } from '../funciones/suscripciones-y-pruebas-gratis';
import { VCR } from '../funciones/vales-y-creditos-por-vencer';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R7 } from './ayudas-ronda-7';
import { R8 } from './ayudas-ronda-8';
import { R9 } from './ayudas-ronda-9';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { mas1 } from './utiles';

/* Avisos de la ronda: uno agrupado para lo de la persona y uno por función del viaje */
export const R9A = {
  N: {
    fec: ['fecha importante', 'fechas importantes'],
    sus: ['renovación', 'renovaciones'],
    pru: ['prueba gratis por terminar', 'pruebas gratis por terminar'],
    lim: ['plazo para cancelar', 'plazos para cancelar'],
    cas: ['cuenta de la casa', 'cuentas de la casa'],
    cuo: ['cuota del viaje', 'cuotas del viaje'],
    val: ['vale por vencer', 'vales por vencer'],
    bol: ['boleta con plazo', 'boletas con plazo'],
  },
  key: (e, x?) => 's' + R8.hu([e.g, e.g2 || '', e.id, e.f, e.p ? e.p.m + e.p.cur : '', e.v || '', x || '']),
  casos(T) {
    const hoy = FZ.hoy(),
      sem = mas1(hoy, 7),
      o = [],
      add = (e, x?) => o.push({ ...e, key: R9A.key(e, x) });
    FIM.ev(hoy, mas1(hoy, 90)).forEach((e) => {
      if (e.f <= mas1(hoy, e.an)) add(e);
    });
    [...SUS.ev(hoy, sem), ...CSA.ev(mas1(hoy, -7), sem), ...CUO.ev(hoy, sem)]
      .filter((e) => !e.calla)
      .forEach((e) => add(e));
    R9.lee(VCR.k)
      .L.filter((x) => !x.us)
      .forEach((x) => {
        const n = FZ.entre(hoy, x.f),
          s = VCR.esc(n),
          an = VCR.antes(x, T) && FZ.entre(hoy, T.a) <= 90;
        if (n >= 0 && (s || an)) add(VCR.uno(x), s + (an ? '|' + T.a : ''));
      });
    ABO.ev(mas1(hoy, 3), sem).forEach((e) => add(e));
    return o;
  },
  texto(L) {
    const C = {};
    L.forEach((e) => {
      const k = e.g2 || e.g;
      C[k] = (C[k] || 0) + 1;
    });
    const P = Object.keys(R9A.N)
      .filter((k) => C[k])
      .map((k) => C[k] + ' ' + IDM.t(R9A.N[k][C[k] === 1 ? 0 : 1]));
    return P.length < 2
      ? P[0]
      : P.slice(0, -1).join(', ') + ' ' + (IDM.l === 'en' ? 'and' : 'y') + ' ' + P[P.length - 1];
  },
  av(k, i, t, d, go, ids) {
    return [
      {
        k: 'r9' + k,
        i,
        u: 0,
        n: [h('span', null, t), HER.nt('b', ' ' + d)],
        b: ['Callar', () => R9.marca(ids, 1)],
        go,
      },
    ];
  },
  aviso(X) {
    const sil = R9.lee('r9-avisos').ok,
      L = R9A.casos(R9.viaje(X.Q)).filter((e) => !sil[e.key]);
    if (!L.length) return [];
    const hoy = FZ.hoy(),
      sem = mas1(hoy, 7);
    return R9A.av(
      's',
      '🗓️',
      L.every((e) => e.f <= sem) ? 'Esta semana:' : 'Próximamente:',
      R9A.texto(L),
      () => LQV.abre(),
      L.map((e) => e.key),
    );
  },
  uno(k, i, t, L, go) {
    const sil = R9.lee('r9-avisos').ok,
      A = L.filter((e) => !sil[e.id]);
    return A.length
      ? R9A.av(
          k,
          i,
          t,
          R7.mas(A, (e) => e.t),
          go,
          A.map((e) => e.id),
        )
      : [];
  },
  boton(c, pin) {
    if (!c) return null;
    const sil = R9.lee('r9-avisos').ok,
      ids = c.L.map((e) => e.id);
    return R9.acc(
      R9.calla(
        ids,
        ids.every((i) => sil[i]),
        pin,
      ),
    );
  },
  /* notificaciones: una por cada cosa con fecha */
  agenda(a, b, T) {
    const d0 = mas1(HER.iso(new Date(a)), -1),
      d1 = mas1(HER.iso(new Date(b)), 1),
      sil = R9.lee('r9-avisos').ok,
      o = [],
      ya = new Set(),
      p = (e, f, hr?, n?, x?) => {
        const t = FZ.mom(f, hr || '09:00'),
          k = 'r9' + e.g + (e.g2 || '') + e.id + (x || '') + '|' + t;
        if (t < a || t > b || ya.has(k) || sil[R9A.key(e)]) return;
        ya.add(k);
        o.push({ g: e.nt ? e.nt[0] : 'pla', k, t, i: e.i, n: n || e.nt[1], x: e.t, f: e.nt ? e.nt[2] : 'r9vcr', s: 0 });
      };
    FIM.ev(d0, mas1(d1, 90)).forEach((e) => {
      p(e, e.f, e.h);
      if (e.an) p(e, mas1(e.f, -e.an), '09:00', 'Se acerca una fecha importante:', 'a');
    });
    [...SUS.ev(d0, mas1(d1, 3)), ...CSA.ev(d0, d1), ...CUO.ev(d0, d1), ...CRU.ev(d0, d1, T)]
      .filter((e) => !e.calla)
      .forEach((e) => {
        p(e, e.f);
        if (e.an) p(e, mas1(e.f, -e.an), '09:00', 'Pronto termina una prueba gratis:', 'a');
      });
    VCR.ev(d0, mas1(d1, 60)).forEach((e) => {
      [...VCR.A, 0].forEach((n) => {
        if (!sil[R9A.key(e, String(VCR.esc(n)))]) p(e, mas1(e.f, -n), '09:00', 'Vence pronto un vale o crédito:', n);
      });
    });
    ABO.ev(d0, mas1(d1, 7)).forEach((e) =>
      p({ ...e, nt: ['pla', 'Una boleta tiene un plazo por vencer:', 'r9abo'] }, mas1(e.f, -7)),
    );
    return o;
  },
};
