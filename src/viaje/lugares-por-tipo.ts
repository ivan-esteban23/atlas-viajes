import { ACM9 } from '../animaciones/copiloto-10';
import { VID } from '../animaciones/escenas';
import { MAN, byCode } from '../datos/paises';
import { worldMap } from '../mapas/mapa-mundo';
import { contOf } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { kmd, openCountry } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { CACHE, S, byId, ponFavs } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MES } from '../nucleo/meses';
import { ic } from '../nucleo/piezas';
import { PLAN, favsOf } from '../nucleo/plan';
import { norm } from '../nucleo/texto';
import { renderExplore } from '../pantallas/explorar';
import { openSheet } from '../pantallas/ficha';
import { renderMundo } from '../pantallas/mundo';
import { MNO } from './a-mano';
import { BAN } from './banderas';
import { HAL } from './encontrar-destino';
import { HER } from './herramientas';
import { R10K } from './rankings-nuevos';

/* lugares de todos los países por tipo. data/TIPOS.json se genera con un script desde los archivos de cada país
   (campo «tipos» de cada lugar), porque leer los 152 países completos pesaría más de 200 MB.
   Los países ya cargados se leen directo. */
export const R10T: any = {
  /* tipo, nombre, icono, ranking del mismo tema */
  T: [
    ['ciudad', 'Ciudades', 'c_ciu', 'ciudades'],
    ['isla', 'Islas', 't_isla', 'islas'],
    ['montana', 'Montañas', 'c_mont', 'montanas'],
    ['desierto', 'Desiertos', 't_des', 'desiertos'],
    ['playa', 'Playas', 't_playa', 'playas'],
    ['parque', 'Parques nacionales', 'c_bosq'],
    ['lago', 'Lagos', 't_lago'],
    ['catarata', 'Cataratas', 't_cat'],
    ['volcan', 'Volcanes', 't_vol'],
    ['pueblo', 'Pueblos', 't_pue'],
    ['cueva', 'Cuevas', 't_cue'],
  ],
  C: [
    ['asia', 'Asia y Medio Oriente'],
    ['europa', 'Europa'],
    ['africa', 'África'],
    ['norteamerica', 'Norteamérica'],
    ['centroamerica', 'Centroamérica'],
    ['caribe', 'Caribe'],
    ['sudamerica', 'Sudamérica'],
    ['oceania', 'Oceanía'],
  ],
  J: null,
  f: { k: '', c: '', m: '', o: 'n', q: '', v: 'l', n: 30 },
  lee: () =>
    R10T.p ||
    (R10T.p = fetch('data/TIPOS.json')
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then((j) => (R10T.J = j))
      .catch((e) => {
        R10T.p = null;
        throw e;
      })),
  /* nivel de cada mes (0 a 3) según las estaciones del país */
  meses(d, p) {
    const o = Array(12).fill(0);
    (d.est || []).forEach((e) => {
      const [a, b] = String(e.m)
        .split(' a ')
        .map((x) => MES.indexOf(x));
      if (a < 0) return;
      for (let i = a, n = 0; n < 12; i = (i + 1) % 12, n++) {
        o[i] = (p.est && p.est[e.k]) || 0;
        if (i === (b < 0 ? a : b)) break;
      }
    });
    return o.join('');
  },
  todos() {
    const L = [];
    MAN.forEach((m) => {
      const c = m.code,
        k = contOf(m.reg),
        d = CACHE[c];
      const R = d
        ? d.places
            .filter((p) => !p.mio && Array.isArray(p.tipos))
            .map((p) => [p.id, p.n, p.city, p.tipos.join(' '), p.lat, p.lng, R10T.meses(d, p), p.q])
        : (R10T.J || {})[c] || [];
      R.forEach((r) =>
        L.push({
          c,
          k,
          id: r[0],
          n: r[1],
          z: r[2],
          t: String(r[3]).split(' '),
          la: r[4],
          lo: r[5],
          e: r[6],
          q: r[7] || r[1] + ' ' + m.name,
        }),
      );
    });
    return L;
  },
  fav: (c) => {
    const a = favsOf(c);
    return Array.isArray(a) ? a : [];
  },
  /* puntos de referencia: lugares guardados o, si no hay, los países del plan */
  refs(L) {
    const F = new Set();
    MAN.forEach((m) => R10T.fav(m.code).forEach((id) => F.add(m.code + '|' + id)));
    const R = L.filter((x) => F.has(x.c + '|' + x.id) && x.la != null).map((x) => ({
      k: x.c + '|' + x.id,
      p: [x.la, x.lo],
    }));
    Object.keys(CACHE).forEach((c) =>
      CACHE[c].places.forEach((p) => {
        if (p.mio && p.lat != null && F.has(c + '|' + p.id)) R.push({ k: c + '|' + p.id, p: [p.lat, p.lng] });
      }),
    );
    if (R.length) return R;
    return (Array.isArray(PLAN.order) ? PLAN.order : [])
      .map((c) => {
        const o = MNO.J && MNO.J[c];
        if (o && o.la != null) return { k: c, p: [o.la, o.lo] };
        const x = L.find((y) => y.c === c && y.la != null);
        return x ? { k: c, p: [x.la, x.lo] } : null;
      })
      .filter(Boolean);
  },
  filtra(L, R) {
    const f = R10T.f,
      q = norm(f.q.trim()),
      nom = (x) => IDM.t(x.n);
    let O = L.filter(
      (x) =>
        x.t.includes(f.k) &&
        (!f.c || x.k === f.c) &&
        (f.m === '' || +x.e[+f.m] >= 2) &&
        (!q || norm([x.n, x.z, IDM.x(x.n), IDM.x(x.z), IDM.nb(x.c)].join(' ')).includes(q)),
    );
    O.forEach((x) => {
      x.d = null;
      if (f.o === 'd' && x.la != null && R.length) {
        const k = x.c + '|' + x.id;
        x.d = R.some((r) => r.k === k) ? -1 : Math.min(...R.map((r) => kmd(r.p, [x.la, x.lo])));
      }
    });
    const az = (a, b) => nom(a).localeCompare(nom(b), IDM.loc);
    return O.sort(
      f.o === 'd' && R.length ? (a, b) => (a.d == null ? 1e9 : a.d) - (b.d == null ? 1e9 : b.d) || az(a, b) : az,
    );
  },
  /* abre la ficha con la página del país arriba: el desplazamiento suave se cortaba al abrirla */
  async lugar(c, id) {
    await openCountry(c, 'explorar');
    scrollTo({ top: 0, behavior: 'instant' });
    if (byId[id]) openSheet(id);
  },
  en: (t) => (t === 'Lagos' && IDM.l !== 'es' ? 'Lakes' : IDM.t(t)),
  cuenta: (n) => n + (n === 1 ? ' lugar' : ' lugares'),
  tarjetas(donde?) {
    const g = h(
      'div',
      { class: 'r10g', role: 'group', 'aria-label': 'Viajar por tipo de lugar' },
      ...R10T.T.map(([k, t, i]) =>
        h(
          'button',
          { type: 'button', 'data-t': k, on: { click: () => R10T.abre(k) } },
          ic(i),
          h('b', null, t),
          h('small', null, '\u00a0'),
        ),
      ),
    );
    const pon = () => {
      const L = R10T.todos();
      [...g.children].forEach((b) => {
        const n = L.filter((x) => x.t.includes(b.dataset.t)).length;
        b.lastChild.textContent = n ? R10T.cuenta(n) : '\u00a0';
      });
    };
    if (R10T.J) pon();
    else R10T.lee().then(pon, () => {});
    if (donde && !ACM9.m.has('t' + donde))
      VID.alVer(
        g,
        () => {
          if (ACM9.una('t' + donde)) ACM9.despliega([...g.children]);
        },
        '0px',
      );
    return g;
  },
  entrada(donde) {
    const tit = h('h3', { class: donde === 'm' ? 'sub' : null }, 'Viajar por tipo de lugar'),
      p = h('p', { class: 'm' }, 'Elige un paisaje y mira los lugares de ese tipo en todos los países del Atlas.');
    return h(
      'section',
      { class: 'r10t r10' + donde, id: 'r10' + donde },
      donde === 'm' ? h('div', { class: 'r10h' }, tit, p) : h('div', null, h('div', { class: 'ft' }, tit), p),
      R10T.tarjetas(donde),
    );
  },
  /* acceso rápido: las mismas tarjetas dentro de una ventana */
  elige() {
    const g = R10T.tarjetas();
    const d = HAL.dia(
      'Viajar por tipo de lugar',
      h(
        'div',
        { class: 'r10t' },
        h('p', { class: 'm' }, 'Elige un paisaje y mira los lugares de ese tipo en todos los países del Atlas.'),
        g,
      ),
    );
    d.classList.add('r10d');
    ACM9.despliega([...g.children]);
  },
  async abre(k, sigue?) {
    document.querySelectorAll('dialog.r10d[open]').forEach((d) => (d as any).close());
    try {
      await Promise.all([R10T.lee(), MNO.lee().catch(() => 0), ...['JP', 'FR', 'US', 'AU'].map((c) => IDM.pais(c))]);
    } catch (e) {
      toast('No se pudo cargar. Revisa tu conexión.');
      return;
    }
    const T = R10T.T.find((x) => x[0] === k) || R10T.T[0],
      f = R10T.f;
    if (!sigue) Object.assign(f, { k: T[0], c: '', m: '', o: 'n', q: '', v: 'l', n: 30 });
    const L = R10T.todos(),
      A = L.filter((x) => x.t.includes(f.k));
    let R = R10T.refs(L);
    if (!R.length) f.o = 'n';
    const sel = (l, key, O) => {
      const s = h(
        'select',
        {
          'data-f': key,
          on: {
            change: (e) => {
              f[key] = e.target.value;
              re();
            },
          },
        },
        ...O.map(([v, t]) => h('option', { value: v }, t)),
      );
      s.value = f[key];
      return h('label', { class: 'field' }, l, s);
    };
    const C = R10T.C.filter(([c]) => A.some((x) => x.k === c));
    const q = h('input', {
      type: 'search',
      placeholder: 'Nombre, ciudad o país',
      value: f.q,
      on: {
        input: (e) => {
          f.q = e.target.value;
          re();
        },
      },
    });
    const form = h(
      'div',
      { class: 'form r10f' },
      h('label', { class: 'field' }, 'Buscar', q),
      sel('Continente', 'c', [['', 'Todos los continentes'], ...C]),
      sel('Mes', 'm', [['', 'Cualquier mes'], ...MES.map((m, i) => [String(i), m[0].toUpperCase() + m.slice(1)])]),
      sel('Ordenar por', 'o', [
        ['n', 'Nombre, de la A a la Z'],
        ['d', 'Cercanía a lo guardado'],
      ]),
    );
    const so = form.querySelector('[data-f=o]');
    if (!R.length) so.options[1].disabled = true;
    const n = h('span', { class: 'm', role: 'status' }),
      lista = h('div', { class: 'r10l' }),
      caja = h('div', { class: 'wm sm r10w' }),
      info = h('div', { class: 'r10i' }),
      mapa = h('div', { class: 'r10map' }, caja, info);
    const mas = HER.btn(
      'Mostrar más',
      () => {
        f.n += 30;
        pinta();
      },
      'ghost',
    );
    const vb = (v, t) =>
        h(
          'button',
          {
            type: 'button',
            class: 'chip',
            'data-v': v,
            'aria-pressed': f.v === v,
            on: {
              click: () => {
                f.v = v;
                pinta();
              },
            },
          },
          t,
        ),
      V = [vb('l', 'Lista'), vb('m', 'Mapa')];
    let d,
      W = null,
      O = [],
      elegido = null;
    const ir = (x) => {
      d.close();
      R10T.vuelta = { c: x.c, id: x.id };
      R10T.lugar(x.c, x.id);
    };
    const fila = (x) => {
      const ya = R10T.fav(x.c).includes(x.id),
        s = f.m === '' ? 0 : +x.e[+f.m];
      const st = h(
        'button',
        {
          type: 'button',
          class: 'r10s',
          'aria-pressed': ya,
          'aria-label': 'Guardar ' + x.n + ' en Mi viaje',
          on: {
            click: () => {
              const a = R10T.fav(x.c),
                on = a.includes(x.id);
              ponFavs(x.c, on ? a.filter((i) => i !== x.id) : [...a, x.id]);
              st.setAttribute('aria-pressed', !on);
              if (so.options[1].disabled) {
                R = R10T.refs(L);
                if (R.length) {
                  so.options[1].disabled = false;
                  const z = d.querySelector('.r10n');
                  if (z) z.remove();
                }
              }
              toast(on ? 'Quitado de Mi viaje' : 'Guardado en Mi viaje');
            },
          },
        },
        '★',
      );
      return h(
        'div',
        { class: 'r10r' },
        h(
          'button',
          { type: 'button', class: 'r10a', on: { click: () => ir(x) } },
          h('b', null, x.n),
          h(
            'small',
            null,
            BAN.e(x.c),
            h('span', { 'data-c': x.c }, byCode[x.c].name),
            x.z && x.z !== x.n && x.z !== byCode[x.c].name ? h('span', { class: 'r10z' }, x.z) : null,
          ),
          s ? h('em', { class: s >= 3 ? 'si' : null }, s >= 3 ? 'Época ideal' : 'Buena época') : null,
          x.d != null
            ? h(
                'em',
                null,
                x.d < 0
                  ? 'Ya está guardado'
                  : x.d < 1
                    ? 'A menos de 1 km de lo guardado'
                    : 'A unos ' + Math.round(x.d).toLocaleString('es-CL') + ' km de lo guardado',
              )
            : null,
        ),
        h(
          'a',
          { class: 'r10gm', href: maps(x.q), target: '_blank', rel: 'noopener', 'aria-label': 'Google Maps: ' + x.n },
          'Maps',
        ),
        st,
      );
    };
    function pinta() {
      O = R10T.filtra(A, R);
      n.textContent = R10T.cuenta(O.length);
      V.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === f.v));
      const m = f.v === 'm' && O.length > 0;
      mapa.hidden = !m;
      lista.hidden = m;
      mas.hidden = m || O.length <= f.n;
      if (!m) {
        lista.replaceChildren(
          ...(O.length
            ? O.slice(0, f.n).map(fila)
            : [h('div', { class: 'empty' }, 'Nada coincide. Quita algún filtro.')]),
        );
        return;
      }
      if (!O.includes(elegido)) elegido = null;
      info.replaceChildren(
        elegido ? fila(elegido) : h('p', { class: 'm' }, 'Toca un punto del mapa para ver qué lugar es.'),
      );
      const P = O.filter((x) => x.la != null);
      if (!W)
        W = worldMap(caja, {
          only: new Set(),
          pts: P,
          label: 'Mapa de los lugares de este tipo',
          onPt: (x) => {
            elegido = x;
            info.replaceChildren(fila(x));
          },
        });
      W.puntos(P, elegido, R10T.marco(P, f.c));
    }
    function re() {
      f.n = 30;
      pinta();
    }
    const pie = h(
      'div',
      { class: 'links' },
      T[3]
        ? HER.btn(
            'Ir al ranking de este tema',
            () => {
              d.close();
              R10K.ir(T[3]);
            },
            'ghost sm',
          )
        : null,
      HER.btn(
        'Elegir otro tipo',
        () => {
          d.close();
          R10T.elige();
        },
        'ghost sm',
      ),
    );
    d = HAL.dia(
      T[1],
      h(
        'div',
        { class: 'r10t' },
        ACM9.franja(T[3], !sigue),
        form,
        R.length ? null : h('p', { class: 'm r10n' }, 'Guarda un lugar con la estrella para ordenar por cercanía.'),
        h('div', { class: 'r10b' }, n, h('div', { class: 'chips', role: 'group', 'aria-label': 'Vista' }, ...V)),
        lista,
        mapa,
        h('div', { class: 'r10mas' }, mas),
        pie,
      ),
    );
    d.classList.add('r10d', 'r10t');
    IDM.ya(d);
    pinta();
    d.addEventListener('close', () => {
      if (S.tab === 'explorar') renderExplore();
      if (S.tab === 'mundo') renderMundo();
    });
  },
  /* encuadre del mapa cuando hay un continente elegido */
  marco(P, c) {
    if (!c || !P.length) return null;
    const Z = {
      europa: [-26, 48, 34, 72],
      asia: [25, 150, -12, 58],
      africa: [-26, 64, -38, 38],
      norteamerica: [-170, -50, 14, 72],
      centroamerica: [-93, -77, 7, 19],
      caribe: [-86, -59, 10, 28],
      sudamerica: [-82, -34, -56, 13],
      oceania: [110, 215, -50, 15],
    }[c];
    const Q = P.map((x) => [c === 'oceania' && x.lo < -100 ? x.lo + 360 : x.lo, x.la]).filter(
      ([x, y]) => !Z || (x >= Z[0] && x <= Z[1] && y >= Z[2] && y <= Z[3]),
    );
    if (!Q.length) return Z || null;
    const X = Q.map((q) => q[0]),
      Y = Q.map((q) => q[1]),
      a = Math.min(...X),
      b = Math.max(...X),
      e = Math.min(...Y),
      g = Math.max(...Y),
      px = Math.max(3, (b - a) * 0.15, (16 - (b - a)) / 2),
      py = Math.max(3, (g - e) * 0.15, (10 - (g - e)) / 2);
    return [a - px, b + px, e - py, g + py];
  },
};
