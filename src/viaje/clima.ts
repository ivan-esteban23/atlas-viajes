import { ANI } from '../animaciones/nuevas';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { nLoad } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MES, mesesDe } from '../nucleo/meses';
import { norm } from '../nucleo/texto';
import { IT } from '../pantallas/mi-viaje';
import { CAL } from './calendario';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { VIS } from './vistas';

/* ===== clima: pronóstico real hasta 16 días; fechas lejanas, promedio histórico 2016–2025 y clima editorial, siempre rotulados ===== */
export const CLI: any = {
  mem: null,
  hmem: null,
  pais: null,
  cod(c) {
    const T = [
      [0, '☀️', 'Despejado'],
      [1, '🌤️', 'Casi despejado'],
      [2, '⛅', 'Algo nublado'],
      [3, '☁️', 'Nublado'],
      [48, '🌫️', 'Niebla'],
      [57, '🌦️', 'Llovizna'],
      [67, '🌧️', 'Lluvia'],
      [77, '🌨️', 'Nieve'],
      [82, '🌧️', 'Chubascos'],
      [86, '🌨️', 'Nevadas'],
      [99, '⛈️', 'Tormenta'],
    ];
    return T.find((x) => c <= x[0]) || T[3];
  },
  k: (g) => g.lat.toFixed(2) + ',' + g.lng.toFixed(2),
  /* paradas del viaje: el primer lugar propio de cada día o, si no hay, la ciudad de la ruta sugerida */
  async grupos(q) {
    try {
      await nLoad();
    } catch (e) {}
    const o = [],
      P = {};
    HER.dias(q).forEach((x) => {
      const d = q.D[x.c],
        I = (P[x.c] = P[x.c] || { A: IT.dias(x.c, d), S: VJ.paradas(x.c, d, IT.n(x.c, d)) }),
        p = (I.A[x.j] || []).map((id) => d.places.find((y) => y.id === id)).find((y) => y.lat != null),
        s = p ? null : I.S.find((y) => y.d.includes(x.j)) || [...I.S].reverse().find((y) => y.d[0] <= x.j) || I.S[0],
        z = p || s ? null : d.places.find((y) => y.lat != null),
        l = p || s || z;
      if (!l) return;
      const n = p ? p.city : s ? s.c : z.city,
        u = o[o.length - 1];
      if (u && u.c === x.c && norm(u.n) === norm(n)) u.X.push(x);
      else o.push({ c: x.c, n, lat: l.lat, lng: l.lng, X: [x] });
    });
    return o;
  },
  /* pide de una vez los puntos que falten; lo recibido queda guardado para verlo sin internet */
  async trae(G, ya?) {
    const V = (CLI.mem = CLI.mem || store.get('pronostico', null) || { P: {} }),
      K = [...new Map(G.map((g) => [CLI.k(g), g]))],
      f = K.filter(([k]) => ya || !V.P[k as any] || Date.now() - V.P[k as any].t > 108e5);
    if (!f.length) return V;
    if (VJ.claude) throw new Error('claude');
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 12000);
    try {
      const r = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=' +
          f.map((x) => (x[1] as any).lat.toFixed(2)).join() +
          '&longitude=' +
          f.map((x) => (x[1] as any).lng.toFixed(2)).join() +
          '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&forecast_days=16&timezone=auto',
        { signal: c.signal, referrerPolicy: 'origin' },
      );
      if (!r.ok) {
        const er: any = new Error('http ' + r.status);
        er.status = r.status;
        throw er;
      }
      let j = await r.json();
      j = Array.isArray(j) ? j : [j];
      if (j.length !== f.length) throw new Error('respuesta');
      f.forEach(([k], i) => {
        const d = j[i].daily,
          D_ = {};
        d.time.forEach((x, z) => {
          const a = d.weather_code[z],
            b = d.temperature_2m_max[z],
            e = d.temperature_2m_min[z],
            w = d.wind_speed_10m_max && d.wind_speed_10m_max[z];
          if (a != null && b != null && e != null)
            D_[x] = [
              a,
              Math.round(b),
              Math.round(e),
              d.precipitation_probability_max[z],
              w == null ? null : Math.round(w),
            ];
        });
        V.P[k as any] = { t: Date.now(), D: D_ };
      });
      /* solo lo reciente, para no llenar el navegador */
      V.P = Object.fromEntries(
        Object.entries(V.P)
          .sort((x, y) => (y[1] as any).t - (x[1] as any).t)
          .slice(0, 60),
      );
      store.set('pronostico', V);
      return V;
    } finally {
      clearTimeout(t);
    }
  },
  /* promedio de cada día del calendario entre 2016 y 2025: [máx, mín, años con ≥1 mm, viento, años] */
  prom(d) {
    const A = {};
    if (!d || !Array.isArray(d.time)) return A;
    d.time.forEach((t, i) => {
      const mx = d.temperature_2m_max && d.temperature_2m_max[i],
        mn = d.temperature_2m_min && d.temperature_2m_min[i];
      if (mx == null || mn == null || typeof t !== 'string') return;
      const k = t.slice(5),
        a = (A[k] = A[k] || { n: 0, mx: 0, mn: 0, ll: 0, vi: 0, nv: 0 });
      a.n++;
      a.mx += mx;
      a.mn += mn;
      if (((d.precipitation_sum && d.precipitation_sum[i]) || 0) >= 1) a.ll++;
      const w = d.wind_speed_10m_max && d.wind_speed_10m_max[i];
      if (w != null) {
        a.vi += w;
        a.nv++;
      }
    });
    const D = {};
    for (const k in A) {
      const a = A[k];
      if (a.n)
        D[k] = [Math.round(a.mx / a.n), Math.round(a.mn / a.n), a.ll, a.nv ? Math.round(a.vi / a.nv) : null, a.n];
    }
    return D;
  },
  deH(D, f) {
    if (!D || !f) return null;
    const k = f.slice(5);
    return D[k] || (k === '02-29' ? D['02-28'] || null : null);
  },
  /* años ya pasados y fijos: no se envían las fechas del viaje */
  /* de a uno: el segundo pedido encuentra lo que guardó el primero y no repite la consulta */
  hist(G) {
    return (CLI.hq = (CLI.hq || Promise.resolve()).catch(() => {}).then(() => CLI.hist1(G)));
  },
  /* los años son fijos: lo guardado no vence. Diez años pesan mucho en el límite gratis por minuto, así que «Actualizar clima» no lo vuelve a pedir */
  async hist1(G) {
    const V = (CLI.hmem = CLI.hmem || store.get('clima-hist', null) || { P: {} });
    if (!V.P || typeof V.P !== 'object') V.P = {};
    const K = [...new Map(G.map((g) => [CLI.k(g), g]))],
      f = K.filter(([k]) => !V.P[k as any] || !V.P[k as any].D);
    if (!f.length) return V;
    if (VJ.claude) throw new Error('claude');
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 20000);
    try {
      const r = await fetch(
        'https://archive-api.open-meteo.com/v1/archive?latitude=' +
          f.map((x) => (x[1] as any).lat.toFixed(2)).join() +
          '&longitude=' +
          f.map((x) => (x[1] as any).lng.toFixed(2)).join() +
          '&start_date=2016-01-01&end_date=2025-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto',
        { signal: c.signal, referrerPolicy: 'origin' },
      );
      if (!r.ok) {
        const er: any = new Error('http ' + r.status);
        er.status = r.status;
        throw er;
      }
      let j = await r.json();
      j = Array.isArray(j) ? j : [j];
      if (j.length !== f.length) throw new Error('respuesta');
      f.forEach(([k], i) => {
        const D = CLI.prom(j[i] && j[i].daily);
        if (Object.keys(D).length) V.P[k as any] = { t: Date.now(), D };
      });
      /* primero los lugares de este viaje: nunca se botan para guardar otros */
      const mio = new Set(K.map((x) => x[0]));
      V.P = Object.fromEntries(
        Object.entries(V.P)
          .sort((x, y) => (mio.has(y[0]) as any) - (mio.has(x[0]) as any) || (y[1] as any).t - (x[1] as any).t)
          .slice(0, Math.max(24, mio.size)),
      );
      store.set('clima-hist', V);
      return V;
    } finally {
      clearTimeout(t);
    }
  },
  /* true si algún día puede tener pronóstico */
  cerca(X) {
    const a = new Date(),
      h0 = HER.iso(new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1)),
      h1 = HER.iso(new Date(a.getFullYear(), a.getMonth(), a.getDate() + 16));
    return X.some((x) => x.f && x.f >= h0 && x.f <= h1);
  },
  /* true si algún día que viene queda fuera de los 16 días de pronóstico (hoy y los 15 siguientes) */
  lejos(X) {
    const a = new Date(),
      h1 = HER.iso(new Date(a.getFullYear(), a.getMonth(), a.getDate() + 15));
    return X.some((x) => x.f && x.f > h1);
  },
  tira(L) {
    return h(
      'div',
      { class: 'cti' },
      ...L.map(({ f, v, n }) => {
        const [c, a, b, p, vi] = v,
          w = CLI.cod(c);
        return h(
          'div',
          null,
          n ? h('strong', { title: n }, n) : null,
          HER.nt('small', HER.largo(f, { weekday: 'short', day: 'numeric' }).replace('.', '')),
          h('i', { role: 'img', 'data-w': ANI.w(c), 'aria-label': w[2], title: w[2] }, w[1]),
          HER.nt('b', a + '°'),
          HER.nt('span', b + '°'),
          p != null ? HER.nt('em', '💧' + p + '%') : h('em'),
          vi != null ? HER.nt('em', '💨 ' + vi + ' km/h') : null,
        );
      }),
    );
  },
  tiraH(L) {
    return h(
      'div',
      { class: 'cti' },
      ...L.map(({ f, v, n }) => {
        const [a, b, ll, vi, ny] = v;
        return h(
          'div',
          null,
          n ? h('strong', { title: n }, n) : null,
          HER.nt('small', HER.largo(f, { weekday: 'short', day: 'numeric' }).replace('.', '')),
          h('i', { role: 'img', 'aria-label': 'Promedio histórico', title: 'Promedio histórico' }, '🌡️'),
          HER.nt('b', a + '°'),
          HER.nt('span', b + '°'),
          ny
            ? h('em', { style: 'text-align:center' }, h('span', null, 'Lluvia'), HER.nt('span', ' ' + ll + '/' + ny))
            : h('em'),
          vi != null ? HER.nt('em', '💨 ' + vi + ' km/h') : null,
        );
      }),
    );
  },
  habitual(d, M) {
    const E = d.est.filter((e) => mesesDe(e.m).some((i) => M.includes(i)));
    return h(
      'div',
      { class: 'cha' },
      h(
        'div',
        { class: 'cro' },
        h('span', { class: 'rot' }, 'Clima habitual'),
        h('span', null, ...M.flatMap((m, i) => [i ? ', ' : '', h('span', null, MES[m])])),
      ),
      h('p', { class: 'nota2' }, 'Es el clima editorial de la época, no un pronóstico del día.'),
      ...E.map((e) => h('p', null, e.j[1])),
    );
  },
  cuando: (t) =>
    new Date(t).toLocaleString(IDM.loc, {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }),
  /* línea del día: pronóstico si entra en 16 días; si no, promedio histórico */
  linea(x, q) {
    const e = h('div');
    if (!x.f || VJ.claude) return e;
    CLI.grupos(q)
      .then(async (G) => {
        const g = G.find((g) => g.X.some((y) => y.f === x.f));
        if (!g) return;
        const k = CLI.k(g);
        if (CLI.cerca([x])) {
          const V = await CLI.trae(G.filter((g) => CLI.cerca(g.X))).catch(() => null),
            D_ = V && V.P[k] && V.P[k].D[x.f];
          if (D_) {
            e.replaceChildren(
              h(
                'div',
                { class: 'cro', style: 'margin-top:12px' },
                h('span', { class: 'rot v' }, 'Pronóstico'),
                h('span', null, CLI.cod(D_[0])[2]),
                HER.nt('span', D_[2] + ' – ' + D_[1] + ' °C'),
              ),
            );
            return;
          }
        }
        if (!CLI.lejos([x])) return;
        const V = await CLI.hist(G.filter((g) => CLI.lejos(g.X))),
          D_ = CLI.deH(V.P[k] && V.P[k].D, x.f);
        if (D_)
          e.replaceChildren(
            h(
              'div',
              { class: 'cro', style: 'margin-top:12px' },
              h('span', { class: 'rot' }, 'Promedio histórico'),
              HER.nt('span', D_[1] + ' – ' + D_[0] + ' °C'),
              h('span', null, 'No es un pronóstico del día.'),
            ),
          );
      })
      .catch(() => {});
    return e;
  },
  async pinta(b, q, ya?) {
    if (!q.C.length) {
      b.replaceChildren(
        HER.vacio(
          'El clima de tu viaje',
          'Agrega un país a tu plan y verás qué tiempo te espera en cada ciudad.',
          HER.btn('Ir al plan', () => VIS.ver('plan')),
        ),
      );
      return;
    }
    const G = await CLI.grupos(q);
    if (VIS.v !== 'clima') return;
    const con = G.length && G[0].X[0].f,
      cab = h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Clima del viaje'),
          h(
            'p',
            { class: 'm' },
            VJ.claude
              ? 'El pronóstico real aparece desde 16 días antes de cada fecha. Mientras tanto ves el clima habitual de la época, que no es un pronóstico.'
              : 'El pronóstico real aparece desde 16 días antes de cada fecha. Para fechas más lejanas ves el promedio histórico de esos días y el clima habitual de la época. Ninguno de los dos es un pronóstico.',
          ),
        ),
        CAL.campo(),
      );
    if (!CLI.pais || !q.C.includes(CLI.pais)) CLI.pais = q.C[0];
    const pri = (c) => {
        const g = G.find((g) => g.c === c);
        if (g) return g;
        const p = q.D[c].places.find((p) => p.lat != null);
        return p ? { c, n: p.city, lat: p.lat, lng: p.lng, X: [] } : null;
      },
      viaje = G.filter((g) => CLI.cerca(g.X)),
      lejos = G.filter((g) => CLI.lejos(g.X)),
      hoyG = pri(CLI.pais),
      pide = viaje.concat(viaje.length || !hoyG ? [] : [hoyG]);
    let V = null,
      HV = null,
      mal = '',
      malH = '',
      fin = 0;
    const dib = () => {
      const D_ = (g) => {
          const y = V && V.P[CLI.k(g)];
          return y ? y.D : {};
        },
        DH = (g) => {
          const y = HV && HV.P[CLI.k(g)];
          return y ? y.D : {};
        },
        hoy = HER.iso(new Date()),
        caj = !con
          ? []
          : q.C.filter((c) => G.some((g) => g.c === c)).map((c) => {
              const K = G.filter((g) => g.c === c),
                X = K.flatMap((g) =>
                  g.X.map((x) => ({ f: x.f, n: g.n, v: D_(g)[x.f], hv: CLI.lejos([x]) ? CLI.deH(DH(g), x.f) : null })),
                ),
                L = X.filter((x) => x.v),
                R = X.filter((x) => !x.v && (x.f >= hoy || !L.length)),
                H = R.filter((x) => x.hv).map((x) => ({ f: x.f, n: x.n, v: x.hv })),
                a = X[0].f,
                z = X[X.length - 1].f;
              return h(
                'section',
                { class: 'box ccl' },
                h('h3', null, byCode[c].name),
                HER.nt(
                  'p',
                  HER.largo(a, { day: 'numeric', month: 'long' }) +
                    (z !== a ? ' – ' + HER.largo(z, { day: 'numeric', month: 'long' }) : ''),
                ),
                L.length ? h('div', { class: 'cro' }, h('span', { class: 'rot v' }, 'Pronóstico')) : null,
                L.length ? CLI.tira(L) : null,
                H.length ? h('div', { class: 'cro' }, h('span', { class: 'rot' }, 'Promedio histórico')) : null,
                H.length ? CLI.tiraH(H) : null,
                H.length
                  ? h(
                      'p',
                      { class: 'nota2' },
                      'Es el promedio de esos días entre 2016 y 2025, no un pronóstico del día. La lluvia cuenta en cuántos de esos años cayeron al menos 1 mm.',
                    )
                  : CLI.lejos(R) && !VJ.claude && !fin
                    ? h('p', { class: 'nota2', role: 'status' }, 'Consultando el promedio histórico…')
                    : null,
                R.length ? CLI.habitual(q.D[c], [...new Set(R.map((x) => +x.f.slice(5, 7) - 1))]) : null,
                R.length
                  ? h(
                      'p',
                      { class: 'nota2', style: 'margin-top:10px' },
                      ...[...new Set(R.map((x) => x.n))].flatMap((n, i) => [i ? ' · ' : '', h('span', null, n)]),
                    )
                  : null,
              );
            });
      const est = con
        ? []
        : q.C.map((c) =>
            h(
              'section',
              { class: 'box ccl' },
              h('h3', null, byCode[c].name),
              h('p', { class: 'nota2' }, 'Es el clima editorial de la época, no un pronóstico del día.'),
              ...q.D[c].est.map((e) =>
                h(
                  'div',
                  { class: 'cha' },
                  h('div', { class: 'cro' }, h('span', { class: 'rot' }, 'Clima habitual'), h('span', null, e.m)),
                  h('p', null, e.j[1]),
                ),
              ),
            ),
          );
      const HD = hoyG && D_(hoyG),
        HF = HD
          ? Object.keys(HD)
              .filter((f) => f >= hoy)
              .slice(0, 7)
          : [],
        ti = pide
          .map((g) => V && V.P[CLI.k(g)])
          .filter(Boolean)
          .map((y) => y.t),
        th = lejos
          .map((g) => HV && HV.P[CLI.k(g)])
          .filter(Boolean)
          .map((y) => y.t);
      const ahora =
        viaje.length || !hoyG
          ? null
          : h(
              'div',
              { class: 'box', style: 'margin-bottom:20px' },
              h('h3', null, 'Así está el tiempo allá esta semana'),
              h('p', { class: 'm' }, 'Son los próximos días, no los de tu viaje.'),
              q.C.length > 1
                ? h(
                    'div',
                    { class: 'chips' },
                    ...q.C.map((c) =>
                      h(
                        'button',
                        {
                          class: 'chip',
                          type: 'button',
                          'aria-pressed': c === CLI.pais,
                          on: {
                            click: () => {
                              CLI.pais = c;
                              CLI.pinta(b, q);
                            },
                          },
                        },
                        byCode[c].name,
                      ),
                    ),
                  )
                : null,
              HF.length
                ? h(
                    'div',
                    null,
                    h('div', { class: 'cro' }, h('span', { class: 'rot v' }, 'Pronóstico'), h('span', null, hoyG.n)),
                    CLI.tira(HF.map((f) => ({ f, v: HD[f] }))),
                  )
                : h(
                    'p',
                    { class: 'nota2', role: 'status' },
                    VJ.claude
                      ? 'Dentro de Claude no se puede consultar el pronóstico.'
                      : (mal as any) === (2 as any)
                        ? 'El servicio de pronóstico llegó a su límite de consultas. Inténtalo más tarde.'
                        : mal
                          ? 'Ahora no hay pronóstico disponible.'
                          : 'Consultando el pronóstico…',
                  ),
            );
      const pie = VJ.claude
        ? h(
            'div',
            { class: 'box', style: 'margin-top:20px' },
            h(
              'p',
              { class: 'm' },
              'El pronóstico real se ve en la dirección web del Atlas. Aquí queda el clima habitual.',
            ),
            h(
              'div',
              { class: 'links' },
              h(
                'a',
                { class: 'btn sm ghost', href: VJ.web + '#viaje', target: '_blank', rel: 'noopener' },
                'Abrir el Atlas web',
              ),
            ),
          )
        : h(
            'div',
            { class: 'nota2', style: 'margin-top:20px' },
            mal
              ? h(
                  'p',
                  { role: 'status' },
                  (mal as any) === (2 as any)
                    ? ti.length
                      ? 'El servicio de pronóstico llegó a su límite de consultas: ves el último pronóstico guardado.'
                      : 'El servicio de pronóstico llegó a su límite de consultas. Ves el clima habitual, que no es un pronóstico.'
                    : ti.length
                      ? 'No se pudo actualizar: ves el último pronóstico guardado.'
                      : 'No se pudo consultar el pronóstico ahora. Revisa tu conexión o inténtalo más tarde.',
                )
              : null,
            malH
              ? h(
                  'p',
                  { role: 'status' },
                  (malH as any) === (2 as any)
                    ? th.length
                      ? 'El servicio de clima llegó a su límite de consultas: ves el último promedio histórico guardado.'
                      : 'El servicio de clima llegó a su límite de consultas. Ves el clima habitual, que no es un pronóstico.'
                    : th.length
                      ? 'No se pudo actualizar el promedio histórico: ves el último guardado.'
                      : 'No se pudo consultar el promedio histórico ahora. Ves el clima habitual, que no es un pronóstico.',
                )
              : null,
            ti.length ? h('p', null, 'Pronóstico consultado el ' + CLI.cuando(Math.min(...ti)) + '.') : null,
            th.length ? h('p', null, 'Promedio histórico consultado el ' + CLI.cuando(Math.min(...th)) + '.') : null,
            h(
              'p',
              null,
              h(
                'span',
                null,
                'Para consultarlo, la página envía solo la ubicación de las ciudades, sin tus notas ni tus fechas.',
              ),
              ' ',
              h(
                'span',
                null,
                'Para el promedio histórico, envía la ubicación y un rango de años ya pasados, sin las fechas de tu viaje.',
              ),
              ' ',
              h(
                'a',
                { class: 'lnk', href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener' },
                'Weather data by Open-Meteo.com',
              ),
              HER.nt('span', ' (CC BY 4.0)'),
            ),
            h(
              'div',
              { class: 'links' },
              HER.btn('Actualizar clima', () => CLI.pinta(b, q, 1), 'ghost sm'),
            ),
          );
      b.replaceChildren(cab, ahora || '', h('div', { class: 'cgg' }, ...caj, ...est), pie);
    };
    V = CLI.mem || store.get('pronostico', null);
    HV = CLI.hmem || store.get('clima-hist', null);
    dib();
    if (VJ.claude) return;
    /* pronóstico e histórico a la vez: uno no espera al otro */
    await Promise.all([
      CLI.trae(pide, ya).then(
        (x) => {
          V = x;
        },
        (e) => {
          mal = e && e.status === 429 ? 2 : (1 as any);
        },
      ),
      lejos.length
        ? CLI.hist(lejos).then(
            (x) => {
              HV = x;
            },
            (e) => {
              malH = e && e.status === 429 ? 2 : (1 as any);
            },
          )
        : null,
    ]);
    fin = 1;
    if (VIS.v === 'clima' && S.tab === 'viaje' && b.contains(cab)) dib();
  },
};
