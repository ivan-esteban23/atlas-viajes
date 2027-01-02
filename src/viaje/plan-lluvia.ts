import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { kmd } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { ponFavs } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf, savePlan } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { AGE } from './agenda';
import { BUS } from './buscar-reservar';
import { CLI } from './clima';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { VIS } from './vistas';

/* --- plan para la lluvia: aviso según el pronóstico, lugares bajo techo cerca y cambio de día --- */
export const LLU: any = {
  lee: () =>
    LLU.p ||
    (LLU.p = fetch('data/LLU.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch((e) => {
        LLU.p = null;
        throw e;
      })),
  hay: (v) => !!v && (v[3] != null ? v[3] >= 50 : v[0] >= 51),
  nie: (v) => (v[0] >= 71 && v[0] <= 77) || v[0] === 85 || v[0] === 86,
  /* parada del día y pronóstico de esa ciudad, si lo hay */
  async dia(x, q) {
    const G = await CLI.grupos(q),
      g = G.find((g) => g.X.some((y) => y.c === x.c && y.j === x.j));
    let D_ = {};
    if (g && !VJ.claude && CLI.cerca(g.X))
      try {
        const V = await CLI.trae(G.filter((g) => CLI.cerca(g.X)));
        D_ = (V.P[CLI.k(g)] || {}).D || {};
      } catch (e) {
        const V = store.get('pronostico', null),
          y = V && V.P[CLI.k(g)];
        D_ = y ? y.D : {};
      }
    return { g, D_, v: x.f ? D_[x.f] : null };
  },
  frase: (v) =>
    [
      h('span', null, LLU.nie(v) ? 'Se espera nieve este día' : 'Se espera lluvia este día'),
      v[3] != null ? HER.nt('span', ' · ' + v[3] + '\u00a0%') : null,
    ].filter(Boolean),
  aviso(x, q) {
    const e = h('div');
    if (!x.f || VJ.claude || !CLI.cerca([x])) return e;
    LLU.dia(x, q)
      .then(({ v }) => {
        if (LLU.hay(v))
          e.replaceChildren(
            h(
              'div',
              { class: 'llu' },
              h('i', { 'aria-hidden': 'true' }, LLU.nie(v) ? '❄️' : '☔'),
              h('p', null, ...LLU.frase(v)),
              HER.btn('Ver plan para la lluvia', () => LLU.abre(x, q), 'sm'),
            ),
          );
      })
      .catch(() => {});
    return e;
  },
  /* todo lo que cambia vuelve atrás con Deshacer */
  hace(m, f) {
    const c = store.get('plan', null),
      A = localStorage.getItem('atlas-agenda'),
      F = {};
    f((k) => {
      F[k] = favsOf(k);
    });
    VIS.pinta();
    HER.deshacer(m, () => {
      PLAN.it = (c && c.it) || {};
      savePlan();
      A == null ? localStorage.removeItem('atlas-agenda') : localStorage.setItem('atlas-agenda', A);
      for (const k in F) ponFavs(k, F[k]);
      IT.pinta();
      VIS.pinta();
    });
  },
  suma(x, q, p) {
    LLU.hace('Agregado a este día', (fa) => {
      const d = q.D[x.c];
      if (p.id) {
        fa(x.c);
        if (!favsOf(x.c).includes(p.id)) ponFavs(x.c, [...favsOf(x.c), p.id]);
        const a = IT.dias(x.c, d).map((L) => L.filter((i) => i !== p.id));
        a[x.j].push(p.id);
        IT.guarda(x.c, a);
      } else {
        const V = AGE.lee();
        V.act.push({ id: HER.id(), c: x.c, j: x.j, t: IDM.t(p.n).slice(0, 100), h: '' });
        AGE.graba(V);
      }
    });
  },
  cambia(x, y, q) {
    LLU.hace('Días cambiados', () => {
      const d = q.D[x.c],
        a = IT.dias(x.c, d),
        V = AGE.lee(),
        n = IT.n(x.c, d);
      [a[x.j], a[y.j]] = [a[y.j], a[x.j]];
      IT.guarda(x.c, a);
      V.act.forEach((t) => {
        if (t.c !== x.c) return;
        const j = Math.min(t.j, n - 1);
        if (j === x.j) t.j = y.j;
        else if (j === y.j) t.j = x.j;
      });
      AGE.graba(V);
    });
  },
  I: { m: ['🖼️', 'Museo'], i: ['⛪', 'Iglesia gótica'], d: ['💿', 'Tienda de discos'], a: ['🏛️', 'Lugar del Atlas'] },
  B: [
    ['🖼️', 'Museos'],
    ['🐠', 'Acuario'],
    ['🛍️', 'Centro comercial'],
    ['🥘', 'Mercado cubierto'],
    ['☕', 'Cafés con encanto'],
    ['♨️', 'Spa y baños termales'],
    ['🎬', 'Cine'],
    ['🍳', 'Clase de cocina'],
  ],
  async abre(x, q) {
    let J = null,
      i = null;
    try {
      J = await LLU.lee();
    } catch (e) {}
    try {
      i = await LLU.dia(x, q);
    } catch (e) {}
    const d = q.D[x.c],
      g = i && i.g;
    if (!g) {
      toast('No se pudo cargar. Inténtalo de nuevo.');
      return;
    }
    const km = (a, b) => kmd([a, b], [g.lat, g.lng]),
      ya = new Set(IT.dias(x.c, d)[x.j] || []),
      otros = new Set(IT.dias(x.c, d).flat()),
      wd = x.f ? HER.fecha(x.f).getDay() : -1,
      X = (J && J.x[x.c]) || [],
      L = [];
    ((J && J.t[x.c]) || []).forEach((id) => {
      const p = d.places.find((p) => p.id === id);
      if (!p || p.lat == null) return;
      const k = km(p.lat, p.lng),
        r = X.find((r) => r[6] === id);
      if (k < 60)
        L.push({ id, n: p.n, z: p.city, k, t: 'a', q: p.q, f: p.photo && d.photos[p.photo], ce: !!r && r[5] === wd });
    });
    X.forEach((r) => {
      const k = km(r[3], r[4]);
      if (!r[6] && k < 60) L.push({ n: r[1], z: r[2], k, t: r[0], q: r[1] + ' ' + r[2], ce: r[5] === wd });
    });
    L.sort((a, b) => a.ce - b.ce || a.k - b.k);
    const hoy = HER.iso(new Date()),
      n = IT.n(x.c, d),
      lle = (y) => AGE.lista(x.c, d, y.j).length,
      S_ =
        x.f && LLU.hay(i.v)
          ? g.X.filter((y) => y.j !== x.j && y.f >= hoy && i.D_[y.f] && !LLU.hay(i.D_[y.f]) && (lle(x) || lle(y)))
          : [],
      en = IDM.t,
      ci = BUS.ciu(g.n),
      da = (y) => HER.largo(y.f, { weekday: 'long', day: 'numeric', month: 'long' }),
      fijo = (y) => RSV.dia(y.f).some((r) => r.k !== 'hotel');
    const dl = HAL.dia(
      'Plan para la lluvia',
      h('p', { class: 'm' }, HER.nt('span', ci + (x.f ? ' · ' + da(x) : ''))),
      i.v
        ? h(
            'div',
            { class: 'llu' },
            h('i', { 'aria-hidden': 'true' }, CLI.cod(i.v[0])[1]),
            h(
              'p',
              null,
              ...(LLU.hay(i.v)
                ? LLU.frase(i.v)
                : [
                    h('span', null, CLI.cod(i.v[0])[2]),
                    i.v[3] != null ? HER.nt('span', ' · 💧' + i.v[3] + '\u00a0%') : null,
                  ].filter(Boolean)),
            ),
          )
        : null,
      S_.length
        ? h(
            'section',
            null,
            h('h4', null, 'Cambia el día por uno seco'),
            h('p', { class: 'm' }, 'Lo que tenías para este día pasa al otro, y al revés.'),
            h(
              'div',
              { class: 'lls' },
              ...S_.slice(0, 4).map((y) =>
                h(
                  'button',
                  {
                    type: 'button',
                    on: {
                      click: () => {
                        dl.close();
                        LLU.cambia(x, y, q);
                      },
                    },
                  },
                  h('i', { 'aria-hidden': 'true' }, CLI.cod(i.D_[y.f][0])[1]),
                  HER.nt('b', da(y)),
                  h('span', null, CLI.cod(i.D_[y.f][0])[2]),
                ),
              ),
            ),
            fijo(x) || S_.some(fijo)
              ? h('p', { class: 'nota2' }, 'Tus reservas con fecha no se mueven: revísalas antes.')
              : null,
          )
        : null,
      h(
        'section',
        null,
        h('h4', null, 'Bajo techo cerca de ahí'),
        L.length
          ? h(
              'ul',
              { class: 'lll' },
              ...L.slice(0, 8).map((p) =>
                h(
                  'li',
                  { class: p.ce ? 'ce' : null },
                  p.f && p.f.f
                    ? h('i', { class: 'mfo', style: `background-image:url("${p.f.f}")` })
                    : h('i', { 'aria-hidden': 'true' }, LLU.I[p.t][0]),
                  h(
                    'div',
                    null,
                    h('b', null, p.n),
                    h(
                      'small',
                      null,
                      p.t === 'a' ? null : h('span', null, LLU.I[p.t][1]),
                      HER.nt('span', p.t === 'a' ? '' : ' · '),
                      h('span', null, p.z),
                      HER.nt('span', p.k >= 2 ? ' · ' + Math.round(p.k) + ' km' : ''),
                    ),
                    p.ce ? h('em', null, 'Suele cerrar ese día') : null,
                  ),
                  h(
                    'span',
                    { class: 'llb' },
                    h('a', { class: 'lnk', href: maps(p.q), target: '_blank', rel: 'noopener' }, 'Maps'),
                    ya.has(p.id)
                      ? h('small', null, 'Ya está en este día')
                      : HER.btn(
                          otros.has(p.id) ? 'Mover a este día' : 'Sumar al día',
                          () => {
                            dl.close();
                            LLU.suma(x, q, p);
                          },
                          'ghost sm',
                        ),
                  ),
                ),
              ),
            )
          : h(
              'p',
              { class: 'm' },
              'No tenemos lugares bajo techo cerca de esta ciudad. Prueba las búsquedas de abajo.',
            ),
      ),
      h(
        'section',
        null,
        h('h4', null, 'Buscar en Google Maps'),
        h(
          'div',
          { class: 'chips' },
          ...LLU.B.map(([e, t]) =>
            h(
              'a',
              { class: 'chip', href: maps(en(t) + ' ' + BUS.lug(g)), target: '_blank', rel: 'noopener' },
              HER.nt('span', e + ' '),
              h('span', null, t),
            ),
          ),
        ),
      ),
      h('p', { class: 'nota2' }, 'Confirma el horario antes de ir: puede cambiar por feriados o cierres.'),
    );
    return dl;
  },
  /* en Clima: los días del viaje con lluvia anunciada */
  async clima(b, q) {
    if (VJ.claude || !b.isConnected) return;
    const G = (await CLI.grupos(q)).filter((g) => CLI.cerca(g.X)),
      V = store.get('pronostico', null),
      hoy = HER.iso(new Date());
    if (!V || VIS.v !== 'clima') return;
    const L = G.flatMap((g) => {
      const y = V.P[CLI.k(g)];
      return y ? g.X.filter((x) => x.f >= hoy && LLU.hay(y.D[x.f])).map((x) => ({ x, g, v: y.D[x.f] })) : [];
    });
    const v = $('lluC');
    if (v) v.remove();
    if (!L.length) return;
    const c = b.querySelector('.cab');
    if (c)
      c.after(
        h(
          'section',
          { class: 'box', id: 'lluC', style: 'margin-bottom:20px' },
          h('h3', null, 'Días con lluvia en tu viaje'),
          h('p', { class: 'm' }, 'Ten a mano ideas bajo techo o cambia el orden de tus días.'),
          h(
            'ul',
            { class: 'lll' },
            ...L.map(({ x, g, v }) =>
              h(
                'li',
                null,
                h('i', { 'aria-hidden': 'true' }, CLI.cod(v[0])[1]),
                h(
                  'div',
                  null,
                  HER.nt('b', HER.largo(x.f, { weekday: 'long', day: 'numeric', month: 'long' })),
                  h(
                    'small',
                    null,
                    h('span', null, g.n),
                    HER.nt('span', v[3] != null ? ' · 💧' + v[3] + '\u00a0%' : ''),
                  ),
                ),
                HER.btn('Ver plan', () => LLU.abre(x, q), 'ghost sm'),
              ),
            ),
          ),
        ),
      );
  },
};
