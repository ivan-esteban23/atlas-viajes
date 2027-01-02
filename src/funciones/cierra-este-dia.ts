import { ACM3 } from '../animaciones/copiloto-3';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';
import { DZ } from '../viaje/ventana';

/* 2. Cierra este día (atlas-cierra-dia): el día de descanso semanal que viste en el local */
export const TKY = {
  lee: () =>
    FZ.lis('cierra-dia')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        d: Number.isInteger(x.d) && x.d >= 0 && x.d <= 6 ? x.d : 1,
        l: FZ.tx(x.l, 80),
        ok: HER.esF(x.ok) ? x.ok : '',
      }))
      .filter((x) => x.n),
  gr: (L) => FZ.gr('cierra-dia', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      man = mas1(hoy, 1),
      wd = HER.fecha(hoy).getDay(),
      wm = HER.fecha(man).getDay(),
      H = new Date().getHours(),
      out = [];
    TKY.lee().forEach((x) => {
      if (x.d === wd && x.ok !== hoy)
        out.push({
          k: 'tky-' + x.id,
          i: '🚪',
          u: 1,
          n: [
            h('span', null, 'Hoy cierra:'),
            HER.nt('b', ' ' + x.n + '. '),
            h('span', null, 'Confirma en la puerta o en su web antes de ir.'),
          ],
          b: ['Abrir', () => TKY.abre()],
          go: () => TKY.abre(),
        });
      else if (x.d === wm && H >= 18)
        out.push({
          k: 'tkyM-' + x.id,
          i: '🚪',
          n: [h('span', null, 'Mañana cierra:'), HER.nt('b', ' ' + x.n)],
          b: ['Abrir', () => TKY.abre()],
          go: () => TKY.abre(),
        });
    });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Café de la esquina' }),
      sel = h('select', null, ...R4.H.map((t, i) => h('option', { value: String(i) }, t))),
      inL = h('input', { type: 'text', maxlength: '80', placeholder: 'Barrio o ciudad, para el mapa' });
    sel.value = '1';
    const pinta = () => {
      const L = TKY.lee(),
        hoy = FZ.hoy(),
        wd = HER.fecha(hoy).getDay();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Anota el día de cierre que viste en la puerta o en la web. Cada local elige el suyo.',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const cierra = x.d === wd,
            bdg = h('span', { class: 'r3-badge ' + (x.ok === hoy ? 'ok' : cierra ? 'ur' : 'av') });
          if (x.ok === hoy) bdg.append(h('span', null, 'Ya lo vi cerrado'));
          else if (cierra) bdg.append(h('span', null, 'Cierra hoy'));
          else bdg.append(h('span', null, 'Cierra el'), ' ', h('span', null, R4.H[x.d]));
          const row = h(
            'article',
            { class: 'r3-item' },
            h('div', { class: 'r3-row' }, h('div', null, HER.nt('b', x.n)), bdg),
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.l || x.n),
              HER.btn(
                x.ok === hoy ? 'Quitar marca' : 'Hoy no voy',
                () => {
                  const A = TKY.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok === hoy ? '' : hoy;
                    TKY.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  TKY.gr(TKY.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (cierra && x.ok !== hoy) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + hoy));
          return row;
        }),
      );
    };
    const form = h(
      'form',
      {
        class: 'form',
        on: {
          submit: (e) => {
            e.preventDefault();
            err.textContent = '';
            const n = inN.value.trim(),
              d = +sel.value,
              l = inL.value.trim();
            if (!n) {
              err.textContent = 'Escribe el nombre del local.';
              return;
            }
            const A = TKY.lee();
            A.push({ id: 'tk' + HER.id(), n, d, l, ok: '' });
            if (TKY.gr(A)) {
              inN.value = '';
              inL.value = '';
              pinta();
              toast('Cierre guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Local', inN),
      h('label', { class: 'field' }, 'Día que cierra', sel),
      h('label', { class: 'field' }, 'Dónde queda (opcional)', inL),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar cierre')),
    );
    pinta();
    DZ.dia(
      'Cierra este día',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'Hay restoranes y museos que cierran un día fijo de la semana. Anota el de cada local: un feriado puede cambiarlo.',
        ),
        ...R4.jp(
          h('p', { class: 'm' }, 'En Japón ese día de descanso se llama teikyūbi. También puedes buscarlo en Tabelog.'),
        ),
        form,
        li,
        ...R4.jp(
          R4.src(
            '1-12-2026, muestra de 149 locales; confirma cada uno',
            'https://hashitrip.com/en/guides/japan-restaurant-opening-hours',
            'HASHITRIP, días de cierre en Japón',
          ),
        ),
      ),
    );
  },
};
