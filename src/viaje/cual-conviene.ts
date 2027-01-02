import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- cuál conviene más: precio por la misma cantidad --- */
export const UNI = {
  U: {
    g: ['g', 1, 'p'],
    kg: ['kg', 1000, 'p'],
    oz: ['oz', 28.3495, 'p'],
    lb: ['lb', 453.592, 'p'],
    ml: ['ml', 1, 'v'],
    l: ['l', 1000, 'v'],
    u: ['unidades', 1, 'u'],
  },
  abre() {
    const F = [0, 1, 2].map((i) => ({
        p: h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
        q: h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
        u: h('select', null, ...Object.entries(UNI.U).map(([k, x]) => h('option', { value: k }, x[0]))),
        b: h('i'),
      })),
      re = h('p', { class: 'dzc dzw', role: 'status' }),
      pin = () => {
        const L = F.map((f, i) => {
            const p = GAS.num(f.p.value),
              q = GAS.num(f.q.value),
              u = UNI.U[f.u.value];
            return p > 0 && q > 0 ? { i, t: u[2], r: p / (q * u[1]) } : null;
          }).filter(Boolean),
          m = L.length > 1 && new Set(L.map((x) => x.t)).size === 1;
        F.forEach((f) => {
          f.b.style.width = '0';
          (f as any).e.classList.remove('ga');
        });
        if (L.length < 2) {
          re.textContent = 'Llena dos opciones para comparar.';
          return;
        }
        if (!m) {
          re.textContent = 'Usa medidas del mismo tipo: peso, volumen o unidades.';
          return;
        }
        const M = Math.max(...L.map((x) => x.r)),
          S_ = [...L].sort((a, b) => a.r - b.r),
          k = S_[0].t === 'u' ? 1 : 100,
          un = S_[0].t === 'u' ? '' : S_[0].t === 'p' ? '/100 g' : '/100 ml';
        L.forEach((x) => {
          F[x.i].b.style.width = (x.r / M) * 100 + '%';
        });
        const ig = S_[1].r / S_[0].r < 1.005,
          d = Math.round((1 - S_[0].r / S_[1].r) * 100);
        F.forEach((f) => ((f as any).v.textContent = ''));
        L.forEach(
          (x) =>
            ((F[x.i] as any).v.textContent = (x.r * k).toLocaleString(IDM.loc, { maximumSignificantDigits: 4 }) + un),
        );
        if (ig) {
          re.textContent = 'Cuestan casi lo mismo.';
          return;
        }
        (F[S_[0].i] as any).e.classList.add('ga');
        re.replaceChildren(
          h('span', null, 'Conviene la opción'),
          HER.nt('b', ' ' + 'ABC'[S_[0].i] + ' '),
          HER.nt('span', '(−' + Math.max(1, d) + '%)'),
        );
      };
    F.forEach((f, i) => {
      (f as any).v = h('small', { 'data-nt': true });
      (f as any).e = h(
        'div',
        { class: 'dzo' },
        h(
          'div',
          { class: 'dzp' },
          HER.nt('strong', 'ABC'[i]),
          h('label', { class: 'field' }, 'Precio', f.p),
          h('label', { class: 'field' }, 'Cantidad', f.q),
          h('label', { class: 'field' }, 'Medida', f.u),
        ),
        h('div', { class: 'dzi', 'aria-hidden': 'true' }, f.b),
        (f as any).v,
      );
      for (const x of [f.p, f.q, f.u]) x.addEventListener('input', pin);
    });
    DZ.dia(
      '¿Cuál conviene más?',
      h('p', { class: 'm' }, 'Compara tamaños distintos en el supermercado. Escribe los precios en la misma moneda.'),
      ...F.map((f) => (f as any).e),
      re,
    );
    pin();
  },
};
