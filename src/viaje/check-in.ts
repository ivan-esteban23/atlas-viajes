import { h } from '../nucleo/dom';
import { VLO } from './dia-del-vuelo';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { RSV } from './reservas';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* --- check-in en línea: sale de los vuelos anotados en Reservas --- */
export const CHK = {
  lee() {
    const v = FZ.obj('checkin');
    return {
      h: [24, 30, 36, 48, 72].includes(v.h) ? v.h : 24,
      ya: v.ya && typeof v.ya === 'object' && !Array.isArray(v.ya) ? v.ya : {},
    };
  },
  vuelos: () =>
    HER.lee('reservas')
      .L.filter((r) => r.k === 'vuelo' && r.f >= FZ.hoy())
      .sort(RSV.ord),
  /* 0: falta; 1: abierto; 2: ya salió */
  est(r, V) {
    const s = FZ.mom(r.f, r.h),
      a = s - V.h * 36e5,
      n = Date.now();
    return { s, a, e: n >= s ? 2 : n >= a ? 1 : 0 };
  },
  marca(id, si) {
    const V = CHK.lee();
    if (si) V.ya[id] = 1;
    else delete V.ya[id];
    const K = Object.keys(V.ya);
    if (K.length > 40) delete V.ya[K[0]];
    FZ.gr('checkin', V);
  },
  aviso() {
    const V = CHK.lee();
    return CHK.vuelos()
      .filter((r) => r.h && !V.ya[r.id] && CHK.est(r, V).e === 1)
      .map((r) => ({
        k: 'c' + r.id,
        i: '🎫',
        u: FZ.mom(r.f, r.h) - Date.now() < 432e5,
        n: [h('span', null, 'Ya puedes hacer el check-in:'), HER.nt('b', ' ' + r.t)],
        b: ['Ya lo hice', () => CHK.marca(r.id, 1)],
        go: () => CHK.abre(),
      }));
  },
  abre() {
    const out = h('div', { class: 'fzl' }),
      s = h(
        'select',
        {
          on: {
            change: () => {
              const V = CHK.lee();
              V.h = +s.value;
              FZ.gr('checkin', V);
              pin();
            },
          },
        },
        ...[24, 30, 36, 48, 72].map((x) => h('option', { value: x, 'data-nt': true }, x + ' h')),
      );
    s.value = CHK.lee().h;
    const pin = () => {
        const V = CHK.lee(),
          F = CHK.vuelos();
        out.replaceChildren(
          ...(F.length
            ? F.map((r) => {
                const y = !!V.ya[r.id],
                  o = r.h ? CHK.est(r, V) : null,
                  d = o && new Date(o.a);
                return h(
                  'div',
                  { class: 'fzi' + (y ? ' he' : '') },
                  HER.nt('i', y ? '✅' : o && o.e === 1 ? '🎫' : '✈️'),
                  h(
                    'div',
                    null,
                    HER.nt('b', r.t),
                    h('small', null, HER.nt('span', FZ.corta(r.f) + (r.h ? ' · ' + r.h : ''))),
                    h(
                      'small',
                      null,
                      !o
                        ? 'Pon la hora del vuelo en Reservas.'
                        : y
                          ? 'Check-in hecho'
                          : o.e === 2
                            ? 'Ya salió'
                            : o.e === 1
                              ? 'Abierto ahora'
                              : h(
                                  'span',
                                  null,
                                  h('span', null, 'Se abre el'),
                                  HER.nt('span', ' ' + FZ.corta(HER.iso(d)) + ' · ' + VLO.hm(d)),
                                ),
                    ),
                  ),
                  o && !o.e && !y
                    ? h(
                        'button',
                        {
                          type: 'button',
                          class: 'qx',
                          'aria-label': 'Agregar al calendario con alarma',
                          title: 'Agregar al calendario con alarma',
                          on: { click: () => FZ.ics('atlas-check-in.ics', [[d, '🎫', 'Haz el check-in']], r.t) },
                        },
                        '🗓️',
                      )
                    : null,
                  o && o.e !== 2
                    ? HER.btn(
                        y ? 'Deshacer' : 'Ya lo hice',
                        () => {
                          CHK.marca(r.id, !y);
                          pin();
                        },
                        'ghost sm',
                      )
                    : null,
                );
              })
            : [
                h(
                  'p',
                  { class: 'm' },
                  'No tienes vuelos anotados. Agrégalos en Reservas y te aviso cuando se abra el check-in.',
                ),
              ]),
        );
      },
      d = DZ.dia(
        'Check-in del vuelo',
        h('p', { class: 'm' }, 'Te aviso cuando ya puedes hacerlo, para elegir asiento a tiempo.'),
        FZ.campo('Se abre antes del vuelo', s),
        out,
        h(
          'div',
          { class: 'links' },
          HER.btn(
            'Ir a Reservas',
            () => {
              d.close();
              VIS.abre('reservas');
            },
            'ghost sm',
          ),
        ),
        FZ.nota('Cada aerolínea fija su plazo: revisa el tuyo. La cuenta usa la hora de este equipo.'),
      );
    pin();
  },
};
