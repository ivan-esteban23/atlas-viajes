import { h } from '../nucleo/dom';
import { AVI } from './avisos';
import { FZ } from './formularios';
import { HER } from './herramientas';
import { TMP } from './temporizadores';
import { mas1 } from './utiles';
import { DZ } from './ventana';

/* --- cuándo toca lavar --- */
export const LAV: any = {
  lee() {
    const v = FZ.obj('lavado');
    return Number.isInteger(v.n) && v.n >= 0 && v.n <= 60 && HER.esF(v.f)
      ? { n: v.n, f: v.f, t: Number.isInteger(v.t) && v.t > 0 && v.t <= 60 ? v.t : v.n || 7 }
      : null;
  },
  queda: (V) => Math.max(0, V.n - Math.max(0, FZ.entre(V.f, FZ.hoy()))),
  lave() {
    const V = LAV.lee();
    if (!V) return;
    const a = { ...V };
    FZ.gr('lavado', { n: V.t, f: FZ.hoy(), t: V.t });
    HER.deshacer('Ropa limpia otra vez', () => {
      FZ.gr('lavado', a);
      if (LAV.pin) LAV.pin();
    });
  },
  /* no avisa si la ropa alcanza hasta el último día */
  aviso(X) {
    const V = LAV.lee();
    if (!V || !X.x) return [];
    const q = LAV.queda(V);
    if (q > 1 || (X.fin && mas1(FZ.hoy(), q) >= X.fin)) return [];
    return [
      {
        k: 'la',
        i: '🧺',
        u: !q,
        n: [h('span', null, q ? 'Te queda una muda limpia: lava hoy' : 'No te queda ropa limpia: toca lavar')],
        b: ['Ya lavé', () => LAV.lave()],
        go: () => LAV.abre(),
      },
    ];
  },
  async abre() {
    const X = await AVI.viaje(),
      V0 = LAV.lee(),
      out = h('div', { class: 'fzs', 'aria-live': 'polite' }),
      n = h('input', { type: 'number', inputmode: 'numeric', min: '0', max: '60', value: V0 ? LAV.queda(V0) : 7 }),
      ac = h('div', { class: 'links' }),
      pin = (LAV.pin = () => {
        const V = LAV.lee();
        if (!V) {
          out.replaceChildren(
            h('p', { class: 'm' }, 'Di cuántas mudas limpias tienes y te aviso antes de quedarte sin ropa.'),
          );
          ac.replaceChildren();
          return;
        }
        const q = LAV.queda(V),
          u = mas1(FZ.hoy(), q),
          T = Math.max(V.t, V.n, 1),
          al = X.fin && FZ.hoy() <= X.fin && u >= X.fin;
        out.replaceChildren(
          h('strong', { 'data-nt': true }, String(q)),
          h('span', null, q === 1 ? 'muda limpia, sin contar la de hoy' : 'mudas limpias, sin contar la de hoy'),
          h(
            'div',
            { class: 'fzr', 'aria-hidden': 'true' },
            ...Array.from({ length: Math.min(T, 21) }, (_, i) => HER.nt('i', '👕')),
          ),
          h(
            'p',
            null,
            al
              ? 'Te alcanza hasta el final del viaje.'
              : q
                ? h('span', null, h('span', null, 'Lava a más tardar el'), HER.nt('b', ' ' + FZ.corta(u)))
                : 'Toca lavar hoy.',
          ),
        );
        [...out.querySelectorAll('.fzr i')].forEach((e, i) => e.classList.toggle('no', i >= q));
        ac.replaceChildren(
          HER.btn('Ya lavé todo', () => {
            LAV.lave();
            pin();
            FZ.vuela(out);
          }),
          HER.btn('Poner un temporizador', () => TMP.abre(), 'ghost'),
        );
      });
    DZ.dia(
      '¿Cuándo lavo la ropa?',
      out,
      ac,
      FZ.form(
        () => {
          const x = Math.round(+n.value);
          if (!(x >= 0 && x <= 60) || n.value === '') {
            n.focus();
            return;
          }
          const V = LAV.lee();
          if (FZ.gr('lavado', { n: x, f: FZ.hoy(), t: Math.max(x, V ? V.t : 0) || 7 })) {
            pin();
            FZ.vuela(out);
          }
        },
        FZ.campo('Mudas limpias que te quedan, sin la de hoy', n),
        h('button', { class: 'btn ghost', type: 'submit' }, 'Guardar'),
      ),
      FZ.nota('Cuenta una muda por día.'),
    );
    pin();
  },
};
