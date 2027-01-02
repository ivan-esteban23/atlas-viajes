import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';

/* --- letrero grande: para el aeropuerto o para encontrarse entre mucha gente --- */
export const LTR = {
  C: [
    ['#ffb627', 'Ámbar'],
    ['#4be37a', 'Verde'],
    ['#ff5b4d', 'Rojo'],
    ['#ffffff', 'Blanco'],
  ],
  lee() {
    const v = store.get('letrero', null) || {};
    return {
      t: typeof v.t === 'string' ? v.t.slice(0, 60) : '',
      c: LTR.C.some((x) => x[0] === v.c) ? v.c : LTR.C[0][0],
    };
  },
  muestra(o) {
    const s = h('b', { 'data-nt': true }, o.t),
      d = h(
        'dialog',
        { class: 'fjl', 'aria-label': 'Letrero', style: 'color:' + o.c },
        h('div', { class: 'fjv' }, s),
        h('button', { type: 'button', 'aria-label': 'Cerrar', on: { click: () => d.close() } }, '✕'),
      );
    let pa = null,
      an = null;
    const pon = () => {
      if (an) an.cancel();
      const W = innerWidth,
        H = innerHeight;
      s.style.fontSize = Math.min(H * 0.62, W * 0.62) + 'px';
      const w = s.offsetWidth;
      if (MOV.quieto() || w <= W * 0.94) {
        s.style.fontSize = Math.min(H * 0.62, W * 0.62) * Math.min(1, (W * 0.9) / w) + 'px';
        s.style.left = '50%';
        s.style.translate = '-50% -50%';
        return;
      }
      s.style.left = '0';
      s.style.translate = '0 -50%';
      an = s.animate([{ transform: `translateX(${W}px)` }, { transform: `translateX(${-w}px)` }], {
        duration: ((W + w) / Math.max(260, W * 0.42)) * 1000,
        iterations: Infinity,
      });
    };
    d.addEventListener('close', () => {
      removeEventListener('resize', pon);
      if (pa) pa.release().catch(() => {});
      d.remove();
    });
    document.body.append(d);
    d.showModal();
    pon();
    addEventListener('resize', pon);
    if (navigator.wakeLock)
      navigator.wakeLock
        .request('screen')
        .then((x) => {
          if (d.isConnected) pa = x;
          else x.release();
        })
        .catch(() => {});
    return d;
  },
  abre() {
    const o = LTR.lee(),
      t = h('input', {
        type: 'text',
        maxlength: '60',
        autocomplete: 'off',
        placeholder: 'Ej.: Familia Soto',
        value: o.t || null,
      }),
      ch = h(
        'div',
        { class: 'chips', role: 'group', 'aria-label': 'Color de las letras' },
        ...LTR.C.map(([c, n]) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'aria-pressed': c === o.c,
              on: {
                click: (e) => {
                  o.c = c;
                  [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                },
              },
            },
            h('i', { class: 'fjp', style: 'background:' + c }),
            n,
          ),
        ),
      );
    HAL.dia(
      'Letrero grande',
      h(
        'p',
        { class: 'm' },
        'Tu teléfono como cartel: para que te encuentren en el aeropuerto o entre mucha gente. Ponlo de lado.',
      ),
      h(
        'form',
        {
          class: 'plf',
          on: {
            submit: (e) => {
              e.preventDefault();
              o.t = t.value.trim();
              if (!o.t) {
                t.focus();
                toast('Escribe qué dirá el letrero');
                return;
              }
              HER.graba('letrero', o);
              LTR.muestra(o);
            },
          },
        },
        h('label', { class: 'field' }, 'Qué dirá', t),
        ch,
        h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Mostrar')),
      ),
    ).classList.add('fjf');
  },
};
