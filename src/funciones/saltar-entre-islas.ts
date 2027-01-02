import { ACM9 } from '../animaciones/copiloto-10';
import { toast } from '../nucleo/aviso';
import { h, sv } from '../nucleo/dom';
import { R10 } from '../viaje/ayudas-ronda-10';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 5. Saltar entre islas */
export const SAI = {
  k: 'r10-islas',
  abre() {
    const V = R10.lee(SAI.k);
    const lista = h('div', { class: 'r5l' }),
      svg = h('div'),
      pin = () => {
        R10.gr(SAI.k, V);
        const L = V.L,
          n = L.reduce((a, x) => a + (x.d || 0), 0);
        lista.replaceChildren(
          ...L.map((x, i) =>
            h(
              'div',
              { class: 'r5e' },
              h('b', null, HER.nt('span', i + 1 + '. '), HER.nt('span', x.n)),
              h(
                'small',
                null,
                HER.nt('span', String(x.d || 0)),
                HER.nt('span', ' '),
                h('span', null, (x.d || 0) === 1 ? 'noche' : 'noches'),
              ),
              x.f
                ? h('small', null, h('span', null, 'Ferry:'), HER.nt('span', ' ' + x.f + (x.h ? ' · ' + x.h : '')))
                : h('small', null, 'Ferry sin anotar'),
              x.q ? R10.mapa({ q: x.q, n: x.n }) : null,
              h(
                'div',
                { class: 'links' },
                ...R10.mueve(V.L, x, pin),
                HER.btn(
                  'Quitar',
                  () => {
                    const A = JSON.stringify(V);
                    V.L = V.L.filter((y) => y.id !== x.id);
                    pin();
                    HER.deshacer('Isla quitada', () => {
                      Object.assign(V, JSON.parse(A));
                      pin();
                    });
                  },
                  'ghost sm',
                ),
              ),
            ),
          ),
        );
        lista.append(
          h(
            'p',
            { class: 'm' },
            L.length
              ? [
                  h('span', null, 'Noches en islas:'),
                  HER.nt('span', ' ' + n + '. '),
                  h('span', null, 'Con un día de colchón antes del vuelo de vuelta:'),
                  HER.nt('span', ' ' + (n + 1) + '.'),
                ]
              : 'Agrega las islas en el orden en que las vas a visitar.',
          ),
        );
        const W = 280,
          H = 70,
          pts = L.map((_, i) => [20 + (i * (W - 40)) / Math.max(1, L.length - 1), 36]);
        const barco = sv('circle', { cx: pts[0] ? pts[0][0] : 20, cy: 36, r: 6 });
        svg.replaceChildren(
          sv(
            'svg',
            { class: 'r5svg', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' },
            sv('polyline', { points: pts.map((p) => p.join(',')).join(' ') }),
            ...pts.map((p) => sv('circle', { cx: p[0], cy: p[1], r: 4 })),
            barco,
          ),
        );
        if (pts.length > 1) ACM9.barco(barco, pts);
      },
      nom = h('input', {
        type: 'text',
        maxlength: '40',
        'aria-label': 'Nombre de la isla',
        placeholder: 'Ej.: Santorini',
      }),
      noc = h('input', { type: 'number', min: '0', max: '30', value: '2', 'aria-label': 'Noches' }),
      fer = h('input', {
        type: 'text',
        maxlength: '40',
        'aria-label': 'Ferry o barco',
        placeholder: 'Ej.: ferry de la mañana',
      }),
      hor = h('input', { type: 'time', 'aria-label': 'Hora del ferry' }),
      lug = h('input', {
        type: 'text',
        maxlength: '80',
        'aria-label': 'Lugar para el mapa',
        placeholder: 'Nombre para Google Maps',
      });
    DZ.dia(
      'Saltar entre islas',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Ordena las islas, las noches y el ferry. Los horarios los escribes tú: el Atlas no inventa salidas.',
        ),
        h(
          'form',
          {
            class: 'form',
            on: {
              submit: (e) => {
                e.preventDefault();
                const n = nom.value.trim();
                if (!n) {
                  nom.focus();
                  return;
                }
                if (V.L.length >= 12) {
                  toast('Puedes anotar hasta 12 islas');
                  return;
                }
                V.L.push({
                  id: HER.id(),
                  n,
                  d: Math.round(Math.max(0, Math.min(30, +noc.value || 0))),
                  f: fer.value.trim(),
                  h: hor.value,
                  q: lug.value.trim() || n,
                });
                nom.value = fer.value = hor.value = lug.value = '';
                pin();
                nom.focus();
              },
            },
          },
          h('label', { class: 'field' }, 'Isla', nom),
          h('label', { class: 'field' }, 'Noches', noc),
          h('label', { class: 'field' }, 'Ferry o barco', fer),
          h('label', { class: 'field' }, 'Hora', hor),
          h('label', { class: 'field' }, 'Lugar para el mapa', lug),
          h('button', { class: 'btn', type: 'submit' }, 'Agregar isla'),
        ),
        svg,
        lista,
        h(
          'p',
          { class: 'nota2' },
          'El día de colchón es para no perder el vuelo si un ferry se atrasa. Confirma cada salida con la naviera.',
        ),
      ),
    ).classList.add('r5f5');
    pin();
  },
};
