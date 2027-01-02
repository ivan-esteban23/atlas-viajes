import { ACM9 } from '../animaciones/copiloto-10';
import { h } from '../nucleo/dom';
import { MNO } from '../viaje/a-mano';
import { R10 } from '../viaje/ayudas-ronda-10';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LUF } from '../viaje/luz-para-fotos';
import { REM } from '../viaje/remedios';
import { DZ } from '../viaje/ventana';

/* 9. Noches de estrellas */
export const NES = {
  k: 'r10-estrellas',
  async abre() {
    if (!(await DZ.mapa())) return;
    let q = null;
    try {
      q = await HER.datos();
    } catch (e) {}
    const V = R10.lee(NES.k);
    let c = V.c || (q && q.C[0]) || DZ.casa();
    const out = h('div', { class: 'r5l' }),
      cielo = h('div', { class: 'r5cielo est', 'aria-hidden': 'true' }),
      pin = () => {
        R10.gr(NES.k, { c });
        const o = MNO.J[c];
        if (!o) {
          out.replaceChildren(h('p', { class: 'm' }, 'No hay datos de este país.'));
          return;
        }
        const hoy = FZ.hoy(),
          Q = q ? HER.dias(q).filter((x) => x.c === c && x.f && x.f >= hoy) : [],
          F = Q.length
            ? Q.map((x) => x.f)
            : Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i);
                return HER.iso(d);
              });
        const filas = F.slice(0, 21).map((f) => {
          const t = REM.inst(o.z, f, '22:00').getTime(),
            luz = Math.round((1 - Math.cos(2 * Math.PI * LUF.luna(t))) * 50),
            x = R10.oscura(o.la, o.lo, o.z, f);
          return {
            f,
            nom: LUF.fase(t)[1],
            luz,
            x,
            pts: x && x.n ? x.s / 60 + ((x.n - x.s) / 60) * (1 - luz / 100) * 0.7 : 0,
          };
        });
        /* se destaca como máximo un tercio de la lista, y solo noches con al menos dos horas oscuras de verdad */
        const mejor = [...filas]
          .filter((x) => x.pts >= 2)
          .sort((a, b) => b.pts - a.pts)
          .slice(0, Math.max(1, Math.min(3, Math.floor(filas.length / 3))))
          .map((x) => x.f);
        const hr = (m) => HER.nt('span', ' ' + R10.n1(m / 60) + ' h');
        out.replaceChildren(
          h(
            'p',
            { class: 'm' },
            Q.length
              ? 'Noches de tu viaje en este país.'
              : 'Sin fechas de viaje por delante en este país: van los próximos siete días.',
          ),
          ...(mejor.length
            ? []
            : [
                h('p', { class: 'r5no' }, 'En estas fechas no hay una noche bien oscura: hay luna o el sol baja poco.'),
              ]),
          ...filas.map((x) =>
            h(
              'div',
              { class: 'r5e' + (mejor.includes(x.f) ? ' r5mej' : '') },
              h('b', null, HER.largo(x.f, { weekday: 'long', day: 'numeric', month: 'long' })),
              h(
                'small',
                null,
                h('span', null, x.nom),
                HER.nt('span', ' · '),
                h('span', null, 'luna iluminada'),
                HER.nt('span', ' ' + x.luz + ' %'),
              ),
              h(
                'small',
                null,
                x.x == null
                  ? h('span', null, 'Oscuridad no calculada')
                  : [
                      h('span', null, 'Horas de noche cerrada:'),
                      hr(x.x.n),
                      HER.nt('span', ' · '),
                      h('span', null, 'de ellas, sin luna:'),
                      hr(x.x.s),
                    ],
              ),
              mejor.includes(x.f) ? h('small', { class: 'r5ok' }, 'De las mejores noches de esta lista') : null,
            ),
          ),
          ...(Q.length > 21 ? [h('p', { class: 'm' }, 'Se muestran las primeras 21 noches.')] : []),
        );
        ACM9.estrellas(cielo);
      },
      pais = DZ.paises(c, (v) => {
        c = v;
        pin();
      });
    DZ.dia(
      'Noches de estrellas',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Para las fechas del viaje, o los próximos días si aún no hay fecha: fase de la luna y horas de oscuridad. No promete cielo despejado.',
        ),
        h('label', { class: 'field' }, 'País', pais),
        cielo,
        out,
        h(
          'p',
          { class: 'nota2' },
          'Noche cerrada es con el sol a más de 18° bajo el horizonte. El cálculo es aproximado, se hace en este equipo y usa la ubicación de la capital. Las nubes y las luces de la ciudad cambian lo que se ve.',
        ),
      ),
    ).classList.add('r5f5');
    pin();
  },
};
