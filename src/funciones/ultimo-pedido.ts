import { ACM3 } from '../animaciones/copiloto-3';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 4. Último pedido (atlas-ultimo-pedido): L.O. no es la hora de cierre */
export const UPD = {
  lee: () =>
    FZ.lis('ultimo-pedido')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        f: HER.esF(x.f) ? x.f : '',
        h: AGE.RE.test(x.h) ? x.h : '',
        c: AGE.RE.test(x.c) ? x.c : '',
        l: FZ.tx(x.l, 80),
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.f && x.h),
  gr: (L) => FZ.gr('ultimo-pedido', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      now = Date.now(),
      out = [];
    UPD.lee()
      .filter((x) => !x.ok && x.f === hoy)
      .forEach((x) => {
        const m = FZ.mom(x.f, x.h) - now;
        if (m > 0 && m <= 60 * 6e4)
          out.push({
            k: 'upd-' + x.id,
            i: '🍜',
            u: m <= 25 * 6e4,
            h: now,
            n: [h('span', null, 'Último pedido pronto:'), HER.nt('b', ' ' + x.n + ' (' + x.h + ')')],
            b: ['Abrir', () => UPD.abre()],
            go: () => UPD.abre(),
          });
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Restaurante cerca del hotel' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      inH = h('input', { type: 'time', value: '21:00' }),
      inC = h('input', { type: 'time', value: '21:30' }),
      inL = h('input', { type: 'text', maxlength: '80', placeholder: 'Barrio, para el mapa' });
    const pinta = () => {
      const L = UPD.lee().sort((a, b) => a.ok - b.ok || (a.f + a.h).localeCompare(b.f + b.h)),
        hoy = FZ.hoy(),
        now = Date.now();
      if (!L.length) {
        li.replaceChildren(h('p', { class: 'm' }, 'Anota la hora del último pedido, no solo la de cierre.'));
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const m = x.f === hoy ? FZ.mom(x.f, x.h) - now : 9e9,
            urg = !x.ok && m > 0 && m <= 60 * 6e4;
          const bdg = h('span', { class: 'r3-badge ' + (x.ok ? 'ok' : urg ? 'ur' : 'av') });
          if (x.ok) bdg.append(h('span', null, 'Ya pedí'));
          else if (x.c)
            bdg.append(
              h('span', null, 'Último pedido'),
              HER.nt('span', ' ' + x.h + ', '),
              h('span', null, 'cierra'),
              HER.nt('span', ' ' + x.c),
            );
          else bdg.append(h('span', null, 'Último pedido'), HER.nt('span', ' ' + x.h));
          const row = h(
            'article',
            { class: 'r3-item' },
            h('div', { class: 'r3-row' }, h('div', null, HER.nt('b', x.n), ' ', HER.nt('small', FZ.corta(x.f))), bdg),
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.l || x.n),
              HER.btn(
                x.ok ? 'Reabrir' : 'Ya pedí',
                () => {
                  const A = UPD.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    UPD.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  UPD.gr(UPD.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + x.h));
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
              f = inF.value,
              hr = inH.value,
              c = inC.value,
              l = inL.value.trim();
            if (!n || !HER.esF(f) || !AGE.RE.test(hr)) {
              err.textContent = 'Escribe el local, la fecha y la hora del último pedido.';
              return;
            }
            if (AGE.RE.test(c) && c < hr) {
              err.textContent = 'El cierre no puede ser antes del último pedido.';
              return;
            }
            const A = UPD.lee();
            A.push({ id: 'up' + HER.id(), n, f, h: hr, c: AGE.RE.test(c) ? c : '', l, ok: 0 });
            if (UPD.gr(A)) {
              inN.value = '';
              inL.value = '';
              pinta();
              toast('Último pedido guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Local', inN),
      h('label', { class: 'field' }, 'Fecha', inF),
      h('label', { class: 'field' }, 'Último pedido', inH),
      h('label', { class: 'field' }, 'Hora de cierre (opcional)', inC),
      h('label', { class: 'field' }, 'Dónde queda (opcional)', inL),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar último pedido')),
    );
    pinta();
    DZ.dia(
      'Último pedido',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'Que un local siga abierto no significa que todavía tome pedidos. Pregunta la hora de la comida y la de las bebidas por separado.',
        ),
        ...R4.jp(
          h(
            'p',
            { class: 'm' },
            'En Japón el último pedido suele ser antes del cierre. Búscalo como L.O. o ラストオーダー.',
          ),
        ),
        form,
        li,
        ...R4.jp(
          R4.src(
            '29-10-2026',
            'https://gururin.net/travel/restaurant-last-order-closing-food-drink-check-japan-en/',
            'GURURIN, último pedido en Japón',
          ),
        ),
      ),
    );
  },
};
