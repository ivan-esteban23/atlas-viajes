import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { DY } from './ayudas-dia';
import { HER } from './herramientas';
import { RET } from './hora-de-volver';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* --- varios temporizadores a la vez --- */
export const TMP = {
  iv: 0,
  R: [
    ['🧺', 'Lavadora', 40],
    ['🌀', 'Secadora', 50],
    ['🍵', 'Té', 4],
    ['🥚', 'Huevo duro', 10],
    ['😴', 'Siesta', 20],
    ['🅿️', 'Parquímetro', 60],
  ],
  lee() {
    const v = store.get('timers', null);
    return (Array.isArray(v) ? v : [])
      .filter(
        (x) =>
          x &&
          typeof x.id === 'string' &&
          typeof x.t === 'string' &&
          typeof x.f === 'number' &&
          typeof x.d === 'number' &&
          x.d > 0 &&
          x.d <= 864e5 &&
          x.f - Date.now() <= 864e5 &&
          Date.now() - x.f < 432e5,
      )
      .map((x) => ({
        id: x.id,
        t: x.t.slice(0, 60),
        i: typeof x.i === 'string' ? x.i.slice(0, 8) : '⏲️',
        f: x.f,
        d: x.d,
        p: x.p ? 1 : 0,
        av: x.av ? 1 : 0,
      }))
      .slice(0, 8);
  },
  fila(x, quita?) {
    const a = h('i'),
      e = h(
        'div',
        { class: 'ezj' },
        HER.nt('span', x.i),
        h(
          'div',
          null,
          x.p ? h('small', null, x.t) : HER.nt('small', x.t),
          h('b', { 'data-nt': true }),
          h('div', { class: 'ezh', 'aria-hidden': 'true' }, a),
        ),
        quita ? h('button', { type: 'button', class: 'qx', 'aria-label': 'Quitar', on: { click: quita } }, '✕') : null,
      );
    e.pon = () => {
      const r = x.f - Date.now(),
        q = r <= 0;
      e.classList.toggle('ya', q);
      e.querySelector('b').textContent = q ? IDM.t('Listo') : RET.cta(r);
      a.style.transform = `scaleX(${Math.max(0, Math.min(1, 1 - r / x.d))})`;
    };
    e.pon();
    return e;
  },
  late() {
    const L = TMP.lee();
    document.querySelectorAll('.ezj').forEach((e) => (e as any).pon && (e as any).pon());
    const N = L.filter((x) => !x.av && x.f <= Date.now());
    if (N.length) {
      N.forEach((x) => (x.av = 1));
      HER.graba('timers', L);
      RET.suena();
      toast(N[0].i + ' ' + (N[0].p ? IDM.t(N[0].t) : N[0].t) + ': ' + IDM.t('Listo'));
    }
    if (!L.some((x) => !x.av)) {
      clearInterval(TMP.iv);
      TMP.iv = 0;
    }
  },
  anda() {
    if (!TMP.iv && TMP.lee().some((x) => !x.av)) TMP.iv = setInterval(TMP.late, 500);
  },
  caja() {
    const L = TMP.lee();
    if (!L.length) return null;
    TMP.anda();
    return h(
      'div',
      { class: 'box' },
      h('h3', null, 'Temporizadores'),
      ...L.map((x) => TMP.fila(x)),
      h(
        'div',
        { class: 'links' },
        HER.btn('Abrir', () => TMP.abre(), 'ghost sm'),
      ),
    );
  },
  abre() {
    const li = h('div'),
      t = h('input', { type: 'text', maxlength: '60', autocomplete: 'off' }),
      m = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: '1440', value: '10' }),
      hoy = () => {
        if (VIS.v === 'hoy' && S.tab === 'viaje') VIS.pinta();
      },
      pin = () => {
        const L = TMP.lee();
        li.replaceChildren(
          ...L.sort((a, b) => a.f - b.f).map((x) =>
            TMP.fila(x, () => {
              HER.graba(
                'timers',
                TMP.lee().filter((y) => y.id !== x.id),
              );
              pin();
              hoy();
            }),
          ),
        );
      },
      pon = (i, n, min, p) => {
        const L = TMP.lee();
        if (L.length >= 8) {
          toast('Puedes tener hasta ocho');
          return;
        }
        try {
          RET.au = RET.au || new (window.AudioContext || (window as any).webkitAudioContext)();
          RET.au.resume();
        } catch (e) {}
        L.push({ id: HER.id(), t: n, i, p, d: min * 6e4, f: Date.now() + min * 6e4, av: 0 });
        if (HER.graba('timers', L)) {
          TMP.anda();
          pin();
          hoy();
        }
      },
      d = DZ.dia(
        'Temporizadores',
        h('p', { class: 'm' }, 'Lava la ropa y calienta el té sin perder la cuenta. Pueden correr varios a la vez.'),
        li,
        h(
          'div',
          { class: 'ezo' },
          ...TMP.R.map(([i, n, x]) =>
            h(
              'button',
              { type: 'button', on: { click: () => pon(i, n, x, 1) } },
              HER.nt('i', i),
              h('span', null, n),
              HER.nt('small', x + ' min'),
            ),
          ),
        ),
        h(
          'form',
          {
            class: 'form',
            on: {
              submit: (e) => {
                e.preventDefault();
                const x = Math.round(+m.value);
                if (!(x >= 1 && x <= 1440)) {
                  m.focus();
                  return;
                }
                const n = t.value.trim();
                pon('⏲️', n || 'Temporizador', x, n ? 0 : 1);
                t.value = '';
              },
            },
          },
          h('label', { class: 'field' }, 'Nombre (opcional)', t),
          h('label', { class: 'field' }, 'Minutos', m),
          h('button', { class: 'btn', type: 'submit' }, 'Empezar'),
        ),
        h(
          'p',
          { class: 'nota2' },
          'También los verás en Hoy. Suenan solo con el Atlas abierto y la pantalla encendida.',
        ),
      );
    DY.pan(d);
    pin();
    TMP.anda();
  },
};
