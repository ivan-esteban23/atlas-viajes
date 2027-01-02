import { MOV } from '../animaciones/movimiento';
import { ANI } from '../animaciones/nuevas';
import { store } from '../nucleo/almacen';
import { h, sv } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { HOY } from './hoy';

/* --- ruleta: para decidir quién paga, dónde comer o qué hacer --- */
export const GIR = {
  g: 0,
  K: ['#d1495b', '#edae49', '#00798c', '#6a4c93', '#3a7d44', '#c8553d', '#30638e', '#8a5a44'],
  async abre() {
    let q = null;
    try {
      q = await HER.datos();
    } catch (e) {}
    const x = q && (HER.dias(q).find((x) => x.f === HER.iso(new Date())) || HER.dias(q)[0]),
      d0 = (x && q.D[x.c]) || (typeof D !== 'undefined' ? D : null),
      corta = (L) =>
        [
          ...new Set(
            L.map((n) =>
              IDM.t(n)
                .replace(/\s*[(/].*$/, '')
                .trim(),
            ),
          ),
        ].slice(0, 8),
      v0 = store.get('ruleta', null),
      ta = h('textarea', { rows: '4', maxlength: '600', placeholder: 'Una opción por línea' }),
      ru = h('div', { class: 'fjr', 'aria-hidden': 'true', 'data-nt': true }),
      re = h('p', { class: 'fjq', role: 'status' }),
      L = () =>
        [
          ...new Set(
            ta.value
              .split('\n')
              .map((s) => s.trim().slice(0, 40))
              .filter(Boolean),
          ),
        ].slice(0, 10);
    if (Array.isArray(v0))
      ta.value = v0
        .filter((s) => typeof s === 'string')
        .slice(0, 10)
        .join('\n');
    let gira = false;
    const pin = () => {
      const O = L(),
        n = O.length;
      re.textContent = '';
      if (n < 2) {
        ru.replaceChildren();
        b.disabled = true;
        return;
      }
      b.disabled = gira;
      const P = (a) => [(100 + 96 * Math.sin(a)).toFixed(2), (100 - 96 * Math.cos(a)).toFixed(2)],
        s = sv(
          'svg',
          { viewBox: '0 0 200 200' },
          ...O.flatMap((t, i) => {
            const a = (i / n) * 2 * Math.PI,
              z = ((i + 1) / n) * 2 * Math.PI,
              m = ((i + 0.5) / n) * 360,
              te = sv('text', {
                x: '100',
                y: '100',
                transform: `rotate(${m} 100 100) translate(0 -84) rotate(90 100 100)`,
                class: 'te',
              });
            te.textContent = (t as any).length > 13 ? (t as any).slice(0, 12) + '…' : t;
            return [
              sv('path', {
                d: `M100 100L${P(a)}A96 96 0 ${n < 2 ? 1 : 0} 1 ${P(z)}z`,
                fill: GIR.K[(n % 8 === 1 && i === n - 1 ? 3 : i) % 8],
              }),
              te,
            ];
          }),
          sv('circle', { cx: '100', cy: '100', r: '13', class: 'ce' }),
        );
      s.style.transform = `rotate(${GIR.g}deg)`;
      ru.replaceChildren(s, h('i'));
    };
    const tira = () => {
      const O = L(),
        n = O.length;
      if (n < 2 || gira) return;
      HER.graba('ruleta', O);
      const k = crypto.getRandomValues(new Uint32Array(1))[0] % n,
        s = ru.querySelector('svg'),
        de = GIR.g,
        az = 0.2 + 0.6 * Math.random(),
        fin = ((((-(k + az) / n) * 360) % 360) + 360) % 360;
      GIR.g = fin;
      s.style.transform = `rotate(${fin}deg)`;
      const ya = () => {
        gira = false;
        if (!re.isConnected) return;
        b.disabled = false;
        ta.disabled = false;
        re.replaceChildren(h('span', null, 'Salió:'), HER.nt('b', ' ' + O[k]));
        ANI.fiesta(ru, 24);
      };
      if (MOV.quieto()) {
        ya();
        return;
      }
      gira = true;
      b.disabled = ta.disabled = true;
      re.textContent = '';
      const a = s.animate(
        [{ transform: `rotate(${de}deg)` }, { transform: `rotate(${de - (de % 360) + 360 * 6 + fin}deg)` }],
        { duration: 4300, easing: 'cubic-bezier(.12,.75,.12,1)' },
      );
      a.onfinish = a.oncancel = ya;
      ru.lastChild.animate([{ rotate: '0deg' }, { rotate: '-22deg' }, { rotate: '0deg' }], {
        duration: 130,
        iterations: 22,
      });
    };
    const b = HER.btn('Girar', tira),
      pone = (L) => {
        if (gira) return;
        ta.value = L.join('\n');
        pin();
      },
      ed =
        d0 && d0.rest
          ? corta(
              d0.rest
                .filter((r) => r.lv === S.lv)
                .concat(d0.rest)
                .map((r) => r.n),
            ).slice(0, 6)
          : [],
      lu =
        x && q.D[x.c]
          ? corta(
              HOY.lista(x, q)
                .filter((y) => y.p)
                .map((y) => y.p.n),
            )
          : [];
    ta.addEventListener('input', pin);
    HAL.dia(
      'Que decida la ruleta',
      h('p', { class: 'm' }, 'Quién paga, dónde comer o qué hacer primero: escribe las opciones y gira.'),
      h(
        'div',
        { class: 'fjg' },
        h('div', null, ru, re),
        h(
          'div',
          { class: 'plf' },
          h('label', { class: 'field' }, 'Opciones, de 2 a 10', ta),
          h(
            'div',
            { class: 'chips' },
            ed.length > 1
              ? h('button', { class: 'chip', type: 'button', on: { click: () => pone(ed) } }, 'Dónde comemos')
              : null,
            lu.length > 1
              ? h('button', { class: 'chip', type: 'button', on: { click: () => pone(lu) } }, 'Qué vemos primero')
              : null,
            h(
              'button',
              { class: 'chip', type: 'button', on: { click: () => pone([IDM.t('Sí'), IDM.t('No')]) } },
              'Sí o no',
            ),
          ),
          h('div', { class: 'links' }, b),
        ),
      ),
    ).classList.add('fjf');
    if (!ta.value.trim()) ta.value = ed.length > 1 ? ed.join('\n') : [IDM.t('Sí'), IDM.t('No')].join('\n');
    pin();
  },
};
