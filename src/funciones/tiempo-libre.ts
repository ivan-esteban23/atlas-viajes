import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { IT } from '../pantallas/mi-viaje';
import { MNO } from '../viaje/a-mano';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { HOY } from '../viaje/hoy';
import { QHA } from '../viaje/que-hacemos-ahora';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- tiempo libre: los huecos entre lo que tiene hora --- */
export const TLB = {
  A: 9 * 60,
  Z: 21 * 60,
  huecos(x, q, des) {
    const m = (t) => {
        const [a, b] = t.split(':').map(Number);
        return a * 60 + b;
      },
      L = HOY.lista(x, q)
        .filter((y) => y.h)
        .map((y) => [m(y.h), m(y.h) + (y.p ? HRR.dura(x.c, y.p) : y.r && y.r.k === 'vuelo' ? 180 : 60), y])
        .sort((a, b) => a[0] - b[0]),
      o = [];
    let t = Math.max(TLB.A, des || 0);
    for (const [a, b, y] of L) {
      if (Math.min(a, TLB.Z) - t >= 90) o.push([t, Math.min(a, TLB.Z), y]);
      t = Math.max(t, b);
    }
    if (TLB.Z - t >= 90) o.push([t, TLB.Z, null]);
    return { L, o };
  },
  du: (n) => {
    const H = Math.floor(n / 60),
      r = n % 60;
    return H + ' h' + (r ? ' ' + r + ' min' : '');
  },
  des(x) {
    if (x.f !== FZ.hoy()) return 0;
    const o = MNO.J && MNO.J[x.c],
      t = o ? MNO.min(o.z, new Date()) : new Date().getHours() * 60 + new Date().getMinutes();
    return Math.ceil(t / 15) * 15;
  },
  ideas(n) {
    QHA.t = n >= 540 ? 540 : n >= 240 ? 240 : n >= 120 ? 120 : 60;
    QHA.abre();
  },
  async abre() {
    let P;
    try {
      P = await PSD.hoy();
      await MNO.lee();
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    if (!P.Q.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    let k = Math.max(0, P.Q.indexOf(P.x));
    const c = h('div'),
      pin = () => {
        const x = P.Q[k],
          { L, o } = TLB.huecos(x, P.q, TLB.des(x));
        c.replaceChildren(
          h(
            'div',
            { class: 'hon' },
            h(
              'button',
              {
                class: 'btn ghost sm',
                type: 'button',
                disabled: k ? null : '',
                on: {
                  click: () => {
                    k--;
                    pin();
                  },
                },
              },
              '← Anterior',
            ),
            h('b', null, h('span', null, byCode[x.c].name), HER.nt('span', ' · ' + (x.f ? FZ.corta(x.f) : x.j + 1))),
            h(
              'button',
              {
                class: 'btn ghost sm',
                type: 'button',
                disabled: k < P.Q.length - 1 ? null : '',
                on: {
                  click: () => {
                    k++;
                    pin();
                  },
                },
              },
              'Siguiente →',
            ),
          ),
          !L.length
            ? PSD.tarj(
                '🌴',
                'No hay nada con hora este día',
                'Todo el día es tuyo. Si pones horas a tus lugares, aquí verás los ratos libres.',
                'bien',
              )
            : o.length
              ? null
              : h('p', { class: 'avi1' }, 'Este día no tiene ratos libres de una hora y media o más.'),
          h(
            'div',
            { class: 'fzl' },
            ...o.map(([a, b, y]) =>
              h(
                'div',
                { class: 'fzi' },
                HER.nt('i', '🕘'),
                h(
                  'div',
                  null,
                  HER.nt('b', MNO.hm(a) + '–' + MNO.hm(b)),
                  h(
                    'small',
                    null,
                    HER.nt('span', TLB.du(b - a)),
                    y
                      ? h(
                          'span',
                          null,
                          HER.nt('span', ' · '),
                          h('span', null, 'antes de:'),
                          HER.nt('span', ' ' + (y.r ? y.r.t : y.p ? IDM.t(y.p.n) : y.a.t)),
                        )
                      : null,
                  ),
                ),
                HER.btn('Ideas', () => TLB.ideas(b - a - 30), 'sm'),
              ),
            ),
          ),
          h(
            'div',
            { class: 'links' },
            IT.dias(x.c, P.q.D[x.c])[x.j].length
              ? HER.btn(
                  'Poner horas',
                  () => {
                    d.close();
                    HRR.abre(x.c, P.q.D[x.c], x.j, x.f);
                  },
                  'ghost',
                )
              : null,
            HER.btn(
              'Buscar cerca de mí',
              () => {
                d.close();
                HOY.k = k;
                VIS.ver('hoy');
              },
              'ghost',
            ),
          ),
        );
      },
      d = DZ.dia(
        'Tiempo libre',
        h('p', { class: 'm' }, 'Los ratos sin nada anotado, y qué puedes hacer en cada uno.'),
        c,
        FZ.nota('Mira de 9:00 a 21:00 y calcula cuánto dura cada visita.'),
      );
    pin();
  },
};
