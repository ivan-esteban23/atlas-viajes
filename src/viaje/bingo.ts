import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { JUE } from './juegos';

/* --- bingo: cosas que casi siempre pasan en un viaje --- */
export const BIN = {
  L: [
    ['🐈', 'Un gato callejero'],
    ['🌅', 'Un amanecer'],
    ['🌈', 'Un arcoíris'],
    ['☔', 'Lluvia sorpresa'],
    ['🎶', 'Música en la calle'],
    ['🍦', 'Un helado típico'],
    ['🚲', 'Una bicicleta con flores'],
    ['👰', 'Una boda'],
    ['🗺️', 'Te pierdes un rato'],
    ['🤝', 'Un local te ayuda'],
    ['📸', 'Te piden una foto'],
    ['🧦', 'Un calcetín perdido'],
    ['🥾', 'Más de 15.000 pasos'],
    ['🍜', 'Un plato sin saber qué es'],
    ['🌶️', 'Algo demasiado picante'],
    ['🚂', 'Un tren antiguo'],
    ['🏮', 'Un mercado de noche'],
    ['🐦', 'Un pájaro que no conocías'],
    ['🎨', 'Un mural gigante'],
    ['🛶', 'Un bote pequeño'],
    ['🧃', 'Una bebida rara'],
    ['🗿', 'Una estatua divertida'],
    ['🎈', 'Un globo'],
    ['🌊', 'Pies en el agua'],
    ['🌕', 'La luna sobre la ciudad'],
    ['📚', 'Una librería linda'],
    ['🕍', 'Un templo o iglesia'],
    ['🧳', 'Una maleta igual a la tuya'],
    ['🗣️', 'Una palabra nueva'],
    ['🏠', 'Alguien de tu país'],
    ['😂', 'Un letrero mal traducido'],
    ['☕', 'El mejor café del viaje'],
    ['🐕', 'Un perro con ropa'],
    ['🌉', 'Un puente famoso'],
    ['🎁', 'Un regalo para alguien'],
    ['😴', 'Siesta en el transporte'],
    ['🍞', 'Olor a pan recién hecho'],
    ['💶', 'Una moneda rara'],
    ['🚕', 'Un taxista conversador'],
    ['🌳', 'Un árbol enorme'],
  ],
  R: [0, 1, 2, 3]
    .flatMap((i) => [[0, 1, 2, 3].map((j) => i * 4 + j), [0, 1, 2, 3].map((j) => j * 4 + i)])
    .concat([
      [0, 5, 10, 15],
      [3, 6, 9, 12],
    ]),
  saca: () => ({ b: JUE.baraja(BIN.L.map((_, i) => i)).slice(0, 16), m: [] }),
  lee() {
    const v = store.get('bingo', null),
      n = (x) => Number.isInteger(x) && x >= 0;
    return v &&
      Array.isArray(v.b) &&
      v.b.length === 16 &&
      v.b.every((x) => n(x) && x < BIN.L.length) &&
      new Set(v.b).size === 16
      ? { b: v.b, m: (Array.isArray(v.m) ? v.m : []).filter((x) => n(x) && x < 16) }
      : null;
  },
  li: (m) => BIN.R.filter((r) => r.every((i) => m.includes(i))),
  abre() {
    let V = BIN.lee();
    if (!V) {
      V = BIN.saca();
      HER.graba('bingo', V);
    }
    const g = h('div', { class: 'fjb' }),
      es = h('p', { class: 'm', role: 'status' }),
      est = () => {
        const n = BIN.li(V.m).length;
        es.replaceChildren(
          HER.nt('b', V.m.length + ' / 16 '),
          h('span', null, 'marcadas'),
          HER.nt('b', ' · ' + n + ' '),
          h('span', null, n === 1 ? 'línea' : 'líneas'),
        );
        const E = new Set(BIN.li(V.m).flat());
        [...g.children].forEach((b, i) => b.classList.toggle('li', E.has(i)));
      },
      pin = (nu) => {
        g.replaceChildren(
          ...V.b.map((k, i) =>
            h(
              'button',
              {
                type: 'button',
                'aria-pressed': V.m.includes(i),
                on: {
                  click: (e) => {
                    const b = e.currentTarget,
                      a = BIN.li(V.m),
                      y = V.m.includes(i);
                    V.m = y ? V.m.filter((x) => x !== i) : [...V.m, i];
                    HER.graba('bingo', V);
                    b.setAttribute('aria-pressed', !y);
                    est();
                    if (y) return;
                    const N = BIN.li(V.m).filter((r) => !a.some((z) => z.join() === r.join()));
                    if (!MOV.quieto())
                      b.animate(
                        [
                          { transform: 'scale(.86) rotate(-4deg)' },
                          { transform: 'scale(1.08) rotate(2deg)' },
                          { transform: 'none' },
                        ],
                        { duration: 340, easing: MOV.curva },
                      );
                    if (V.m.length === 16) {
                      toast('¡Bingo completo!');
                      ANI.fiesta(g, 60);
                    } else if (N.length) {
                      toast('¡Línea!');
                      ANI.fiesta(g, 30);
                      if (!MOV.quieto())
                        N.flat().forEach((x, j) =>
                          g.children[x].animate([{ scale: 1 }, { scale: 1.13 }, { scale: 1 }], {
                            duration: 380,
                            delay: 180 + (j % 4) * 90,
                          }),
                        );
                    }
                  },
                },
              },
              h('i', { 'aria-hidden': 'true' }, BIN.L[k][0]),
              h('span', null, BIN.L[k][1]),
            ),
          ),
        );
        est();
        if (nu && !MOV.quieto())
          [...g.children].forEach((b, i) =>
            b.animate(
              [
                { opacity: 0, transform: 'perspective(500px) rotateY(90deg)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 380, delay: ((i % 4) + Math.floor(i / 4)) * 55, easing: MOV.curva, fill: 'backwards' },
            ),
          );
      };
    HAL.dia(
      'Bingo de viaje',
      h('p', { class: 'm' }, 'Marca lo que te vaya pasando. Cuatro en línea y ganas.'),
      es,
      g,
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Cartón nuevo',
          () => {
            const A = V;
            V = BIN.saca();
            HER.graba('bingo', V);
            pin(1);
            if (A.m.length)
              HER.deshacer('Cartón cambiado', () => {
                V = A;
                HER.graba('bingo', V);
                if (g.isConnected) pin(1);
              });
          },
          'ghost',
        ),
      ),
    ).classList.add('fjf');
    pin(1);
  },
};
