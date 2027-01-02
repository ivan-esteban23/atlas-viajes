import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { getData, kmd, nLoad } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { S, ponFavs } from '../nucleo/estado';
import { PLAN, favsOf, planCodes, savePlan } from '../nucleo/plan';
import { IT, renderFav } from '../pantallas/mi-viaje';
import { renderMundo } from '../pantallas/mundo';
import { MNO } from './a-mano';
import { AGE } from './agenda';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { paises } from './utiles';
import { VIS } from './vistas';

/* ===== armar el viaje: propone lugares y días según gustos, época y ritmo. No cambia nada hasta que la persona acepta ===== */
export const ARM = {
  T: [
    ['cu', 'Cultura', /Cultura|Museo|Castillo|Ruinas|Patrimonio|Monumento/],
    ['ci', 'Ciudades', /Ciudad|Pueblo|Barrio|Mercado|Gastronom|discos/],
    ['na', 'Naturaleza', /Naturaleza|Parque|Bosque|Mirador|Desierto|Safari/],
    ['pl', 'Playa e islas', /Playa|Isla|Costa|marino/],
    ['mo', 'Montaña y aventura', /Montaña|Aventura|Experiencia/],
    ['te', 'Termas', /Onsen|Terma/],
    ['hg', 'Hidden gems', /Hidden/],
  ],
  f: { t: [], r: 2 },
  /* el orden con menos kilómetros: prueba todos si son pocos y, si no, va siempre al más cercano */
  ruta(L) {
    const D_ = (a, b) => kmd([a.lat, a.lng], [b.lat, b.lng]),
      lar = (X) => X.reduce((s, p, i) => (i ? s + D_(X[i - 1], p) : 0), 0);
    if (L.length < 3) return { L, km: lar(L) };
    let mj = null,
      mk = 1e9;
    if (L.length < 8) {
      const va = (X, R, k) => {
        if (k >= mk) return;
        if (!R.length) {
          mj = X;
          mk = k;
          return;
        }
        R.forEach((p, i) =>
          va(
            [...X, p],
            R.filter((_, j) => j !== i),
            k + (X.length ? D_(X[X.length - 1], p) : 0),
          ),
        );
      };
      va([], L, 0);
    } else
      L.forEach((a) => {
        const X = [a],
          R = L.filter((p) => p !== a);
        while (R.length) {
          const u = X[X.length - 1];
          let b = 0;
          R.forEach((p, i) => {
            if (D_(u, p) < D_(u, R[b])) b = i;
          });
          X.push(...R.splice(b, 1));
        }
        const k = lar(X);
        if (k < mk) {
          mk = k;
          mj = X;
        }
      });
    return { L: mj, km: mk };
  },
  async propone(c, n, r, T, az) {
    const d = await getData(c);
    await MNO.lee();
    try {
      await nLoad();
    } catch (e) {}
    const e = HAL.est(MNO.J[c], HER.esF(PLAN.ini) ? +PLAN.ini.slice(5, 7) - 1 : HAL.f.m),
      F = new Set(favsOf(c)),
      P = VJ.paradas(c, d, n),
      R = ARM.T.filter((t) => T.includes(t[0])).map((t) => t[2]),
      dist = (p, s) => kmd([p.lat, p.lng], [s.lat, s.lng]);
    const C = d.places
        .filter((p) => p.lat != null)
        .map((p) => {
          const km = P.length ? Math.min(...P.map((s) => dist(p, s))) : 0;
          return {
            p,
            km,
            v:
              ((p.est && p.est[e]) || 2) +
              (R.some((x) => (x as any).test(p.cat)) ? 2.6 : 0) +
              (F.has(p.id) ? 5 : 0) +
              (p.photo ? 0.3 : 0) -
              Math.min(4, km / 110) +
              (az ? Math.random() * 2.2 : 0),
          };
        })
        .filter((x) => x.km < 320 || F.has(x.p.id))
        .sort((a, b) => b.v - a.v),
      A = Array.from({ length: n }, () => []);
    /* cada lugar va al día donde queda más cerca: junto a los que ya están ahí o, si el día está libre, cerca de su parada */
    const pa = (j) => P.find((s) => [...s.d].includes(j));
    for (const { p } of C) {
      let b = -1,
        m = 1e9;
      for (let j = 0; j < n; j++) {
        if (A[j].length >= r) continue;
        const s = pa(j),
          k = A[j].length
            ? Math.max(...A[j].map((x) => kmd([p.lat, p.lng], [x.lat, x.lng])))
            : (s ? dist(p, s) * 0.6 : 0) + 15;
        if (k < m && k < (A[j].length ? 90 : 160)) {
          m = k;
          b = j;
        }
      }
      if (b >= 0) A[b].push(p);
    }
    return { d, A: A.map((L) => ARM.ruta(L).L) };
  },
  async abre(c0?) {
    const f: any = ARM.f,
      q = { C: planCodes() };
    let c = c0 || (byCode[f.c] ? f.c : q.C[0] || S.c),
      n = 0,
      X = null,
      tk = 0;
    const out = h('div', { class: 'arv', role: 'status' }),
      nd = h('input', { type: 'number', min: '1', max: '30', inputmode: 'numeric' }),
      su = async () => {
        const y = c;
        let d;
        try {
          d = await getData(y);
        } catch (e) {
          return;
        }
        if (y === c) nd.value = PLAN.days[c] || d.itin.length || 5;
      },
      ch = (L, on, cl) =>
        h(
          'div',
          { class: 'chips' },
          ...L.map(([k, t]) =>
            h(
              'button',
              {
                class: 'chip',
                type: 'button',
                'aria-pressed': on(k),
                on: {
                  click: (e) => {
                    cl(k);
                    [...e.currentTarget.parentNode.children].forEach((b, i) =>
                      b.setAttribute('aria-pressed', on(L[i][0])),
                    );
                  },
                },
              },
              t,
            ),
          ),
        ),
      ve = async (az) => {
        const t = ++tk;
        n = Math.max(1, Math.min(30, Math.round(+nd.value) || 1));
        nd.value = n;
        out.replaceChildren(h('p', { class: 'nota2' }, 'Armando tu viaje…'));
        const cc = c;
        try {
          X = await ARM.propone(cc, n, f.r, f.t, az);
        } catch (e) {
          out.replaceChildren(h('p', { class: 'nota2' }, 'No se pudo cargar algún país. Revisa tu conexión.'));
          return;
        }
        if (t !== tk) return;
        f.c = cc;
        const N = X.A.flat().length,
          ya = IT.crudo(cc).some((a) => a.length);
        out.replaceChildren(
          h('h4', { class: 'hoh' }, N === 1 ? '1 lugar para tus días' : N + ' lugares para tus días'),
          h(
            'ol',
            { class: 'ard' },
            ...X.A.map((L, j) => {
              const s = X.d.itin[j];
              return h(
                'li',
                null,
                h('b', null, 'Día ' + (j + 1)),
                h(
                  'div',
                  null,
                  ...(L.length
                    ? L.map((p) => {
                        const F_ = p.photo && X.d.photos[p.photo];
                        return h(
                          'span',
                          { class: 'arp' },
                          h('i', {
                            'aria-hidden': 'true',
                            style: F_ && F_.f ? `background-image:url("${F_.f}")` : null,
                          }),
                          h('span', null, h('span', null, p.n), h('small', null, p.city)),
                        );
                      })
                    : [h('span', { class: 'm' }, s ? s.c : 'Día libre.')]),
                ),
              );
            }),
          ),
          ya
            ? h('p', { class: 'avi1 mal' }, 'Esto reemplaza los días que ya armaste para este país. Podrás deshacerlo.')
            : '',
          h(
            'div',
            { class: 'links' },
            h(
              'button',
              { class: 'btn', type: 'button', disabled: N ? null : '', on: { click: () => ARM.usa(cc, n, X.A, d) } },
              'Usar este plan',
            ),
            HER.btn('Otra propuesta', () => ve(1), 'ghost'),
          ),
        );
        if (!MOV.quieto())
          out.querySelectorAll('.ard>li').forEach((e, i) =>
            e.animate(
              [
                { opacity: 0, transform: 'translateX(-18px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 400, delay: Math.min(i, 12) * 55, easing: MOV.curva, fill: 'backwards' },
            ),
          );
      };
    const d = HAL.dia(
      'Arma mi viaje',
      h(
        'p',
        { class: 'm' },
        'Dime a dónde vas, cuántos días y qué te gusta. Te propongo un recorrido con los lugares del Atlas, agrupados por cercanía.',
      ),
      h(
        'div',
        { class: 'form' },
        h(
          'label',
          { class: 'field' },
          'País',
          paises(q, c, 'País', (v) => {
            c = v;
            su();
          }),
        ),
        h('label', { class: 'field' }, 'Días', nd),
      ),
      h(
        'div',
        { class: 'field', role: 'group', 'aria-label': 'Qué te gusta' },
        h('span', null, 'Qué te gusta'),
        ch(
          ARM.T,
          (k) => f.t.includes(k),
          (k) => (f.t = f.t.includes(k) ? f.t.filter((x) => x !== k) : f.t.concat(k)),
        ),
      ),
      h(
        'div',
        { class: 'field', role: 'group', 'aria-label': 'Ritmo', style: 'margin-top:12px' },
        h('span', null, 'Ritmo'),
        ch(
          [
            [1, 'Tranquilo'],
            [2, 'Normal'],
            [3, 'Intenso'],
          ],
          (k) => f.r === k,
          (k) => (f.r = k),
        ),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Proponer un viaje', () => ve(0)),
      ),
      out,
    );
    await su();
    return d;
  },
  usa(c, n, A, dlg) {
    const fv = [...favsOf(c)],
      pl = JSON.stringify(PLAN);
    ponFavs(c, [...new Set([...fv, ...A.flat().map((p) => p.id)])]);
    if (!PLAN.order.includes(c)) PLAN.order.push(c);
    PLAN.days[c] = n;
    PLAN.it = PLAN.it || {};
    PLAN.it[c] = A.map((L) => L.map((p) => p.id));
    savePlan();
    IT.c = c;
    IT.dia = -1;
    dlg.close();
    const re = () => {
      if (S.tab === 'viaje') renderFav();
      else renderMundo();
    };
    if (S.tab === 'viaje') {
      if (VIS.v !== 'plan') VIS.ver('plan');
      renderFav();
    } else VIS.abre('plan');
    HER.deshacer('Viaje armado en tu plan', () => {
      ponFavs(c, fv);
      Object.keys(PLAN).forEach((k) => delete PLAN[k]);
      Object.assign(PLAN, JSON.parse(pl));
      savePlan();
      re();
    });
  },
  /* en cada día del itinerario: ordenar por cercanía, si de verdad acorta */
  dias() {
    const c = IT.c,
      d = IT.data[c],
      B = $('itD');
    if (!B || !d) return;
    const A = IT.dias(c, d);
    B.querySelectorAll('[data-j]').forEach((z) => {
      const j = +z.dataset.j;
      if (!(j >= 0) || !A[j] || A[j].length < 3 || A[j].some((id) => AGE.hora(c, id))) return;
      const L = A[j].map((id) => d.places.find((p) => p.id === id));
      if (L.some((p) => p.lat == null)) return;
      const r = ARM.ruta(L),
        k = L.reduce((s, p, i) => (i ? s + kmd([L[i - 1].lat, L[i - 1].lng], [p.lat, p.lng]) : 0), 0),
        e = z.querySelector('.iap');
      if (!e || k - r.km < 1 || r.km > k * 0.95) return;
      e.append(
        h(
          'button',
          {
            class: 'itv',
            type: 'button',
            on: {
              click: () => {
                const a = IT.dias(c, d),
                  v = JSON.stringify(a);
                a[j] = r.L.map((p) => p.id);
                IT.guarda(c, a);
                IT.pinta();
                HER.deshacer('Orden sugerido: ' + Math.round(k - r.km) + ' km menos en línea recta', () => {
                  IT.guarda(c, JSON.parse(v));
                  IT.pinta();
                });
              },
            },
          },
          'Sugerir un orden más corto',
        ),
      );
    });
  },
};
