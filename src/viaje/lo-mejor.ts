import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { JUE } from './juegos';
import { VJ } from './preparar';
import { TMP } from './temporizadores';
import { DZ } from './ventana';

/* --- lo mejor del viaje: se ordena eligiendo entre dos --- */
export const TOP = {
  lee() {
    const v = store.get('top', null);
    return (Array.isArray(v) ? v : [])
      .filter((x) => typeof x === 'string' && x)
      .map((x) => x.slice(0, 40))
      .slice(0, 12);
  },
  abre() {
    const c = h('div'),
      pide = () => {
        const ta = h('textarea', { rows: '6', maxlength: '600', placeholder: 'Uno por línea' });
        ta.value = TOP.lee().join('\n');
        c.replaceChildren(
          h('label', { class: 'field' }, 'Lugares, comidas o momentos', ta),
          h(
            'div',
            { class: 'links' },
            HER.btn('Empezar', () => {
              const L = DZ.lineas(ta, 12);
              if (L.length < 3) {
                ta.focus();
                toast('Escribe al menos tres');
                return;
              }
              juega(JUE.baraja(L));
            }),
          ),
        );
      },
      /* inserción binaria: pocas preguntas para dejar la lista en orden */
      juega = async (L) => {
        const O = [];
        for (let i = 0; i < L.length; i++) {
          let a = 0,
            b = O.length;
          while (a < b) {
            const m = (a + b) >> 1,
              g = await duelo(L[i], O[m], i / L.length);
            if (g == null) return;
            if (g) b = m;
            else a = m + 1;
          }
          O.splice(a, 0, L[i]);
        }
        HER.graba('top', O);
        final(O, 1);
      },
      duelo = (x, y, f) =>
        new Promise((ok) => {
          if (!c.isConnected) {
            ok(null);
            return;
          }
          const B = JUE.baraja([
            [x, 1],
            [y, 0],
          ]).map(([n, g], i) => {
            const b = h(
              'button',
              {
                type: 'button',
                on: {
                  click: () => {
                    if (MOV.quieto()) {
                      ok(g);
                      return;
                    }
                    [...b.parentNode.children].forEach((z) => (z.style.pointerEvents = 'none'));
                    b.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 220 }).onfinish = () => ok(g);
                  },
                },
              },
              HER.nt('b', n),
            );
            if (!MOV.quieto())
              b.animate(
                [
                  { opacity: 0, transform: `translateX(${i ? 40 : -40}px)` },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 260, easing: MOV.curva },
              );
            return b;
          });
          c.replaceChildren(
            h('div', { class: 'dypb', 'aria-hidden': 'true' }, h('i', { style: `width:${f * 100}%` })),
            h('h4', { class: 'dzc' }, '¿Cuál te gustó más?'),
            h('div', { class: 'ezd' }, ...B),
          );
        }),
      final = (O, fi?) => {
        const po = h(
          'div',
          { class: 'ezu' },
          ...[1, 0, 2].map((i) => h('div', { class: 'p' + i }, HER.nt('b', O[i]), HER.nt('i', ['🥇', '🥈', '🥉'][i]))),
        );
        c.replaceChildren(
          po,
          ...(O.length > 3 ? [h('ol', { start: '4', class: 'ezs' }, ...O.slice(3).map((n) => HER.nt('li', n)))] : []),
          h(
            'div',
            { class: 'links' },
            HER.btn('Copiar la lista', () =>
              navigator.clipboard
                .writeText(O.map((n, i) => i + 1 + '. ' + n).join('\n'))
                .then(() => toast('Lista copiada'))
                .catch(() => toast('No se pudo copiar')),
            ),
            HER.btn('Hacerlo de nuevo', pide, 'ghost'),
          ),
        );
        if (!MOV.quieto())
          [...po.children].forEach((e, i) =>
            e.animate(
              [
                { transform: 'translateY(120px)', opacity: 0 },
                { transform: 'none', opacity: 1 },
              ],
              { duration: 560, delay: [260, 520, 0][i], easing: MOV.curva, fill: 'backwards' },
            ),
          );
        if (fi) ANI.fiesta(po);
      };
    DZ.dia('Lo mejor del viaje', h('p', { class: 'm' }, 'Elige entre dos, varias veces, y sale tu lista en orden.'), c);
    const L = TOP.lee();
    if (L.length >= 3) final(L);
    else pide();
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarTOP() {
  VJ.propias.push(
    'atlas-cuenta',
    'atlas-regla',
    'atlas-regla-u',
    'atlas-timers',
    'atlas-turnos',
    'atlas-top',
    'atlas-memorice-record',
  );
  TMP.anda();
}
