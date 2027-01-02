import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { R4 } from '../viaje/ayudas-ronda-4';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 9. Código de acceso (atlas-codigo-acceso): solo en este equipo */
export const CAC = {
  lee: () =>
    FZ.lis('codigo-acceso')
      .map((x) => ({
        id: x.id,
        n: FZ.tx(x.n, 80),
        c: FZ.tx(x.c, 24),
        f: HER.esF(x.f) ? x.f : '',
        l: FZ.tx(x.l, 80),
        ok: x.ok ? 1 : 0,
      }))
      .filter((x) => x.n && x.c),
  gr: (L) => FZ.gr('codigo-acceso', L),
  aviso(X) {
    if (X && X.fin && X.fin < FZ.hoy()) return [];
    const hoy = FZ.hoy(),
      out = [];
    CAC.lee()
      .filter((x) => !x.ok && (!x.f || x.f === hoy))
      .forEach((x) => {
        if (x.f === hoy)
          out.push({
            k: 'cac-' + x.id,
            i: '🔢',
            n: [h('span', null, 'Hoy usas un código de acceso:'), HER.nt('b', ' ' + x.n)],
            b: ['Abrir', () => CAC.abre()],
            go: () => CAC.abre(),
          });
      });
    return out;
  },
  abre() {
    const li = h('div'),
      err = h('div', { class: 'err', role: 'alert' });
    const inN = h('input', { type: 'text', maxlength: '80', placeholder: 'Ej.: Portón del edificio' }),
      inC = h('input', { type: 'text', maxlength: '24', autocomplete: 'off', placeholder: 'Tal como te lo dieron' }),
      inF = h('input', { type: 'date', value: FZ.hoy() }),
      inL = h('input', { type: 'text', maxlength: '80', placeholder: 'Dirección, para el mapa' });
    const pinta = () => {
      const L = CAC.lee();
      if (!L.length) {
        li.replaceChildren(
          h('p', { class: 'm' }, 'Guarda el código del portón o de la caja de llaves. Queda solo en este teléfono.'),
        );
        return;
      }
      li.replaceChildren(
        ...L.map((x) => {
          const row = h(
            'article',
            { class: 'r3-item' },
            h(
              'div',
              { class: 'r3-row' },
              h('div', null, HER.nt('b', x.n), x.f ? HER.nt('small', ' · ' + FZ.corta(x.f)) : null),
              h('span', { class: 'r3-badge ' + (x.ok ? 'ok' : 'av') }, x.ok ? 'Ya entré' : 'Por usar'),
            ),
            h('div', { class: 'r4-cod', 'data-nt': true }, x.c),
            h(
              'div',
              { class: 'links' },
              R4.mapa(x.l || x.n),
              HER.btn(
                'Copiar código',
                () => {
                  if (navigator.clipboard)
                    navigator.clipboard.writeText(x.c).then(
                      () => toast('Código copiado'),
                      () => toast('No se pudo copiar'),
                    );
                  else toast('No se pudo copiar');
                },
                'ghost sm',
              ),
              HER.btn(
                x.ok ? 'Reabrir' : 'Ya entré',
                () => {
                  const A = CAC.lee();
                  const y = A.find((z) => z.id === x.id);
                  if (y) {
                    y.ok = y.ok ? 0 : 1;
                    CAC.gr(A);
                    pinta();
                  }
                },
                'ghost sm',
              ),
              HER.btn(
                'Borrar',
                () => {
                  CAC.gr(CAC.lee().filter((z) => z.id !== x.id));
                  pinta();
                },
                'ghost sm',
              ),
            ),
          );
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
              c = inC.value.trim(),
              f = inF.value,
              l = inL.value.trim();
            if (!n || !c) {
              err.textContent = 'Escribe el lugar y el código.';
              return;
            }
            const A = CAC.lee();
            A.push({ id: 'ca' + HER.id(), n, c, f: HER.esF(f) ? f : '', l, ok: 0 });
            if (CAC.gr(A)) {
              inN.value = '';
              inC.value = '';
              inL.value = '';
              pinta();
              toast('Código guardado');
            }
          },
        },
      },
      h('label', { class: 'field' }, 'Lugar', inN),
      h('label', { class: 'field' }, 'Código', inC),
      h('label', { class: 'field' }, 'Día (opcional)', inF),
      h('label', { class: 'field' }, 'Dónde queda (opcional)', inL),
      err,
      h('div', { class: 'links r3-acc' }, h('button', { class: 'btn', type: 'submit' }, 'Guardar código')),
    );
    pinta();
    DZ.dia(
      'Código de acceso',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'm' },
          'Úsalo en la puerta y no lo compartas en el enlace del viaje. El Atlas no lo envía a ningún servidor.',
        ),
        form,
        li,
        FZ.nota('Queda solo en este equipo, sin cifrar.'),
      ),
    );
  },
};
