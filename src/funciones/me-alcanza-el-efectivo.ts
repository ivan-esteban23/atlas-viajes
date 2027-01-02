import { ACM4 } from '../animaciones/copiloto-5';
import { HSA } from './a-que-hora-salgo';
import { ULP } from './antes-de-dejar-el-pais';
import { CMI } from './cerca-de-mi';
import { GSV } from './dias-sin-gastos-anotados';
import { HUE } from './espera-con-maletas';
import { CHO } from './horarios-que-chocan';
import { QPD } from './lo-que-quedo-pendiente';
import { OSC } from './planes-sin-luz-de-dia';
import { CPA } from './que-cambia-en-el-proximo-pais';
import { BNK } from './tus-bancos';
import { ATR } from './voy-atrasado';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from '../viaje/a-mano';
import { AVI } from '../viaje/avisos';
import { R5 } from '../viaje/ayudas-ronda-5';
import { EFE } from '../viaje/efectivo';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { NTF } from '../viaje/notificaciones';
import { VJ } from '../viaje/preparar';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 10. ¿Me alcanza el efectivo? Misma cuenta que Efectivo, comparada con los días que quedan en esa moneda */
export const EFA = {
  k: 'r5-efectivo',
  de(q, x, Q) {
    const cur = ((q.D[x.c].meta || {}).cur || [])[0],
      s = EFE.saldos(EFE.lee(), HER.lee('gastos').L).find((y) => y.c === cur);
    if (!s || !(s.en > 0)) return { cur };
    const pd = s.D.size > 1 ? s.ga / s.D.size : 0,
      r = Q.filter((y) => y.f >= x.f && ((q.D[y.c].meta || {}).cur || [])[0] === cur).length,
      al = pd && s.q > 0 ? Math.floor(s.q / pd) : 0;
    return { cur, s, pd, r, al, falta: pd ? Math.max(0, pd * r - Math.max(0, s.q)) : 0 };
  },
  aviso(X) {
    if (!X.x || !X.q || R5.lee(EFA.k).ok[X.x.f]) return [];
    const e = EFA.de(X.q, X.x, X.Q);
    if (!e.pd || e.al > 1 || e.al >= e.r) return [];
    return R5.av(
      'e',
      '🏧',
      e.al ? 'Tu efectivo alcanza para cerca de un día' : 'Tu efectivo no alcanza para un día a tu ritmo',
      '',
      () => EFA.abre(),
      { u: !e.al, b: ['Hoy no', () => R5.marca(EFA.k, X.x.f, 1)] },
    );
  },
  abre: () =>
    R5.abre(
      '¿Me alcanza el efectivo?',
      'Compara el efectivo que te queda con lo que sueles pagar en efectivo y los días que te faltan con esa moneda.',
      EFA.k,
      (P, pin) => {
        const x = P.x || R5.prox(P.Q)[0];
        if (!x)
          return [
            R5.vacio(
              '🏧',
              'Este viaje ya terminó.',
              '',
              HER.btn('Abrir Efectivo', () => R5.ir('efectivo'), 'ghost'),
            ),
          ];
        const e = EFA.de(P.q, x, P.Q),
          acc = h(
            'div',
            { class: 'links' },
            HER.btn('Abrir Efectivo', () => R5.ir('efectivo'), 'sm'),
            HER.btn(
              'Cajeros',
              () => {
                CMI.abre('cajero');
              },
              'ghost sm',
            ),
            HER.btn('Tus bancos', () => BNK.abre(), 'ghost sm'),
          );
        if (!e.s)
          return [
            R5.vacio(
              '💵',
              'No has anotado efectivo en esta moneda',
              'Anota lo que llevas o sacaste y marca tus gastos pagados en efectivo.',
            ),
            e.cur ? R5.lin('Moneda:', e.cur) : null,
            acc,
          ];
        const $c = (v) => GAS.plata(v, e.cur),
          ok = !!R5.lee(EFA.k).ok[x.f];
        return [
          h(
            'div',
            { class: 'fzt' + (e.pd && e.al <= 1 && e.al < e.r ? ' ojo' : '') },
            h('small', null, e.s.q < 0 ? 'Falta anotar efectivo' : 'Te queda en la mano'),
            HER.nt('strong', $c(Math.abs(e.s.q))),
          ),
          e.pd
            ? h(
                'div',
                { class: 'dzr' },
                DZ.fila('Gasto en efectivo por día', $c(e.pd)),
                DZ.fila('Días completos que cubre', String(e.al)),
                DZ.fila('Días que quedan con esta moneda', String(e.r)),
                DZ.fila('Te faltaría para cubrirlos', $c(e.falta)),
              )
            : h(
                'p',
                { class: 'm' },
                'Para calcular tu ritmo hacen falta gastos pagados en efectivo en al menos dos días.',
              ),
          acc,
          P.x && e.pd ? h('div', { class: 'links' }, R5.calla(EFA.k, x.f, ok, pin, 'Hoy no avisar')) : null,
        ];
      },
      {
        f: 1,
        n: [
          FZ.nota(
            'Avisa cuando el efectivo cubre un día o menos y te quedan más días con esa moneda. Cuenta el día de hoy como un día completo. Es una estimación con tus propios gastos.',
          ),
        ],
      },
    ),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarEFA() {
  {
    const F = { hsa: HSA, cho: CHO, qpd: QPD, atr: ATR, osc: OSC, hue: HUE, cpa: CPA, ulp: ULP, gsv: GSV, efa: EFA };
    Object.entries(F).forEach(([k, o]) => {
      AVI.M.push(o);
      NTF.A[k] = () => o.abre();
    });
    VJ.propias.push(...R5.K.map((k) => 'atlas-' + k));
    const ag = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag(a, b),
        p = (g, k, t, i, n, x, f) => {
          if (t >= a && t <= b) o.push({ g, k: 'r5' + k + '|' + t, t, i, n, x: x || '', f, s: 0 });
        };
      try {
        const X: any = await AVI.viaje();
        if (X.Q && X.q) {
          const V = R5.lee(HSA.k),
            W = R5.lee(CHO.k),
            U = R5.lee(CPA.k),
            d0 = HER.iso(new Date(a)),
            d1 = mas1(HER.iso(new Date(b)), 1);
          X.Q.filter((x) => x.f >= d0 && x.f <= d1).forEach((x) => {
            HSA.lista(x, X.q, V).forEach((y) => {
              if (!y.he && !y.nc && !V.ok[y.ok])
                p(
                  'via',
                  's' + y.key,
                  FZ.mom(x.f, y.h) - (y.s - y.av) * 6e4,
                  '🚶',
                  y.av === y.sal - 15 ? 'Sal en 15 minutos' : 'Pronto tienes que salir hacia',
                  R5.txt(y) + ' · ' + MNO.hm(y.sal),
                  'hsa',
                );
            });
            const c = CHO.de(x, X.q).find((c) => !W.ok[c.key]);
            if (c)
              p(
                'via',
                'c',
                FZ.mom(mas1(x.f, -1), '17:00'),
                '⚠️',
                'Mañana chocan dos planes',
                c.a.h + ' / ' + c.b.h,
                'cho',
              );
          });
          CPA.lista(X.Q).forEach((e) => {
            if (!U.ok[e.key])
              p(
                'via',
                'x' + e.key,
                FZ.mom(mas1(e.x.f, -1), '12:00'),
                '🛂',
                'Mañana cambias de país',
                IDM.nom(e.b),
                'cpa',
              );
          });
        }
      } catch (e) {
        console.error(e);
      }
      return o.sort((x, y) => x.t - y.t);
    };
    ACM4.arma();
  }
}
