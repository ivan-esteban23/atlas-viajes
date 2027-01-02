import { ACM } from '../animaciones/copiloto-1';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* ===== 7. Tallas de ropa y calzado (atlas-tallas) ===== */
export const TLL = {
  /* tabla aproximada de calzado: [CL/EU, US H, US M, UK, JP cm, KR mm, CN] */
  CAL: [
    ['35', '3.5', '5', '2.5', '22.0', '220', '220 (1.5)'],
    ['36', '4', '5.5', '3.5', '22.5', '225', '225 (1.5)'],
    ['37', '5', '6.5', '4', '23.5', '235', '235 (1.5)'],
    ['38', '5.5', '7', '5', '24.0', '240', '240 (1.5)'],
    ['39', '6.5', '8', '5.5', '24.5', '245', '245 (2.0)'],
    ['40', '7', '8.5', '6.5', '25.0', '250', '250 (2.0)'],
    ['41', '8', '9.5', '7', '26.0', '260', '260 (2.5)'],
    ['42', '8.5', '10', '8', '26.5', '265', '265 (2.5)'],
    ['43', '9.5', '11', '8.5', '27.5', '275', '275 (2.5)'],
    ['44', '10', '11.5', '9.5', '28.0', '280', '280 (2.5)'],
    ['45', '11', '12.5', '10', '29.0', '290', '290 (2.5)'],
    ['46', '12', '13.5', '11', '29.5', '295', '295 (2.5)'],
  ],
  ROP: [
    ['XS', '84–88 cm (33–35")', '68–72 cm', 'S en Asia'],
    ['S', '89–94 cm (35–37")', '73–78 cm', 'M en Asia'],
    ['M', '95–100 cm (37–39")', '79–84 cm', 'L en Asia'],
    ['L', '101–106 cm (40–42")', '85–90 cm', 'XL en Asia'],
    ['XL', '107–114 cm (42–45")', '91–98 cm', 'XXL en Asia'],
    ['XXL', '115–122 cm (45–48")', '99–106 cm', '3XL en Asia'],
  ],
  lee() {
    return FZ.lis('tallas')
      .filter(
        (x) =>
          typeof x.n === 'string' &&
          x.n.trim() &&
          (x.tipo === 'calzado' || x.tipo === 'ropa') &&
          typeof x.v === 'string' &&
          x.v,
      )
      .slice(0, 40)
      .map((x) => ({ id: x.id, n: FZ.tx(x.n.trim(), 40), tipo: x.tipo, v: FZ.tx(x.v, 12) }));
  },
  gr(L) {
    return HER.graba('tallas', L);
  },
  abre() {
    let tipo = 'calzado';
    const selV = h('select'),
      out = h('div', { class: 'ac-grid' }),
      li = h('div', { class: 'fzl' }),
      inpN = FZ.txt(40, 'Ej.: Yo, pareja, hijo'),
      btnG = h('button', { class: 'btn', type: 'submit' }, 'Guardar talla');
    const llena = () => {
      const arr = tipo === 'calzado' ? TLL.CAL : TLL.ROP;
      selV.replaceChildren(
        ...arr.map((x) => h('option', { value: x[0], 'data-nt': true }, tipo === 'calzado' ? 'CL/EU ' + x[0] : x[0])),
      );
      selV.value = tipo === 'calzado' ? '41' : 'M';
      muestra();
    };
    const muestra = () => {
      if (tipo === 'calzado') {
        const r = TLL.CAL.find((x) => x[0] === selV.value) || TLL.CAL[6];
        out.replaceChildren(
          h('div', { class: 'ac-card' }, h('small', null, 'US hombre'), HER.nt('b', r[1])),
          h('div', { class: 'ac-card' }, h('small', null, 'US mujer'), HER.nt('b', r[2])),
          h('div', { class: 'ac-card' }, h('small', null, 'UK'), HER.nt('b', r[3])),
          h('div', { class: 'ac-card' }, h('small', null, 'Japón (cm)'), HER.nt('b', r[4] + ' cm')),
          h('div', { class: 'ac-card' }, h('small', null, 'Corea (mm)'), HER.nt('b', r[5] + ' mm')),
          h('div', { class: 'ac-card' }, h('small', null, 'China (mm)'), HER.nt('b', r[6])),
        );
      } else {
        const r = TLL.ROP.find((x) => x[0] === selV.value) || TLL.ROP[2];
        out.replaceChildren(
          h('div', { class: 'ac-card' }, h('small', null, 'Pecho'), HER.nt('b', r[1])),
          h('div', { class: 'ac-card' }, h('small', null, 'Cintura'), HER.nt('b', r[2])),
          h('div', { class: 'ac-card' }, h('small', null, 'Referencia Asia'), h('b', null, r[3])),
        );
      }
      ACM.convierte(null, out);
    };
    selV.addEventListener('change', muestra);
    const pin = () => {
      const L = TLL.lee();
      li.replaceChildren(
        ...(L.length
          ? L.map((x) => {
              const row = h('div', { class: 'fzi' });
              const extra = x.tipo === 'calzado' ? (TLL.CAL.find((y) => y[0] === x.v) || [])[4] + ' cm JP' : x.v;
              row.append(
                HER.nt('i', x.tipo === 'calzado' ? '👟' : '👕'),
                h(
                  'div',
                  null,
                  HER.nt('b', x.n),
                  h('small', null, x.tipo === 'calzado' ? 'Calzado' : 'Ropa'),
                  HER.nt('small', ' · ' + x.v + (x.tipo === 'calzado' && extra ? ' (' + extra + ')' : '')),
                ),
                FZ.quita(() => {
                  ACM.borra(row, () => {
                    const prev = TLL.lee();
                    TLL.gr(prev.filter((y) => y.id !== x.id));
                    pin();
                    HER.deshacer('Talla borrada', () => {
                      TLL.gr(prev);
                      pin();
                    });
                  });
                }),
              );
              return row;
            })
          : [h('p', { class: 'm' }, 'Guarda tus tallas y las de tu familia para comprar sin dudar.')]),
      );
    };
    DZ.dia(
      'Tallas de ropa y calzado',
      h(
        'p',
        { class: 'm' },
        'Convierte tallas entre Chile/Europa, EE. UU., Reino Unido, Japón, Corea del Sur y China.',
      ),
      DZ.gr(
        'Tipo de talla',
        [
          ['calzado', 'Calzado'],
          ['ropa', 'Ropa'],
        ],
        tipo,
        (k) => {
          tipo = k;
          llena();
        },
      ),
      FZ.campo('Talla base', selV),
      out,
      FZ.form(
        () => {
          const n = inpN.value.trim();
          if (!n) {
            inpN.focus();
            toast('Escribe para quién es la talla');
            return;
          }
          const L = TLL.lee();
          L.unshift({ id: HER.id(), n, tipo, v: selV.value });
          if (TLL.gr(L)) {
            inpN.value = '';
            ACM.guardado(btnG);
            pin();
          }
        },
        FZ.campo('Persona', inpN),
        h('div', { class: 'fzw' }, btnG),
      ),
      li,
      FZ.nota('Equivalencias aproximadas. Cada marca puede variar media talla o más: revisa su tabla o pruébatelo.'),
    );
    llena();
    pin();
  },
};
