import { ACM9 } from '../animaciones/copiloto-10';
import { MAN, byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { MES } from '../nucleo/meses';
import { PLAN, favsOf } from '../nucleo/plan';
import { MNO } from '../viaje/a-mano';
import { R10 } from '../viaje/ayudas-ronda-10';
import { HAL } from '../viaje/encontrar-destino';
import { HER } from '../viaje/herramientas';
import { DZ } from '../viaje/ventana';

/* 3. Mes ideal de playa */
export const MIP = {
  k: 'r10-playa',
  /* «may–jun, sep» o «mayo a junio, septiembre» → 4, 5, 8. Si hay algo que no es un mes, no se interpreta */
  meses(t) {
    const f = (x) => (x.length > 2 ? MES.findIndex((m) => m.startsWith(x)) : -1),
      L = (t || '')
        .toLowerCase()
        .split(/, | y /)
        .map((x) => x.split(/ a |–/).map(f));
    if (L.some((x) => x.length > 2 || x.includes(-1))) return [];
    return L.flatMap(([a, b = a]) => Array.from({ length: ((b - a + 12) % 12) + 1 }, (_, k) => (a + k) % 12));
  },
  nota(p, c, m) {
    const o = MNO.J && MNO.J[c];
    if (!o || !p.est) return { k: 're', t: 'Sin nota de estación' };
    const s = p.est[HAL.est(o, m)] || 0,
      M = MIP.meses(p.mejor);
    /* si la ficha nombra los meses, mandan esos; el resto usa la nota de la estación */
    if (M.length && M.length < 12) {
      if (M.includes(m)) return { k: 'ok', t: 'La mejor época' };
      if (s >= 2) return { k: 're', t: 'Buena época' };
    }
    return s >= 3
      ? { k: 'ok', t: 'La mejor época' }
      : s >= 2
        ? { k: 're', t: 'Buena época' }
        : { k: 'ma', t: s >= 1 ? 'Época con reservas' : 'Mala época' };
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const V = R10.lee(MIP.k);
    let tk = 0,
      c = V.c || PLAN.order.find((x) => MNO.J[x]) || DZ.casa(),
      g = !!V.g,
      D_ = await R10.pais(c);
    if (!D_) return;
    const out = h('div', { class: 'r5l' }),
      mar = h('div', { class: 'r5mar' }, h('i')),
      lista = async () => {
        const y = ++tk;
        R10.gr(MIP.k, { c, g: g ? 1 : 0 });
        const L = [];
        if (g) {
          for (const m of MAN) {
            const ids = favsOf(m.code);
            if (!ids.length) continue;
            const d = await R10.pais(m.code, 1);
            if (!d) continue;
            d.places.filter((p) => ids.includes(p.id) && R10.playa(p)).forEach((p) => L.push({ c: m.code, p }));
          }
        } else {
          D_ = await R10.pais(c);
          if (!D_) return;
          D_.places.filter(R10.playa).forEach((p) => L.push({ c, p }));
        }
        if (y !== tk) return;
        mar.hidden = !L.length;
        if (!L.length) {
          out.replaceChildren(
            h(
              'p',
              { class: 'm' },
              g ? 'No hay playas entre tus lugares guardados.' : 'Este destino no tiene playas en el Atlas.',
            ),
          );
          return;
        }
        out.replaceChildren(
          ...L.slice(0, 24).map(({ c, p }) => {
            const det = h('small', { role: 'status' });
            const fila = h(
              'div',
              { class: 'r5mes' },
              ...MES.map((nom, m) => {
                const n = MIP.nota(p, c, m);
                return h(
                  'button',
                  {
                    type: 'button',
                    class: n.k,
                    'aria-label': IDM.t(nom) + ': ' + IDM.t(n.t),
                    on: {
                      click: (e) => {
                        [...fila.children].forEach((b) => b.classList.toggle('sel', b === e.currentTarget));
                        det.replaceChildren(
                          h('b', null, nom[0].toUpperCase() + nom.slice(1)),
                          HER.nt('span', ': '),
                          h('span', null, n.t),
                        );
                      },
                    },
                  },
                  nom.slice(0, 3),
                );
              }),
            );
            const buenos = [...fila.children].filter((b) => b.classList.contains('ok'));
            return h(
              'article',
              { class: 'r5e' },
              h('b', null, p.n),
              h(
                'small',
                null,
                h('span', null, IDM.nom(c)),
                p.city && p.city !== byCode[c].name ? [HER.nt('span', ' · '), h('span', null, p.city)] : null,
              ),
              p.mejor ? h('small', null, p.mejor) : null,
              fila,
              det,
              h('div', null, R10.mapa(p)),
              (() => {
                ACM9.marea(buenos);
                return null;
              })(),
            );
          }),
          ...(L.length > 24
            ? [
                h(
                  'p',
                  { class: 'm' },
                  h('span', null, 'Se muestran las primeras 24 de'),
                  HER.nt('span', ' ' + L.length + '.'),
                ),
              ]
            : []),
        );
        const nb = [...out.querySelectorAll('.r5mes button.ok')].length;
        mar.style.setProperty('--m', Math.min(90, 18 + nb * 2) + '%');
        ACM9.mareaMar(mar.querySelector('i'));
      },
      pais = DZ.paises(c, (v) => {
        c = v;
        lista();
      }),
      modo = R10.chips(
        'Qué playas',
        [
          [0, 'De un país'],
          [1, 'Las que guardé'],
        ],
        g ? 1 : 0,
        (k) => {
          g = !!k;
          cp.hidden = g;
          lista();
        },
      ),
      cp = h('label', { class: 'field', hidden: g ? '' : null }, 'País', pais);
    DZ.dia(
      'Mes ideal de playa',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Los mejores meses son los que nombra la ficha. Los demás toman la nota de su estación. Toca un mes para leerla.',
        ),
        h(
          'div',
          { class: 'r5ley' },
          ...[
            ['ok', 'La mejor época'],
            ['re', 'Buena época'],
            ['ma', 'Con reservas o mala época'],
          ].map(([k, t]) => h('span', null, h('i', { class: k }), h('span', null, t))),
        ),
        modo,
        cp,
        mar,
        out,
        h('p', { class: 'nota2' }, 'La nota es la de la ficha del Atlas, no un pronóstico del mar de ese día.'),
      ),
    ).classList.add('r5f5');
    lista();
  },
};
