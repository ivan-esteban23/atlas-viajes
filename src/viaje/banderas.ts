import { MAN, byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { contOf } from '../nucleo/apariencia';
import { openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { JUE } from './juegos';

/* ===== banderas: una hoja de 12 x 13 (data/banderas.webp). El orden lo escribe aplicar.py desde banderas-orden.json ===== */
export const BAN = {
  O: 'CZ SK BA MK RS CY LU FO AM MN UZ JO OM AE LA TW IN NP BT LK MV MY KH JP CN KR VN TH PH ID SG DE FR ES IT PT GR BE AT CH NO FI DK SE IS RO RU HU LV LI LT GB NL IE SC WA TR PL HR AL ME SI EE BG MT GE US CA MX AU NZ FJ PF WS VU MA EG KE TZ ZA NA BW RW UG ZM ZW TN SY MG CV RE CK FM KI MH NC NU PG PW SB TO TV XT MU GT BZ HN SV NI CR PA LC DM GD AG MQ GP GL DO CU JM PR BS BB AW CW CL AR BO PE EC CO BR UY PY HK MO KZ KG TJ AZ AD MD TC KY VC KN MC SM SZ MZ',
  hay: (c) => BAN.O.split(' ').indexOf(c),
  e(c, k?) {
    const i = BAN.hay(c);
    return i < 0
      ? null
      : h('i', {
          class: 'ban' + (k ? ' ' + k : ''),
          'aria-hidden': 'true',
          style: `background-position:${BAN.p(i % 12, 12)}% ${BAN.p(Math.floor(i / 12), 13)}%`,
        });
  },
  /* se amplía un 3 % para que no asome la bandera de al lado */
  p: (k, n) => +((((k + 0.5) * 1.03 - 0.5) / (n * 1.03 - 1)) * 100).toFixed(3),
  /* nombre del país con su bandera delante */
  n: (c) => h('span', { class: 'bfn' }, BAN.e(c), h('span', null, byCode[c].name)),
  /* juego: de quién es la bandera */
  juego() {
    const X = MAN.filter((m) => BAN.hay(m.code) >= 0).map((m) => ({ c: m.code, r: contOf(m.reg) })),
      L = JUE.baraja(X).slice(0, 10),
      rec = +store.get('juego-banderas', 0) || 0,
      /* Francia y sus territorios comparten bandera: nunca van juntos */
      ig = (c) => (['GP', 'MQ', 'RE', 'NC', 'FR'].includes(c) ? 'FR' : c);
    JUE.corre(
      '¿De quién es la bandera?',
      L.map((x) => {
        const y = new Set([ig(x.c)]),
          op = [x],
          ce = JUE.baraja(X.filter((z) => z.r === x.r)).concat(JUE.baraja(X));
        for (const z of ce) {
          if (op.length === 4) break;
          if (!y.has(ig(z.c))) {
            y.add(ig(z.c));
            op.push(z);
          }
        }
        return {
          ver(e) {
            e.append(BAN.e(x.c, 'jfl'));
          },
          op: JUE.baraja(op).map((z) => [h('span', null, byCode[z.c].name), z.c === x.c]),
        };
      }),
      () => BAN.juego(),
      null,
      (ok, n) => {
        if (ok > rec) store.set('juego-banderas', ok);
        return h(
          'div',
          null,
          h('p', { class: 'm' }, ok > rec ? '¡Nuevo récord!' : 'Tu récord: ' + rec + ' de ' + n),
          h(
            'div',
            { class: 'chips', style: 'justify-content:center' },
            ...L.map((x) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  on: {
                    click: () => {
                      (document.querySelector('.dlg[open]') as any).close();
                      openCountry(x.c, 'explorar');
                    },
                  },
                },
                BAN.n(x.c),
              ),
            ),
          ),
        );
      },
    );
  },
};
