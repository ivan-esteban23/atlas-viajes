import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- la fila: mide a qué ritmo avanza y calcula lo que falta --- */
export const FIL = {
  v: null,
  abre() {
    const V = (FIL.v = FIL.v || { n: 0, T: [], t0: 0 }),
      n = h('input', {
        type: 'number',
        inputmode: 'numeric',
        min: '1',
        max: '500',
        value: V.n || null,
        placeholder: '12',
      }),
      ge = h('div', { class: 'dzq', 'aria-hidden': 'true', 'data-nt': true }),
      ti = h('b', { class: 'dzt', 'data-nt': true }),
      tx = h('p', { class: 'm', role: 'status' }),
      cue = h('div', null),
      G = ['🧍', '🧍‍♀️', '🧍‍♂️'];
    let iv = 0;
    const falta = () => {
        if (!V.T.length) return null;
        const u = V.T.at(-1),
          m = (u - V.t0) / V.T.length;
        return Math.max(0, V.n * m - (Date.now() - u));
      },
      cu = () => {
        const x = falta();
        if (!V.t0) {
          ti.textContent = '';
          tx.textContent = 'Cuenta a las personas que tienes delante.';
          return;
        }
        if (!V.n) {
          ti.textContent = '🎉';
          tx.textContent = '¡Te toca!';
          return;
        }
        ti.textContent = x == null ? '…' : '≈ ' + (x < 6e4 ? '1' : Math.ceil(x / 6e4)) + ' min';
        tx.textContent = x == null ? 'Toca el botón cuando avance alguien.' : 'Falta esto, al ritmo que va la fila.';
      },
      dib = () => {
        const k = Math.min(V.n, 14);
        ge.replaceChildren(
          ...Array.from({ length: k }, (_, i) => h('i', null, G[(V.T.length + i) % 3])),
          h('i', { class: 'yo' }, '🙋'),
          V.n > 14 ? h('small', null, '+' + (V.n - 14)) : '',
        );
      },
      pin = () => {
        cue.replaceChildren(
          V.t0
            ? h(
                'div',
                { class: 'links' },
                V.n ? HER.btn('Avanzó uno', av) : null,
                V.T.length
                  ? HER.btn(
                      'Me equivoqué',
                      () => {
                        V.T.pop();
                        V.n++;
                        pin();
                      },
                      'ghost',
                    )
                  : null,
                HER.btn(
                  'Empezar de nuevo',
                  () => {
                    Object.assign(V, { n: 0, T: [], t0: 0 });
                    n.value = '';
                    pin();
                  },
                  'ghost',
                ),
              )
            : h(
                'form',
                {
                  class: 'form',
                  on: {
                    submit: (e) => {
                      e.preventDefault();
                      const x = Math.floor(+n.value);
                      if (!(x > 0 && x <= 500)) {
                        n.focus();
                        toast('Escribe cuántas personas hay');
                        return;
                      }
                      V.n = x;
                      V.t0 = Date.now();
                      V.T = [];
                      pin();
                    },
                  },
                },
                h('label', { class: 'field' }, 'Personas delante de ti', n),
                h('button', { class: 'btn', type: 'submit' }, 'Empezar'),
              ),
        );
        dib();
        cu();
      },
      av = () => {
        if (!V.n) return;
        V.n--;
        V.T.push(Date.now());
        const pr = ge.firstElementChild,
          a = () => {
            pin();
            if (!V.n) ANI.fiesta(ge);
          };
        if (MOV.quieto() || !pr || !V.n) {
          a();
          return;
        }
        const w = pr.offsetWidth,
          x = pr.offsetLeft,
          c = pr.cloneNode(true);
        c.className = 'va';
        c.style.left = x + 'px';
        c.style.top = pr.offsetTop + 'px';
        pin();
        ge.append(c);
        [...ge.children].forEach((e) => {
          if (e !== c)
            e.animate(
              [
                { transform: `translateX(${w}px)` },
                { transform: `translateX(${w / 2}px) translateY(-7px)` },
                { transform: 'none' },
              ],
              { duration: 420, easing: MOV.curva },
            );
        });
        c.animate(
          [
            { transform: 'none', opacity: 1 },
            { transform: 'translateX(-46px) rotate(-8deg)', opacity: 0 },
          ],
          { duration: 420, easing: 'ease-in', fill: 'forwards' },
        ).onfinish = () => c.remove();
      };
    const d = DZ.dia(
      '¿Cuánto falta en la fila?',
      h('p', { class: 'm' }, 'Migración, un museo o la comida: marca cuando avanza alguien y te decimos cuánto falta.'),
      ge,
      h('div', { class: 'dzc' }, ti, tx),
      cue,
    );
    iv = setInterval(cu, 5000);
    d.addEventListener('close', () => clearInterval(iv));
    pin();
  },
};
