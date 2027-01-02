import { ICO } from '../datos/iconos';
import { byCode } from '../datos/paises';
import { contOf } from './apariencia';
import { ph } from './datos-pais';
import { h, sv } from './dom';
import { D, S } from './estado';
import { epoca } from './meses';
import { toggleFav } from './plan';
import { KANJI } from './texto';
import { openSheet } from '../pantallas/ficha';

/* tarjetas */
export function photoBox(p, cls?) {
  const f = ph(p);
  const d = h(
    'div',
    { class: 'ph ' + (f ? '' : 'k') + (cls ? ' ' + cls : '') },
    f
      ? null
      : h(
          'span',
          { class: 'kj' },
          D.meta.reg === 'Asia' || !D.meta.reg
            ? KANJI[p.cat] || '旅'
            : p.n.replace(/^(Isla|Lago|Valle|Parque|Castillo|Puente|Cala)\s+(de |del |de la )?/i, '')[0],
        ),
  );
  if (f) d.style.backgroundImage = `url("${f.f}")`;
  return d;
}

export function favBtn(p) {
  const b = h(
    'button',
    {
      class: 'star',
      'aria-pressed': S.favs.has(p.id),
      'aria-label': 'Guardar ' + p.n + ' en Mi viaje',
      on: {
        click: (e) => {
          e.stopPropagation();
          toggleFav(p.id);
          b.setAttribute('aria-pressed', S.favs.has(p.id));
        },
      },
    },
    '★',
  );
  return b;
}

export const ic = (k) => {
  const s = sv('svg', { viewBox: '0 0 24 24', class: 'ic', 'aria-hidden': 'true' });
  s.innerHTML = ICO[k] || '';
  return s;
};

export function card(p) {
  const pb = photoBox(p);
  pb.append(h('span', { class: 'tag' }, p.cat), favBtn(p));
  return h(
    'article',
    { class: 'card', 'data-id': p.id },
    pb,
    h(
      'button',
      { class: 'cb', on: { click: () => openSheet(p.id) } },
      h('h3', null, p.n),
      h('div', { class: 'm' }, p.city),
      h('p', null, p.note || ''),
      p.unc.length ? h('span', { class: 'unc' }, 'Sin confirmar') : null,
      h('div', { class: 'ep' }, epoca(p)),
    ),
  );
}

/* comer: carta de restaurantes */
export const lk = (u, t) => h('a', { class: 'lnk', href: u, target: '_blank', rel: 'noopener' }, t);

export const barra = (R) => {
  const t = R.reduce((a, r) => a + r[1], 0) || 1;
  return h(
    'div',
    { class: 'apil', 'aria-hidden': 'true' },
    ...R.filter((r) => r[1] > 0).map((r, i) => h('i', { style: 'width:' + (r[1] / t) * 100 + '%' })),
  );
};

/* miniaturas de cada país (data/T-<continente>.json) */
export const MINI = {},
  miniL = (k) =>
    MINI[k] ||
    (MINI[k] = fetch('data/T-' + k + '.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch(() => {
        delete MINI[k];
        return {};
      }));

export let mini = function (c, el) {
  miniL(contOf(byCode[c].reg)).then((j) => {
    if (j[c]) el.style.backgroundImage = `url("${j[c].f}")`;
  });
  return el;
};

export const ponerMini = (v) => (mini = v);
