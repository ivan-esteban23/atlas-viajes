import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { contOf } from '../nucleo/apariencia';
import { NEAR, kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { SCL } from '../nucleo/moneda';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { MNO } from './a-mano';
import { FUN } from './buscador-funciones';
import { BUS } from './buscar-reservar';
import { SAL } from './cuenta-regresiva';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { TRA } from './tramites';
import { VIS } from './vistas';

/* --- logros: se calculan con lo que ya está anotado; solo se guarda cuáles se celebraron --- */
export const LOG = {
  async junta(q) {
    const V = Object.keys(HER.lee('visitados')),
      E = HER.lee('diario'),
      G = HER.lee('gastos').L,
      PL = HER.lee('platos').L,
      CO = HER.lee('compras').L,
      R = HER.lee('reservas').L,
      H = Object.keys(HER.lee('hechos')).filter((k) => /^[A-Z]{2}\|/.test(k)).length,
      W = HER.lee('tramites'),
      TL = TRA.lista(W),
      ct = new Set(V.map((c) => contOf(byCode[c].reg))).size,
      D_ = [...new Set(E.map((e) => e.f))].sort();
    let ra = 0,
      u = 0;
    D_.forEach((f, i) => {
      u = i && SAL.dif(D_[i - 1], f) === 1 ? u + 1 : 1;
      ra = Math.max(ra, u);
    });
    let km = 0;
    try {
      const J = await MNO.lee();
      km = Math.round(
        V.filter((c) => J[c] && c !== SCL.c).reduce((m, c) => Math.max(m, kmd(SCL, [J[c].la, J[c].lo])), 0),
      );
    } catch (e) {}
    const fo = E.reduce((n, e) => n + e.ph.length, 0),
      au = E.reduce((n, e) => n + (e.au || []).length, 0),
      pr = PL.filter((x) => x.e === 2);
    return [
      [
        'Viajero',
        [
          ['🛂', 'Primer timbre', 'Visita tu primer país', V.length, 1],
          ['🧭', 'Trotamundos', 'Visita 5 países', V.length, 5],
          ['🌍', 'Gran viajero', 'Visita 15 países', V.length, 15],
          ['👑', 'Leyenda', 'Visita 40 países', V.length, 40],
          ['🗺️', 'Tres mundos', 'Pisa 3 regiones del Atlas', ct, 3],
          ['🚀', 'Lejos de casa', 'Llega a 10.000 km de tu ciudad', km, 1e4],
        ],
      ],
      [
        'Organización',
        [
          ['📅', 'Con fecha', 'Pon la fecha de partida', HER.esF(PLAN.ini) ? 1 : 0, 1],
          ['🎫', 'Todo anotado', 'Guarda 5 reservas', R.length, 5],
          [
            '✅',
            'Listo para salir',
            'Termina la lista de Antes de salir',
            TL.filter((x) => W.chk[x.id]).length,
            Math.max(1, TL.length),
          ],
          ['💳', 'Cuentas claras', 'Anota 20 gastos', G.length, 20],
        ],
      ],
      [
        'En ruta',
        [
          ['📍', 'Primeros pasos', 'Marca 3 lugares como hechos', H, 3],
          ['🥾', 'Suela gastada', 'Marca 25 lugares como hechos', H, 25],
          ['🛍️', 'Pensando en casa', 'Compra 5 recuerdos', CO.filter((x) => x.ok).length, 5],
        ],
      ],
      [
        'Paladar',
        [
          ['🍜', 'Curioso', 'Prueba 3 platos', pr.length, 3],
          ['👨‍🍳', 'Buen diente', 'Prueba 20 platos', pr.length, 20],
          ['🌶️', 'De todo un poco', 'Prueba platos de 5 países', new Set(pr.map((x) => x.c)).size, 5],
        ],
      ],
      [
        'Memoria',
        [
          ['📔', 'Querido diario', 'Escribe tu primera nota', E.length, 1],
          ['🔥', 'Buena racha', 'Escribe 5 días seguidos', ra, 5],
          ['📷', 'Ojo de fotógrafo', 'Guarda 25 fotos en el diario', fo, 25],
          ['🎙️', 'Viva voz', 'Graba 3 notas de voz', au, 3],
        ],
      ],
    ];
  },
  async pinta(b, q) {
    const G = await LOG.junta(q);
    if (VIS.v !== 'logros') return;
    const T = G.flatMap((g) => g[1] as any),
      si = (x) => x[3] >= x[4],
      ya = T.filter(si),
      s0 = store.get('logros', null),
      S_ = new Set(Array.isArray(s0) ? s0 : []),
      nu = ya.filter((x) => !S_.has(x[1])),
      an = ANI.anillo(),
      pr = T.filter((x) => !si(x) && x[3] > 0).sort((a, c) => c[3] / c[4] - a[3] / a[4])[0] || T.find((x) => !si(x));
    const med = (x, i) => {
      const y = si(x),
        p = Math.min(1, x[3] / x[4]);
      return h(
        'li',
        { class: 'med' + (y ? ' si' : '') + (nu.includes(x) ? ' nue' : '') },
        h('i', { 'aria-hidden': 'true', style: '--p:' + Math.round(p * 100) + '%' }, h('span', null, x[0])),
        h('b', null, x[1]),
        h('small', null, x[2]),
        y
          ? h('em', null, 'Conseguido')
          : HER.nt('em', Math.min(x[3], x[4]).toLocaleString(IDM.loc) + ' / ' + x[4].toLocaleString(IDM.loc)),
      );
    };
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Logros'),
          h('p', { class: 'm' }, 'Medallas por lo que vas anotando. Se calculan solas.'),
        ),
      ),
      h(
        'div',
        { class: 'box tra0' },
        an.e,
        h(
          'div',
          null,
          HER.nt('b', ya.length + ' / ' + T.length),
          h(
            'p',
            { class: 'm' },
            ya.length === T.length
              ? 'Las tienes todas.'
              : h(
                  'span',
                  null,
                  h('span', null, 'El siguiente:'),
                  HER.nt('span', ' ' + IDM.t(pr[1]) + ' · ' + IDM.t(pr[2])),
                ),
          ),
        ),
      ),
      ...G.map(([t, L]) =>
        h('section', { class: 'log' }, h('h4', null, t), h('ul', { class: 'meds' }, ...(L as any).map(med))),
      ),
      h(
        'p',
        { class: 'nota2' },
        'Las reservas, los gastos y los lugares hechos son del viaje abierto. Los países, platos y notas cuentan para todos tus viajes.',
      ),
    );
    an.pon(ya.length / T.length);
    if (nu.length) {
      HER.graba(
        'logros',
        ya.map((x) => x[1]),
      );
      const e = b.querySelector('.med.nue');
      if (e && !MOV.quieto()) {
        b.querySelectorAll('.med.nue i').forEach((x, i) =>
          x.animate(
            [
              { transform: 'scale(.4) rotate(-25deg)' },
              { transform: 'scale(1.15) rotate(6deg)', offset: 0.65 },
              { transform: 'none' },
            ],
            { duration: 620, delay: Math.min(i, 8) * 80, easing: MOV.curva, fill: 'backwards' },
          ),
        );
        ANI.fiesta(e);
      }
    }
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarLOG() {
  (() => {
    /* ajustes de este equipo: no van en la copia cifrada ni en el respaldo */
    VJ.propias.push('atlas-fijas', 'atlas-revisa', 'atlas-salida', 'atlas-logros');
    /* paradas que son una zona y no una ciudad: el alojamiento se busca en el pueblo conocido más cercano */
    BUS.ZO =
      /^(alpes|norte|sur|este|oeste|centro|costa|interior|provincia|estado|valle|gran cañon|cañon|volcan|parque|montañas|gobi|archipielago|atolon|caribe|highlands|territorio|region|lago|laguna|riviera|carelia|peninsula|arizona y|jutlandia)(?![a-z])/;
    BUS.cerca = (g, q) => {
      const z = (s) =>
        String(s || '')
          .normalize('NFC')
          .toLowerCase()
          .replace(/[áéíóú]/g, (c) => 'aeiou'['áéíóú'.indexOf(c)]);
      if (!BUS.ZO.test(z(g.n)) || g.lat == null) return null;
      const M = new Map(),
        d = q.D[g.c],
        pon = (n, la, lo) => {
          if (n && la != null && !BUS.ZO.test(z(n)) && norm(n) !== norm(byCode[g.c].name) && !M.has(norm(n)))
            M.set(norm(n), { n, lat: la, lng: lo, k: kmd([g.lat, g.lng], [la, lo]) });
        };
      d.places.forEach((p) => {
        if (!p.approx && !p.mio) pon(p.city, p.lat, p.lng);
      });
      Object.values((typeof NEAR === 'object' && NEAR && NEAR[g.c]) || {}).forEach((x) => pon(x[0], x[1], x[2]));
      const b = [...M.values()].sort((a, b) => a.k - b.k)[0];
      return b && b.k < 90 ? b : null;
    };
    FUN.arma();
    addEventListener('storage', (e) => {
      if (e.key === 'atlas-fijas') FUN.ordena();
    });
  })();
}
