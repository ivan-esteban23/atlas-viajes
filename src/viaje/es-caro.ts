import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { LVN, S } from '../nucleo/estado';
import { MON } from '../nucleo/moneda';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';

/* ===== seis funciones más, cada una con su animación (¿es caro?, letrero, ruleta, respirar, carta y bingo) y un frasco para el ahorro ===== */

/* --- ¿es caro?: cuánto pesa un precio en el gasto diario estimado del país --- */
export const CRO = {
  c: '',
  p: '',
  N: [
    [0.06, '😀', 'Casi no se nota en tu día'],
    [0.2, '🙂', 'Es un gasto normal del día'],
    [0.45, '😐', 'Pesa en tu día'],
    [1, '😬', 'Se lleva buena parte del día'],
    [Infinity, '😱', 'Cuesta más que un día entero de viaje'],
  ],
  async abre() {
    let q;
    try {
      q = await HER.datos();
      const c = S.c;
      if (!q.D[c]) {
        q.D[c] = await getData(c);
        q.C = [...q.C, c];
      }
    } catch (e) {
      toast('No se pudo cargar algún país. Revisa tu conexión.');
      return;
    }
    const x = HER.dias(q).find((x) => x.f === HER.iso(new Date()) && q.D[x.c]);
    if (!q.C.includes(CRO.c)) CRO.c = x ? x.c : q.C[0];
    const u = h('span'),
      i = h('input', {
        type: 'text',
        inputmode: 'decimal',
        autocomplete: 'off',
        placeholder: '0',
        value: CRO.p || null,
      }),
      s = h('select', null, ...q.C.map((c) => h('option', { value: c }, byCode[c].name))),
      ca = h('b', { 'data-nt': true }),
      ba = h('div', { class: 'fjt', 'aria-hidden': 'true' }, ca),
      out = h('div', { 'aria-live': 'polite' });
    s.value = CRO.c;
    const pin = () => {
      const d = q.D[CRO.c],
        cu = d.meta.cur[0],
        n = GAS.num(i.value),
        us = GAS.usd(n, cu),
        di = d.dia[S.lv];
      CRO.p = i.value;
      u.textContent = ' (' + cu + ')';
      if (!(n > 0) || us == null) {
        ca.textContent = '🤔';
        ca.style.left = '50%';
        out.replaceChildren(
          h(
            'p',
            { class: 'm' },
            us == null && n > 0 ? 'No tengo el cambio de esa moneda.' : 'Escribe el precio que viste, por persona.',
          ),
        );
        return;
      }
      const r = us / di,
        N = CRO.N.find((y) => (r as any) <= (y[0] as any)),
        T = CRO.N.slice(0, 4).map((y) => y[0]);
      let k = 0;
      while (k < 4 && (r as any) > (T[k] as any)) k++;
      const lo = k ? T[k - 1] : 0,
        hi = k < 4 ? T[k] : 2.5;
      ca.style.left =
        4 + 92 * Math.min(1, (k + Math.min(1, (r - (lo as any)) / ((hi as any) - (lo as any)))) / 5) + '%';
      if (ca.textContent !== N[1]) {
        ca.textContent = N[1];
        if (!MOV.quieto())
          ca.animate([{ scale: 0.5 }, { scale: 1.35 }, { scale: 1 }], { duration: 420, easing: MOV.curva });
      }
      const fi = (t, v) => h('div', null, h('span', null, t), HER.nt('b', v));
      out.replaceChildren(
        h(
          'div',
          { class: 'fjd' },
          h('h4', null, N[2]),
          cu !== MON.c ? fi('En tu moneda', GAS.fmt(us * MON.f)) : null,
          fi('Parte de tu gasto diario', Math.round(r * 100) + '%'),
          fi('Gasto diario por persona', GAS.fmt(di * MON.f) + ' · ' + LVN[S.lv]),
        ),
      );
    };
    i.addEventListener('input', pin);
    s.addEventListener('change', () => {
      CRO.c = s.value;
      pin();
    });
    HAL.dia(
      '¿Es caro?',
      h('p', { class: 'm' }, 'Compara un precio con lo que se gasta al día en ese país.'),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'field' }, 'País', s),
        h('label', { class: 'field' }, h('span', null, h('span', null, 'Precio por persona'), u), i),
      ),
      ba,
      out,
      h(
        'p',
        { class: 'nota2' },
        'Usa el gasto diario estimado del Atlas para tu nivel (Low, Mid o Luxury) y el cambio guardado. Es una orientación.',
      ),
    ).classList.add('fjf');
    pin();
  },
};
