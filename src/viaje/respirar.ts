import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';

/* --- respirar: un círculo que marca el ritmo, para la turbulencia, los nervios o dormir --- */
export const AIR = {
  R: [
    ['Calma', [4, 0, 6, 0]],
    ['Pareja', [4, 4, 4, 4]],
    ['Para dormir', [4, 7, 8, 0]],
  ],
  T: ['Toma aire', 'Sostén', 'Suelta el aire', 'Espera'],
  k: 0,
  abre() {
    let tk = 0;
    const ci = h('div', { class: 'fjo', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      fa = h('b', { role: 'status' }, '¿Listo?'),
      nu = h('span', { 'data-nt': true, 'aria-hidden': 'true' }),
      vu = h('p', { class: 'm' }),
      es = (n) =>
        [...ci.children].forEach((e, i) => {
          e._e = n;
          e.style.transform = `scale(${n ? 1 - i * 0.16 : 0.38 - i * 0.06})`;
        }),
      para = () => {
        tk++;
        b.textContent = 'Empezar';
        fa.textContent = '¿Listo?';
        nu.textContent = '';
        vu.replaceChildren();
        [...ci.children].forEach((e) => (e.style.transitionDuration = '.6s'));
        es(0);
      },
      va = async () => {
        const t = ++tk;
        b.textContent = 'Detener';
        let v = 0;
        const P = AIR.R[AIR.k][1];
        while (t === tk && d.isConnected) {
          for (let f = 0; f < 4; f++) {
            if (!P[f]) continue;
            fa.textContent = AIR.T[f];
            if (f % 2 === 0) {
              [...ci.children].forEach((e) => (e.style.transitionDuration = P[f] + 's'));
              es(f === 0 ? 1 : 0);
            }
            for (let s = P[f]; (s as any) > (0 as any); (s as any)--) {
              nu.textContent = s;
              await new Promise((r) => setTimeout(r, 1000));
              if (t !== tk || !d.isConnected) return;
            }
          }
          v++;
          vu.replaceChildren(h('span', null, 'Respiraciones:'), HER.nt('b', ' ' + v));
        }
      },
      b = HER.btn('Empezar', () =>
        b.textContent === IDM.t('Detener') || b.dataset.on ? (delete b.dataset.on, para()) : ((b.dataset.on = 1), va()),
      ),
      seg = h(
        'div',
        { class: 'gseg', role: 'group', 'aria-label': 'Ritmo' },
        ...AIR.R.map(([n], i) =>
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': i === AIR.k,
              on: {
                click: (e) => {
                  AIR.k = i;
                  [...seg.children].forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget));
                  ri();
                  if (b.dataset.on) {
                    para();
                    va();
                  }
                },
              },
            },
            n,
          ),
        ),
      ),
      rt = h('p', { class: 'nota2' }),
      ri = () =>
        rt.replaceChildren(
          HER.nt('span', (AIR.R[AIR.k][1] as any).filter(Boolean).join(' · ') + ' '),
          h('span', null, 'segundos'),
        ),
      d = HAL.dia(
        'Respira',
        h('p', { class: 'm' }, 'Para la turbulencia, los nervios o para quedarte dormido. Sigue el círculo.'),
        h('div', { style: 'text-align:center' }, seg, rt),
        h('div', { class: 'fjc' }, ci, h('div', null, fa, nu)),
        h('div', { class: 'fjn' }, b, vu),
        h(
          'p',
          { class: 'nota2' },
          'Si te mareas, para y respira normal. No reemplaza la ayuda de un médico ni de la tripulación.',
        ),
      );
    d.classList.add('fjf');
    d.addEventListener('close', () => tk++);
    ri();
    es(0);
  },
};
