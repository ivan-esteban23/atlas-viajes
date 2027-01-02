import { MVI } from '../animaciones/ventanas';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { D, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { CON } from './conversor';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';

/* --- pagar en la moneda local o en la propia: compara lo que ofrece el terminal con el cambio del Atlas --- */
export const DCC = {
  re() {
    const v = store.get('dcc', 3);
    return typeof v === 'number' && v >= 0 && v <= 15 ? v : 3;
  },
  /* lo que cuesta de verdad la compra en moneda local, y el sobreprecio de lo ofrecido */
  calc(l, of, cu, mia, re) {
    const b = CON.pasa(l, cu, mia),
      j = b * (1 + re / 100);
    return { b, j, dif: of - j, pct: (of / b - 1) * 100 };
  },
  async abre() {
    let q;
    try {
      q = await HER.datos();
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const hoy = HER.iso(new Date()),
      x0 = HER.dias(q).find((x) => x.f === hoy),
      D_ = (x) => q.D[x] && q.D[x].meta.cur[0],
      mia = MON.c,
      T = [
        ...new Set(
          [
            x0 && D_(x0.c),
            ...q.C.map(D_),
            D && D.meta.cur[0],
            'USD',
            'EUR',
            ...Object.keys(S.rates),
            ...Object.keys(MON.B),
          ].filter((x) => x && x !== mia && CON.clp(x)),
        ),
      ],
      cu = h('select', null, ...T.map((x) => h('option', { value: x }, x))),
      I = (p, v?) =>
        h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: p, value: v || null }),
      l = I('0'),
      o = I('0'),
      re = I('3', String(DCC.re()).replace('.', IDM.l === 'es' ? ',' : '.')),
      out = h('div', { 'aria-live': 'polite' }),
      pin = () => {
        const a = GAS.num(l.value),
          b = GAS.num(o.value),
          r = re.value.trim() === '' || /^0+$/.test(re.value.trim()) ? 0 : GAS.num(re.value);
        if (r >= 0 && r <= 15) HER.graba('dcc', r);
        if (!(a > 0)) {
          out.replaceChildren(h('p', { class: 'm' }, 'Escribe el precio en la moneda del lugar.'));
          return;
        }
        const c = DCC.calc(a, b > 0 ? b : 0, cu.value, mia, r >= 0 && r <= 15 ? r : 0),
          fi = (t, v) => h('div', null, h('span', null, t), HER.nt('b', v));
        if (!(b > 0)) {
          out.replaceChildren(
            h(
              'div',
              { class: 'dcr' },
              fi('En moneda local pagarías cerca de', GAS.plata(c.j, mia)),
              h('span', null, 'Si te ofrecen más que eso en tu moneda, elige la moneda local.'),
            ),
          );
          return;
        }
        const ig = Math.abs(c.dif) < c.j * 0.005;
        out.replaceChildren(
          h(
            'div',
            { class: 'dcr' + (ig ? ' ig' : '') },
            h(
              'b',
              null,
              ig ? 'Da casi lo mismo' : c.dif > 0 ? 'Paga en la moneda del lugar' : 'Esta vez conviene tu moneda',
            ),
            fi('En moneda local', GAS.plata(c.j, mia)),
            MVI.barra('lo', c.j, c.j, Math.max(b, c.j)),
            fi('Lo que te ofrecen', GAS.plata(b, mia)),
            MVI.barra('of', b, c.j, Math.max(b, c.j)),
            ig ? null : fi(c.dif > 0 ? 'Te ahorras' : 'Te ahorras con tu moneda', GAS.plata(Math.abs(c.dif), mia)),
            fi(
              'Recargo escondido en la oferta',
              (c.pct > 0 ? '+' : '') + c.pct.toLocaleString(IDM.loc, { maximumFractionDigits: 1 }) + ' %',
            ),
          ),
        );
      };
    [l, o, re].forEach((e) => e.addEventListener('input', pin));
    cu.addEventListener('change', pin);
    HAL.dia(
      '¿En qué moneda pago?',
      h(
        'p',
        { class: 'm' },
        'A veces la máquina o el cajero ofrece cobrarte en tu moneda. Casi siempre sale más caro: compruébalo aquí.',
      ),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'Moneda del lugar', cu),
        h('label', { class: 'field' }, 'Precio en esa moneda', l),
        h(
          'label',
          { class: 'field' },
          h('span', null, h('span', null, 'Lo que te ofrecen en tu moneda'), HER.nt('span', ' (' + mia + ')')),
          o,
        ),
        h('label', { class: 'field' }, 'Recargo de tu tarjeta afuera (%)', re),
      ),
      out,
      h(
        'p',
        { class: 'nota2' },
        'Usa el cambio guardado en el Atlas, así que es aproximado. El recargo de tu tarjeta lo dice tu banco: 3 % es solo un ejemplo.',
      ),
    );
    pin();
  },
};
