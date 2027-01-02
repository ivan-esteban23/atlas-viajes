import { ACM3 } from '../animaciones/copiloto-3';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AGE } from '../viaje/agenda';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 6. Recoger la lavandería (atlas-lavanderia) */
export const RLV = {
  lee: () =>
    FZ.lis('lavanderia')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        f: HER.esF(x.f) ? x.f : '',
        h: AGE.RE.test(x.h) ? x.h : '',
        l: FZ.tx(x.l, 80),
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.f),
  gr: (L) => FZ.gr('lavanderia', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      now = Date.now(),
      out = [];
    RLV.lee()
      .filter((x) => !x.ok && x.f === hoy)
      .forEach((x) => {
        if (!x.h) {
          out.push({
            k: 'rlv-' + x.id,
            i: '🧺',
            n: [h('span', null, 'Hoy recoges la lavandería:'), HER.nt('b', ' ' + x.n)],
            b: ['Abrir', () => RLV.abre()],
            go: () => RLV.abre(),
          });
          return;
        }
        const m = FZ.mom(x.f, x.h) - now;
        if (m <= 90 * 6e4)
          out.push({
            k: 'rlv-' + x.id,
            i: '🧺',
            u: m <= 0 || m <= 30 * 6e4,
            h: now,
            n: [
              h('span', null, m <= 0 ? 'Ya puedes recoger la lavandería:' : 'Pronto recoges la lavandería:'),
              HER.nt('b', ' ' + x.n + (x.h ? ' (' + x.h + ')' : '')),
            ],
            b: ['Abrir', () => RLV.abre()],
            go: () => RLV.abre(),
          });
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Lavandería del hotel' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      inH = h('input', { type: 'time', value: '18:00' }),
      inL = h('input', { type: 'text', maxlength: '80', placeholder: 'Dirección, para el mapa' });
    const pinta = () => {
      const L = RLV.lee().sort((a, b) => a.ok - b.ok || (a.f + (a.h || '')).localeCompare(b.f + (b.h || ''))),
        hoy = FZ.hoy(),
        now = Date.now();
      if (!L.length) {
        li.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Anota cuándo te entregan la ropa. Esto no cuenta mudas: eso está en ¿Cuándo lavo la ropa?',
          ),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const m = x.f === hoy && x.h ? FZ.mom(x.f, x.h) - now : 9e9,
            urg = !x.ok && x.f === hoy && (!x.h || m <= 90 * 6e4);
          const bdg = h(
            'span',
            { class: 'r3-badge ' + (x.ok ? 'ok' : urg ? 'ur' : 'av') },
            x.ok ? 'Ya la recogí' : x.f === hoy ? h('span', null, 'Hoy') : FZ.corta(x.f),
            !x.ok && x.f === hoy && x.h ? HER.nt('span', ' · ' + x.h) : '',
          );
          const row = h(
            'article',
            { class: 'r3-item' },
            h('div', { class: 'r3-row' }, h('div', null, HER.nt('b', x.n)), bdg),
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.l || x.n),
              HER.btn(
                x.ok ? 'Reabrir' : 'Ya la recogí',
                () => {
                  const A = RLV.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    RLV.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  RLV.gr(RLV.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
          if (urg) requestAnimationFrame(() => ACM3.plazo(bdg, x.id + '-' + (x.h || hoy)));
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
              l = inL.value.trim();
            if (!n || !HER.esF(f)) {
              err.textContent = 'Escribe el lugar y el día de retiro.';
              return;
            }
            const A = RLV.lee();
            A.push({ id: 'rl' + HER.id(), n, f, h: AGE.RE.test(hr) ? hr : '', l, ok: 0 });
            if (RLV.gr(A)) {
              inN.value = '';
              inL.value = '';
              pinta();
              toast('Lavandería guardada');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Lavandería', inN),
      h('label', { class: 'field' }, 'Día de retiro', inF),
      h('label', { class: 'field' }, 'Hora (opcional)', inH),
      h('label', { class: 'field' }, 'Dónde queda (opcional)', inL),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar lavandería')),
    );
    pinta();
    DZ.dia('Recoger la lavandería', h('div', null, form, li));
  },
};
