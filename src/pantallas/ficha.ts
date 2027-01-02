import { draw, mapaFicha } from '../mapas/mapa-pais';
import { store } from '../nucleo/almacen';
import { NEAR, cerca, nLoad, ph } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { gyg, klook, maps } from '../nucleo/enlaces';
import { D, LVN, PL, S, SN, byId, cur, ponerSelId, selId } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON, clp, usd } from '../nucleo/moneda';
import { go, renderAll } from '../nucleo/navegacion';
import { photoBox } from '../nucleo/piezas';
import { toggleFav } from '../nucleo/plan';
import { corto, lejos } from '../nucleo/texto';
import { renderExplore } from './explorar';
import { ANAD } from '../viaje/anadir-a-un-dia';

/* detalle */
export let closeSheet = function () {
  ponerSelId(null);
  $('shade').classList.remove('on');
  $('sheet').classList.remove('on', 'fx');
  document.body.style.overflow = '';
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarCloseSheet() {
  $('shade').onclick = closeSheet;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet();
  });
}

export function filas(p, arr, nada, plural, fila, tab) {
  const all = cerca(p, arr),
    n = all.filter((o) => o.d < 120).slice(0, 3),
    l = n.length ? n : all.slice(0, 1);
  if (!l.length) return [h('p', { class: 'mu' }, nada)];
  return [
    n.length ? null : h('p', { class: 'mu' }, 'No hay ' + plural + ' a menos de 120 km. Lo más cercano:'),
    ...l.map(fila),
    h(
      'button',
      {
        class: 'btn ghost sm',
        style: 'margin-top:8px',
        on: {
          click: () => {
            closeSheet();
            go(tab);
          },
        },
      },
      'Ver todos en ' + (tab === 'dormir' ? 'Dormir' : 'Comer'),
    ),
  ];
}

