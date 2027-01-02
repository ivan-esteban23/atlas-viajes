import { CTA } from '../animaciones/contador';
import { DES } from '../animaciones/deshacer';
import { MOV } from '../animaciones/movimiento';
import { ICO } from '../datos/iconos';
import { MAN, byCode, regOf } from '../datos/paises';
import { worldMap } from '../mapas/mapa-mundo';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData, kmd, nLoad, openCountry, openPlace, ph } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { maps, mapsRoute } from '../nucleo/enlaces';
import { D, LVN, PL, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { clp, usd } from '../nucleo/moneda';
import { barra, favBtn, mini } from '../nucleo/piezas';
import { PLAN, dropCountry, favsOf, planCodes, savePlan, unfav } from '../nucleo/plan';
import { openSheet } from './ficha';
import { RK, RKT, rkDet } from './rankings';
import { BAN } from '../viaje/banderas';
import { HER } from '../viaje/herramientas';
import { HRR } from '../viaje/horario-del-dia';
import { VJ } from '../viaje/preparar';
import { RUD } from '../viaje/ruta-del-dia';
import { VIS } from '../viaje/vistas';

export function notasCampo() {
  const t = h('textarea', {
    class: 'triN',
    maxlength: '801',
    on: {
      input: (e) => {
        PLAN.notas = e.target.value.slice(0, 801);
        savePlan();
      },
      change: (e) => {
        PLAN.notas = e.target.value.trim().slice(0, 801);
        e.target.value = PLAN.notas;
        savePlan();
      },
    },
  });
  t.value = PLAN.notas || '';
  return h('label', { class: 'field', style: 'grid-column:1/-1' }, 'Notas del viaje', t);
}

/* mi viaje sin nada guardado */
export function viajeVacio(add) {
  const L = PL.filter(ph).slice(0, 3);
  return h(
    'div',
    { class: 'vv' },
    h(
      'div',
      { class: 'vp' },
      h('h3', null, 'Tu viaje empieza con una estrella'),
      h(
        'ol',
        null,
        h('li', null, 'Abre un país y guarda con la estrella los lugares que te gusten.'),
        h('li', null, 'Pon los días de cada país y el nivel de gasto.'),
        h('li', null, 'Aquí aparecen la ruta en el mapa y el costo total en pesos.'),
      ),
      add,
    ),
    h(
      'div',
      { class: 'vs' },
      h('p', null, 'Para partir, en ' + D.meta.name + ':'),
      h(
        'div',
        { class: 'cg' },
        ...L.map((p) =>
          h(
            'div',
            { class: 'vc', style: `background-image:linear-gradient(#0000 38%,#000000d9),url("${ph(p).f}")` },
            h(
              'button',
              { class: 'vo', on: { click: () => openSheet(p.id) } },
              h('b', null, p.n),
              h('small', null, p.city),
            ),
            favBtn(p),
          ),
        ),
      ),
    ),
  );
}

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarViajeVacio() {
  /* ===== mapa del país: uno solo para Explorar, Ruta y la ficha ===== */
  Object.assign(ICO, {
    c_mont:
      '<path d="M2.500 19.500 9.500 6l4 7.500 2-3.500 6 9.500z"/><path d="M7.300 10.200l2.200 1.800 1.900-1.600"/>',
    c_bosq: '<path d="M12 3l5 7h-2.500l4 6H5.500l4-6H7zM12 16v5"/>',
    c_agua: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    c_term:
      '<path d="M4 13c0 4.500 3.600 7 8 7s8-2.500 8-7M8 10c-1.500-2 1.500-3 0-5.500M12 10c-1.500-2 1.500-3 0-5.500M16 10c-1.500-2 1.500-3 0-5.500"/>',
    c_cast: '<path d="M4 20.500V8h3v2.500h3V8h4v2.500h3V8h3v12.500zM10 20.500V16a2 2 0 0 1 4 0v4.500"/>',
    c_mus: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.500"/>',
    c_museo:
      '<path d="M3.500 9.500 12 4l8.500 5.500zM5.500 9.500v8M10 9.500v8M14 9.500v8M18.500 9.500v8M3.500 20.500h17"/>',
    c_cul: '<path d="M3 5.500c5 1.300 13 1.300 18 0M5 10h14M7.500 6.500V20.500M16.500 6.500V20.500M12 6.500V10"/>',
    c_ciu:
      '<path d="M4 20.500V9h6v11.500M10 20.500V4h9.500v16.500M2.500 20.500h19M13.500 8h2.500M13.500 12h2.500M13.500 16h2.500"/>',
    c_gema: '<path d="M7 4.500h10l4 5.500-9 10.500L3 10zM3 10h18M9 10l3 10M15 10l-3 10"/>',
    c_ani:
      '<circle cx="7" cy="11" r="1.800"/><circle cx="10.200" cy="6.800" r="1.800"/><circle cx="13.800" cy="6.800" r="1.800"/><circle cx="17" cy="11" r="1.800"/><path d="M12 11.500c-3 0-4.800 3-4.800 5.200 0 2.600 2.600 2.300 4.800 2.300s4.800.3 4.800-2.300c0-2.200-1.800-5.200-4.800-5.200z"/>',
    ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    todo: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4"/>',
  });
}

/* ===== itinerario propio por días (PLAN.it[pais]=[[ids del día 1],[día 2]…], PLAN.ini=fecha de partida) ===== */
export const IT: any = {
  c: null,
  dia: -1,
  data: {},
  n: (c, d) => (PLAN.days[c] != null ? PLAN.days[c] : d.itin.length),
  crudo(c) {
    const a = PLAN.it && PLAN.it[c];
    return Array.isArray(a) ? a.map((x) => (Array.isArray(x) ? x : [])) : [];
  },
  /* solo cuentan los lugares que siguen guardados y los días que siguen en el plan */
  dias(c, d) {
    const F = new Set(favsOf(c)),
      ya = new Set(),
      a = IT.crudo(c);
    return Array.from({ length: IT.n(c, d) }, (_, i) =>
      (a[i] || []).filter((id) => F.has(id) && !ya.has(id) && d.places.some((p) => p.id === id) && ya.add(id)),
    );
  },
  sueltos(c, d) {
    const u = new Set(IT.dias(c, d).flat());
    return favsOf(c).filter((id) => !u.has(id) && d.places.some((p) => p.id === id));
  },
  propio: (c, d) => IT.dias(c, d).some((x) => x.length),
  guarda(c, a) {
    PLAN.it = PLAN.it || {};
    PLAN.it[c] = a;
    savePlan();
  },
  pon(id, j, antes?) {
    const c = IT.c,
      a = IT.dias(c, IT.data[c]).map((x) => x.filter((y) => y !== id));
    if (j >= 0 && a[j]) {
      const k = antes ? a[j].indexOf(antes) : -1;
      k < 0 ? a[j].push(id) : a[j].splice(k, 0, id);
    }
    IT.guarda(c, a);
    IT.pinta();
  },
  /* subir o bajar: dentro del día y, en el borde, al día vecino */
  mueve(id, s) {
    const c = IT.c,
      a = IT.dias(c, IT.data[c]),
      j = a.findIndex((x) => x.includes(id));
    if (j < 0) return;
    const k = a[j].indexOf(id),
      l = k + s;
    if (l >= 0 && l < a[j].length) [a[j][k], a[j][l]] = [a[j][l], a[j][k]];
    else if (a[j + s]) {
      a[j].splice(k, 1);
      s < 0 ? a[j + s].push(id) : a[j + s].unshift(id);
    } else return;
    IT.guarda(c, a);
    IT.pinta();
    const e: any = document.querySelector(`#itBox [data-id="${CSS.escape(id)}"] [data-s="${s}"]`);
    if (e) e.focus();
  },
  /* cada lugar suelto va a la parada sugerida más cercana, al día con menos lugares */
  async reparte() {
    const c = IT.c,
      d = IT.data[c],
      n = IT.n(c, d),
      a = IT.dias(c, d),
      L = IT.sueltos(c, d);
    if (!n || !L.length) return;
    try {
      await nLoad();
    } catch (e) {}
    if (IT.c !== c) return;
    const P = VJ.paradas(c, d, n),
      menos = (J) => J.reduce((m, j) => (a[j].length < a[m].length ? j : m), J[0]),
      todos = [...a.keys()];
    L.forEach((id) => {
      const p = d.places.find((x) => x.id === id);
      let J = todos;
      if (P.length && p.lat != null)
        J = P.map((s) => ({ s, km: kmd([p.lat, p.lng], [s.lat, s.lng]) })).sort((x, y) => x.km - y.km)[0].s.d;
      a[menos(J)].push(id);
    });
    IT.guarda(c, a);
    IT.pinta();
    toast('Lugares repartidos con un orden sugerido');
  },
  fecha(c, j) {
    if (!/^\d{4}-\d\d-\d\d$/.test(PLAN.ini || '')) return '';
    let k = j;
    for (const x of PLAN.order) {
      if (x === c) break;
      if (IT.data[x]) k += IT.n(x, IT.data[x]);
    }
    const [y, m, q] = PLAN.ini.split('-').map(Number),
      t = new Date(y, m - 1, q + k);
    return isNaN(t as any)
      ? ''
      : t.toLocaleDateString(IDM.loc, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/\./g, '');
  },
  km(L) {
    let s = 0;
    for (let i = 1; i < L.length; i++) s += kmd([L[i - 1].lat, L[i - 1].lng], [L[i].lat, L[i].lng]);
    return Math.round(s);
  },
  puntos(c, d, j) {
    const o = [];
    IT.dias(c, d).forEach((x, i) => {
      if (j < 0 || i === j)
        x.forEach((id, k) => {
          const p = d.places.find((y) => y.id === id);
          if (p.lat != null) o.push({ c: p.n, lat: p.lat, lng: p.lng, n: j < 0 ? i + 1 : k + 1 });
        });
    });
    return o;
  },
  mapa(c, d, j) {
    const P = IT.puntos(c, d, j);
    return P.length ? VJ.mapa(c, d, P, 400) : null;
  },
  caja() {
    return h(
      'section',
      { class: 'it', id: 'itBox' },
      h(
        'div',
        { class: 'ith' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Itinerario por días'),
          h(
            'p',
            { class: 'm' },
            'Reparte tus lugares guardados en cada día. ' +
              (matchMedia('(hover:hover) and (pointer:fine)').matches
                ? 'Arrástralos, o usa el menú y las flechas.'
                : 'Arrástralos desde los puntos de la izquierda, o usa el menú y las flechas.'),
          ),
        ),
        h(
          'label',
          { class: 'field' },
          'Primer día del viaje (opcional)',
          h('input', {
            type: 'date',
            value: PLAN.ini || null,
            on: {
              change: (e) => {
                PLAN.ini = e.target.value;
                savePlan();
                IT.pinta();
              },
            },
          }),
        ),
      ),
      h('div', { class: 'chips', id: 'itP' }),
      h('div', { class: 'itg' }, h('div', { id: 'itD' }), h('div', { class: 'itm', id: 'itM' })),
    );
  },
  abre(c) {
    IT.c = c;
    IT.dia = -1;
    IT.pinta();
    $('itBox').scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'start' });
  },
  inicia(codes, ds) {
    IT.data = Object.fromEntries(codes.map((c, i) => [c, ds[i]]));
    if (!codes.includes(IT.c)) {
      IT.c = codes.find((c) => favsOf(c).length) || codes[0];
      IT.dia = -1;
    }
    IT.pinta();
  },
  fila(p, d, j, k, n) {
    const f = p.photo && d.photos[p.photo],
      c = IT.c,
      sel = h(
        'select',
        { 'aria-label': 'Día de ' + p.n, on: { change: (e) => IT.pon(p.id, +e.target.value) } },
        h('option', { value: -1 }, 'Sin día'),
        ...Array.from({ length: n }, (_, i) => h('option', { value: i }, 'Día ' + (i + 1))),
      );
    sel.value = j;
    const r = h(
      'div',
      {
        class: 'itr',
        draggable: 'true',
        'data-id': p.id,
        on: {
          dragstart: (e) => {
            IT.arr = p.id;
            e.dataTransfer.setData('text/plain', p.id);
            e.dataTransfer.effectAllowed = 'move';
            r.classList.add('va');
          },
          dragend: () => {
            IT.arr = null;
            r.classList.remove('va');
            document.querySelectorAll('#itBox .cae').forEach((x) => x.classList.remove('cae'));
          },
        },
      },
      j >= 0 ? h('span', { class: 'itn', 'aria-hidden': 'true' }, String(k + 1)) : null,
      h('button', {
        class: 'fo',
        'aria-label': 'Abrir ' + p.n,
        style: f && f.f ? `background-image:url("${f.f}")` : null,
        on: { click: () => openPlace(c, p.id) },
      }),
      h(
        'div',
        { class: 'itx' },
        h('b', null, p.n),
        h(
          'span',
          null,
          h('span', null, p.city),
          p.approx ? h('span', null, ' · ubicación aproximada') : null,
          p.unc && p.unc.length ? h('span', null, ' · ') : null,
          p.unc && p.unc.length ? h('span', null, 'Sin confirmar') : null,
        ),
      ),
      h(
        'div',
        { class: 'ita' },
        sel,
        j >= 0
          ? h('button', { 'data-s': -1, 'aria-label': 'Subir ' + p.n, on: { click: () => IT.mueve(p.id, -1) } }, '↑')
          : null,
        j >= 0
          ? h('button', { 'data-s': 1, 'aria-label': 'Bajar ' + p.n, on: { click: () => IT.mueve(p.id, 1) } }, '↓')
          : null,
      ),
    );
    return r;
  },
  zona(e, j) {
    e.addEventListener('dragover', (x) => {
      if (!IT.arr) return;
      x.preventDefault();
      e.classList.add('cae');
    });
    e.addEventListener('dragleave', (x) => {
      if (!e.contains(x.relatedTarget)) e.classList.remove('cae');
    });
    e.addEventListener('drop', (x) => {
      if (!IT.arr) return;
      x.preventDefault();
      const r = x.target.closest('.itr'),
        id = IT.arr;
      IT.arr = null;
      if (r && r.dataset.id === id) {
        e.classList.remove('cae');
        return;
      }
      IT.pon(id, j, r && r.dataset.id);
    });
    return e;
  },
  pinta() {
    const D_ = $('itD'),
      c = IT.c,
      d = IT.data[c];
    if (!D_ || !d) return;
    const n = IT.n(c, d),
      A = IT.dias(c, d),
      U = IT.sueltos(c, d),
      de = (id) => d.places.find((p) => p.id === id);
    if (IT.dia >= n) IT.dia = -1;
    $('itP').replaceChildren(
      ...Object.keys(IT.data).map((x) =>
        h(
          'button',
          {
            class: 'chip',
            'aria-pressed': x === c,
            on: {
              click: () => {
                IT.c = x;
                IT.dia = -1;
                IT.pinta();
              },
            },
          },
          BAN.n(x),
        ),
      ),
    );
    const sin = IT.zona(
      h(
        'div',
        { class: 'itd its' },
        h(
          'div',
          { class: 'itt' },
          h('h4', null, 'Sin día'),
          h('span', null, U.length ? String(U.length) : ''),
          U.length && n
            ? h('button', { class: 'btn sm', on: { click: IT.reparte } }, 'Repartir con un orden sugerido')
            : null,
        ),
        ...U.map((id) => IT.fila(de(id), d, -1, 0, n)),
        U.length
          ? null
          : h(
              'p',
              { class: 'm' },
              favsOf(c).length
                ? 'Todos tus lugares tienen día.'
                : 'Aún no guardas lugares de ' + byCode[c].name + '. Márcalos con ★ en Explorar.',
            ),
      ),
      -1,
    );
    D_.replaceChildren(
      ...(U.length || !favsOf(c).length ? [sin] : []),
      ...A.map((x, j) => {
        const L = x.map(de),
          G = L.filter((p) => p.lat != null),
          km = IT.km(G),
          s = d.itin[j],
          f = IT.fecha(c, j);
        return IT.zona(
          h(
            'div',
            { class: 'itd' + (IT.dia === j ? ' on' : '') },
            h(
              'div',
              { class: 'itt' },
              h('h4', null, 'Día ' + (j + 1)),
              h('span', null, f),
              L.length
                ? h(
                    'button',
                    {
                      class: 'itv',
                      'aria-pressed': IT.dia === j,
                      on: {
                        click: () => {
                          IT.dia = IT.dia === j ? -1 : j;
                          IT.pinta();
                          if (IT.dia === j && innerWidth < 900)
                            $('itM').scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'start' });
                        },
                      },
                    },
                    'Ver en el mapa',
                  )
                : null,
            ),
            ...L.map((p, k) => IT.fila(p, d, j, k, n)),
            L.length
              ? null
              : h(
                  'p',
                  { class: 'm' },
                  s
                    ? 'Idea: ' +
                        (IDM.x(s.t)
                          ? IDM.t(s.c) + '. ' + IDM.x(s.t)
                          : s.c + '. ' + (s.t.length > 110 ? s.t.slice(0, 110).replace(/\s+\S*$/, '') + '…' : s.t))
                    : 'Día libre.',
                ),
            L.length
              ? h(
                  'div',
                  { class: 'itk' },
                  G.length > 1
                    ? h(
                        'span',
                        { class: km > 150 ? 'lej' : null },
                        (km < 1 ? 'Menos de 1' : 'Unos ' + km) +
                          ' km en línea recta' +
                          (km > 150 ? ': están lejos para un solo día' : ''),
                      )
                    : h('span'),
                  h(
                    'button',
                    { class: 'lnk', type: 'button', on: { click: () => RUD.dia(c, d, j, RUD.fecha(c, j)) } },
                    'Ruta del día',
                  ),
                  h(
                    'button',
                    { class: 'lnk', type: 'button', on: { click: () => HRR.abre(c, d, j, RUD.fecha(c, j)) } },
                    'Poner horas',
                  ),
                )
              : null,
          ),
          j,
        );
      }),
      U.length || !favsOf(c).length || !n ? '' : h('div', { class: 'links' }, IT.vaciar(c, d)),
    );
    const m = IT.mapa(c, d, IT.dia),
      P = IT.puntos(c, d, IT.dia);
    $('itM').replaceChildren(
      ...(m
        ? [
            m,
            h(
              'p',
              { class: 'm' },
              IT.dia < 0
                ? 'Los números son los días. Elige «Ver en el mapa» en un día para acercarte.'
                : 'Día ' + (IT.dia + 1) + ': ' + P.map((p) => p.n + ' ' + p.c).join(' · '),
            ),
            IT.dia < 0
              ? null
              : h(
                  'button',
                  {
                    class: 'btn ghost sm',
                    on: {
                      click: () => {
                        IT.dia = -1;
                        IT.pinta();
                      },
                    },
                  },
                  'Ver todos los días',
                ),
          ].filter(Boolean)
        : [h('div', { class: 'itv0' }, 'Cuando pongas lugares en un día, aquí verás el recorrido.')]),
    );
    if (IT.vis !== c && !MOV.quieto())
      D_.querySelectorAll('.itd').forEach((z) => {
        z.classList.add('entra');
        [...z.querySelectorAll('.itr,.iac')].forEach((e, k) => (e.style.animationDelay = Math.min(k, 8) * 40 + 'ms'));
      });
    IT.vis = c;
  },
  vaciar(c, d) {
    let ask = 0;
    return h(
      'button',
      {
        class: 'btn ghost sm',
        on: {
          click: (e) => {
            if (!ask) {
              ask = 1;
              e.target.textContent = '¿Seguro? Vaciar días';
              setTimeout(() => {
                ask = 0;
                e.target.textContent = 'Empezar de nuevo';
              }, 3000);
              return;
            }
            IT.guarda(c, []);
            IT.dia = -1;
            IT.pinta();
          },
        },
      },
      'Empezar de nuevo',
    );
  },
};

