import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { REV } from './revision';
import { mas1 } from './utiles';

/* --- dejar el hotel: lista corta para no olvidar nada; se marca de nuevo en cada alojamiento --- */
export const DEJ = {
  C: [
    ['doc', '🛂', 'Pasaporte y documentos'],
    ['caj', '🔐', 'Caja fuerte vacía y abierta'],
    ['car', '🔌', 'Cargadores y adaptadores'],
    ['ban', '🪥', 'Baño: cepillo, remedios y ducha'],
    ['clo', '👕', 'Clóset, cajones y ropa colgada'],
    ['cam', '🛏️', 'Debajo de la cama y entre las sábanas'],
    ['ref', '🧃', 'Refrigerador'],
    ['lla', '🗝️', 'Llave o tarjeta devuelta'],
    ['cta', '🧾', 'Cuenta y depósito al día'],
  ],
  k: '',
  lee() {
    const v = store.get('dejar', {}),
      o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    return {
      own: (Array.isArray(o.own) ? o.own : [])
        .filter((x) => x && typeof x.id === 'string' && typeof x.t === 'string')
        .slice(0, 30)
        .map((x) => ({ id: x.id, t: x.t.slice(0, 80) })),
      ch: o.ch && typeof o.ch === 'object' && !Array.isArray(o.ch) ? o.ch : {},
    };
  },
  hoteles() {
    const h0 = HER.iso(new Date());
    return HER.lee('reservas')
      .L.filter((r) => r.k === 'hotel' && (r.f2 || mas1(r.f, 1)) >= h0)
      .sort(RSV.ord);
  },
  sale: (f) => HER.lee('reservas').L.find((r) => r.k === 'hotel' && f && (r.f2 || mas1(r.f, 1)) === f),
  marca(k, id, si) {
    const V = DEJ.lee(),
      o = (V.ch[k] = V.ch[k] || {});
    if (si) o[id] = 1;
    else delete o[id];
    const K = Object.keys(V.ch);
    if (K.length > 30) delete V.ch[K.find((y) => y !== k)];
    HER.graba('dejar', V);
  },
  /* en Hoy, solo el día que se deja un alojamiento */
  caja(x) {
    const r = DEJ.sale(x.f);
    if (!r) return null;
    const V = DEJ.lee(),
      n = DEJ.C.length + V.own.length,
      l = Object.keys(V.ch[r.id] || {}).length;
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Hoy dejas el hotel'),
      HER.nt('p', r.t),
      h('p', { class: 'm' }, h('span', null, 'Revisado:'), HER.nt('span', ' ' + Math.min(l, n) + ' / ' + n)),
      h(
        'div',
        { class: 'links' },
        HER.btn('Revisar la pieza', () => DEJ.abre(r.id), 'sm'),
      ),
    );
  },
  abre(k?) {
    const H = DEJ.hoteles(),
      h0 = HER.iso(new Date());
    DEJ.k = k || (DEJ.sale(h0) || H[0] || { id: 'otro' }).id;
    const an = ANI.anillo(),
      out = h('div'),
      i = h('input', {
        type: 'text',
        maxlength: '80',
        autocomplete: 'off',
        placeholder: 'Ej.: paraguas en la entrada',
        'aria-label': 'Agregar algo a la lista',
      }),
      cu = () => {
        const V = DEJ.lee(),
          T = [...DEJ.C.map((x) => x[0]), ...V.own.map((x) => x.id)],
          o = V.ch[DEJ.k] || {},
          n = T.filter((y) => o[y]).length;
        an.pon(n / T.length);
        return n === T.length;
      },
      pin = () => {
        const V = DEJ.lee(),
          o = V.ch[DEJ.k] || {},
          li = (id, ic, t, mio?) =>
            h(
              'li',
              { class: o[id] ? 'he' : '' },
              h(
                'label',
                null,
                h('input', {
                  type: 'checkbox',
                  checked: o[id] ? '' : null,
                  on: {
                    change: (e) => {
                      DEJ.marca(DEJ.k, id, e.target.checked);
                      e.target.closest('li').classList.toggle('he', e.target.checked);
                      if (cu() && e.target.checked) {
                        ANI.fiesta(an.e);
                        toast('Todo listo. ¡Buen viaje!');
                      }
                    },
                  },
                }),
                h('i', { 'aria-hidden': 'true' }, ic),
                mio ? HER.nt('span', t) : h('span', null, t),
              ),
              mio
                ? h(
                    'button',
                    {
                      class: 'qx',
                      type: 'button',
                      'aria-label': 'Quitar',
                      on: {
                        click: () => {
                          const W = DEJ.lee();
                          W.own = W.own.filter((y) => y.id !== id);
                          Object.values(W.ch).forEach((y) => delete y[id]);
                          HER.graba('dejar', W);
                          pin();
                        },
                      },
                    },
                    '×',
                  )
                : null,
            );
        out.replaceChildren(
          h(
            'ul',
            { class: 'djl' },
            ...DEJ.C.map(([id, ic, t]) => li(id, ic, t)),
            ...V.own.map((x) => li(x.id, '•', x.t, 1)),
          ),
        );
        cu();
      };
    HAL.dia(
      'Dejar el hotel',
      h(
        'div',
        { class: 'tra0' },
        an.e,
        h('p', { class: 'm' }, 'Date una vuelta por la pieza antes de entregar la llave.'),
      ),
      H.length
        ? h(
            'div',
            { class: 'chips' },
            ...H.slice(0, 6).map((r) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'data-nt': true,
                  'aria-pressed': r.id === DEJ.k,
                  on: {
                    click: (e) => {
                      DEJ.k = r.id;
                      [...e.currentTarget.parentNode.children].forEach((b) =>
                        b.setAttribute('aria-pressed', b === e.currentTarget),
                      );
                      pin();
                    },
                  },
                },
                r.t + (r.f2 ? ' · ' + REV.fecha(r.f2) : ''),
              ),
            ),
          )
        : null,
      out,
      h(
        'form',
        {
          class: 'djf',
          on: {
            submit: (e) => {
              e.preventDefault();
              const t = i.value.trim();
              if (!t) {
                i.focus();
                return;
              }
              const V = DEJ.lee();
              if (V.own.length >= 30) return;
              V.own.push({ id: HER.id(), t });
              HER.graba('dejar', V);
              i.value = '';
              pin();
            },
          },
        },
        h('label', { class: 'field' }, i),
        h('button', { class: 'btn ghost', type: 'submit' }, 'Agregar'),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Desmarcar todo',
          () => {
            const V = DEJ.lee();
            delete V.ch[DEJ.k];
            HER.graba('dejar', V);
            pin();
          },
          'ghost sm',
        ),
      ),
    );
    pin();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarDEJ() {
  VJ.propias.push('atlas-estadias', 'atlas-auto', 'atlas-dejar');
}
