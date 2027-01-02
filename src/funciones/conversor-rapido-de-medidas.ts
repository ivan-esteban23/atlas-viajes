import { ACM } from '../animaciones/copiloto-1';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 8. Conversor rápido de medidas (atlas-unidades) ===== */
export const UND = {
  CAT: [
    {
      k: 'temp',
      t: 'Temperatura',
      a: '°C',
      b: '°F',
      fn: (v, inv) => (inv ? ((v - 32) * 5) / 9 : (v * 9) / 5 + 32),
      ref: '0 °C = 32 °F · 20 °C = 68 °F · 37 °C = 98,6 °F',
    },
    {
      k: 'dist',
      t: 'Distancia',
      a: 'km',
      b: 'mi',
      fn: (v, inv) => (inv ? v * 1.609344 : v / 1.609344),
      ref: '1 mi = 1,609 km · 5 km ≈ 3,11 mi',
    },
    {
      k: 'peso',
      t: 'Peso (kg / lb)',
      a: 'kg',
      b: 'lb',
      fn: (v, inv) => (inv ? v * 0.45359237 : v / 0.45359237),
      ref: '23 kg ≈ 50,7 lb · 10 kg ≈ 22,0 lb',
    },
    {
      k: 'gram',
      t: 'Peso (g / oz)',
      a: 'g',
      b: 'oz',
      fn: (v, inv) => (inv ? v * 28.349523125 : v / 28.349523125),
      ref: '1 oz = 28,35 g · 100 g ≈ 3,53 oz',
    },
    {
      k: 'vol',
      t: 'Volumen (L / gal)',
      a: 'L',
      b: 'gal US',
      fn: (v, inv) => (inv ? v * 3.785411784 : v / 3.785411784),
      ref: '1 gal US = 3,785 L',
    },
    {
      k: 'ml',
      t: 'Líquidos (mL / fl oz)',
      a: 'mL',
      b: 'fl oz US',
      fn: (v, inv) => (inv ? v * 29.5735295625 : v / 29.5735295625),
      ref: '100 mL ≈ 3,38 fl oz (límite cabina)',
    },
  ],
  lee() {
    const v = FZ.obj('unidades');
    const cat = UND.CAT.some((x) => x.k === v.cat) ? v.cat : 'temp';
    const val = typeof v.val === 'number' && isFinite(v.val) ? v.val : 20;
    return { cat, val, inv: v.inv ? 1 : 0 };
  },
  gr(v) {
    return HER.graba('unidades', v);
  },
  abre() {
    const st = UND.lee();
    const inp = h('input', { type: 'number', step: 'any', value: String(st.val) }),
      lblA = h('span'),
      lblB = h('span'),
      out = h('div', { class: 'ac-res' }),
      ref = h('p', { class: 'nota2' }),
      btnInv = h(
        'button',
        {
          type: 'button',
          class: 'ac-swap',
          'aria-label': 'Invertir unidades',
          on: {
            click: () => {
              st.inv = st.inv ? 0 : 1;
              UND.gr(st);
              calc(true);
            },
          },
        },
        HER.nt('span', '⇄'),
      );
    const chips = h(
      'div',
      { class: 'chips' },
      ...UND.CAT.map((c) =>
        h(
          'button',
          {
            type: 'button',
            class: 'chip',
            'aria-pressed': String(c.k === st.cat),
            on: {
              click: (e) => {
                st.cat = c.k;
                st.inv = 0;
                [...chips.children].forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget)));
                UND.gr(st);
                calc(true);
              },
            },
          },
          c.t,
        ),
      ),
    );
    const calc = (anim) => {
      const c = UND.CAT.find((x) => x.k === st.cat) || UND.CAT[0],
        v = parseFloat(inp.value);
      const u1 = st.inv ? c.b : c.a,
        u2 = st.inv ? c.a : c.b;
      lblA.textContent = u1;
      lblB.textContent = u2;
      ref.textContent = c.ref;
      if (!isFinite(v)) {
        out.replaceChildren(h('small', null, 'Escribe un número para convertir'));
        return;
      }
      st.val = v;
      UND.gr(st);
      const res = c.fn(v, st.inv);
      out.replaceChildren(
        HER.nt('b', FZ.n(res, 2) + ' ' + u2),
        HER.nt('small', FZ.n(v, 2) + ' ' + u1 + ' = ' + FZ.n(res, 2) + ' ' + u2),
      );
      if (anim) ACM.convierte(btnInv, out);
    };
    inp.addEventListener('input', () => calc(false));
    DZ.dia(
      'Conversor rápido de medidas',
      h(
        'p',
        { class: 'm' },
        'Convierte temperatura, distancia, peso y volumen sin internet, con factores exactos SI/NIST.',
      ),
      chips,
      h(
        'div',
        { class: 'ac-row' },
        h('div', { style: 'flex:1;min-width:140px' }, FZ.campo('Valor', inp)),
        HER.nt('b', lblA),
        btnInv,
        HER.nt('b', lblB),
      ),
      out,
      ref,
    );
    calc(false);
  },
};
