import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { MON } from '../nucleo/moneda';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { VIS } from './vistas';

/* ===== dividir gastos entre quienes viajan ===== */
export const DIV: any = {
  nom: (V, id) => (V.gente.find((g) => g.id === id) || { n: '' }).n,
  campos(V, f) {
    if (V.gente.length < 2) return [];
    if (!V.gente.some((g) => g.id === f.pg)) f.pg = V.gente[0].id;
    f.en = (f.en || V.gente.map((g) => g.id)).filter((id) => V.gente.some((g) => g.id === id));
    const s = h(
      'select',
      { on: { change: (e) => (f.pg = e.target.value) } },
      ...V.gente.map((g) => h('option', { value: g.id, 'data-nt': true }, g.n)),
    );
    s.value = f.pg;
    return [
      h('label', { class: 'field' }, 'Quién pagó', s),
      h(
        'div',
        { class: 'field den2', role: 'group', 'aria-label': 'Se divide entre' },
        h('span', null, 'Se divide entre'),
        h(
          'div',
          { class: 'chips' },
          ...V.gente.map((g) =>
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'data-nt': true,
                'aria-pressed': f.en.includes(g.id),
                on: {
                  click: (e) => {
                    const y = f.en.includes(g.id);
                    if (y && f.en.length === 1) {
                      toast('Tiene que quedar al menos una persona');
                      return;
                    }
                    f.en = y ? f.en.filter((x) => x !== g.id) : f.en.concat(g.id);
                    e.currentTarget.setAttribute('aria-pressed', !y);
                  },
                },
              },
              g.n,
            ),
          ),
        ),
      ),
    ];
  },
  de: (V, f) => (V.gente.length < 2 ? {} : { pg: f.pg, en: f.en.length === V.gente.length ? undefined : [...f.en] }),
  /* saldo de cada persona: lo que pagó menos lo que le toca */
  saldos(V) {
    const P = Object.fromEntries(V.gente.map((g) => [g.id, { pago: 0, toca: 0 }]));
    let sin = 0;
    V.L.forEach((e) => {
      if (!P[e.pg]) {
        sin++;
        return;
      }
      const E = (e.en || []).filter((i) => P[i]),
        A = E.length ? E : V.gente.map((g) => g.id),
        v = GAS.val(e);
      P[e.pg].pago += v;
      A.forEach((i) => (P[i].toca += v / A.length));
    });
    return { P, sin };
  },
  /* pocos pagos: el que más debe le paga al que más puso */
  cuentas(P) {
    const S_ = Object.entries(P).map(([i, x]) => [i, (x as any).pago - (x as any).toca]),
      o = [],
      um = MON.c === 'CLP' || MON.c === 'KRW' || MON.c === 'JPY' ? 1 : 0.01;
    for (let z = 0; z < 60; z++) {
      S_.sort((a, b) => (a[1] as any) - (b[1] as any));
      const a = S_[0],
        b = S_[S_.length - 1];
      if (!a || -a[1] < um || (b[1] as any) < (um as any)) break;
      const v = Math.min(-a[1], b[1] as any);
      o.push([a[0], b[0], v]);
      (a[1] as any) += v as any;
      (b[1] as any) -= v;
    }
    return o;
  },
  quien(e, V, gr) {
    if (V.gente.length < 2) return null;
    const s = h(
      'select',
      {
        class: 'pgs',
        'aria-label': 'Quién pagó',
        on: {
          change: (x) => {
            if (x.target.value) e.pg = x.target.value;
            else delete e.pg;
            gr();
          },
        },
      },
      h('option', { value: '' }, '¿Quién pagó?'),
      ...V.gente.map((g) => h('option', { value: g.id, 'data-nt': true }, g.n)),
    );
    s.value = V.gente.some((g) => g.id === e.pg) ? e.pg : '';
    return s;
  },
  caja(V, gr) {
    const t = h('input', { type: 'text', maxlength: '24', autocomplete: 'off', placeholder: 'Nombre' }),
      { P, sin } = DIV.saldos(V),
      D_ = V.gente.length > 1 ? DIV.cuentas(P) : [],
      hay = V.L.some((e) => P[e.pg]);
    return h(
      'details',
      { class: 'box div', open: V.gente.length || DIV.ab ? '' : null, on: { toggle: (e) => (DIV.ab = e.target.open) } },
      h(
        'summary',
        null,
        h('h3', null, 'Dividir gastos'),
        h('span', { class: 'm' }, 'Quién pagó, cuánto le toca a cada uno y quién le debe a quién.'),
      ),
      h(
        'form',
        {
          class: 'fila2',
          on: {
            submit: (e) => {
              e.preventDefault();
              const n = t.value.trim();
              if (!n) {
                t.focus();
                return;
              }
              V.gente.push({ id: 'g' + HER.id(), n });
              if (GAS.f) GAS.f.en = null;
              DIV.foco = 1;
              gr();
            },
          },
        },
        h('label', { class: 'field' }, V.gente.length ? 'Sumar a alguien' : 'Quiénes viajan', t),
        h('button', { class: 'btn ghost', type: 'submit' }, 'Agregar'),
      ),
      V.gente.length
        ? h(
            'div',
            { class: 'gen' },
            ...V.gente.map((g) => {
              const x = P[g.id],
                s = x.pago - x.toca;
              return h(
                'div',
                { class: 'gfi' },
                h('i', { class: 'ava', 'aria-hidden': 'true', 'data-nt': true }, [...g.n][0].toUpperCase()),
                h(
                  'div',
                  null,
                  HER.nt('b', g.n),
                  V.gente.length > 1 && hay
                    ? h('small', null, 'Pagó ' + GAS.fmt(x.pago) + ' · Le toca ' + GAS.fmt(x.toca))
                    : null,
                ),
                V.gente.length > 1 && hay ? HER.nt('span', (s >= 0 ? '+' : '−') + GAS.fmt(Math.abs(s))) : null,
                h(
                  'button',
                  {
                    class: 'qx',
                    type: 'button',
                    'aria-label': 'Quitar persona',
                    title: 'Quitar persona',
                    on: {
                      click: () => {
                        const a = JSON.stringify(V);
                        V.gente = V.gente.filter((y) => y.id !== g.id);
                        V.L.forEach((e) => {
                          if (e.pg === g.id) delete e.pg;
                          if (e.en) {
                            e.en = e.en.filter((i) => i !== g.id);
                            if (!e.en.length) delete e.en;
                          }
                        });
                        gr();
                        HER.deshacer('Persona quitada', () => {
                          HER.graba('gastos', JSON.parse(a));
                          VIS.pinta();
                        });
                      },
                    },
                  },
                  '✕',
                ),
              );
            }),
          )
        : null,
      V.gente.length === 1 ? h('p', { class: 'nota2' }, 'Agrega a otra persona para dividir.') : null,
      V.gente.length > 1
        ? hay
          ? D_.length
            ? h(
                'div',
                { class: 'deu' },
                h('h4', null, 'Para quedar a mano'),
                ...D_.map(([a, b, v]) =>
                  h(
                    'div',
                    null,
                    HER.nt('b', DIV.nom(V, a)),
                    h('i', { 'aria-hidden': 'true' }, '→'),
                    h('span', { class: 'vh' }, 'le paga a'),
                    HER.nt('b', DIV.nom(V, b)),
                    HER.nt('strong', GAS.fmt(v)),
                  ),
                ),
              )
            : h('p', { class: 'nota2' }, 'Están a mano: nadie debe nada.')
          : h('p', { class: 'nota2' }, 'Al agregar un gasto podrás elegir quién pagó y entre quiénes se divide.')
        : null,
      V.gente.length > 1 && sin
        ? h(
            'p',
            { class: 'nota2' },
            sin === 1
              ? '1 gasto no dice quién pagó: no entra en esta cuenta.'
              : sin + ' gastos no dicen quién pagó: no entran en esta cuenta.',
          )
        : null,
    );
  },
};
