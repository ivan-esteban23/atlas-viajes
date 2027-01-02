import { GDI } from './gasto-del-dia';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MON } from '../nucleo/moneda';
import { R5 } from '../viaje/ayudas-ronda-5';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { mas1 } from '../viaje/utiles';

/* 9. Días sin gastos anotados */
export const GSV = {
  k: 'r5-gastos',
  de(Q) {
    const hoy = FZ.hoy(),
      G = HER.lee('gastos').L.filter(GDI.F),
      S_ = new Set(G.map((e) => e.f)),
      P = Q.filter((x) => x.f && x.f < hoy);
    return { L: P.filter((x) => !S_.has(x.f)), usa: Q.some((x) => S_.has(x.f)) };
  },
  aviso(X) {
    if (!X.Q || !X.fin || FZ.hoy() > mas1(X.fin, 1)) return [];
    const { L, usa } = GSV.de(X.Q),
      ay = mas1(FZ.hoy(), -1);
    if (!usa || !L.some((x) => x.f === ay) || R5.lee(GSV.k).ok[ay]) return [];
    return R5.av('g', '🧾', 'Ayer no anotaste ningún gasto', '', () => GSV.abre(), {
      b: ['No gasté', () => R5.marca(GSV.k, ay, 1)],
    });
  },
  forma(x, q, pin) {
    const cu = ((q.D[x.c].meta || {}).cur || [])[0] || MON.c,
      m = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: '0' }),
      c = h('select', null, ...GAS.C.filter((cat) => GDI.F({ cat })).map((y) => h('option', { value: y }, y)));
    c.value = 'Comida';
    return FZ.form(
      () => {
        const n = GAS.num(m.value),
          g = n > 0 ? GAS.arma(n, cu) : null;
        if (!g) {
          m.focus();
          toast('Escribe un monto mayor que cero.');
          return;
        }
        const V = HER.lee('gastos'),
          id = HER.id();
        V.L.push({ id, f: x.f, c: x.c, cat: c.value, t: '', ...g });
        if (HER.graba('gastos', V)) {
          R5.refresca();
          pin();
          HER.deshacer('Gasto agregado', () => {
            const W = HER.lee('gastos');
            W.L = W.L.filter((e) => e.id !== id);
            HER.graba('gastos', W);
            R5.refresca();
            pin();
          });
        }
      },
      FZ.campo(h('span', null, h('span', null, 'Monto'), HER.nt('span', ' (' + cu + ')')), m),
      FZ.campo('Categoría', c),
      h('button', { class: 'btn', type: 'submit' }, 'Agregar'),
    );
  },
  abre() {
    let ab = '';
    return R5.abre(
      'Días sin gastos anotados',
      'Los días del viaje que ya pasaron y no tienen gastos. Complétalos mientras te acuerdas.',
      GSV.k,
      (P, pin) => {
        const V = R5.lee(GSV.k),
          { L } = GSV.de(P.Q),
          A = L.filter((x) => !V.ok[x.f]).reverse();
        if (P.Q[0].f >= FZ.hoy())
          return [
            R5.vacio(
              '🧾',
              'Todavía no hay días pasados',
              'Desde el segundo día del viaje verás aquí los días sin gastos.',
            ),
          ];
        if (!A.length)
          return [
            R5.vacio(
              '✅',
              'Tus gastos están al día',
              'Todos los días pasados tienen gastos o quedaron marcados sin gasto.',
            ),
          ];
        return [
          R5.lin('Días por revisar:', A.length),
          ...A.slice(0, 30).map((x) =>
            h(
              'div',
              { class: 'r5c' },
              h('div', { class: 'r5h' }, HER.nt('b', FZ.corta(x.f)), HER.nt('span', IDM.nom(x.c))),
              ab === x.f ? GSV.forma(x, P.q, pin) : null,
              h(
                'div',
                { class: 'links' },
                ab === x.f
                  ? null
                  : HER.btn(
                      'Anotar un gasto',
                      () => {
                        ab = x.f;
                        pin();
                      },
                      'sm',
                    ),
                HER.btn('No gasté', () => R5.marca(GSV.k, x.f, 1, pin), 'ghost sm'),
              ),
            ),
          ),
        ];
      },
      {
        f: 1,
        n: [
          FZ.nota(
            'No cuenta vuelos ni alojamiento. Avisa por el día anterior solo si ya anotaste algún gasto en este viaje.',
          ),
        ],
      },
    );
  },
};
