import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { DY } from './ayudas-dia';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- dividir la cuenta por lo que pidió cada uno --- */
export const CUP = {
  lee() {
    const v = store.get('cuenta', null) || {},
      s = (x, n) => (typeof x === 'string' ? x.slice(0, n) : ''),
      G = store.get('grupo', null),
      P = (Array.isArray(v.P) ? v.P : Array.isArray(G) ? G : [])
        .map((x) => s(x, 40))
        .filter(Boolean)
        .slice(0, 12);
    return {
      P,
      I: (Array.isArray(v.I) ? v.I : [])
        .filter((x) => x && typeof x.p === 'number' && x.p > 0 && x.p < 1e12 && Array.isArray(x.q))
        .map((x) => ({ t: s(x.t, 60), p: x.p, q: x.q.filter((n) => P.includes(n)) }))
        .slice(0, 60),
      k: typeof v.k === 'number' && v.k >= 0 && v.k <= 100 ? v.k : 0,
    };
  },
  /* sin nadie marcado, el plato es de todos */
  suma(V) {
    const o = Object.fromEntries(V.P.map((n) => [n, 0]));
    V.I.forEach((x) => {
      const q = x.q.length ? x.q : V.P;
      q.forEach((n) => (o[n] += (x.p * (1 + V.k / 100)) / q.length));
    });
    return o;
  },
  abre() {
    const V = CUP.lee(),
      f = (n) => n.toLocaleString(IDM.loc, { maximumFractionDigits: V.I.some((x) => x.p % 1) || n < 100 ? 2 : 0 }),
      gr = () => HER.graba('cuenta', V),
      li = h('div', { class: 'ezl' }),
      out = h('div', { class: 'dzr', 'aria-live': 'polite' }),
      pe = h('div', { class: 'ezc' }),
      nn = h('input', { type: 'text', maxlength: '40', autocomplete: 'off' }),
      t = h('input', { type: 'text', maxlength: '60', autocomplete: 'off' }),
      p = DY.num(null),
      k = DY.num(V.k || null);
    const pin = () => {
      pe.replaceChildren(
        ...V.P.map((n) =>
          h(
            'button',
            {
              type: 'button',
              'aria-label': IDM.t('Quitar') + ' ' + n,
              on: {
                click: () => {
                  const a = JSON.parse(JSON.stringify(V));
                  V.P = V.P.filter((x) => x !== n);
                  V.I = V.I.map((x) => ({ ...x, q: x.q.filter((y) => y !== n) }));
                  gr();
                  pin();
                  HER.deshacer('Persona quitada', () => {
                    Object.assign(V, a);
                    gr();
                    if (li.isConnected) pin();
                  });
                },
              },
            },
            HER.nt('span', n + ' ✕'),
          ),
        ),
      );
      li.replaceChildren(
        ...V.I.map((x, i) =>
          h(
            'div',
            { class: 'ezi' },
            h(
              'div',
              null,
              x.t ? HER.nt('b', x.t) : h('b', null, 'Plato'),
              HER.nt('b', f(x.p)),
              h(
                'button',
                {
                  type: 'button',
                  class: 'qx',
                  'aria-label': 'Quitar',
                  on: {
                    click: () => {
                      V.I.splice(i, 1);
                      gr();
                      pin();
                      HER.deshacer('Plato quitado', () => {
                        V.I.splice(i, 0, x);
                        gr();
                        if (li.isConnected) pin();
                      });
                    },
                  },
                },
                '✕',
              ),
            ),
            h(
              'div',
              { class: 'ezc', role: 'group', 'aria-label': 'Quién lo pidió' },
              ...V.P.map((n) =>
                h(
                  'button',
                  {
                    type: 'button',
                    'aria-pressed': x.q.includes(n),
                    on: {
                      click: () => {
                        x.q = x.q.includes(n) ? x.q.filter((y) => y !== n) : [...x.q, n];
                        gr();
                        pin();
                      },
                    },
                  },
                  HER.nt('span', n),
                ),
              ),
            ),
            x.q.length ? null : h('small', null, 'Para todos'),
          ),
        ),
      );
      const o = CUP.suma(V),
        to = Object.values(o).reduce((a, b) => a + b, 0);
      out.replaceChildren(
        ...(V.P.length && V.I.length
          ? [
              h('h4', null, 'Cada uno paga'),
              ...V.P.map((n) => h('div', null, HER.nt('span', n), HER.nt('b', f(o[n])))),
              DZ.fila('Total', f(to)),
            ]
          : [h('p', { class: 'm' }, V.P.length ? 'Anota el primer plato.' : 'Agrega a las personas.')]),
      );
    };
    k.addEventListener('input', () => {
      const n = k.value.trim() ? GAS.num(k.value) : 0;
      if (n >= 0 && n <= 100) {
        V.k = n;
        gr();
        pin();
      }
    });
    DZ.dia(
      'Dividir la cuenta por plato',
      h('p', { class: 'm' }, 'Cada uno paga lo que pidió. Lo compartido se reparte entre quienes marques.'),
      h(
        'form',
        {
          class: 'form',
          on: {
            submit: (e) => {
              e.preventDefault();
              const n = nn.value.trim();
              if (!n || V.P.includes(n) || V.P.length >= 12) {
                nn.focus();
                if (V.P.includes(n)) toast('Ese nombre ya está');
                return;
              }
              V.P.push(n);
              nn.value = '';
              gr();
              pin();
              nn.focus();
            },
          },
        },
        h('label', { class: 'field' }, 'Persona', nn),
        h('button', { class: 'btn ghost', type: 'submit' }, 'Agregar'),
      ),
      pe,
      h(
        'form',
        {
          class: 'form',
          on: {
            submit: (e) => {
              e.preventDefault();
              const n = GAS.num(p.value);
              if (!(n > 0 && n < 1e12)) {
                p.focus();
                toast('Escribe el precio');
                return;
              }
              if (V.I.length >= 60) return;
              V.I.push({ t: t.value.trim(), p: n, q: [] });
              t.value = p.value = '';
              gr();
              pin();
              t.focus();
            },
          },
        },
        h('label', { class: 'field' }, 'Plato o bebida', t),
        h('label', { class: 'field' }, 'Precio', p),
        h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
      ),
      li,
      h('label', { class: 'field', style: 'margin-top:14px;max-width:200px' }, 'Propina (%)', k),
      out,
      h(
        'div',
        { class: 'links' },
        HER.btn(
          'Cuenta nueva',
          () => {
            const a = V.I;
            V.I = [];
            gr();
            pin();
            HER.deshacer('Cuenta borrada', () => {
              V.I = a;
              gr();
              if (li.isConnected) pin();
            });
          },
          'ghost sm',
        ),
      ),
    );
    pin();
  },
};