export let favTok = 0,
  planWm = null;

export function renderFavRk() {
  if (RK.f.length) IDM.rk();
  $('favRk').replaceChildren(
    ...(RK.f.length
      ? [
          h('h3', { class: 'sub' }, 'De los rankings'),
          h(
            'div',
            { class: 'grid' },
            ...RK.f.map((f) =>
              h(
                'div',
                { class: 'card' },
                h('div', { class: 'mut' }, RKT.find((x) => x[0] === f.t)[1]),
                h('h3', null, f.n),
                h(
                  'div',
                  { class: 'links' },
                  f.det ? h('button', { on: { click: () => rkDet(f.t, f.id) } }, 'Ver detalle') : null,
                  h('a', { href: maps(f.q || f.n), target: '_blank', rel: 'noopener' }, 'Google Maps'),
                  h(
                    'button',
                    {
                      on: {
                        click: () => {
                          const ft = DES.foto(null);
                          RK.f = RK.f.filter((x) => x !== f);
                          store.set('rk-favs', RK.f);
                          renderFav();
                          DES.ofrece('Quitado de Mi viaje', ft);
                        },
                      },
                    },
                    'Quitar',
                  ),
                ),
              ),
            ),
          ),
        ]
      : []),
  );
}

export let renderFav = async function () {
  if ($('vjBox')) {
    VJ.estado();
    if (!VJ.claude && !$('vjGo').disabled) VJ.estadoOff();
  }
  const tok = ++favTok,
    codes = planCodes();
  savePlan();
  renderFavRk();
  const out = $('favOut');
  const addSel = () => {
    const s = h(
      'select',
      {
        class: 'pillsel',
        'aria-label': 'Agregar un país al plan',
        style: 'max-width:none;width:100%',
        on: {
          change: (e) => {
            const c = e.target.value;
            if (!c) return;
            if (!PLAN.order.includes(c)) PLAN.order.push(c);
            savePlan();
            renderFav();
          },
        },
      },
      h('option', { value: '' }, '+ Agregar un país al plan…'),
    );
    const gs = {};
    MAN.filter((m) => !PLAN.order.includes(m.code)).forEach((m) => (gs[regOf(m)] = gs[regOf(m)] || []).push(m));
    Object.entries(gs).forEach(([r, a]) =>
      s.append(h('optgroup', { label: r }, ...(a as any).map((m) => h('option', { value: m.code }, m.name)))),
    );
    return s;
  };
  if (!codes.length) {
    out.classList.remove('plan');
    out.replaceChildren(h('div', { class: 'box', style: 'margin:0 0 14px' }, notasCampo()), viajeVacio(addSel()));
    return;
  }
  out.replaceChildren(h('div', { class: 'empty' }, 'Cargando tu plan…'));
  let ds;
  try {
    ds = await Promise.all(codes.map(getData));
  } catch (e) {
    if (tok === favTok)
      out.replaceChildren(
        h('div', { class: 'empty' }, 'No se pudo cargar algún país. Revisa tu conexión y vuelve a abrir Mi viaje.'),
      );
    return;
  }
  if (tok !== favTok || S.tab !== 'viaje') return;
  const tot = h('div', { class: 'big' }),
    sub = h('div', { class: 'm' }),
    tab = h('table'),
    apl = h('div'),
    costs = [];
  const dys = (c, d) => (PLAN.days[c] != null ? PLAN.days[c] : d.itin.length);
  function calc() {
    const p = Math.max(1, PLAN.pers);
    let sum = 0,
      dd = 0;
    const rows = [];
    codes.forEach((c, i) => {
      const d = ds[i],
        n = dys(c, d),
        per = d.dia[S.lv] + (p === 1 ? d.solo[S.lv] : 0),
        v = per * n * p;
      sum += v;
      dd += n;
      rows.push([
        byCode[c].name +
          ' · ' +
          n +
          (n === 1 ? ' día' : ' días') +
          ' × ' +
          usd(per) +
          (p > 1 ? ' × ' + p + ' pers.' : ''),
        v,
      ]);
      if (costs[i])
        costs[i].textContent =
          '≈ ' +
          clp(per * n * p) +
          ' en ' +
          n +
          (n === 1 ? ' día' : ' días') +
          ' (' +
          usd(per) +
          ' por persona al día, nivel ' +
          LVN[S.lv] +
          ')';
    });
    const fl = PLAN.fly * p;
    if (fl) rows.push(['Vuelos y traslados entre países', fl]);
    const s2 = sum + fl,
      im = (s2 * PLAN.imp) / 100;
    rows.push(['Imprevistos ' + PLAN.imp + '%', im]);
    const t = s2 + im;
    CTA('viaje', tot, t);
    sub.textContent =
      usd(t) +
      ' · ' +
      dd +
      ' días en ' +
      codes.length +
      (codes.length === 1 ? ' país' : ' países') +
      ' · ' +
      p +
      (p === 1 ? ' persona' : ' personas') +
      ' · nivel ' +
      LVN[S.lv];
    apl.replaceChildren(barra(rows));
    tab.replaceChildren(...rows.map((r) => h('tr', null, h('td', null, r[0]), h('td', null, clp(r[1])))));
  }
  const fld = (l, v, fn, ex?) =>
    h(
      'label',
      { class: 'field' },
      l,
      h(
        'input',
        Object.assign(
          {
            type: 'number',
            min: '0',
            step: 'any',
            inputmode: 'decimal',
            value: v,
            on: {
              input: (e) => {
                fn(+e.target.value || 0);
                savePlan();
                calc();
              },
            },
          },
          ex || {},
        ),
      ),
    );
  const sum = h(
    'div',
    { class: 'box sum' },
    h('div', { class: 'm' }, 'Total estimado de tu viaje'),
    tot,
    sub,
    apl,
    h(
      'div',
      { class: 'form' },
      fld('Personas', PLAN.pers, (v) => (PLAN.pers = Math.max(1, Math.round(v)))),
      fld('Vuelos y traslados entre países, por persona (US$)', PLAN.fly, (v) => (PLAN.fly = v)),
      fld('Imprevistos %', PLAN.imp, (v) => (PLAN.imp = v)),
      notasCampo(),
    ),
    h(
      'div',
      { class: 'links' },
      HER.btn('Ver traslados entre ciudades', () => VIS.ver('traslados'), 'ghost sm'),
    ),
    tab,
    h(
      'div',
      { class: 'cred' },
      'Cada país suma el gasto diario por persona de su nivel (Low, Mid o Luxury, el que elegiste arriba) por los días que pongas. No incluye los vuelos desde Chile salvo que los sumes en el campo de vuelos. Tipo de cambio de Costos.',
    ),
  );
  const wm = h('div', { class: 'wm sm', id: 'planWm' });
  const list = codes.map((c, i) => {
    const d = ds[i],
      ids = favsOf(c),
      pls = ids.map((id) => d.places.find((p) => p.id === id)).filter(Boolean),
      cc = h('div', { class: 'm' });
    costs[i] = cc;
    let ask = false;
    const rm = h(
      'button',
      {
        'aria-label': 'Quitar país del plan',
        title: 'Quitar país del plan',
        on: {
          click: (e) => {
            if (!ask) {
              ask = true;
              e.target.textContent = '¿Seguro?';
              setTimeout(() => {
                ask = false;
                e.target.textContent = '✕';
              }, 3000);
              return;
            }
            dropCountry(c);
            renderFav();
          },
        },
      },
      '✕',
    );
    const mv = (dir) => {
      const a = PLAN.order,
        j = a.indexOf(c),
        k = j + dir;
      if (k < 0 || k >= a.length) return;
      [a[j], a[k]] = [a[k], a[j]];
      savePlan();
      renderFav();
    };
    const routes = pls.length ? mapsRoute(pls) : [];
    return h(
      'div',
      { class: 'box pc' },
      mini(c, h('div', { class: 'pfo' }, h('div', { class: 'pn' }, String(i + 1)))),
      h(
        'div',
        { class: 'pin' },
        h(
          'div',
          { class: 'pch' },
          h(
            'div',
            null,
            h('h3', null, byCode[c].name),
            h(
              'div',
              { class: 'm' },
              pls.length
                ? pls.length + (pls.length === 1 ? ' lugar guardado' : ' lugares guardados')
                : 'sin lugares guardados',
            ),
          ),
          h(
            'div',
            { class: 'pctl' },
            h('button', { 'aria-label': 'Subir', title: 'Subir', on: { click: () => mv(-1) } }, '▲'),
            h('button', { 'aria-label': 'Bajar', title: 'Bajar', on: { click: () => mv(1) } }, '▼'),
            rm,
          ),
        ),
        h(
          'div',
          { class: 'pdays' },
          fld('Días en este país', dys(c, d), (v) => {
            PLAN.days[c] = Math.max(0, Math.min(120, Math.round(v)));
            setTimeout(IT.pinta);
          }),
          h('div', { class: 'm', style: 'flex:1;min-width:180px' }, 'Sugeridos: ' + d.itin.length + ' días. '),
        ),
        cc,
        ...pls.map((p) =>
          h(
            'div',
            { class: 'prow' },
            ((f) =>
              h('button', {
                class: 'fo',
                'aria-label': 'Abrir ' + p.n,
                style: f && f.f ? `background-image:url("${f.f}")` : null,
                on: { click: () => openPlace(c, p.id) },
              }))(p.photo && d.photos[p.photo]),
            h(
              'button',
              { class: 'nmb', on: { click: () => openPlace(c, p.id) } },
              h('b', null, p.n),
              h('span', null, p.city + ' · ' + p.cat + (p.approx ? ' · ubicación aproximada' : '')),
            ),
            h('a', { href: maps(p.q), target: '_blank', rel: 'noopener' }, 'Maps'),
            h(
              'button',
              {
                class: 'q',
                'aria-label': 'Quitar ' + p.n,
                on: {
                  click: () => {
                    unfav(c, p.id);
                    renderFav();
                  },
                },
              },
              'Quitar',
            ),
          ),
        ),
        pls.length ? null : h('div', { class: 'm', style: 'padding:8px 0' }, 'Marca lugares con ★ en Explorar.'),
        h(
          'div',
          { class: 'links' },
          ...routes.map((u, k) =>
            h(
              'a',
              { class: 'btn ghost sm', href: u, target: '_blank', rel: 'noopener' },
              routes.length > 1
                ? 'Ruta en Google Maps, parte ' + (k + 1)
                : pls.length === 1
                  ? 'Ver en Google Maps'
                  : 'Ruta de ' + byCode[c].name + ' en Google Maps',
            ),
          ),
          h('button', { class: 'btn ghost sm', on: { click: () => openCountry(c, 'explorar') } }, 'Elegir más lugares'),
          pls.length
            ? h('button', { class: 'btn ghost sm', on: { click: () => IT.abre(c) } }, 'Organizar por días')
            : null,
        ),
      ),
    );
  });
  out.replaceChildren(
    sum,
    wm,
    h('div', { style: 'margin:14px 0' }, addSel()),
    h('div', { class: 'plan' }, ...list),
    IT.caja(),
    h(
      'p',
      { class: 'cred' },
      'Algunas ubicaciones son aproximadas; verifica el punto exacto en Google Maps antes de ir.',
    ),
  );
  out.classList.add('plan');
  calc();
  IT.inicia(codes, ds);
  planWm = worldMap(wm, { only: new Set(codes), route: codes, num: true, label: 'Mapa con la ruta de tu viaje' });
};

export const ponerRenderFav = (v) => (renderFav = v);
