import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- a quién le toca, con la cuenta de cada uno --- */
export const TUR = {
  T: ['Pagar', 'Manejar', 'Elegir dónde comer', 'Guiar con el mapa', 'Lavar los platos'],
  lee() {
    const v = store.get('turnos', null) || {},
      G = store.get('grupo', null),
      P = [
        ...new Set(
          (Array.isArray(v.P) ? v.P : Array.isArray(G) ? G : [])
            .filter((x) => typeof x === 'string' && x.trim())
            .map((x) => x.slice(0, 40)),
        ),
      ].slice(0, 12),
      n = (x) => (Number.isInteger(x) && x >= 0 && x < 1e5 ? x : 0);
    return {
      P,
      T: TUR.T.map((_, k) => {
        const x = (Array.isArray(v.T) && v.T[k]) || {};
        return {
          i: P.length ? n(x.i) % P.length : 0,
          h: Object.fromEntries(P.map((p) => [p, n((x.h || {})[p as any])])),
        };
      }),
      k: n(v.k) % TUR.T.length,
    };
  },
  abre() {
    let V = TUR.lee();
    const c = h('div'),
      gr = () => HER.graba('turnos', V),
      gente = () => {
        const ta = h('textarea', { rows: '5', maxlength: '600', placeholder: 'Un nombre por línea' });
        ta.value = V.P.join('\n');
        c.replaceChildren(
          h('label', { class: 'field' }, 'Quiénes van', ta),
          h(
            'div',
            { class: 'links' },
            HER.btn('Listo', () => {
              const L = DZ.lineas(ta, 12);
              if (L.length < 2) {
                ta.focus();
                toast('Escribe al menos dos nombres');
                return;
              }
              const Q = V.T.map((x) => V.P[x.i]);
              V.P = L;
              V.T = V.T.map((x, k) => ({
                i: Math.max(0, L.indexOf(Q[k])),
                h: Object.fromEntries(L.map((p) => [p, x.h[p as any] || 0])),
              }));
              gr();
              pin();
            }),
          ),
        );
      },
      pin = (d?) => {
        if (V.P.length < 2) {
          gente();
          return;
        }
        const x = V.T[V.k],
          to = h('strong', { 'data-nt': true }, V.P[x.i]),
          s = h(
            'select',
            {
              on: {
                change: () => {
                  V.k = +s.value;
                  gr();
                  pin(1);
                },
              },
            },
            ...TUR.T.map((t, i) => h('option', { value: String(i) }, t)),
          );
        s.value = String(V.k);
        const pasa = (n) => {
            const a = JSON.stringify(V);
            if (n) x.h[V.P[x.i] as any]++;
            x.i = (x.i + 1) % V.P.length;
            gr();
            pin(1);
            if (n)
              HER.deshacer('Turno anotado', () => {
                V = JSON.parse(a);
                gr();
                if (c.isConnected) pin();
              });
          },
          mx = Math.max(1, ...(Object.values(x.h) as any));
        c.replaceChildren(
          h('label', { class: 'field' }, 'Para qué', s),
          h('div', { class: 'eza' }, h('small', null, 'Le toca a'), to),
          h(
            'div',
            { class: 'links', style: 'justify-content:center' },
            HER.btn('Ya lo hizo', () => pasa(1)),
            HER.btn('Saltar', () => pasa(0), 'ghost'),
          ),
          h(
            'div',
            { class: 'ezq' },
            ...V.P.map((p, i) =>
              h(
                'div',
                { class: i === x.i ? 'yo' : '' },
                HER.nt('span', p),
                h('div', { 'aria-hidden': 'true' }, h('i', { style: `width:${(x.h[p as any] / mx) * 100}%` })),
                HER.nt('b', String(x.h[p as any])),
              ),
            ),
          ),
          h('div', { class: 'links' }, HER.btn('Cambiar nombres', gente, 'ghost sm')),
        );
        if (d && !MOV.quieto())
          to.animate(
            [
              { transform: 'perspective(500px) rotateX(-90deg)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 420, easing: MOV.curva },
          );
      };
    DZ.dia(
      '¿A quién le toca?',
      h('p', { class: 'm' }, 'Turnos justos para pagar, manejar o elegir, con la cuenta de cada uno.'),
      c,
    );
    pin();
  },
};
