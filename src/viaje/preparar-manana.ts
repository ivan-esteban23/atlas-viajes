import { ANI } from '../animaciones/nuevas';
import { MVI } from '../animaciones/ventanas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MNO } from './a-mano';
import { CLI } from './clima';
import { DEJ } from './dejar-hotel';
import { VLO } from './dia-del-vuelo';
import { HAL } from './encontrar-destino';
import { FER } from './feriados';
import { HER } from './herramientas';
import { HOY } from './hoy';
import { LLU } from './plan-lluvia';
import { VJ } from './preparar';
import { REV } from './revision';
import { mas1 } from './utiles';

/* --- preparar mañana: hora de levantarse, clima y lista corta para la noche anterior --- */
export const MNN = {
  C: [
    ['tel', '🔋', 'Teléfono y batería cargando'],
    ['map', '🗺️', 'Países guardados para usar sin internet'],
    ['ent', '🎟️', 'Entradas y códigos a mano'],
    ['efe', '💵', 'Efectivo y tarjeta'],
    ['rop', '👕', 'Ropa lista'],
    ['agu', '💧', 'Botella de agua'],
    ['ala', '⏰', 'Alarma puesta'],
  ],
  p: 60,
  v: 30,
  lee() {
    const v = store.get('manana', {});
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  },
  /* lo primero con hora; si es un vuelo, manda la hora de levantarse del Día del vuelo */
  sale(x, q) {
    const y = HOY.lista(x, q)
      .filter((y) => y.h)
      .sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0))[0];
    if (!y) return null;
    const t = y.r ? y.r.t : y.p ? IDM.t(y.p.n) : y.a.t;
    if (y.r && y.r.k === 'vuelo') {
      const o = VLO.dato(y.r.id),
        P = VLO.pasos(x.f || HER.iso(new Date()), y.h, o);
      return { t, h: y.h, d: P[0][0], vu: 1 };
    }
    const [a, m, d] = (x.f || HER.iso(new Date())).split('-').map(Number),
      [H, M] = y.h.split(':').map(Number);
    return { t, h: y.h, d: new Date(a, m - 1, d, H, M - MNN.p - MNN.v) };
  },
  ropa(v) {
    const o = [];
    if (LLU.hay(v)) o.push(LLU.nie(v) ? 'Botas y guantes' : 'Paraguas o impermeable');
    if (v[1] <= 10) o.push('Abrigo grueso');
    else if (v[2] <= 14) o.push('Una capa más para la mañana y la noche');
    if (v[1] >= 27) o.push('Gorro, agua y protector solar');
    if (!o.length) o.push('Ropa cómoda, sin nada especial');
    return o;
  },
  async abre(k?) {
    let q;
    try {
      q = await HER.datos();
      await Promise.all([MNO.lee(), FER.lee().catch(() => {})]);
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const Q = HER.dias(q);
    if (!Q.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    const mn = mas1(HER.iso(new Date()), 1),
      ya = Q.findIndex((x) => x.f === mn);
    let i = k != null && Q[k] ? k : ya >= 0 ? ya : 0,
      tk = 0;
    const out = h('div'),
      an = ANI.anillo(),
      num = (k, t) => {
        const s = h(
          'select',
          {
            on: {
              change: (e) => {
                MNN[k] = +e.target.value;
                pin();
              },
            },
          },
          ...[0, 15, 30, 45, 60, 75, 90, 120].map((m) => h('option', { value: m, 'data-nt': true }, m + ' min')),
        );
        s.value = MNN[k];
        return h('label', { class: 'field' }, t, s);
      },
      s = h(
        'select',
        {
          on: {
            change: (e) => {
              i = +e.target.value;
              pin();
            },
          },
        },
        ...Q.map((x, j) =>
          h(
            'option',
            { value: j, 'data-nt': true },
            (x.f ? REV.fecha(x.f) + ' · ' : '') + IDM.nom(x.c) + ' · ' + IDM.t('Día ' + (x.j + 1)),
          ),
        ),
      );
    s.value = i;
    const pin = () => {
      const t = ++tk,
        x = Q[i],
        a = MNN.sale(x, q),
        cl = h('div'),
        id = x.f || 'd' + i,
        fe = x.f && FER.J ? FER.dia(x.c, x.f) : null,
        mu = Q[i - 1] && Q[i - 1].c !== x.c,
        ho = DEJ.sale(x.f),
        L = [
          ...MNN.C,
          ...(mu || ho ? [['mal', '🧳', 'Maleta cerrada, menos lo de la noche']] : []),
          ...(mu ? [['pas', '🛂', 'Pasaporte y documentos']] : []),
        ],
        o = MNN.lee()[id] || {},
        cu = () => {
          const V = MNN.lee()[id] || {},
            n = L.filter((y) => V[y[0]]).length;
          an.pon(n / L.length);
          return n === L.length;
        };
      out.replaceChildren(
        a ? MVI.alba(a.d) : '',
        a
          ? h(
              'div',
              { class: 'mnh' },
              HER.nt('strong', VLO.hm(a.d)),
              h(
                'div',
                null,
                h('b', null, 'Levántate a esta hora'),
                x.f && HER.iso(a.d) !== x.f ? h('small', null, 'Es la noche anterior') : null,
                h('small', null, h('span', null, 'Lo primero:'), HER.nt('span', ' ' + a.h + ' · ' + a.t)),
              ),
            )
          : h('p', { class: 'm' }, 'No hay nada con hora ese día: puedes dormir sin alarma.'),
        a && !a.vu
          ? h('div', { class: 'form' }, num('p', 'Para arreglarte'), num('v', 'Para llegar'))
          : a
            ? h('p', { class: 'nota2' }, 'Sale del Día del vuelo: ahí puedes cambiar el traslado y la antelación.')
            : '',
        fe ? h('p', { class: 'avi1 mal' }, h('span', null, 'Este día es feriado:'), HER.nt('b', ' ' + fe.n)) : '',
        cl,
        h('div', { class: 'tra0' }, an.e, h('p', { class: 'm' }, 'Déjalo listo esta noche')),
        h(
          'ul',
          { class: 'djl' },
          ...L.map(([c, ic, n]) =>
            h(
              'li',
              { class: o[c] ? 'he' : '' },
              h(
                'label',
                null,
                h('input', {
                  type: 'checkbox',
                  checked: o[c] ? '' : null,
                  on: {
                    change: (e) => {
                      const V = MNN.lee(),
                        W = (V[id] = V[id] || {});
                      e.target.checked ? (W[c] = 1) : delete W[c];
                      const K = Object.keys(V);
                      if (K.length > 12) delete V[K.find((y) => y !== id)];
                      HER.graba('manana', V);
                      e.target.closest('li').classList.toggle('he', e.target.checked);
                      if (cu() && e.target.checked) {
                        ANI.fiesta(an.e);
                        toast('Todo listo. ¡Que descanses!');
                      }
                    },
                  },
                }),
                h('i', { 'aria-hidden': 'true' }, ic),
                h('span', null, n),
              ),
            ),
          ),
        ),
        a && x.f && a.d > new Date()
          ? h(
              'div',
              { class: 'links' },
              HER.btn(
                'Agregar la alarma al calendario',
                () =>
                  VJ.bajar(
                    'atlas-alarma-' + x.f + '.ics',
                    VLO.ics([[a.d, '⏰', 'Levántate y prepárate']], a.h + ' · ' + a.t),
                    'text/calendar',
                  ).catch(() => toast('No se pudo guardar')),
                'sm',
              ),
            )
          : '',
      );
      cu();
      LLU.dia(x, q)
        .then(({ v, g }) => {
          if (t !== tk || !v) return;
          const w = CLI.cod(v[0]);
          cl.replaceChildren(
            h(
              'div',
              { class: 'cbw' },
              h(
                'div',
                null,
                HER.nt('span', w[1] + ' '),
                h('b', null, w[2]),
                HER.nt('span', ' · ' + v[2] + ' – ' + v[1] + ' °C'),
              ),
              h('ul', null, ...MNN.ropa(v).map((y) => h('li', null, y))),
            ),
          );
        })
        .catch(() => {});
    };
    HAL.dia(
      'Preparar mañana',
      h('p', { class: 'm' }, 'Lo de mañana, revisado en un minuto antes de dormir.'),
      h('label', { class: 'field' }, 'Día', s),
      out,
    ).classList.add('mnd');
    pin();
  },
};
