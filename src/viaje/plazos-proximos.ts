import { DED } from '../funciones/descanso-entre-dias';
import { EXD } from '../funciones/excursion-por-el-dia';
import { HSR } from '../funciones/hoja-del-dia-sin-internet';
import { LEC } from '../funciones/lecciones-para-el-proximo-viaje';
import { LBD } from '../funciones/liberar-un-dia';
import { LEQ } from '../funciones/lugar-en-el-dia-equivocado';
import { PRL } from '../funciones/plata-realmente-libre';
import { PTR } from '../funciones/proximo-traslado';
import { QAL } from '../funciones/que-alcanzo-a-hacer';
import { RCR } from '../funciones/reconfirmar-reservas';
import { RVA } from '../funciones/ruta-sin-volver-atras';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { ALB } from './album';
import { AVI } from './avisos';
import { R5 } from './ayudas-ronda-5';
import { R7 } from './ayudas-ronda-7';
import { R8 } from './ayudas-ronda-8';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { NTF } from './notificaciones';
import { PAG } from './pagos-y-plazos';
import { VJ } from './preparar';
import { PRE } from './presupuesto';
import { RSV } from './reservas';
import { REV } from './revision';
import { TRS } from './traslados';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* Ampliación de «Pagos y plazos»: los plazos de hoy y mañana también salen en Avisos de hoy */
export const R8P = {
  k: 'r8-plazos',
  aviso(X) {
    const V = R5.lee(R8P.k),
      hoy = FZ.hoy();
    if (X && X.fin && hoy > X.fin) return [];
    const id = (p) => (hoy + '|' + p.id + '|' + p.f + '|' + (p.p ? Math.round(p.p.k) : 0)).slice(-190),
      L = PAG.cerca(1).filter((p) => p.f >= mas1(hoy, -7) && !V.ok[id(p)]);
    if (!L.length) return [];
    const p = L[0],
      n = PAG.faltan(p.f);
    return R8.av(
      'g',
      PAG.K[p.k][1],
      n < 0 ? 'Tienes un pago vencido:' : n === 0 ? 'Vence hoy:' : 'Vence mañana:',
      R7.mas(L, (e) => e.t + (e.p && e.p.k > 0 ? ' · ' + R7.$(e.p.k) : '')),
      () => R5.ir('pagos'),
      { u: n <= 0, ...R8.no(R8P.k, L.map(id), 'Hoy no') },
    );
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarR8P() {
  {
    const F = [
      ['r8qal', QAL, '🧩', '¿Qué alcanzo a hacer?'],
      ['r8ded', DED, '🛌', 'Descanso entre días'],
      ['r8exd', EXD, '🏞️', 'Excursión por el día'],
      ['r8hsr', HSR, '📄', 'Hoja del día sin internet'],
      ['r8rva', RVA, '🪢', 'Ruta sin volver atrás'],
      ['r8leq', LEQ, '📍', 'Lugar en el día equivocado'],
      ['r8prl', PRL, '👛', 'Plata realmente libre'],
      ['r8rcr', RCR, '☑️', 'Reconfirmar reservas'],
      ['r8lec', LEC, '🎓', 'Lecciones para el próximo viaje'],
    ];
    F.forEach(([k, o]) => {
      AVI.M.push(o);
      NTF.A[k as any] = () => (o as any).abre();
    });
    AVI.M.push(R8P);
    VJ.propias.push(...R8.K.map((k) => 'atlas-' + k));
    const vi = AVI.viaje;
    AVI.viaje = async () => {
      const X: any = await vi();
      if (X.q && X.fin && X.Q && X.Q[0] && !TRS.J && FZ.hoy() <= X.fin && FZ.hoy() >= mas1(X.Q[0].f, -30))
        try {
          await TRS.lee();
        } catch (e) {}
      EXD.X = X;
      return X;
    };
    const pide = PTR.pide;
    PTR.pide = (t, V) => pide(t, V) && !EXD.cubre(t);
    const ab = AVI.abre;
    AVI.abre = function (...a) {
      const r = ab.apply(AVI, a),
        D_ = [...document.querySelectorAll('dialog[open]')].pop(),
        z: any = D_ && D_.querySelector('.fzk');
      if (z && !z.dataset.r8) {
        z.dataset.r8 = 1;
        z.append(
          ...F.map(([, o, i, n]) =>
            h('button', { type: 'button', on: { click: () => (o as any).abre() } }, HER.nt('i', i), h('span', null, n)),
          ),
        );
      }
      return r;
    };
    const ag = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag(a, b),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: 'r8' + k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      try {
        const C = R5.lee(RCR.k),
          lim = R5.num(C.op.d, RCR.D, 2),
          vistos = new Set();
        RCR.lista(C)
          .filter((e) => !e.ok)
          .forEach((e) => {
            const f = mas1(e.r.f, -lim);
            if (vistos.has(f)) return;
            vistos.add(f);
            p('via', 'c', FZ.mom(f, '10:00'), '☑️', 'Reconfirma tu próxima reserva:', e.r.t, 'r8rcr');
          });
        const X: any = await AVI.viaje();
        if (X.Q && X.q && X.fin) {
          const d0 = mas1(HER.iso(new Date(a)), -1),
            d1 = mas1(HER.iso(new Date(b)), 1),
            D = R5.lee(DED.k),
            E = R5.lee(EXD.k),
            H = R5.lee(HSR.k);
          X.Q.forEach((x, i) => {
            if (x.f < d0 || x.f > d1) return;
            const ay = mas1(x.f, -1),
              r = DED.de(x, X.Q[i + 1], X.q, D);
            if (r && r.corta && r.m > 0 && !D.ok[r.key])
              p('via', 'd', FZ.mom(x.f, '16:00'), '🛌', 'Esta noche descansas poco:', R5.du(r.m), 'r8ded');
            const e = EXD.de(x, X.q, X.Q, E);
            if (e && !E.ok[e.key])
              p(
                'via',
                'e',
                FZ.mom(ay, '17:00'),
                '🏞️',
                'Mañana tienes una excursión por el día:',
                R7.nom(e.lejos[0]),
                'r8exd',
              );
            if (HSR.pend(x, X.q, X.Q, H))
              p(
                'man',
                'h',
                FZ.mom(ay, '19:00'),
                '📄',
                'Mañana te mueves. Guarda tu hoja del día',
                IDM.nom(x.c),
                'r8hsr',
              );
          });
        }
      } catch (e) {
        console.error(e);
      }
      return o.sort((x, y) => x.t - y.t);
    };
    const AC = {
      hoy: [
        HOY,
        [
          ['🧩 ¿Qué alcanzo a hacer?', QAL],
          ['🧹 Liberar un día', LBD],
          ['📄 Hoja del día sin internet', HSR],
        ],
      ],
      revision: [
        REV,
        [
          ['🪢 Ruta sin volver atrás', RVA],
          ['📍 Lugar en el día equivocado', LEQ],
          ['🛌 Descanso entre días', DED],
        ],
      ],
      traslados: [TRS, [['🏞️ Excursión por el día', EXD]]],
      presupuesto: [PRE, [['👛 Plata realmente libre', PRL]]],
      pagos: [PAG, [['👛 Plata realmente libre', PRL]]],
      reservas: [RSV, [['☑️ Reconfirmar reservas', RCR]]],
      resumen: [ALB, [['🎓 Lecciones para el próximo viaje', LEC]]],
    };
    Object.entries(AC).forEach(([v, [M, L]]) => {
      const pi = (M as any).pinta;
      (M as any).pinta = async function (b, q, ...r) {
        const out = await pi.call(this, b, q, ...r);
        try {
          if (VIS.v !== v || !b || !q || !q.C.length || b.querySelector('[data-r8]')) return out;
          const x = v === 'hoy' ? HER.dias(q)[HOY.k] : null,
            B = (L as any).map(([t, o]) => HER.btn(t, () => (x ? o.abre(x.c, x.j) : o.abre()), 'ghost sm')),
            ya = b.querySelector('div[data-r7]');
          if (ya) {
            ya.dataset.r8 = 1;
            ya.append(...B);
          } else {
            const z = h('div', { class: 'links', 'data-r8': 1, style: 'margin:0 0 14px' }, ...B),
              c = b.querySelector('.cab');
            if (c) c.after(z);
            else b.append(z);
          }
        } catch (e) {
          console.error(e);
        }
        return out;
      };
    });
  }
}
