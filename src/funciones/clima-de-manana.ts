import { byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { CLI } from '../viaje/clima';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LLU } from '../viaje/plan-lluvia';
import { MNN } from '../viaje/preparar-manana';
import { ROP } from '../viaje/que-ponerse';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- clima de mañana --- */
export const CLN = {
  lee() {
    const v = FZ.obj('clima-manana');
    return HER.esF(v.f) && byCode[v.c] && Array.isArray(v.v) && v.v.length >= 3 ? v : null;
  },
  calor: (v) => v[1] >= 32,
  async trae() {
    const { q, Q } = await PSD.hoy(),
      f = mas1(FZ.hoy(), 1),
      x = Q.find((y) => y.f === f);
    if (!x) return { q };
    const r = await LLU.dia(x, q);
    if (r.v) HER.graba('clima-manana', { f, c: x.c, n: r.g ? r.g.n : '', v: r.v });
    return { q, x, v: r.v, g: r.g };
  },
  aviso(X) {
    const o = CLN.lee();
    if (!o || o.f !== mas1(FZ.hoy(), 1) || new Date().getHours() < 15) return [];
    const ll = LLU.hay(o.v),
      ca = CLN.calor(o.v);
    if (!ll && !ca) return [];
    return [
      {
        k: 'cl',
        i: ll ? (LLU.nie(o.v) ? '❄️' : '☔') : '🥵',
        n: [
          h(
            'span',
            null,
            ll
              ? LLU.nie(o.v)
                ? 'Mañana se espera nieve: lleva abrigo'
                : 'Mañana se espera lluvia: deja listo el paraguas'
              : 'Mañana hará mucho calor: lleva agua y protector',
          ),
          HER.nt('b', ' ' + Math.round(o.v[1]) + '°'),
        ],
        b: ['Abrir', () => CLN.abre()],
        go: () => CLN.abre(),
      },
    ];
  },
  linea: (v) => [
    HER.nt('i', CLI.cod(v[0])[1]),
    h('span', null, CLI.cod(v[0])[2]),
    HER.nt('b', ' ' + Math.round(v[1]) + '° / ' + Math.round(v[2]) + '°'),
    v[3] != null ? HER.nt('span', ' · 💧 ' + v[3] + ' %') : null,
  ],
  async abre() {
    const c = h('div', { role: 'status' }, h('p', { class: 'm' }, 'Buscando el pronóstico…')),
      d = DZ.dia('Clima de mañana', c);
    let R;
    try {
      R = await CLN.trae();
    } catch (e) {
      R = {};
    }
    if (!c.isConnected) return;
    const { q, x, v } = R;
    if (!x) {
      c.replaceChildren(
        h('p', { class: 'm' }, 'Mañana no es un día de tu viaje. Mira el clima de tus destinos en Clima.'),
        h(
          'div',
          { class: 'links' },
          HER.btn('Ir a Clima', () => {
            d.close();
            VIS.ver('clima');
          }),
        ),
      );
      return;
    }
    c.replaceChildren(
      v
        ? h(
            'div',
            { class: 'fzt' },
            HER.nt('i', CLI.cod(v[0])[1]),
            HER.nt('strong', Math.round(v[1]) + '° / ' + Math.round(v[2]) + '°'),
            h('span', null, CLI.cod(v[0])[2]),
            v[3] != null
              ? h('span', null, h('span', null, 'Probabilidad de lluvia:'), HER.nt('b', ' ' + v[3] + ' %'))
              : null,
          )
        : h('p', { class: 'm' }, 'Todavía no hay pronóstico para mañana, o no hay conexión.'),
      v
        ? h(
            'ul',
            { class: 'psl' },
            LLU.hay(v) ? h('li', null, HER.nt('i', '☂️'), h('span', null, 'Lleva paraguas o impermeable.')) : null,
            CLN.calor(v)
              ? h('li', null, HER.nt('i', '🧴'), h('span', null, 'Protector solar, gorro y bastante agua.'))
              : null,
            v[2] <= 8 ? h('li', null, HER.nt('i', '🧣'), h('span', null, 'Abrígate por capas.')) : null,
            !LLU.hay(v) && !CLN.calor(v) && v[2] > 8
              ? h('li', null, HER.nt('i', '👍'), h('span', null, 'Buen día para estar afuera.'))
              : null,
          )
        : '',
      h(
        'div',
        { class: 'links' },
        LLU.hay(v)
          ? HER.btn('Ver plan para la lluvia', () => {
              d.close();
              LLU.abre(x, q);
            })
          : null,
        HER.btn('¿Qué me pongo hoy?', () => ROP.abre(), 'ghost'),
        HER.btn(
          'Preparar mañana',
          () => {
            d.close();
            MNN.abre();
          },
          'ghost',
        ),
      ),
    );
  },
};
