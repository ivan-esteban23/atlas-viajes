import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AVI } from '../viaje/avisos';
import { PSD } from '../viaje/datos-dia-a-dia';
import { FZ } from '../viaje/formularios';
import { GAS } from '../viaje/gastos';
import { HER } from '../viaje/herramientas';
import { HOY } from '../viaje/hoy';
import { PRE } from '../viaje/presupuesto';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* --- gasto del día: lo que queda del presupuesto del país, repartido en los días que faltan --- */
export const GDI = {
  /* sin vuelos ni alojamiento, que no se deciden en el día */
  F: (e) => e.cat !== 'Vuelos' && e.cat !== 'Alojamiento',
  cuenta(q, x) {
    const V = HER.lee('gastos'),
      A = PRE.arma(q, V).P.find((y) => y.c === x.c),
      hoy = x.f;
    if (!A) return null;
    const X = HER.dias(q).filter((y) => y.c === x.c),
      n = X.filter((y) => y.f >= hoy).length || 1,
      b = A.F.filter(GDI.F).reduce((a, y) => a + y.v, 0),
      L = V.L.filter((e) => e.c === x.c && GDI.F(e)),
      an = GAS.suma(L.filter((e) => e.f < hoy)),
      g = GAS.suma(L.filter((e) => e.f === hoy)),
      t = Math.max(0, (b - an) / n);
    return { b, t, g, q: t - g, n, L: L.filter((e) => e.f === hoy) };
  },
  aviso(X) {
    if (!X.x || !X.q) return [];
    const o = GDI.cuenta(X.q, X.x);
    if (!o || !o.b || o.g <= o.t) return [];
    return [
      {
        k: 'gd',
        i: '💸',
        u: 1,
        n: [h('span', null, 'Hoy te pasaste del gasto del día por'), HER.nt('b', ' ' + GAS.fmt(o.g - o.t))],
        b: ['Abrir', () => GDI.abre()],
        go: () => GDI.abre(),
      },
    ];
  },
  barra: (o) =>
    h(
      'div',
      { class: 'fzb', 'aria-hidden': 'true' },
      h('i', { style: 'width:' + Math.min(100, o.t ? (o.g / o.t) * 100 : 100) + '%' }),
    ),
  async abre() {
    let P;
    try {
      P = await PSD.hoy();
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    if (!P.Q.length) {
      toast('Primero agrega un país a tu plan');
      return;
    }
    const x = P.x || { ...P.Q[0], f: P.Q[0].f || FZ.hoy() },
      c = h('div'),
      pin = () => {
        const o = GDI.cuenta(P.q, x),
          f = HOY.gasto(x, P.q);
        f.addEventListener('submit', () =>
          setTimeout(() => {
            if (c.isConnected) {
              pin();
              AVI.re();
            }
          }, 60),
        );
        c.replaceChildren(
          h(
            'div',
            { class: 'fzt' + (o.q < 0 ? ' ojo' : '') },
            h('small', null, P.x ? (o.q < 0 ? 'Te pasaste hoy por' : 'Hoy te queda') : 'Podrás gastar por día'),
            HER.nt('strong', GAS.fmt(Math.abs(P.x ? o.q : o.t))),
            GDI.barra(o),
            h('span', null, h('span', null, 'Gastado hoy:'), HER.nt('b', ' ' + GAS.fmt(o.g) + ' / ' + GAS.fmt(o.t))),
          ),
          f,
          o.L.length
            ? h(
                'div',
                { class: 'fzl' },
                ...o.L.slice(-6)
                  .reverse()
                  .map((e) =>
                    h(
                      'div',
                      { class: 'fzi' },
                      h(
                        'div',
                        null,
                        e.t ? HER.nt('b', e.t) : h('b', null, e.cat),
                        e.t ? h('small', null, e.cat) : null,
                      ),
                      HER.nt('b', GAS.fmt(GAS.val(e))),
                    ),
                  ),
              )
            : '',
          h(
            'div',
            { class: 'links' },
            HER.btn(
              'Todos los gastos',
              () => {
                d.close();
                VIS.ver('gastos');
              },
              'ghost',
            ),
            HER.btn(
              'Cambiar mi presupuesto',
              () => {
                d.close();
                VIS.ver('presupuesto');
              },
              'ghost',
            ),
          ),
        );
      },
      d = DZ.dia(
        'Gasto del día',
        h('p', { class: 'm' }, h('span', null, byCode[x.c].name), HER.nt('span', ' · ' + HER.largo(x.f))),
        c,
        FZ.nota(
          'Es lo que queda de tu presupuesto en el país, repartido en los días que faltan. No cuenta vuelos ni alojamiento.',
        ),
      );
    pin();
  },
};
