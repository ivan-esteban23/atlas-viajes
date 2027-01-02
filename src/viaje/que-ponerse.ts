import { MOV } from '../animaciones/movimiento';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- qué ponerse según el frío, la lluvia y el plan del día --- */
export const ROP = {
  que(t, o) {
    const s = t - (o.viento ? 4 : 0) - (o.lluvia && t < 20 ? 2 : 0),
      L = [];
    if (s >= 25)
      L.push(['👕', 'Polera liviana'], [o.templo ? '👖' : '🩳', o.templo ? 'Pantalón largo liviano' : 'Short o falda']);
    else if (s >= 17) L.push(['👕', 'Polera'], ['👖', 'Pantalón largo'], ['🧥', 'Chaqueta liviana, por si refresca']);
    else if (s >= 9) L.push(['👕', 'Polera de manga larga'], ['👖', 'Pantalón largo'], ['🧥', 'Chaqueta abrigada']);
    else if (s >= 1)
      L.push(['👕', 'Primera capa y polerón'], ['👖', 'Pantalón grueso'], ['🧥', 'Abrigo'], ['🧣', 'Bufanda']);
    else
      L.push(
        ['👕', 'Primera capa térmica y polar'],
        ['👖', 'Pantalón térmico'],
        ['🧥', 'Abrigo grueso'],
        ['🧣', 'Bufanda y gorro'],
        ['🧤', 'Guantes'],
        ['🥾', 'Botas impermeables'],
      );
    if (o.templo) L.push(['🧕', 'Algo para cubrir hombros o cabeza']);
    if (o.lluvia) L.push(['☂️', o.viento ? 'Impermeable: el viento da vuelta el paraguas' : 'Paraguas o impermeable']);
    if (o.sol) L.push(['🕶️', 'Lentes de sol'], ['🧢', 'Gorro para el sol'], ['🧴', 'Protector solar']);
    if (s >= 1) L.push(o.camina || !(s >= 25) ? ['👟', 'Zapatillas cómodas'] : ['🩴', 'Sandalias']);
    return L;
  },
  abre() {
    let t = 18;
    const o = {},
      F = IDM.l === 'en',
      va = h('b', { 'data-nt': true }),
      out = h('div', { class: 'ezw', 'aria-live': 'polite' }),
      r = h('input', { type: 'range', min: '-15', max: '40', value: '18' });
    let ult = '';
    const pin = () => {
      t = +r.value;
      va.textContent = ' ' + t + ' °C' + (F ? ' / ' + Math.round(t * 1.8 + 32) + ' °F' : '');
      const L = ROP.que(t, o),
        k = L.map((x) => x[1]).join();
      if (k === ult) return;
      const V = ult.split(',');
      ult = k;
      out.replaceChildren(
        ...L.map(([i, n]) => {
          const e = h('div', null, HER.nt('i', i), h('span', null, n));
          if (!V.includes(n) && !MOV.quieto())
            e.animate(
              [
                { transform: 'translateY(-26px) rotate(-9deg) scale(.7)', opacity: 0 },
                { transform: 'translateY(4px) scale(1.06)', opacity: 1, offset: 0.7 },
                { transform: 'none' },
              ],
              { duration: 420, easing: 'ease-out' },
            );
          return e;
        }),
      );
    };
    r.addEventListener('input', pin);
    DZ.dia(
      '¿Qué me pongo hoy?',
      h('p', { class: 'm' }, 'Mueve la temperatura y marca cómo viene el día.'),
      h('label', { class: 'field' }, h('span', null, h('span', null, 'Temperatura'), va), r),
      h(
        'div',
        { class: 'ezc', role: 'group', 'aria-label': 'Cómo viene el día' },
        ...[
          ['lluvia', '🌧️', 'Lluvia'],
          ['viento', '💨', 'Viento'],
          ['sol', '☀️', 'Mucho sol'],
          ['camina', '🚶', 'Caminar mucho'],
          ['templo', '🛕', 'Templo o iglesia'],
        ].map(([k, i, n]) => {
          const b = h(
            'button',
            {
              type: 'button',
              'aria-pressed': false,
              on: {
                click: () => {
                  o[k] = !o[k];
                  b.setAttribute('aria-pressed', o[k]);
                  pin();
                },
              },
            },
            HER.nt('span', i + ' '),
            h('span', null, n),
          );
          return b;
        }),
      ),
      out,
      h(
        'p',
        { class: 'nota2' },
        'Es una orientación: cada persona siente distinto el frío. Mira la temperatura del día en Clima.',
      ),
    );
    pin();
  },
};
