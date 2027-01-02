import { ACM9 } from '../animaciones/copiloto-10';
import { byCode } from '../datos/paises';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { h, sv } from '../nucleo/dom';
import { ponFavs } from '../nucleo/estado';
import { PLAN, favsOf } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from '../viaje/agenda';
import { R10 } from '../viaje/ayudas-ronda-10';
import { FZ } from '../viaje/formularios';
import { HER } from '../viaje/herramientas';
import { RSV } from '../viaje/reservas';
import { DZ } from '../viaje/ventana';
import { VIS } from '../viaje/vistas';

/* 2. La ciudad en 1, 2 o 3 días */
export const C13 = {
  k: 'r10-ciudad',
  RAD: 40,
  /* lugares que quedan a menos de 40 km unos de otros. Cada zona parte del que tiene más vecinos */
  zonas(d, c) {
    let P = d.places.filter((p) => p.lat != null && p.lng != null);
    const Z = [],
      pn = norm(byCode[c].name),
      usa = new Set();
    while (P.length) {
      let m = null;
      P.forEach((p) => {
        const V = P.filter((q) => kmd([p.lat, p.lng], [q.lat, q.lng]) <= C13.RAD);
        if (!m || V.length > m.V.length) m = { p, V };
      });
      if (m.V.length < 2) break;
      const cu = {};
      m.V.forEach((p) => {
        if (p.city && norm(p.city) !== pn) cu[p.city] = (cu[p.city] || 0) + 1;
      });
      let n = Object.keys(cu).sort((a, b) => cu[b] - cu[a])[0] || m.p.n;
      if (usa.has(n)) n = m.p.n;
      usa.add(n);
      Z.push({ id: m.p.id, n, p: m.p, L: m.V });
      P = P.filter((p) => !m.V.includes(p));
    }
    return Z;
  },
  arma(z, n) {
    if (!z) return [];
    const queda = z.L.filter((p) => p !== z.p),
      ruta = [z.p];
    let act = z.p;
    while (queda.length && ruta.length < n * 4) {
      queda.sort((a, b) => kmd([act.lat, act.lng], [a.lat, a.lng]) - kmd([act.lat, act.lng], [b.lat, b.lng]));
      act = queda.shift();
      ruta.push(act);
    }
    const por = Math.min(4, Math.max(2, Math.ceil(ruta.length / n))),
      dias = [];
    for (let i = 0; i < n; i++) dias.push(ruta.slice(i * por, (i + 1) * por));
    return dias.filter((x) => x.length);
  },
  async abre() {
    if (!(await DZ.mapa())) return;
    const V = R10.lee(C13.k);
    let c = V.c || PLAN.order.find((x) => byCode[x]) || DZ.casa(),
      z = V.z || '',
      n = V.n || 2,
      Zs = [],
      D_ = await R10.pais(c);
    if (!D_) return;
    const out = h('div'),
      svg = h('div'),
      zona = () => Zs.find((x) => x.id === z),
      llena = () => {
        Zs = C13.zonas(D_, c);
        if (!zona()) z = Zs[0] ? Zs[0].id : '';
        ciu.replaceChildren(...Zs.map((x) => h('option', { value: x.id }, x.n)));
        ciu.value = z;
        ciu.disabled = !Zs.length;
      },
      pin = () => {
        R10.gr(C13.k, { c, z, n });
        const dias = C13.arma(zona(), n),
          pts = dias.flat();
        agr.hidden = !pts.length;
        if (!pts.length) {
          out.replaceChildren(
            h(
              'p',
              { class: 'm' },
              'En este destino los lugares del Atlas quedan a más de 40 km unos de otros. No alcanza para un plan de ciudad.',
            ),
          );
          svg.replaceChildren();
          return;
        }
        const corto = pts.length < n * 2;
        const W = 280,
          H = 140,
          la = pts.map((p) => p.lat),
          ln = pts.map((p) => p.lng),
          a0 = Math.min(...la),
          a1 = Math.max(...la),
          b0 = Math.min(...ln),
          b1 = Math.max(...ln),
          xy = (p) => [
            20 + (b1 === b0 ? W / 2 : ((p.lng - b0) / (b1 - b0)) * (W - 40)),
            H - 20 - (a1 === a0 ? H / 2 : ((p.lat - a0) / (a1 - a0)) * (H - 40)),
          ],
          d = pts
            .map(
              (p, i) =>
                (i ? 'L' : 'M') +
                xy(p)
                  .map((x) => x.toFixed(1))
                  .join(' '),
            )
            .join(''),
          path = sv('path', { d, pathLength: 1 });
        svg.replaceChildren(
          sv(
            'svg',
            { class: 'r5svg', viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' },
            path,
            ...pts.map((p) => {
              const [x, y] = xy(p);
              return sv('circle', { cx: x, cy: y, r: 4 });
            }),
          ),
        );
        ACM9.ruta(path);
        out.replaceChildren(
          ...[
            corto
              ? h('p', { class: 'm' }, 'Hay pocos lugares con ubicación para esos días. El plan usa los que hay.')
              : null,
            ...dias.map((L, i) =>
              h(
                'section',
                { class: 'r5e' },
                h('b', null, h('span', null, 'Día'), HER.nt('span', ' ' + (i + 1))),
                ...L.map((p) =>
                  h(
                    'div',
                    null,
                    h('span', null, p.n),
                    HER.nt('span', ' · '),
                    R10.mapa(p),
                    p.approx ? h('small', null, HER.nt('span', ' '), 'Ubicación aproximada') : null,
                  ),
                ),
              ),
            ),
          ].filter(Boolean),
        );
      },
      pais = DZ.paises(c, async (v) => {
        const d = await R10.pais(v);
        if (!d) {
          pais.value = c;
          return;
        }
        if (pais.value !== v) return;
        c = v;
        D_ = d;
        z = '';
        llena();
        pin();
      }),
      ciu = h('select', {
        on: {
          change: (e) => {
            z = e.target.value;
            pin();
          },
        },
      }),
      dias = R10.chips(
        'Cuántos días',
        [
          [1, '1 día'],
          [2, '2 días'],
          [3, '3 días'],
        ],
        n,
        (k) => {
          n = k;
          pin();
        },
      );
    const agregar = async () => {
        if (!PLAN.order.includes(c)) {
          toast('Primero agrega este país a tu plan');
          return;
        }
        const diasP = C13.arma(zona(), n);
        if (!diasP.length) return;
        let q;
        try {
          q = await HER.datos();
        } catch (e) {
          toast('No se pudo cargar. Revisa tu conexión.');
          return;
        }
        /* vacío de verdad: sin lugares, sin actividades propias, sin reservas y sin haber pasado */
        const hoy = FZ.hoy(),
          vac = HER.dias(q)
            .filter(
              (x) =>
                x.c === c &&
                !(x.f && x.f < hoy) &&
                !AGE.lista(c, D_, x.j).length &&
                !(x.f && RSV.dia(x.f).some((r) => r.k !== 'hotel')),
            )
            .map((x) => x.j);
        if (!vac.length) {
          toast('No hay días vacíos. No piso lo que ya pusiste.');
          return;
        }
        const A0 = JSON.stringify(IT.dias(c, D_)),
          F0 = JSON.stringify(favsOf(c)),
          a = IT.dias(c, D_).map((x) => x.slice()),
          ya = new Set(a.flat()),
          nuevos = diasP.map((L) => L.filter((p) => !ya.has(p.id)).map((p) => p.id)).filter((L) => L.length);
        if (!nuevos.length) {
          toast('Esos lugares ya están en el itinerario');
          return;
        }
        const usa = nuevos.slice(0, vac.length);
        usa.forEach((L, i) => {
          a[vac[i]] = L;
        });
        ponFavs(c, [...new Set([...favsOf(c), ...usa.flat()])]);
        IT.guarda(c, a);
        VIS.pinta();
        HER.deshacer(
          usa.length < nuevos.length ? 'Faltaban días vacíos: agregué solo una parte' : 'Plan de la ciudad agregado',
          () => {
            ponFavs(c, JSON.parse(F0));
            IT.guarda(c, JSON.parse(A0));
            VIS.pinta();
          },
        );
      },
      agr = h('div', { class: 'links' }, HER.btn('Agregar al itinerario', agregar));
    DZ.dia(
      'La ciudad en 1, 2 o 3 días',
      R10.caja(
        h(
          'p',
          { class: 'm' },
          'Junto lugares del Atlas que quedan a menos de 40 km del punto de partida y los ordeno por cercanía. Al agregar, solo uso días vacíos: no muevo reservas ni actividades.',
        ),
        h(
          'div',
          { class: 'form' },
          h('label', { class: 'field' }, 'País', pais),
          h('label', { class: 'field' }, 'Ciudad o zona', ciu),
        ),
        dias,
        svg,
        out,
        agr,
        h('p', { class: 'nota2' }, 'Las coordenadas son las de cada ficha. Si una es aproximada, la ficha lo dice.'),
      ),
    ).classList.add('r5f5');
    llena();
    pin();
  },
};