export let openSheet: any = function (id, keep?) {
  const p = byId[id],
    f = ph(p),
    sh = $('sheet');
  if (!p) return;
  if (!NEAR && !openSheet.w) {
    openSheet.w = 1;
    nLoad().then(() => {
      openSheet.w = 0;
      if (NEAR && selId === id && sh.classList.contains('fx')) openSheet(id, 1);
    });
  }
  const otx = sh.querySelector('.ftx'),
    pos = keep && otx ? [sh.scrollTop, otx.scrollTop] : [0, 0];
  const L = cur.includes(p) ? cur : PL,
    step = (n) => {
      const b = n > 0 ? '[data-n]' : '[data-a]';
      openSheet(L[(L.indexOf(p) + n + L.length) % L.length].id);
      const e = sh.querySelector(b);
      e && e.focus({ preventScroll: true });
    };
  openSheet.step = step;
  const kv = [];
  if (p.hist) kv.push(['Historia', p.hist]);
  p.facts.forEach((x) => kv.push(x));
  if (p.iti && p.iti.length) kv.push(['Itinerario sugerido', p.iti.map((d) => d[0] + ': ' + d[1]).join(' · ')]);
  if (p.src) kv.push(['Fuente', h('a', { href: p.src[1], target: '_blank', rel: 'noopener' }, p.src[0])]);
  const pr = p.pr || D.dia,
    mes = Object.fromEntries(
      D.est.map((e) => [
        e.k,
        e.m
          .split(' a ')
          .map((x) => x.slice(0, 3))
          .join('–'),
      ]),
    );
  const sav = h(
    'button',
    {
      'aria-pressed': S.favs.has(id),
      on: {
        click: () => {
          toggleFav(id);
          const y = S.favs.has(id);
          sav.textContent = y ? '★ Guardado' : '☆ Guardar';
          sav.setAttribute('aria-pressed', y);
          renderExplore();
        },
      },
    },
    S.favs.has(id) ? '★ Guardado' : '☆ Guardar',
  );
  sh.setAttribute('aria-label', p.n);
  sh.replaceChildren(
    h(
      'div',
      { class: 'fph' },
      photoBox(p),
      h(
        'div',
        { class: 'fcap' },
        h('p', { class: 'cat' }, IDM.t(p.cat) + ', ' + IDM.t(p.city)),
        h('h2', null, p.n),
        h(
          'div',
          { class: 'cred' },
          f
            ? [
                'Foto: ' + f.a.replace(/\s+/g, ' ') + ', ' + f.l + ', ',
                h('a', { href: f.p, target: '_blank', rel: 'noopener' }, 'Wikimedia Commons'),
              ]
            : 'Aún sin foto con licencia libre',
        ),
      ),
    ),
    h(
      'div',
      { class: 'ftx' },
      h(
        'div',
        { class: 'ctl' },
        sav,
        h(
          'button',
          { type: 'button', class: 'andia', 'aria-label': 'Añadir a un día', on: { click: () => ANAD.abre(id) } },
          h('span', null, 'Añadir a un día'),
          h('span', null, '+ Día'),
        ),
        h('button', { 'data-a': true, 'aria-label': 'Lugar anterior', on: { click: () => step(-1) } }, '←'),
        h('button', { 'data-n': true, 'aria-label': 'Lugar siguiente', on: { click: () => step(1) } }, '→'),
        h('button', { class: 'cl', on: { click: closeSheet } }, 'Cerrar'),
      ),
      p.note ? h('p', { class: 'note' }, p.note) : null,
      h(
        'div',
        { class: 'se', 'aria-label': 'Mejor época' },
        ...Object.keys(SN).map((k) =>
          h('div', { class: 'g' + (p.est[k] >= 3 ? 3 : p.est[k] >= 2 ? 2 : 0) }, SN[k], h('small', null, mes[k] || '')),
        ),
      ),
      p.mejor ? h('p', { class: 'mj' }, 'Mejor época: ' + p.mejor) : null,
      h(
        'div',
        { class: 'mon' },
        h(
          'div',
          null,
          h('small', null, (p.pr ? 'Gasto diario aquí' : 'Gasto diario en ' + D.meta.name) + ', por persona'),
          h('strong', null, clp(MON.mil(pr[S.lv]))),
          h('small', null, usd(pr[S.lv]) + ', estimado'),
        ),
        h(
          'div',
          { class: 'seg' },
          ...LVN.map((l, i) =>
            h(
              'button',
              {
                'aria-pressed': i === S.lv,
                'data-lv': i,
                on: {
                  click: () => {
                    S.lv = i;
                    store.set('lv', i);
                    S.cLv = null;
                    const y = scrollY;
                    renderAll();
                    scrollTo({ top: y, behavior: 'instant' });
                    openSheet(id, 1);
                    sh.querySelector(`[data-lv="${i}"]`).focus({ preventScroll: true });
                  },
                },
              },
              l,
            ),
          ),
        ),
      ),
      p.unc.length
        ? h(
            'div',
            { class: 'warn' },
            h('b', null, 'Sin confirmar'),
            h('ul', null, ...p.unc.map((u) => h('li', null, u))),
          )
        : null,
      h('h3', null, 'Dónde queda'),
      p.lat != null ? mapaFicha(p) : null,
      p.approx
        ? h('p', { class: 'mu' }, 'Punto aproximado: verifica la ubicación exacta en Google Maps antes de ir.')
        : null,
      h(
        'div',
        { class: 'links' },
        h('a', { class: 'btn sm', href: maps(p.q), target: '_blank', rel: 'noopener' }, 'Google Maps'),
        h('a', { class: 'btn ghost sm', href: klook(p.q), target: '_blank', rel: 'noopener' }, 'Klook'),
        h('a', { class: 'btn ghost sm', href: gyg(p.q), target: '_blank', rel: 'noopener' }, 'GetYourGuide'),
      ),
      ...(NEAR
        ? [
            h('h3', null, 'Dormir cerca, nivel ' + LVN[S.lv]),
            ...filas(
              p,
              D.aloj.filter((a) => a.lv === S.lv),
              D.aloj.length
                ? 'No hay alojamientos con ubicación en este nivel.'
                : 'Este destino aún no tiene alojamientos guardados.',
              'alojamientos ' + LVN[S.lv] + ' guardados',
              (o) =>
                h(
                  'div',
                  { class: 'li' },
                  h('a', { href: o.a.u || maps(o.a.n + ' ' + o.a.z), target: '_blank', rel: 'noopener' }, o.a.n),
                  h('small', null, lejos(o)),
                  h('em', null, clp(MON.mil(o.a.p)), h('small', null, 'por noche')),
                ),
              'dormir',
            ),
            h('h3', null, 'Comer cerca'),
            ...filas(
              p,
              D.rest,
              'Este destino aún no tiene restaurantes guardados.',
              'restaurantes guardados',
              (o) =>
                h(
                  'div',
                  { class: 'li' },
                  h('a', { href: maps(o.a.q), target: '_blank', rel: 'noopener' }, o.a.n),
                  h('small', null, corto(o.a.d) + ', ' + lejos(o)),
                  h('em', null, o.a.p),
                ),
              'comer',
            ),
            h('p', { class: 'mu' }, 'Distancias en línea recta hasta la ciudad del hotel o restaurante.'),
          ]
        : []),
      kv.length ? h('h3', null, 'Antes de ir') : null,
      kv.length
        ? h('div', { class: 'kv', style: 'margin-top:0' }, ...kv.map(([k, v]) => h('div', null, h('b', null, k), v)))
        : null,
    ),
  );
  $('shade').classList.add('on');
  sh.classList.add('on', 'fx');
  document.body.style.overflow = 'hidden';
  sh.scrollTop = pos[0];
  sh.querySelector('.ftx').scrollTop = pos[1];
  ponerSelId(id);
  draw();
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarOpenSheet() {
  addEventListener('keydown', (e) => {
    const sh = $('sheet');
    if (!sh.classList.contains('on') || !sh.classList.contains('fx') || /INPUT|SELECT/.test((e.target as any).tagName))
      return;
    if (e.key === 'ArrowRight') openSheet.step(1);
    if (e.key === 'ArrowLeft') openSheet.step(-1);
  });
}

export const ponerCloseSheet = (v) => (closeSheet = v);

export const ponerOpenSheet = (v) => (openSheet = v);
