import { MOV } from '../animaciones/movimiento';
import { FJA } from '../animaciones/movimientos-sueltos';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { PLAN } from '../nucleo/plan';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* --- carta para después: se escribe ahora y se abre en la fecha elegida --- */
export const CRT = {
  lee() {
    const v = store.get('cartas', []);
    return (Array.isArray(v) ? v : [])
      .filter((x) => x && typeof x.id === 'string' && typeof x.t === 'string' && x.t && HER.esF(x.f))
      .slice(0, 50)
      .map((x) => ({ id: x.id, t: x.t.slice(0, 5000), f: x.f, c: HER.esF(x.c) ? x.c : '', v: x.v ? 1 : 0 }));
  },
  lista: () => CRT.lee().filter((x) => !x.v && x.f <= HER.iso(new Date())),
  sobre(x) {
    const so = h(
        'div',
        { class: 'fjs', 'aria-hidden': 'true' },
        h('i', { class: 'pa' }),
        h('i', { class: 'ho' }),
        h('i', { class: 'fr' }),
        h('i', { class: 'so' }, '♥'),
      ),
      tx = h(
        'div',
        { class: 'fjy' },
        HER.nt('p', x.t),
        h(
          'small',
          null,
          x.c ? h('span', null, 'La escribiste el') : null,
          x.c ? HER.nt('span', ' ' + HER.largo(x.c)) : null,
        ),
      ),
      d = HAL.dia('Tu carta', so, tx);
    d.classList.add('fjf');
    const L = CRT.lee(),
      y = L.find((z) => z.id === x.id);
    if (y && !y.v) {
      y.v = 1;
      HER.graba('cartas', L);
    }
    if (MOV.quieto()) {
      so.remove();
      return d;
    }
    tx.style.opacity = 0;
    so.classList.add('ab');
    setTimeout(() => {
      if (!d.isConnected) return;
      so.animate(
        [
          { opacity: 1, height: so.offsetHeight + 'px' },
          { opacity: 0, height: '0px' },
        ],
        { duration: 420, easing: MOV.curva, fill: 'forwards' },
      ).onfinish = () => so.remove();
      tx.style.opacity = '';
      tx.animate(
        [
          { opacity: 0, transform: 'translateY(40px) scale(.94)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 620, delay: 160, easing: MOV.res, fill: 'backwards' },
      );
    }, 1500);
    return d;
  },
  caja() {
    const L = CRT.lista();
    if (!L.length) return null;
    const x = L[0];
    return h(
      'div',
      { class: 'box' },
      h('h3', null, '💌 Tienes una carta'),
      h('p', { class: 'm' }, 'La escribiste para leerla hoy.'),
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Abrir la carta',
          () =>
            CRT.sobre(x).addEventListener('close', () => {
              if (VIS.v === 'hoy') VIS.pinta();
            }),
          'sm',
        ),
      ),
    );
  },
  abre() {
    const hoy = HER.iso(new Date()),
      fin = HER.esF(PLAN.ini) && PLAN.ini > hoy ? PLAN.ini : hoy,
      li = h('div'),
      t = h('textarea', {
        rows: '6',
        maxlength: '5000',
        placeholder: 'Qué esperas del viaje, qué te da miedo, qué no quieres olvidar…',
      }),
      f = h('input', { type: 'date', min: mas1(hoy, 1), value: mas1(fin, 30) }),
      pin = () => {
        const L = CRT.lee().sort((a, b) => (a.f < b.f ? -1 : 1));
        li.replaceChildren(
          L.length
            ? h(
                'ul',
                { class: 'fjx' },
                ...L.map((x) => {
                  const ya = x.v || x.f <= hoy;
                  return h(
                    'li',
                    null,
                    h(
                      'span',
                      null,
                      HER.nt('span', (x.v ? '📖' : ya ? '💌' : '✉️') + ' '),
                      h('span', null, x.v ? 'Leída' : ya ? 'Lista para abrir' : 'Se abre el'),
                      x.v || ya ? null : HER.nt('span', ' ' + HER.largo(x.f)),
                    ),
                    h(
                      'span',
                      { class: 'fja1' },
                      ya
                        ? HER.btn(
                            x.v ? 'Leer' : 'Abrir',
                            () =>
                              CRT.sobre(x).addEventListener('close', () => {
                                if (li.isConnected) pin();
                                if (VIS.v === 'hoy') VIS.pinta();
                              }),
                            'ghost sm',
                          )
                        : null,
                      h(
                        'button',
                        {
                          class: 'qx',
                          type: 'button',
                          'aria-label': 'Borrar',
                          title: 'Borrar',
                          on: {
                            click: () => {
                              const A = CRT.lee();
                              HER.graba(
                                'cartas',
                                A.filter((y) => y.id !== x.id),
                              );
                              pin();
                              HER.deshacer('Carta borrada', () => {
                                HER.graba('cartas', A);
                                if (li.isConnected) pin();
                              });
                            },
                          },
                        },
                        '×',
                      ),
                    ),
                  );
                }),
              )
            : '',
        );
      };
    HAL.dia(
      'Carta para después',
      h('p', { class: 'm' }, 'Escríbete algo ahora y léelo cuando vuelvas. Queda cerrada hasta la fecha que elijas.'),
      li,
      h(
        'form',
        {
          class: 'plf',
          on: {
            submit: (e) => {
              e.preventDefault();
              if (!t.value.trim()) {
                t.focus();
                toast('Escribe tu carta primero');
                return;
              }
              if (!HER.esF(f.value) || f.value <= hoy) {
                f.focus();
                toast('Elige una fecha desde mañana');
                return;
              }
              const L = CRT.lee();
              if (L.length >= 50) return;
              L.push({ id: HER.id(), t: t.value.trim(), f: f.value, c: hoy, v: 0 });
              if (HER.graba('cartas', L)) {
                const b = e.target.querySelector('textarea');
                FJA.sella(b);
                t.value = '';
                pin();
                toast('Carta cerrada');
              }
            },
          },
        },
        h('label', { class: 'field' }, 'Tu carta', t),
        h('label', { class: 'field' }, 'Se abre el', f),
        h('div', { class: 'links' }, h('button', { class: 'btn', type: 'submit' }, 'Cerrar el sobre')),
      ),
      h(
        'p',
        { class: 'nota2' },
        'Queda solo en este equipo y no está cifrada: quien use este navegador podría encontrarla. Si borras sus datos, se pierde.',
      ),
    ).classList.add('fjf');
    pin();
  },
};
