import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { MON } from '../nucleo/moneda';
import { DY } from '../viaje/ayudas-dia';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { DCC } from '../viaje/moneda-local';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- casa de cambio contra el valor de referencia --- */
export const CDM = {
  async abre() {
    let c = 'USD',
      cl = 'USD';
    try {
      cl = (await getData((await PSD.hoy()).c)).meta.cur[0];
    } catch (e) {}
    c = cl === MON.c ? 'USD' : cl;
    const T = [
        ...new Set([cl, MON.c, 'USD', 'EUR', 'CLP', ...Object.keys(S.rates).sort(), ...Object.keys(MON.B).sort()]),
      ].filter((x) => /^[A-Z]{3}$/.test(x)),
      se = (v) => {
        const s = h('select', { 'data-nt': true }, ...T.map((x) => h('option', { value: x }, x)));
        s.value = v;
        s.addEventListener('change', () => pin());
        return s;
      },
      a = DY.num(null),
      b = DY.num(null),
      da = se(MON.c === 'CLP' && c !== 'USD' ? 'USD' : MON.c === c ? 'USD' : MON.c),
      db = se(c === da.value ? (cl === da.value ? 'EUR' : cl) : c),
      out = h('div', { 'aria-live': 'polite' }),
      pin = () => {
        const x = GAS.num(a.value),
          y = GAS.num(b.value),
          k = GAS.usd(1, da.value),
          l = GAS.usd(1, db.value);
        if (da.value === db.value) {
          out.replaceChildren(h('p', { class: 'm' }, 'Elige dos monedas distintas.'));
          return;
        }
        if (!(x > 0) || k == null || l == null) {
          out.replaceChildren(h('p', { class: 'm' }, 'Escribe cuánto entregas y cuánto te dan, ya con comisión.'));
          return;
        }
        const j = (x * k) / l;
        if (!(y > 0)) {
          out.replaceChildren(
            h(
              'div',
              { class: 'fzt' },
              h('small', null, 'Con el valor de referencia serían'),
              HER.nt('strong', GAS.plata(j, db.value)),
            ),
          );
          return;
        }
        const p = (1 - y / j) * 100,
          v =
            p <= 3
              ? ['bien', '👍', 'Buen cambio']
              : p <= 8
                ? ['ojo', '🤔', 'Cambio regular: compara en otro lugar']
                : ['mal', '👎', 'Mal cambio: te conviene buscar otro'];
        out.replaceChildren(
          PSD.tarj(
            v[1],
            p < -3 ? 'Te dan más de lo normal: revisa bien los números' : v[2],
            null,
            p < -3 ? 'ojo' : v[0],
          ),
          h(
            'div',
            { class: 'dzr' },
            DZ.fila('Te deberían dar cerca de', GAS.plata(j, db.value)),
            DZ.fila(
              p >= 0 ? 'Pierdes' : 'Ganas',
              FZ.n(Math.abs(p), 1) +
                ' %' +
                (GAS.fmt(Math.abs(j - y) * l * MON.f) ? ' · ' + GAS.fmt(Math.abs(j - y) * l * MON.f) : ''),
            ),
          ),
        );
      };
    [a, b].forEach((e) => e.addEventListener('input', pin));
    DZ.dia(
      'Casa de cambio',
      h('p', { class: 'm' }, 'Compara lo que te ofrecen con el valor de referencia, antes de entregar tu plata.'),
      h(
        'div',
        { class: 'form' },
        FZ.campo('Entregas', a),
        FZ.campo('Moneda', da),
        FZ.campo('Te dan', b),
        FZ.campo('Moneda', db),
      ),
      out,
      h(
        'ul',
        { class: 'psl' },
        h(
          'li',
          null,
          HER.nt('i', '🛬'),
          h('span', null, 'En aeropuertos y hoteles suele salir más caro: cambia solo lo justo.'),
        ),
        h(
          'li',
          null,
          HER.nt('i', '🧾'),
          h('span', null, '«Sin comisión» puede esconder un cambio malo: pregunta cuánto recibes en total.'),
        ),
        h('li', null, HER.nt('i', '🔢'), h('span', null, 'Cuenta los billetes antes de irte.')),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('¿En qué moneda pago?', () => DCC.abre(), 'ghost'),
        HER.btn(
          'Efectivo',
          () => {
            document.querySelectorAll('dialog[open]').forEach((d) => (d as any).close());
            VIS.ver('efectivo');
          },
          'ghost',
        ),
      ),
      FZ.nota(
        'El valor de referencia es el cambio que usa todo el Atlas. Los rangos de bueno o malo son una guía: hasta 3 % y hasta 8 %.',
      ),
    );
    pin();
  },
};
