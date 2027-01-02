import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { MNO } from './a-mano';
import { DY } from './ayudas-dia';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { DZ } from './ventana';

/* --- saldo de la tarjeta de transporte, una por país --- */
export const TTR = {
  lee() {
    const v = FZ.obj('transporte');
    return Object.fromEntries(
      Object.entries(v)
        .filter(([c, x]) => byCode[c] && x && FZ.nu((x as any).s) != null && FZ.nu((x as any).v))
        .map(([c, x]) => [
          c,
          { s: (x as any).s, v: (x as any).v, u: /^[A-Z]{3}$/.test((x as any).u) ? (x as any).u : '' },
        ]),
    );
  },
  /* viajes que alcanzan, sin que un decimal de más o de menos cambie la cuenta */
  viajes: (x) => Math.floor(x.s / x.v + 1e-9),
  aviso(X) {
    const c = X.x && X.x.c,
      x = c && TTR.lee()[c];
    if (!x) return [];
    const n = TTR.viajes(x);
    if (n > 1) return [];
    return [
      {
        k: 'tt',
        i: '🚇',
        u: !n,
        n: [
          h(
            'span',
            null,
            n
              ? 'Tu tarjeta de transporte alcanza para un viaje más'
              : 'Recarga tu tarjeta de transporte: no alcanza para un viaje',
          ),
        ],
        b: ['Recargar', () => TTR.abre(c)],
        go: () => TTR.abre(c),
      },
    ];
  },
  async abre(c0?) {
    if (!(await DZ.mapa())) return;
    c0 = c0 || (await DZ.primero());
    const sel = DZ.paises(MNO.J[c0] ? c0 : 'JP', () => pin()),
      out = h('div');
    let tk = 0;
    const pin = async () => {
      const c = sel.value,
        k = ++tk;
      let cu;
      try {
        cu = (await getData(c)).meta.cur[0];
      } catch (e) {
        if (k === tk) out.replaceChildren(h('p', { class: 'm' }, 'No se pudo cargar. Revisa tu conexión.'));
        return;
      }
      if (k !== tk) return;
      const V = TTR.lee(),
        x = V[c],
        s = DY.num(x ? +x.s.toFixed(2) : null),
        v = DY.num(x ? x.v : null),
        m = DY.num(null),
        pon = (y, ms?) => {
          const a = TTR.lee(),
            b = TTR.lee();
          b[c] = { ...y, s: Math.round(y.s * 100) / 100, u: cu };
          if (FZ.gr('transporte', b)) {
            pin();
            if (ms)
              HER.deshacer(ms, () => {
                FZ.gr('transporte', a);
                if (out.isConnected) pin();
              });
          }
        },
        datos = h(
          'details',
          { open: x ? null : '' },
          h('summary', null, 'Saldo y valor del viaje'),
          FZ.form(
            () => {
              const S = GAS.num(s.value || '0'),
                W = GAS.num(v.value);
              if (!(S >= 0)) {
                s.focus();
                return;
              }
              if (!(W > 0)) {
                v.focus();
                toast('Escribe cuánto cuesta un viaje');
                return;
              }
              pon({ s: S, v: W });
            },
            FZ.campo(h('span', null, h('span', null, 'Saldo'), HER.nt('span', ' (' + cu + ')')), s),
            FZ.campo(h('span', null, h('span', null, 'Un viaje cuesta'), HER.nt('span', ' (' + cu + ')')), v),
            h('button', { class: 'btn' + (x ? ' ghost' : ''), type: 'submit' }, 'Guardar'),
          ),
        );
      if (!x) {
        out.replaceChildren(
          h('p', { class: 'm' }, 'Anota el saldo que muestra tu tarjeta y cuánto pagas normalmente por viaje.'),
          datos,
        );
        return;
      }
      const n = TTR.viajes(x);
      out.replaceChildren(
        h(
          'div',
          { class: 'fzt' + (n < 2 ? ' ojo' : '') },
          h('small', null, 'Saldo'),
          HER.nt('strong', GAS.plata(x.s, cu)),
          h('span', null, h('span', null, 'Viajes que alcanzan:'), HER.nt('b', ' ' + n)),
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn('Hice un viaje', () => {
            if (x.s < x.v) {
              toast('El saldo no alcanza');
              return;
            }
            pon({ ...x, s: x.s - x.v }, 'Viaje descontado');
          }),
        ),
        FZ.form(
          () => {
            const y = GAS.num(m.value);
            if (!(y > 0)) {
              m.focus();
              toast('Escribe un monto mayor que cero.');
              return;
            }
            pon({ ...x, s: x.s + y }, 'Recarga sumada');
          },
          FZ.campo(h('span', null, h('span', null, 'Monto'), HER.nt('span', ' (' + cu + ')')), m),
          h('button', { class: 'btn ghost', type: 'submit' }, 'Sumar recarga'),
          HER.btn(
            'Descontar otro monto',
            () => {
              const y = GAS.num(m.value);
              if (!(y > 0)) {
                m.focus();
                toast('Escribe un monto mayor que cero.');
                return;
              }
              if (y > x.s) {
                toast('El saldo no alcanza');
                return;
              }
              pon({ ...x, s: x.s - y }, 'Viaje descontado');
            },
            'ghost',
          ),
        ),
        datos,
      );
    };
    DZ.dia(
      'Tarjeta de transporte',
      h('p', { class: 'm' }, 'Lleva el saldo y te aviso antes de quedarte sin viajes.'),
      FZ.campo('País', sel),
      out,
      FZ.nota('El saldo lo llevas tú: el Atlas no se conecta con tu tarjeta.'),
    );
    pin();
  },
};
