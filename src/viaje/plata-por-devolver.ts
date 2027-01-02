import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { MON } from '../nucleo/moneda';
import { DY } from './ayudas-dia';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { mas1 } from './utiles';
import { DZ } from './ventana';

/* --- plata que te tienen que devolver --- */
export const RCP: any = {
  T: [
    'Depósito del hotel',
    'Garantía del arriendo',
    'Impuesto de compras',
    'Depósito de la tarjeta',
    'Reembolso',
    'Préstamo',
  ],
  lee: () =>
    FZ.lis('recuperar')
      .filter((x) => typeof x.t === 'string' && x.t && FZ.nu(x.m) > 0 && /^[A-Z]{3}$/.test(x.cur) && HER.esF(x.f))
      .slice(0, 40)
      .map((x) => ({ id: x.id, t: x.t.slice(0, 80), p: x.p ? 1 : 0, m: x.m, cur: x.cur, f: x.f, ya: x.ya ? 1 : 0 })),
  nom: (x) => (x.p ? h('span', null, x.t) : HER.nt('span', x.t)),
  marca(id) {
    const a = RCP.lee(),
      L = RCP.lee(),
      x = L.find((y) => y.id === id);
    if (!x) return;
    x.ya = x.ya ? 0 : 1;
    FZ.gr('recuperar', L);
    if (x.ya)
      HER.deshacer('Plata recuperada', () => {
        FZ.gr('recuperar', a);
        if (RCP.pin) RCP.pin();
      });
  },
  aviso: () =>
    RCP.lee()
      .filter((x) => !x.ya && x.f <= mas1(FZ.hoy(), 1))
      .map((x) => ({
        k: 'p' + x.id,
        i: '💰',
        u: x.f <= FZ.hoy(),
        n: [
          h('span', null, x.f > FZ.hoy() ? 'Mañana recupera' : 'Recupera'),
          HER.nt('b', ' ' + GAS.plata(x.m, x.cur) + ' · '),
          RCP.nom(x),
        ],
        b: ['Ya la tengo', () => RCP.marca(x.id)],
        go: () => RCP.abre(),
      })),
  async abre() {
    const c0 = await DZ.primero();
    let cu = '';
    try {
      cu = (await getData(c0)).meta.cur[0];
    } catch (e) {}
    cu = cu || MON.c;
    const li = h('div', { class: 'fzl' }),
      to = h('div', { 'aria-live': 'polite' }),
      m = DY.num(null),
      f = FZ.fecha(mas1(FZ.hoy(), 1)),
      o = FZ.txt(80),
      q = h(
        'select',
        {
          on: {
            change: () => {
              oo.hidden = q.value !== '';
            },
          },
        },
        ...RCP.T.map((t) => h('option', { value: t }, t)),
        h('option', { value: '' }, 'Otra cosa'),
      ),
      oo = FZ.campo('Cuál', o),
      mn = h(
        'select',
        { 'data-nt': true },
        ...[...new Set([cu, MON.c, 'CLP', 'USD', 'EUR', ...Object.keys(S.rates).sort(), ...Object.keys(MON.B).sort()])]
          .filter((x) => /^[A-Z]{3}$/.test(x))
          .map((x) => h('option', { value: x }, x)),
      );
    oo.hidden = true;
    const pin = (RCP.pin = () => {
      const L = RCP.lee().sort((a, b) => a.ya - b.ya || (a.f < b.f ? -1 : 1)),
        P = L.filter((x) => !x.ya),
        s = P.map((x) => GAS.usd(x.m, x.cur)),
        si = s.every((x) => x != null);
      to.replaceChildren(
        P.length && si
          ? h(
              'div',
              { class: 'fzt' },
              h('small', null, 'Por recuperar'),
              HER.nt('strong', GAS.fmt(s.reduce((a, b) => a + b, 0) * MON.f)),
            )
          : '',
      );
      li.replaceChildren(
        ...(L.length
          ? L.map((x) =>
              h(
                'div',
                { class: 'fzi' + (x.ya ? ' he' : '') },
                h('input', {
                  type: 'checkbox',
                  'aria-label': 'Ya la tengo',
                  checked: x.ya ? '' : null,
                  on: {
                    change: () => {
                      RCP.marca(x.id);
                      pin();
                    },
                  },
                }),
                h(
                  'div',
                  null,
                  h('b', null, RCP.nom(x)),
                  HER.nt('small', GAS.plata(x.m, x.cur) + ' · ' + FZ.corta(x.f)),
                ),
                FZ.quita(() => {
                  const a = RCP.lee();
                  FZ.gr(
                    'recuperar',
                    a.filter((y) => y.id !== x.id),
                  );
                  pin();
                  HER.deshacer('Quitado de tu lista', () => {
                    FZ.gr('recuperar', a);
                    pin();
                  });
                }),
              ),
            )
          : [h('p', { class: 'm' }, 'Nada por recuperar.')]),
      );
    });
    DZ.dia(
      'Plata por recuperar',
      h('p', { class: 'm' }, 'Depósitos, garantías e impuestos que te devuelven, para no irte sin ellos.'),
      to,
      li,
      FZ.form(
        () => {
          const n = GAS.num(m.value),
            t = q.value || o.value.trim();
          if (!t) {
            o.focus();
            toast('Escribe qué te deben');
            return;
          }
          if (!(n > 0 && n < 1e12)) {
            m.focus();
            toast('Escribe un monto mayor que cero.');
            return;
          }
          if (!HER.esF(f.value)) {
            f.focus();
            return;
          }
          const L = RCP.lee();
          if (L.length >= 40) {
            toast('Borra alguno antes de agregar otro');
            return;
          }
          if (
            FZ.gr('recuperar', [...L, { id: HER.id(), t, p: q.value ? 1 : 0, m: n, cur: mn.value, f: f.value, ya: 0 }])
          ) {
            m.value = o.value = '';
            pin();
            FZ.vuela(li);
          }
        },
        FZ.campo('Qué es', q),
        oo,
        FZ.campo('Monto', m),
        FZ.campo('Moneda', mn),
        FZ.campo('Pedirla el', f),
        h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
      ),
      FZ.nota('Te aviso el día anterior y ese mismo día.'),
    );
    pin();
  },
};
