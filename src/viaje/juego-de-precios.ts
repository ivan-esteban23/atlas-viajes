import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { h } from '../nucleo/dom';
import { LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON, clp } from '../nucleo/moneda';
import { MNO } from './a-mano';
import { BAN } from './banderas';
import { HER } from './herramientas';
import { JUE } from './juegos';
import { DZ } from './ventana';

/* --- juego: cuál de dos países cuesta más por día --- */
export const CAR = {
  async abre() {
    if (!(await DZ.mapa())) return;
    const X = Object.keys(MNO.J).filter((c) => byCode[c] && BAN.hay(c) >= 0 && MNO.J[c].d[S.lv] > 0),
      pr = (c) => MNO.J[c].d[S.lv];
    let ra = 0,
      re = store.get('precios-record', 0);
    if (!Number.isInteger(re) || re < 0) re = 0;
    const ma = h('p', { class: 'dzc', role: 'status' }),
      ca = h('div', { class: 'dyv' }),
      pie = h('div', { class: 'links', style: 'justify-content:center' }),
      marca = () =>
        ma.replaceChildren(
          h('span', null, 'Racha:'),
          HER.nt('b', ' ' + ra + ' · '),
          h('span', null, 'Récord:'),
          HER.nt('b', ' ' + re),
        ),
      nueva = () => {
        let a,
          b,
          k = 0;
        do {
          [a, b] = JUE.baraja(X).slice(0, 2);
        } while (Math.max(pr(a), pr(b)) / Math.min(pr(a), pr(b)) < 1.15 && k++ < 200);
        pie.replaceChildren();
        marca();
        let ya = 0;
        const B = [a, b].map((c) =>
          h(
            'button',
            {
              type: 'button',
              on: {
                click: () => {
                  if (ya) return;
                  ya = 1;
                  const o = c === a ? b : a,
                    si = pr(c) >= pr(o);
                  if (si) {
                    ra++;
                    if (ra > re) {
                      re = ra;
                      store.set('precios-record', re);
                    }
                  }
                  [a, b].forEach((x, i) => {
                    const e = B[i],
                      s = e.querySelector('strong'),
                      v = pr(x);
                    e.classList.add(v >= pr(x === a ? b : a) ? 'si' : 'no');
                    e.setAttribute('aria-disabled', 'true');
                    if (MOV.quieto()) {
                      s.textContent = clp(MON.mil(v));
                      return;
                    }
                    const i0 = performance.now(),
                      cu = (n) => {
                        const f = Math.max(0, Math.min(1, (n - i0) / 700));
                        s.textContent = clp(MON.mil(v * (1 - (1 - f) ** 3)));
                        if (f < 1 && s.isConnected) requestAnimationFrame(cu);
                        else s.textContent = clp(MON.mil(v));
                      };
                    requestAnimationFrame(cu);
                  });
                  marca();
                  if (!si && !MOV.quieto())
                    ca.animate(
                      [
                        { transform: 'none' },
                        { transform: 'translateX(-10px)' },
                        { transform: 'translateX(10px)' },
                        { transform: 'translateX(-6px)' },
                        { transform: 'none' },
                      ],
                      { duration: 360 },
                    );
                  if (si && ra % 5 === 0) ANI.fiesta(ca);
                  ma.prepend(h('span', null, si ? '¡Correcto!' : 'Era el otro.'), HER.nt('span', ' '));
                  if (!si) ra = 0;
                  pie.replaceChildren(HER.btn(si ? 'Siguiente' : 'Jugar otra vez', nueva));
                  pie.firstChild.focus({ preventScroll: true });
                },
              },
            },
            BAN.e(c),
            HER.nt('b', IDM.nom(c)),
            h('strong', { 'data-nt': true }, '?'),
          ),
        );
        ca.replaceChildren(B[0], HER.nt('em', 'vs'), B[1]);
        if (!MOV.quieto())
          B.forEach((e, i) =>
            e.animate(
              [
                { opacity: 0, transform: `translateX(${i ? 50 : -50}px)` },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 420, easing: MOV.curva },
            ),
          );
      };
    DZ.dia(
      '¿Cuál es más caro?',
      h('p', { class: 'm' }, 'Toca el país donde se gasta más por día.'),
      ca,
      ma,
      pie,
      h(
        'p',
        { class: 'nota2' },
        h('span', null, 'Compara el gasto diario estimado del Atlas, por persona.'),
        HER.nt('span', ' ' + LVN[S.lv]),
      ),
    );
    nueva();
  },
};
