import { ACM7 } from '../animaciones/copiloto-8';
import { GSV } from './dias-sin-gastos-anotados';
import { GCH } from './guardados-que-te-faltan';
import { RIT } from './ritmo-de-tus-dias';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R5 } from '../viaje/ayudas-ronda-5';
import { R6 } from '../viaje/ayudas-ronda-6';
import { R7 } from '../viaje/ayudas-ronda-7';
import { R8 } from '../viaje/ayudas-ronda-8';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { PRE } from '../viaje/presupuesto';
import { mas1 } from '../viaje/utiles';

/* 10. Lecciones para el próximo viaje */
export const LEC = {
  k: 'r8-lecciones',
  /* textos fijos para que una lección guardada se traduzca */
  T: {
    gasto: 'Dejar más presupuesto: este viaje costó más de lo previsto.',
    cat: 'Dar más presupuesto a esta categoría:',
    sobra: 'El presupuesto alcanzó de sobra: podrías ajustar el próximo.',
    pesado: 'Planear días más livianos.',
    racha: 'Dejar un día tranquilo entre varios días intensos.',
    falta: 'Planear menos lugares o dejar más tiempo en cada uno.',
    imp: 'Poner primero en el plan los lugares imprescindibles.',
    noches: 'Quedarse más noches en cada alojamiento.',
    olvido: 'Anotar los gastos cada día.',
  },
  E: {
    gasto: 'Gastado / presupuesto',
    cat: 'Gastado / presupuesto',
    sobra: 'Gastado / presupuesto',
    pesado: 'Días pesados',
    racha: 'Días intensos seguidos',
    falta: 'Lugares sin marcar',
    imp: 'Sin día',
    noches: 'Alojamientos / noches',
    olvido: 'Días sin gastos anotados',
  },
  guardadas(V = R5.lee(LEC.k)) {
    return (Array.isArray(V.op.L) ? V.op.L : [])
      .filter(
        (e) =>
          e &&
          typeof e.id === 'string' &&
          (Object.hasOwn(LEC.T, e.k) || (e.k === 'mia' && typeof e.t === 'string' && e.t)),
      )
      .slice(-40)
      .map((e) => ({
        id: e.id.slice(0, 80),
        k: e.k,
        cat: GAS.C.includes(e.cat) ? e.cat : '',
        d: FZ.tx(e.d, 120),
        t: FZ.tx(e.t, 160),
        v: FZ.tx(e.v, 40),
      }));
  },
  viaje: (Q) => Q[0].f + '>' + Q[Q.length - 1].f,
  de(q, Q) {
    const o = [],
      hoy = FZ.hoy(),
      v = LEC.viaje(Q),
      D = Q.filter((x) => x.f <= hoy),
      add = (k, d, cat?) => o.push({ id: R8.hu([v, k, cat || '']), k, d, cat: cat || '', t: '', v });
    if (!D.length) return o;
    const G = HER.lee('gastos'),
      A = PRE.arma(q, G),
      g = G.L.reduce((a, e) => a + e.k, 0),
      b = R7.clp(A.b),
      fin = hoy > Q[Q.length - 1].f;
    if (b && g > b * 1.1) add('gasto', R7.$m(g) + ' / ' + R7.$m(b));
    else if (fin && b && g > b * 0.3 && g < b * 0.7 && GSV.de(Q).L.length <= 1)
      add('sobra', R7.$m(g) + ' / ' + R7.$m(b));
    GAS.C.map((cat) => {
      const F = A.P.flatMap((p) => p.F.filter((y) => y.cat === cat)),
        pb = F.reduce((a, y) => a + y.v, 0),
        pg = F.reduce((a, y) => a + y.g, 0);
      return { cat, pb, pg };
    })
      .filter((e) => e.pb > 0 && e.pg > e.pb * 1.25)
      .sort((a, c) => c.pg - c.pb - (a.pg - a.pb))
      .slice(0, 2)
      .forEach((e) => add('cat', R7.$m(R7.clp(e.pg)) + ' / ' + R7.$m(R7.clp(e.pb)), e.cat));
    const R = D.map((x) => RIT.de(x, q)),
      pe = R.filter((r) => r.pe).length,
      ra = RIT.racha(R);
    if (pe >= 2 || (pe && D.length <= 3)) add('pesado', pe + ' / ' + D.length);
    if (ra >= 3) add('racha', String(ra));
    if (R5.usa(Q)) {
      const L = D.filter((x) => x.f < hoy)
          .flatMap((x) => R8.lista(x, q))
          .filter((y) => y.p),
        n = L.filter((y) => !y.he);
      if (L.length >= 4 && n.length / L.length >= 0.3) add('falta', n.length + ' / ' + L.length);
    }
    const I = q.C.flatMap((c) => GCH.sueltos(c, q).filter((p) => R8.pri(c, { p }) === 'imp'));
    if (I.length && (fin || hoy === Q[Q.length - 1].f)) add('imp', R7.mas(I, R7.nom).slice(0, 120));
    const H = HER.lee('reservas').L.filter((r) => r.k === 'hotel' && r.f >= Q[0].f && r.f <= Q[Q.length - 1].f),
      no = H.reduce((a, r) => a + Math.max(1, FZ.entre(r.f, r.f2 || mas1(r.f, 1))), 0);
    if (H.length >= 3 && no / H.length < 2) add('noches', H.length + ' / ' + no);
    const S_ = GSV.de(Q),
      W = R5.lee(GSV.k),
      ol = S_.L.filter((x) => !W.ok[x.f]).length;
    if (S_.usa && ol >= 2) add('olvido', String(ol));
    return o;
  },
  pon(fn, pin, m) {
    const A = R5.lee(LEC.k),
      L = fn(LEC.guardadas(A));
    if (L.length > 40) {
      toast('Ya guardaste 40 lecciones. Borra alguna antes.');
      return;
    }
    if (R5.op(LEC.k, 'L', L.length ? L : null)) {
      pin();
      HER.deshacer(m, () => {
        R5.gr(LEC.k, A);
        pin();
      });
    }
  },
  aviso(X) {
    if (!X.Q || !X.Q.length || !X.q || !X.fin) return [];
    const V = R5.lee(LEC.k),
      hoy = FZ.hoy(),
      n = FZ.entre(X.fin, hoy),
      v = LEC.viaje(X.Q),
      G = LEC.guardadas(V);
    if (n >= 1 && n <= 14) {
      const id = 'v' + v;
      if (V.ok[id] || G.some((e) => e.v === v)) return [];
      const L = LEC.de(X.q, X.Q);
      return L.length
        ? R8.av(
            'z',
            '🎓',
            'Lecciones de este viaje para el próximo:',
            String(L.length),
            () => LEC.abre(),
            R8.no(LEC.k, id, 'No avisar más'),
          )
        : [];
    }
    const d = FZ.entre(hoy, X.Q[0].f),
      O = G.filter((e) => e.v !== v),
      id = 'a' + v;
    if (d >= 1 && d <= 60 && O.length && !V.ok[id])
      return R8.av(
        'z',
        '🎓',
        'Recuerda tus lecciones de viajes anteriores:',
        String(O.length),
        () => LEC.abre(),
        R8.no(LEC.k, id, 'Entendido'),
      );
    return [];
  },
  txt: (e) =>
    e.k === 'mia'
      ? HER.nt('b', e.t)
      : h(
          'b',
          null,
          h('span', null, LEC.T[e.k]),
          e.cat ? HER.nt('span', ' ') : null,
          e.cat ? h('span', null, e.cat) : null,
        ),
  plano: (e) =>
    e.k === 'mia' ? e.t : IDM.t(LEC.T[e.k]) + (e.cat ? ' ' + IDM.t(e.cat) : '') + (e.d ? ' (' + e.d + ')' : ''),
  abre: () =>
    R8.abre(
      'Lecciones para el próximo viaje',
      'Lo que muestran tus gastos, tus días y tus reservas, para tenerlo presente la próxima vez.',
      LEC.k,
      (P, pin) => {
        const V = R5.lee(LEC.k),
          G = LEC.guardadas(V),
          hay = P.Q.length && P.Q[0].f,
          v = hay ? LEC.viaje(P.Q) : '',
          L = hay ? LEC.de(P.q, P.Q).filter((e) => !G.some((g) => g.id === e.id) && !V.ok[e.id]) : [],
          i = FZ.txt(160, 'Ej.: llevar menos ropa y más tiempo libre');
        const fila = (e, ...b) =>
          h(
            'div',
            { class: 'fzi r8lec' },
            h(
              'div',
              null,
              LEC.txt(e),
              e.d
                ? h(
                    'small',
                    null,
                    LEC.E[e.k] ? h('span', null, LEC.E[e.k]) : null,
                    HER.nt('span', (LEC.E[e.k] ? ' · ' : '') + e.d),
                  )
                : null,
            ),
            h('div', { class: 'links' }, ...b),
          );
        const A = L.map((e) =>
          fila(
            e,
            HER.btn('Guardar', () => LEC.pon((G) => [...G, e], pin, 'Lección guardada'), 'sm'),
            HER.btn('Descartar', () => R7.marca(LEC.k, e.id, 1, pin), 'ghost sm'),
          ),
        );
        if (ACM7.nuevo('z', 1)) ACM7.revela(A);
        const id = hay && FZ.hoy() < P.Q[0].f ? 'a' + v : 'v' + v;
        return [
          hay && FZ.hoy() >= P.Q[0].f ? R7.tit('De este viaje') : null,
          A.length
            ? h('div', { class: 'fzl' }, ...A)
            : hay && FZ.hoy() >= P.Q[0].f
              ? h('p', { class: 'm' }, 'No hay lecciones nuevas a partir de lo que anotaste.')
              : !G.length
                ? R5.vacio(
                    '🎓',
                    'Todavía no hay lecciones',
                    'Cuando viajes y anotes tus gastos y lugares visitados, aquí verás qué conviene cambiar.',
                  )
                : null,
          G.length ? R7.tit('Lecciones guardadas') : null,
          G.length
            ? h(
                'div',
                { class: 'fzl' },
                ...G.map((e) =>
                  fila(
                    e,
                    HER.btn(
                      'Borrar',
                      () => LEC.pon((G) => G.filter((g) => g.id !== e.id), pin, 'Lección borrada'),
                      'ghost sm',
                    ),
                  ),
                ),
              )
            : null,
          G.length
            ? h(
                'div',
                { class: 'links' },
                HER.btn('Copiar la lista', () => R8.copia(G.map((e) => '• ' + LEC.plano(e)).join('\n')), 'ghost sm'),
              )
            : null,
          FZ.form(
            () => {
              const t = i.value.trim();
              if (!t) {
                i.focus();
                toast('Escribe una lección');
                return;
              }
              LEC.pon((G) => [...G, { id: HER.id(), k: 'mia', t, d: '', cat: '', v }], pin, 'Lección guardada');
            },
            FZ.ancho('Tu propia lección', i),
            h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
          ),
          hay && (A.length || G.length || V.ok[id])
            ? h('div', { class: 'links' }, R7.calla(LEC.k, id, !!V.ok[id], pin, 'No avisar en este viaje'))
            : null,
        ];
      },
      {
        libre: 1,
        n: [
          R6.fuente(
            'lo que anotaste en este equipo y tu presupuesto del Atlas, que parte de los costos estimados de cada país, revisados el 29 de diciembre de 2026.',
          ),
          FZ.nota(
            'Las lecciones guardadas siguen aquí cuando empiezas otro viaje en este equipo. «Borrar mis ajustes de aquí» también las borra. Avisa durante las dos semanas siguientes al viaje y antes del próximo.',
          ),
        ],
      },
    ),
};
