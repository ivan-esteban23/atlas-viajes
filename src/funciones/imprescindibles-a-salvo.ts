import { ACM8 } from '../animaciones/copiloto-9';
import { CRU } from './compras-en-tu-ruta';
import { CHO } from './horarios-que-chocan';
import { LEQ } from './lugar-en-el-dia-equivocado';
import { RIT } from './ritmo-de-tus-dias';
import { TBI } from './tablero-de-ideas';
import { nLoad } from '../nucleo/datos-pais';
import { h, sv } from '../nucleo/dom';
import { favsOf } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from '../viaje/agenda';
import { R9A } from '../viaje/avisos-ronda-9';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { R9 } from '../viaje/ayudas-ronda-9';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { RSV } from '../viaje/reservas';
import { RUD } from '../viaje/ruta-del-dia';
import { mas1 } from '../viaje/utiles';

/* 10. Imprescindibles a salvo */
export const IMS = {
  k: 'r9-imprescindibles',
  M: { sin: 'No tiene día', ult: 'Quedó en el último día en esta ciudad', car: 'Está en un día muy cargado' },
  sano: (x) => {
    const v = R9.id(x.v),
      c = R9.pa(x.c),
      r = R9.ref(x.r),
      s = R9.tx(x.s, 120);
    return v && c && r && s ? { v, c, r, s } : null;
  },
  /* ¿choca con una reserva? Con hora, si se cruza con ella; sin hora, si no queda un rato libre suficiente */
  choca(e, p, hr) {
    const du = HRR.dura(e.x.c, p);
    if (e.R.some((r) => !r.h && r.k === 'vuelo')) return true;
    if (!e.O.length) return false;
    if (hr) {
      const s = HRR.min(hr);
      return e.O.some((o) => s < o.z && s + du > o.ia);
    }
    let t = 540;
    for (const o of e.O) {
      if (Math.min(o.ia, 1260) - t >= du) return false;
      t = Math.max(t, o.z);
    }
    return 1260 - t < du;
  },
  de(q, Q) {
    const hoy = FZ.hoy(),
      H = HER.lee('hechos'),
      B = TBI.lee(),
      lim = R5.num(R5.lee(RIT.k).op.t, RIT.T, 480),
      A = R9.mios(IMS.k),
      o = [];
    let LQ = [];
    try {
      LQ = LEQ.lista(q, Q);
    } catch (e) {}
    const D = CRU.dias(q, Q).map((e) => {
      const R = e.x.f ? RSV.dia(e.x.f).filter((r) => r.k !== 'hotel' && r.f === e.x.f) : [],
        A_ = AGE.lista(e.x.c, q.D[e.x.c], e.x.j),
        O = R5.items(e.x, q)
          .filter((y) => y.r)
          .map(R8.ocupa)
          .sort((a, b) => a.ia - b.ia);
      return {
        ...e,
        A: A_,
        R,
        O,
        m: e.m + R.reduce((a, r) => a + (r.k === 'vuelo' ? 300 : r.k === 'tour' ? 120 : 60), 0),
      };
    });
    q.C.forEach((c) => {
      const d = q.D[c],
        I = IT.dias(c, d),
        C = D.filter((e) => e.x.c === c),
        F = favsOf(c);
      Object.entries(B[c] || {}).forEach(([id, pr]) => {
        if (pr !== 'imp' || !F.includes(id) || H[c + '|' + id]) return;
        const p = d.places.find((p) => p.id === id);
        if (!p) return;
        const j = I.findIndex((L) => L.includes(id)),
          e = j >= 0 ? C[j] : null;
        if (e && e.x.f && e.x.f < hoy) return;
        const misma = (z) => (p.city ? CRU.en(z, p.city) : R8.cerca(p, z.L) != null && R8.cerca(p, z.L) <= 40),
          Z = C.filter(misma),
          ult = (z) => Z.length > 1 && Z[Z.length - 1] === z,
          y = { p, id: c + '|' + id, h: e ? AGE.hora(c, id) : '' },
          m = !e ? 'sin' : e.m > lim ? 'car' : ult(e) ? 'ult' : '',
          s = (e ? R8.dk(e.x) : 'sin') + '|' + m,
          ok = A.find((a) => a.c === c && a.r === id && a.s === s),
          lq = e && LQ.find((l) => l.x === e.x && l.p.id === id);
        let w = null;
        if (m) {
          const ref = e ? e.x.j : Z.length ? Z[0].x.j : 0;
          const K = C.filter(
            (z) =>
              z !== e &&
              (!z.x.f || z.x.f > hoy || (z.x.f === hoy && R5.ahora() < 12 * 60)) &&
              (!e || Math.abs(z.x.j - ref) <= 3),
          ).map((z) => {
            const k = R8.cerca(p, z.L),
              g = !z.L.length && !misma(z) ? R7.donde(z.x, q) : null,
              n = RIT.carga([...z.A, y], c).m + (z.m - RIT.carga(z.A, c).m),
              hr =
                y.h &&
                !IMS.choca(z, p, y.h) &&
                CHO.cabe(R5.items(z.x, q), { ...y, s: HRR.min(y.h), e: HRR.min(y.h) + HRR.dura(c, p) }, HRR.min(y.h))
                  ? y.h
                  : '';
            return { z, k: k != null ? k : g ? RUD.km(p, g) : null, n, hr, mi: misma(z) };
          });
          const vale = (w) =>
            w.n <= lim &&
            !IMS.choca(w.z, p, w.hr) &&
            (w.mi || (w.k != null && w.k <= 40) || (!Z.length && w.k == null && !e)) &&
            (m !== 'ult' || w.z.x.j < ref) &&
            (!lq || w.z.x === lq.z);
          w =
            K.filter(vale).sort(
              (a, b) =>
                (ult(a.z) as any) - (ult(b.z) as any) ||
                b.mi - a.mi ||
                Math.round((a.k || 0) / 10) - Math.round((b.k || 0) / 10) ||
                a.n - b.n ||
                Math.abs(a.z.x.j - ref) - Math.abs(b.z.x.j - ref),
            )[0] || null;
        }
        o.push({ c, p, y, e, m, s, ok, w, lq, lim });
      });
    });
    return o;
  },
  mueve(q, o, pin) {
    R5.cambia(
      o.c,
      q.D[o.c],
      (V, I) => {
        R8.mueve(V, I, o.c, o.y, o.w.z.x.j);
        if (o.w.hr) R5.hora(V, o.c, o.y, HRR.min(o.w.hr));
      },
      'Lugar movido',
      pin,
    );
  },
  casos(X) {
    const T = R9.viaje(X.Q),
      hoy = FZ.hoy();
    if (!T || !X.q || hoy >= T.b || FZ.entre(hoy, T.a) > 60) return null;
    const L = IMS.de(X.q, X.Q)
      .filter((o) => o.m && !o.ok && o.w && !o.lq && (!X.x || !o.e || FZ.entre(hoy, o.e.x.f) <= 3))
      .filter((o) => !(o.m === 'car' && o.e.x.f === mas1(hoy, 1) && R5.ahora() >= 17 * 60))
      .map((o) => ({ id: 'i' + R8.hu([R9.v(), o.y.id, o.s, T.a]), t: R7.nom(o.p) }));
    return L.length ? { t: 'Imprescindibles que conviene mover:', L } : null;
  },
  aviso(X) {
    const c = IMS.casos(X);
    return c ? R9A.uno('i', '🛡️', c.t, c.L, () => IMS.abre()) : [];
  },
  abre: () =>
    R9.abre(
      'Imprescindibles a salvo',
      'Revisa que tus lugares imprescindibles tengan un buen día y margen por si algo falla.',
      (P, pin, st) => {
        if (!R5.prox(P.Q).length) return [R8.fin()];
        const L = IMS.de(P.q, P.Q),
          R = L.filter((o) => o.m && !o.ok),
          B = L.filter((o) => !o.m || o.ok),
          tab = R9.b('Ir al Tablero de ideas', () => {
            document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
            TBI.abre();
          });
        if (!L.length)
          return [
            R5.vacio(
              '🛡️',
              'No hay imprescindibles pendientes',
              'Marca lugares como «Imprescindible» en el Tablero de ideas.',
              tab,
            ),
          ];
        const off = 100 - (B.length / L.length) * 100,
          dd = 'M40 6 72 18v26c0 22-14 38-32 46C22 82 8 66 8 44V18Z',
          v = sv('path', { class: 'v', d: dd, pathLength: 100 });
        v.style.strokeDashoffset = off;
        if (off >= 100) v.style.opacity = 0;
        if (ACM8.nuevo('i', off) && off < 100) ACM8.escudo(v, st.off != null ? st.off : 100, off);
        st.off = off;
        const por = (o) =>
          o.m === 'ult'
            ? 'Así te queda otro día de margen en la misma zona.'
            : o.m === 'car'
              ? 'Ese día está menos cargado y queda cerca.'
              : o.w.mi
                ? 'Ese día estarás en la misma ciudad.'
                : 'Es un día con espacio cerca de ese lugar.';
        return [
          h(
            'div',
            { class: 'r9esc' },
            sv('svg', { viewBox: '0 0 80 96', 'aria-hidden': 'true' }, sv('path', { class: 'f', d: dd }), v),
            h('div', null, R9.nt('strong', B.length + ' / ' + L.length), h('span', null, 'Imprescindibles a salvo')),
          ),
          R.map((o) =>
            h(
              'div',
              { class: 'r5c' },
              h('div', { class: 'r5h' }, R5.lug(o.p), R5.ciu(o.p)),
              R9.tags(R5.et(IMS.M[o.m], 'ojo')),
              o.w
                ? [
                    h(
                      'div',
                      { class: 'r8salto' },
                      h(
                        'div',
                        null,
                        h('small', null, 'Ahora'),
                        o.e ? R9.nt('b', R7.fecha(o.e.x)) : h('b', null, 'Sin día'),
                        o.e ? R9.nt('span', R5.du(o.e.m)) : null,
                      ),
                      R9.nt('i', '→'),
                      h(
                        'div',
                        null,
                        h('small', null, 'Día sugerido'),
                        R9.nt('b', R7.fecha(o.w.z.x)),
                        R9.nt('span', R5.du(o.w.n)),
                      ),
                    ),
                    h('p', null, por(o)),
                    o.w.k != null ? R9.lin('Distancia a ese día:', RUD.fkm(o.w.k)) : null,
                    o.y.h
                      ? o.w.hr
                        ? R9.lin('Conserva su hora:', o.w.hr)
                        : R9.lin('Al moverlo queda sin hora.')
                      : null,
                  ]
                : [
                    o.e ? R9.lin('Día actual:', R7.fecha(o.e.x)) : null,
                    h('p', { class: 'm' }, 'No hay cerca otro día con espacio y sin choques con reservas.'),
                  ],
              R9.acc(
                o.w
                  ? R9.b('Pasar a ese día', () => IMS.mueve(P.q, o, pin), 'sm')
                  : o.e
                    ? R9.b('Abrir el día', () => R5.dia(P.Q, o.e.x))
                    : null,
                R7.mapa(o.p),
                R9.b('Está bien así', () =>
                  R9.guarda(IMS.k, { id: HER.id(), v: R9.v(), c: o.c, r: o.p.id, s: o.s }, pin, 'Marcado'),
                ),
              ),
            ),
          ),
          B.length
            ? [
                R7.tit('A salvo'),
                h(
                  'div',
                  { class: 'fzl' },
                  ...B.map((o) =>
                    h(
                      'div',
                      { class: 'fzi' },
                      h(
                        'div',
                        null,
                        R5.lug(o.p),
                        h('small', null, o.e ? R9.nt('span', R7.fecha(o.e.x)) : h('span', null, 'Sin día')),
                        R8.lugar(o.p),
                      ),
                      o.ok ? R9.b('Volver a revisar', () => R9.borra(IMS.k, o.ok.id, pin)) : null,
                    ),
                  ),
                ),
              ]
            : null,
          R9.acc(tab),
          R9A.boton(IMS.casos(P), pin),
        ];
      },
      {
        pre: () => nLoad(),
        n: [
          R8.tiempos(),
          R9.nota(
            'Un día está muy cargado si pasa el límite de Ritmo de tus días. Las reservas suman tiempo: 5 horas un vuelo, 2 un tour y 1 las demás. Nunca se propone un día con un vuelo sin hora o sin espacio libre entre reservas.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarIMS() {
  R9.S[IMS.k] = IMS.sano;
}
