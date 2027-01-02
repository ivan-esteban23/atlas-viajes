import { ACM } from '../animaciones/copiloto-1';
import { ACM2 } from '../animaciones/copiloto-2';
import { CLN } from './clima-de-manana';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { LLU } from '../viaje/plan-lluvia';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* ===== 9. Plan B para días de lluvia (atlas-plan-b) ===== */
export const PLB = {
  CATS: ['Museo', 'Café o comida', 'Mercado o galería', 'Mirador o cultura', 'Otro'],
  lee() {
    return FZ.lis('plan-b')
      .map((x) => ({
        id: x.id,
        c: FZ.tx(x.c, 50),
        t: FZ.tx(x.t, 80),
        cat: PLB.CATS.includes(x.cat) ? x.cat : 'Museo',
        n: FZ.tx(x.n, 120),
      }))
      .filter((x) => x.t);
  },
  gr(L) {
    return FZ.gr('plan-b', L);
  },
  llueveManana() {
    try {
      const o = CLN.lee();
      return !!(o && o.f === mas1(FZ.hoy(), 1) && LLU.hay(o.v));
    } catch (e) {
      return false;
    }
  },
  aviso() {
    const L = PLB.lee();
    if (!L.length || !PLB.llueveManana()) return [];
    return [
      {
        k: 'plb-lluvia',
        i: '☔',
        u: false,
        h: Date.now(),
        n: [h('span', null, 'Mañana se espera lluvia: tienes ideas en tu Plan B'), HER.nt('b', ' (' + L.length + ')')],
        b: ['Abrir', () => PLB.abre()],
        go: () => PLB.abre(),
      },
    ];
  },
  abre() {
    const li = h('div'),
      ban = h('div'),
      filBar = h('div', { class: 'ac2-chips' });
    let ciudad = '',
      nuevoId = '';
    const inpC = h('input', { type: 'text', maxlength: 50, placeholder: 'Ej. Tokio, Seúl o Madrid' }),
      inpT = h('input', { type: 'text', maxlength: 80, placeholder: 'Ej. Museo Nacional o mercado techado' }),
      selCat = h('select', null, ...PLB.CATS.map((c) => h('option', { value: c }, c))),
      inpN = h('input', { type: 'text', maxlength: 120, placeholder: 'Ej. Cierra los lunes o reservar entrada' }),
      btnG = HER.btn('Guardar idea bajo techo', null);
    btnG.type = 'submit';
    const pin = () => {
      const L = PLB.lee();
      if (PLB.llueveManana()) {
        ban.className = 'ac2-ban ojo';
        ban.hidden = false;
        ban.replaceChildren(
          h('b', null, 'Mañana hay pronóstico de lluvia o nieve'),
          h('small', null, 'Aprovecha tus alternativas bajo techo guardadas aquí.'),
        );
        ACM2.banner(ban, 'rain-' + FZ.hoy());
      } else {
        ban.hidden = true;
        ban.replaceChildren();
      }
      const cius = [...new Set(L.map((x) => x.c).filter(Boolean))];
      if (ciudad && !cius.includes(ciudad)) ciudad = '';
      filBar.hidden = !cius.length;
      if (cius.length) {
        const btns = [['', 'Todas'], ...cius.map((c) => [c, c])].map(([v, lbl]) => {
          const b = h(
            'button',
            {
              type: 'button',
              class: 'ac2-chip' + (ciudad === v ? ' on' : ''),
              on: {
                click: () => {
                  ciudad = v;
                  filBar
                    .querySelectorAll('.ac2-chip')
                    .forEach((el, idx) =>
                      ACM2.filtro(el, (idx === 0 && !ciudad) || (idx > 0 && cius[idx - 1] === ciudad)),
                    );
                  pinLista();
                },
              },
            },
            v ? HER.nt('span', lbl) : h('span', null, lbl),
          );
          b.dataset.acFil = ciudad === v ? '1' : '0';
          return b;
        });
        filBar.replaceChildren(...btns);
      } else {
        filBar.replaceChildren();
      }
      pinLista();
    };
    const pinLista = () => {
      const L = PLB.lee(),
        vis = ciudad ? L.filter((x) => x.c === ciudad) : L;
      ACM2.vacioLista(li, vis.length > 0);
      li.replaceChildren(
        ...(vis.length
          ? [
              h(
                'div',
                { class: 'fzl' },
                ...vis.map((x) => {
                  const mapUrl =
                    'https://www.google.com/maps/search/?api=1&query=' +
                    encodeURIComponent(x.t + (x.c ? ' ' + x.c : ''));
                  const row = h(
                    'div',
                    { class: 'fzi' },
                    h(
                      'div',
                      null,
                      h(
                        'div',
                        { class: 'ac-row' },
                        HER.nt('b', x.t),
                        x.c ? HER.nt('span', x.c) : null,
                        h('span', { class: 'ac-tag' }, x.cat),
                      ),
                      x.n ? h('small', null, HER.nt('span', x.n)) : null,
                      h(
                        'a',
                        { class: 'ac2-lnk', href: mapUrl, target: '_blank', rel: 'noopener' },
                        h('span', null, 'Ver en Google Maps'),
                        HER.nt('span', ' ↗'),
                      ),
                    ),
                    HER.btn(
                      'Quitar',
                      () => {
                        ACM.borra(row, () => {
                          PLB.gr(PLB.lee().filter((y) => y.id !== x.id));
                          pin();
                        });
                      },
                      'ghost sm',
                    ),
                  );
                  if (nuevoId === x.id) {
                    ACM2.nuevaFila(row, x.id);
                    nuevoId = '';
                  }
                  return row;
                }),
              ),
            ]
          : [h('p', { class: 'm' }, 'Guarda museos, cafés o mercados techados para improvisar si llueve.')]),
      );
    };
    DZ.dia(
      'Plan B para días de lluvia',
      h('p', { class: 'm' }, 'Reúne alternativas bajo techo por ciudad y ábrelas rápido en Google Maps.'),
      ban,
      filBar,
      FZ.form(
        () => {
          const t = inpT.value.trim();
          if (!t) {
            inpT.focus();
            ACM2.sacude(inpT);
            toast('Escribe el lugar o panorama bajo techo');
            return;
          }
          const id = HER.id(),
            L = PLB.lee();
          L.unshift({ id, c: inpC.value.trim(), t, cat: selCat.value, n: inpN.value.trim() });
          if (PLB.gr(L)) {
            nuevoId = id;
            inpT.value = '';
            inpN.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Ciudad', inpC),
        FZ.campo('Lugar o panorama bajo techo', inpT),
        FZ.campo('Categoría', selCat),
        FZ.campo('Nota (opcional)', inpN),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota('Si mañana se pronostica lluvia en Clima de mañana, el Atlas te recordará tu lista automáticamente.'),
    );
    pin();
  },
};
