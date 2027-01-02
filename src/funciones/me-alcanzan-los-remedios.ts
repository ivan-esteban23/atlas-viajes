import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 7. ¿Me alcanzan los remedios? (atlas-remedios-dias): solo cuenta lo que tú anotaste */
export const MAR = {
  lee() {
    const v = FZ.obj('remedios-dias');
    return Number.isInteger(v.n) && v.n >= 0 && v.n <= 120 && HER.esF(v.f) ? { n: v.n, f: v.f } : null;
  },
  queda: (V) => Math.max(0, V.n - Math.max(0, FZ.entre(V.f, FZ.hoy()))),
  aviso(X) {
    if (!X || !X.x) return [];
    const V = MAR.lee();
    if (!V) return [];
    const q = MAR.queda(V);
    if (q > 2) return [];
    return [
      {
        k: 'mar',
        i: '💊',
        u: q <= 1,
        n: [
          h(
            'span',
            null,
            q > 1
              ? 'Te quedan pocos días de remedios según tu cuenta:'
              : q
                ? 'Según tu cuenta, hoy es tu último día con remedios.'
                : 'Según tu cuenta, ya se te acabaron los remedios.',
          ),
          q > 1 ? HER.nt('b', ' ' + q) : '',
        ],
        b: ['Abrir', () => MAR.abre()],
        go: () => MAR.abre(),
      },
    ];
  },
  abre() {
    const V0 = MAR.lee(),
      n = h('input', { type: 'number', inputmode: 'numeric', min: '0', max: '120', value: V0 ? MAR.queda(V0) : '' }),
      out = h('div', { class: 'fzs', 'aria-live': 'polite' });
    const pin = () => {
      const V = MAR.lee();
      if (!V) {
        out.replaceChildren(
          h(
            'p',
            { class: 'm' },
            'Di para cuántos días te alcanza lo que llevas. El Atlas solo cuenta; no cambia tu tratamiento.',
          ),
        );
        return;
      }
      const q = MAR.queda(V);
      out.replaceChildren(
        HER.nt('strong', String(q)),
        ' ',
        h('span', null, q === 1 ? 'día según tu cuenta' : 'días según tu cuenta'),
        h(
          'p',
          null,
          q <= 2
            ? 'Revisa con tu médico o farmacéutico si necesitas más. El Atlas no indica dosis.'
            : 'Tu cuenta alcanza por ahora. Sigue llevando el envase y la receta.',
        ),
      );
    };
    DZ.dia(
      '¿Me alcanzan los remedios?',
      h(
        'div',
        null,
        h(
          'p',
          { class: 'avi1 mal' },
          'Esto solo convierte tu cuenta de días. No es un consejo médico: pregunta a tu médico o farmacéutico.',
        ),
        out,
        FZ.form(
          () => {
            const x = Math.round(+n.value);
            if (!(x >= 0 && x <= 120) || n.value === '') {
              n.focus();
              return;
            }
            if (FZ.gr('remedios-dias', { n: x, f: FZ.hoy() })) {
              pin();
              FZ.vuela(out);
            }
          },
          FZ.campo('Días que te alcanzan, contando hoy', n),
          h('button', { class: 'btn ghost', type: 'submit' }, 'Guardar cuenta'),
        ),
        FZ.nota('Queda solo en este equipo. No va en la copia ni en los enlaces.'),
      ),
    );
    pin();
  },
};
