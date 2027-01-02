import { byCode } from '../datos/paises';
import { kmd } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from './agenda';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { mas1 } from './utiles';
import { VIS } from './vistas';

/* ===== ruta del día: las paradas en orden, listas para abrir en Google Maps ===== */
export const RUD = {
  M: [
    ['walking', 'A pie'],
    ['transit', 'Transporte público'],
    ['driving', 'En auto'],
  ],
  tel: () => matchMedia('(pointer:coarse)').matches || innerWidth < 700,
  /* los lugares del Atlas van por nombre, ciudad y país: su punto a veces es el centro de la ciudad y Google llegaba a la municipalidad. Los propios con punto exacto, por su punto */
  t: (p) =>
    p.lat != null && !p.approx && (p.mio || !p.pa)
      ? p.lat + ',' + p.lng
      : (p.q || p.n) + (p.pa && p.pa.trim() && !norm(p.q || p.n).includes(norm(p.pa)) ? ', ' + p.pa : ''),
  url(P, m, yo?) {
    const e = (s) => encodeURIComponent(s),
      o = yo ? null : P[0],
      r = yo ? P : P.slice(1),
      z = r[r.length - 1],
      w = r.slice(0, -1);
    return (
      'https://www.google.com/maps/dir/?api=1' +
      (o ? '&origin=' + e(RUD.t(o)) : '') +
      '&destination=' +
      e(RUD.t(z)) +
      (w.length ? '&waypoints=' + w.map((x) => e(RUD.t(x))).join('%7C') : '') +
      '&travelmode=' +
      m
    );
  },
  /* Google Maps acepta 3 paradas intermedias en el navegador del teléfono y 9 en los demás; en transporte público, ninguna */
  partes(P, m, yo) {
    const x = m === 'transit' ? 1 : RUD.tel() ? 4 : 10,
      o = [];
    let i = 0;
    const N = yo ? [null, ...P] : P;
    while (i < N.length - 1) {
      let k = Math.min(N.length - 1, i + x);
      const u = () => (i === 0 && yo ? RUD.url(N.slice(1, k + 1), m, 1) : RUD.url(N.slice(i, k + 1), m));
      while (k > i + 1 && u().length > 2000) k--;
      o.push({ u: u(), a: i, b: k });
      i = k;
    }
    return o;
  },
  km(a, b) {
    return a && b && a.lat != null && b.lat != null ? kmd([a.lat, a.lng], [b.lat, b.lng]) : null;
  },
  largo: (P) => {
    let s = 0;
    for (let i = 1; i < P.length; i++) s += RUD.km(P[i - 1], P[i]) || 0;
    return s;
  },
  fkm: (k) =>
    k < 1
      ? Math.max(50, Math.round(k * 20) * 50) + ' m'
      : k.toLocaleString(IDM.loc, { maximumFractionDigits: k < 10 ? 1 : 0 }) + ' km',
  /* minutos aproximados en línea recta: a pie 4,6 km/h con un 25 % de desvío; en auto 32 km/h con un 30 %. En tramos largos (12 km a pie, 60 en auto) no se estima */
  min(k, m) {
    const n =
        k == null ? 0 : m === 'walking' && k < 12 ? (k * 1.25) / 4.6 : m === 'driving' && k <= 60 ? (k * 1.3) / 32 : 0,
      t = Math.max(1, Math.round(n * 60));
    return !n
      ? ''
      : ' · ~' + (t < 60 ? t + ' min' : Math.floor(t / 60) + ' h' + (t % 60 ? ' ' + (t % 60) + ' min' : ''));
  },
  /* orden más corto sin mover la primera parada: exacto hasta 8, después por cercanía */
  corto(P) {
    if (P.length < 4 || P.some((p) => p.lat == null)) return null;
    let B = null,
      b = 1e9;
    const D_ = (a, z) => RUD.km(a, z);
    if (P.length <= 8) {
      const f = (h_, r, s) => {
        if (s >= b) return;
        if (!r.length) {
          B = h_;
          b = s;
          return;
        }
        r.forEach((p, i) =>
          f(
            [...h_, p],
            r.filter((_, j) => j !== i),
            s + D_(h_[h_.length - 1], p),
          ),
        );
      };
      f([P[0]], P.slice(1), 0);
    } else {
      const r = P.slice(1);
      B = [P[0]];
      while (r.length) {
        const u = B[B.length - 1];
        r.sort((x, y) => D_(u, x) - D_(u, y));
        B.push(r.shift());
      }
      b = RUD.largo(B);
    }
    const a = RUD.largo(P);
    return a - b > Math.max(0.4, a * 0.08) ? { P: B, de: a, a: b } : null;
  },
  /* alojamiento anotado para la noche de una fecha */
  cama(f, c) {
    const r = f && HER.lee('reservas').L.find((r) => r.k === 'hotel' && r.f <= f && f < (r.f2 || mas1(r.f, 1)));
    return r ? { n: r.t, q: r.t + ' ' + IDM.nom(r.c || c), lat: null } : null;
  },
  abre(c, j, f, L, cambia) {
    const h1 = f ? RUD.cama(mas1(f, -1), c) : null,
      h2 = f ? RUD.cama(f, c) : null;
    let P = L,
      yo = false,
      sal = '',
      vue = false,
      pa = c === 'XI' ? '' : IDM.es[c] || '',
      m = (() => {
        for (let i = 1; i < L.length; i++) if ((RUD.km(L[i - 1], L[i]) || 0) > 1.8) return 'driving';
        return 'walking';
      })();
    const mem = new Map(),
      P0 = (p) => {
        if (!mem.has(p)) mem.set(p, { ...p, pa: pa || ' ', or: p });
        return mem.get(p);
      },
      out = h('div', { 'aria-live': 'polite' }),
      seg = h(
        'div',
        { class: 'gseg', role: 'group', 'aria-label': 'Cómo te mueves' },
        ...RUD.M.map(([k, t]) =>
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': k === m,
              on: {
                click: (e) => {
                  m = k;
                  [...seg.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  pin();
                },
              },
            },
            t,
          ),
        ),
      ),
      de = h(
        'select',
        {
          on: {
            change: (e) => {
              sal = e.target.value;
              yo = sal === 'yo';
              pin();
            },
          },
        },
        h('option', { value: '' }, 'Desde la primera parada'),
        h('option', { value: 'yo' }, 'Desde donde estoy'),
        h1 ? h('option', { value: 'h' }, 'Desde el alojamiento') : null,
      ),
      pin = () => {
        const R = [
            ...(sal === 'h' ? [{ ...h1, cama: 1 }] : []),
            ...P.map((p) => (p.mio ? p : P0(p))),
            ...(vue ? [{ ...h2, cama: 1 }] : []),
          ],
          T = RUD.partes(R, m, yo),
          k0 = RUD.largo(P),
          co = cambia ? RUD.corto(P) : null,
          tr = m === 'transit',
          nom = (x) =>
            x == null ? h('span', null, 'Donde estoy') : x.mio || x.cama ? HER.nt('span', x.n) : h('span', null, x.n),
          N = yo ? [null, ...R] : R;
        out.replaceChildren(
          h(
            'ol',
            { class: 'rdp' },
            ...N.map((p, i) => {
              const k = i ? RUD.km(N[i - 1], p) : null,
                t = tr && T[i - 1];
              return h(
                'li',
                null,
                i
                  ? h(
                      'div',
                      { class: 'rdt' },
                      k != null
                        ? HER.nt('span', RUD.fkm(k) + RUD.min(k, m))
                        : h('span', null, 'Distancia sin calcular'),
                      t
                        ? h('a', { class: 'lnk', href: t.u, target: '_blank', rel: 'noopener' }, 'Ver cómo llegar')
                        : null,
                    )
                  : null,
                h(
                  'div',
                  { class: 'ruq' },
                  h('i', { 'aria-hidden': 'true' }, p == null ? '◎' : p.cama ? '🛏' : String(P.indexOf(p.or || p) + 1)),
                  h(
                    'div',
                    null,
                    h('b', null, nom(p)),
                    p && p.city
                      ? h(
                          'small',
                          null,
                          h('span', null, p.city),
                          p.approx ? HER.nt('span', ' · ') : null,
                          p.approx ? h('span', null, 'ubicación aproximada') : null,
                        )
                      : null,
                  ),
                ),
              );
            }),
          ),
          k0 > 150 ? h('p', { class: 'avi1 mal' }, 'Estas paradas están lejos para un solo día.') : '',
          co
            ? h(
                'div',
                { class: 'ruc' },
                h(
                  'p',
                  null,
                  h('span', null, 'Orden sugerido: en línea recta te ahorras camino:'),
                  HER.nt('b', ' ' + RUD.fkm(co.de) + ' → ' + RUD.fkm(co.a)),
                ),
                HER.btn(
                  'Usar el orden sugerido',
                  () => {
                    const a = P;
                    P = co.P;
                    cambia(P.map((p) => p.id));
                    pin();
                    HER.deshacer('Orden cambiado', () => {
                      P = a;
                      cambia(a.map((p) => p.id));
                      if (d.isConnected) pin();
                    });
                  },
                  'ghost sm',
                ),
              )
            : '',
          !T.length
            ? h('p', { class: 'm' }, 'Elige otro punto de partida para armar la ruta.')
            : tr
              ? h(
                  'p',
                  { class: 'nota2' },
                  'En transporte público Google Maps calcula un tramo a la vez: abre cada uno con «Ver cómo llegar».',
                )
              : h(
                  'div',
                  { class: 'links' },
                  ...T.map((t, i) =>
                    h(
                      'a',
                      { class: 'btn' + (i ? ' ghost' : ''), href: t.u, target: '_blank', rel: 'noopener' },
                      T.length > 1 ? 'Abrir parte ' + (i + 1) + ' en Google Maps' : 'Abrir en Google Maps',
                    ),
                  ),
                ),
          T.length > 1 && !tr
            ? h(
                'p',
                { class: 'nota2' },
                RUD.tel()
                  ? 'En el teléfono Google Maps acepta hasta 5 puntos por ruta: por eso va en partes.'
                  : 'Google Maps acepta hasta 11 puntos por ruta: por eso va en partes.',
              )
            : '',
          h(
            'p',
            { class: 'nota2' },
            'Las distancias son en línea recta. El orden sugerido no es una ruta óptima: Google Maps te da el camino real, el tiempo y los horarios.',
          ),
          N.some((p, i) => i && RUD.min(RUD.km(N[i - 1], p), m))
            ? h('p', { class: 'nota2' }, 'Los minutos son una estimación en línea recta, no el tiempo de Google Maps.')
            : '',
        );
      };
    const d = HAL.dia(
      'Ruta del día ' + (j + 1),
      f
        ? h('p', { class: 'm' }, h('span', null, byCode[c].name), HER.nt('span', ' · ' + HER.largo(f)))
        : h('p', { class: 'm' }, byCode[c].name),
      h(
        'div',
        { class: 'ruf' },
        seg,
        h('label', { class: 'field' }, 'Punto de partida', de),
        h2
          ? h(
              'label',
              { class: 'trc' },
              h('input', {
                type: 'checkbox',
                on: {
                  change: (e) => {
                    vue = e.target.checked;
                    pin();
                  },
                },
              }),
              h('span', null, 'Volver al alojamiento al final'),
            )
          : null,
      ),
      out,
    );
    pin();
    return d;
  },
  /* botón del itinerario por días y de Hoy */
  dia(c, d, j, f) {
    const L = IT.dias(c, d)[j].map((id) => d.places.find((p) => p.id === id)),
      hor = AGE.lista(c, d, j).some((x) => x.p && x.h);
    RUD.abre(
      c,
      j,
      f,
      hor
        ? AGE.lista(c, d, j)
            .filter((x) => x.p)
            .map((x) => x.p)
        : L,
      hor
        ? null
        : (ids) => {
            const a = IT.dias(c, d);
            a[j] = ids;
            IT.guarda(c, a);
            if (VIS.v === 'plan') IT.pinta();
            else VIS.pinta();
          },
    );
  },
  /* fecha de un día del plan; las de los países anteriores dependen de sus datos ya cargados */
  fecha(c, j) {
    if (!HER.esF(PLAN.ini)) return '';
    let k = j;
    for (const x of PLAN.order) {
      if (x === c) break;
      if (IT.data[x]) k += IT.n(x, IT.data[x]);
    }
    return mas1(PLAN.ini, k);
  },
};
