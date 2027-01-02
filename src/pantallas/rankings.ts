import { store } from '../nucleo/almacen';
import { regCol } from '../nucleo/apariencia';
import { toast } from '../nucleo/aviso';
import { $, h } from '../nucleo/dom';
import { LVN, S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MC, MCH } from '../nucleo/meses';
import { MON, clpK } from '../nucleo/moneda';
import { navega } from '../nucleo/navegacion';
import { norm } from '../nucleo/texto';
import { closeSheet } from './ficha';

/* rankings y Antártida: un archivo K-<tema>.json por tema, con su contenido ya armado */
export const RKT = [
  ['ciudades', 'Ciudades'],
  ['islas', 'Islas'],
  ['playas', 'Playas'],
  ['montanas', 'Montañas y treks'],
  ['desiertos', 'Desiertos'],
  ['castillos', 'Castillos, gótico y museos'],
  ['termas', 'Termas'],
  ['musica', 'Música'],
  ['antartida', 'Antártida'],
];

export const RKN = {
  ranking: 'Top 30',
  mas: 'También valen la pena',
  castillos: 'Top 30',
  termas: 'Top 30',
  rank: 'Top 30',
  criterio: 'Criterio',
  crit: 'Criterio',
  estaciones: 'Estaciones',
  presupuesto: 'Presupuesto',
  paises: 'Por país',
  pais: 'Por país',
  antes: 'Requisitos',
  guias: 'Guías',
  gotico: 'Gótico medieval',
  museos: 'Museos',
  reglas: 'Reglas y salud',
  film: 'Películas',
  tips: 'Consejos',
  fuentes: 'Fuentes',
  lugares: 'Lugares',
  llegar: 'Cómo llegar',
  temporadas: 'Temporadas',
  operadores: 'Operadores',
  itinerarios: 'Itinerarios',
  llevar: 'Qué llevar',
  salud: 'Salud',
  requisitos: 'Requisitos',
};

export const RK = {
  t: store.get('rk-t', 'islas'),
  s: null,
  d: {},
  r: '',
  e: '',
  q: '',
  m: '',
  g: false,
  f: store.get('rk-favs', []),
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarRK() {
  if (!RKT.some((x) => x[0] === RK.t)) RK.t = 'islas';
}

export const rkHas = (t, id) => RK.f.some((x) => x.t === t && x.id === id);

export async function rkLoad(t) {
  const en = IDM.rk();
  if (!RK.d[t]) {
    const r = await fetch('data/K-' + t + '.json');
    if (!r.ok) throw 0;
    RK.d[t] = await r.json();
  }
  await en;
  return RK.d[t];
}

/* el nombre en español de una tarjeta: identifica lo guardado aunque en pantalla se lea en inglés */
export const rkNom = (c) => (c._n != null ? c._n : (c.querySelector('h3') || {}).textContent || '');

/* en el teléfono las tablas muestran el título de cada columna desde data-l */
export function rkRotulos(x) {
  if (IDM.l === 'es') return;
  x.querySelectorAll('td[data-l]').forEach((c) => (c.dataset.l = IDM.rt(MC(c.dataset.l))));
  /* la etiqueta para lectores de pantalla usa el nombre traducido de la tarjeta */
  x.querySelectorAll('.card a[aria-label^="Ver "]').forEach((a) => {
    const t = a.closest('.card').querySelector('h3');
    if (t)
      a.setAttribute(
        'aria-label',
        'See ' + [...t.childNodes].map((n) => IDM.rt(n.textContent)).join(' ') + ' on Google Maps',
      );
  });
  x.querySelectorAll('td a[aria-label^="Ver "]').forEach((a) => {
    const c = a.closest('tr').cells[0];
    a.setAttribute(
      'aria-label',
      'See ' + IDM.rt(a.textContent) + (c && !c.contains(a) ? ', ' + IDM.rt(c.textContent) : '') + ' on Google Maps',
    );
  });
}

export async function rkOpen(t?) {
  if (t && t !== RK.t) {
    RK.t = t;
    RK.s = null;
    RK.r = RK.e = RK.q = RK.m = '';
    RK.g = false;
    store.set('rk-t', t);
    regCol();
    navega();
  }
  const want = RK.t;
  $('rkT').replaceChildren(
    ...RKT.map(([k, l]) =>
      h('button', { class: 'chip', 'aria-pressed': String(k === RK.t), on: { click: () => rkOpen(k) } }, l),
    ),
  );
  if (!RK.d[want]) {
    $('rkS').replaceChildren();
    $('rkF').replaceChildren();
    $('rkOut').replaceChildren(h('div', { class: 'empty' }, 'Cargando…'));
  }
  let d;
  try {
    d = await rkLoad(want);
  } catch (e) {
    if (RK.t === want)
      $('rkOut').replaceChildren(
        h('div', { class: 'empty' }, 'No se pudo cargar esta parte. Revisa tu conexión y toca el tema otra vez.'),
      );
    return;
  }
  if (RK.t !== want) return;
  if (!RK.s || !d.secs.some((x) => x[0] === RK.s)) RK.s = d.secs[0][0];
  $('rkS').replaceChildren(
    ...d.secs.map(([k]) =>
      h(
        'button',
        {
          class: 'chip',
          'aria-pressed': String(k === RK.s),
          on: {
            click: () => {
              RK.s = k;
              RK.r = RK.e = RK.q = RK.m = '';
              RK.g = false;
              rkOpen();
            },
          },
        },
        (d.nom && d.nom[k]) || RKN[k] || k,
      ),
    ),
  );
  rkRender(d);
}

export function rkFav(b, t, id, n, q, det) {
  const p = () => {
    const on = rkHas(t, id);
    b.textContent = on ? '★ Guardado' : '☆ Guardar';
    b.setAttribute('aria-pressed', String(on));
    if (IDM.l === 'es') b.setAttribute('aria-label', (on ? 'Quitar ' : 'Guardar ') + n);
    else b.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + IDM.rt(MC(n)));
  };
  p();
  b.addEventListener('click', () => {
    RK.f = rkHas(t, id) ? RK.f.filter((x) => !(x.t === t && x.id === id)) : [...RK.f, { t, id, n, q, det }];
    store.set('rk-favs', RK.f);
    p();
  });
  return b;
}

export const RKF = {},
  rkPack = (u) =>
    RKF[u] ||
    (RKF[u] = fetch(u)
      .then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .catch(() => {
        delete RKF[u];
        return {};
      }));

export let rkPhoto = function (d, id, n) {
  const f = d.photos[id];
  if (!f) return null;
  const m = h('img', { alt: IDM.rt(n), decoding: 'async', style: 'opacity:0;transition:opacity .4s' }),
    b = h('div', { class: 'ph' }, m);
  rkPack(f.f).then((x) => {
    if (x[id]) {
      m.src = x[id];
      m.style.opacity = 1;
    } else m.remove();
  });
  return b;
};

export let rkRender = function (d) {
  const t = RK.t,
    sec = d.secs.find((x) => x[0] === RK.s),
    out = $('rkOut'),
    box = h('div');
  box.innerHTML = MCH(sec[2]);
  rkRotulos(box);
  const first = sec === d.secs[0];
  /* qué quiere decir cada color de las estaciones: en el teléfono no se ve la ayuda del mouse */
  const dg = box.querySelector('.dots'),
    gr = dg && dg.closest('.grid');
  if (gr) {
    const hay = (k) => box.querySelector('.dot.s' + k);
    gr.before(
      h(
        'div',
        { class: 'rkl' },
        h('b', null, 'Mejor época por estación'),
        ...[
          [3, 'La mejor'],
          [2, 'Buena'],
          [1, 'Con reservas'],
          [0, 'Evitar'],
        ]
          .filter(([k]) => hay(k))
          .map(([k, l]) => h('span', { class: 'dot s' + k }, l)),
      ),
    );
  }
  box.querySelectorAll('.card').forEach((c) => {
    const g = [...c.children].filter((x) => x.matches('.tag'));
    if (g.length) {
      const w = h('div', { class: 'tg' });
      g[0].before(w);
      w.append(...g);
    }
  });
  box.querySelectorAll('.grid>.card').forEach((c) => {
    const nm = rkNom(c),
      id = c.dataset.id || nm,
      mp = c.querySelector('a[href*="google.com/maps"]');
    c._n = nm;
    if (first && mp) {
      let q = '';
      try {
        q = new URL(mp.href).searchParams.get('query') || '';
      } catch (e) {}
      const l = c.querySelector('.links') || c.appendChild(h('div', { class: 'links' }));
      l.append(rkFav(h('button'), t, id, nm, q, !!d.det[id]));
    }
    const b = c.querySelector('[data-det]');
    if (b) b.addEventListener('click', () => rkDet(t, id));
    const p = rkPhoto(d, d.photos[id] ? id : nm, nm);
    if (p) {
      c.prepend(p);
      c.classList.add('hp');
      if (first && c.querySelector('.num')) c.parentNode.classList.add('podio');
      if (b) {
        p.style.cursor = 'pointer';
        p.addEventListener('click', () => rkDet(t, id));
      }
    }
  });
  const items = [...box.querySelectorAll('.grid>.card')].concat(
    [...box.querySelectorAll('table tr')].filter((r) => r.querySelector('td')),
  );
  const regs = [...new Set(items.map((x) => x.dataset.r).filter(Boolean))].sort(),
    est = items.some((x) => x.dataset.e),
    mes = items.some((x) => x.dataset.m),
    long = items.length > 8;
  const sel = (l, k, o) =>
    h(
      'label',
      { class: 'field' },
      l,
      (() => {
        const s = h(
          'select',
          {
            on: {
              change: (e) => {
                RK[k] = e.target.value;
                ap();
              },
            },
          },
          ...o.map(([v, n]) => h('option', { value: v }, n)),
        );
        s.value = RK[k];
        return s;
      })(),
    );
  const n = h('div', { class: 'count', 'aria-live': 'polite' }),
    M = ['nov', 'dic', 'ene', 'feb', 'mar'];
  items.forEach((x) => {
    let en = '';
    if (IDM.l !== 'es') {
      const w = document.createTreeWalker(x, 4);
      let n;
      while ((n = w.nextNode())) if (/\S/.test(n.nodeValue)) en += ' ' + IDM.rt(n.nodeValue);
    }
    x._t = norm(x.textContent + ' ' + IDM.nbs(x.textContent) + en);
  });
  function ap() {
    let c = 0;
    const q = norm(RK.q.trim()),
      ei = { P: 0, V: 1, O: 2, I: 3 }[RK.e];
    items.forEach((x) => {
      let ok =
        (!q || x._t.includes(q)) &&
        (!RK.r || x.dataset.r === RK.r) &&
        (!RK.e || +(x.dataset.e || '0000')[ei] >= 2) &&
        (!RK.g || rkHas(t, x.dataset.id || rkNom(x)));
      if (ok && RK.m) {
        const m = x.dataset.m || '';
        if (m !== 'todo el año') {
          const [a, b] = m.split('–'),
            i = M.indexOf(RK.m);
          ok = M.indexOf(a) <= i && i <= M.indexOf(b || a);
        }
      }
      x.style.display = ok ? '' : 'none';
      if (ok) c++;
    });
    n.textContent = c === items.length ? '' : c + ' de ' + items.length;
    n.style.display = n.textContent ? '' : 'none';
    em.style.display = c ? 'none' : '';
  }
  const em = h('div', { class: 'empty', style: 'display:none' }, 'Nada coincide. Quita algún filtro.');
  const fl = [];
  if (long)
    fl.push(
      h(
        'label',
        { class: 'field' },
        'Buscar',
        h('input', {
          type: 'search',
          placeholder: 'Nombre, ciudad o país',
          value: RK.q,
          on: {
            input: (e) => {
              RK.q = e.target.value;
              ap();
            },
          },
        }),
      ),
    );
  if (regs.length > 1) fl.push(sel('Región', 'r', [['', 'Todas'], ...regs.map((r) => [r, r])]));
  if (est)
    fl.push(
      sel('Buena época en', 'e', [
        ['', 'Cualquier estación'],
        ['P', 'Primavera (sep–nov)'],
        ['V', 'Verano (dic–feb)'],
        ['O', 'Otoño (mar–may)'],
        ['I', 'Invierno (jun–ago)'],
      ]),
    );
  if (mes) fl.push(sel('Mes', 'm', [['', 'Cualquier mes'], ...M.map((m) => [m, m])]));
  $('rkF').replaceChildren(
    ...(fl.length ? [h('div', { class: 'form' }, ...fl)] : []),
    ...(first && t !== 'antartida'
      ? [
          h(
            'button',
            {
              class: 'chip',
              'aria-pressed': 'false',
              on: {
                click: (e) => {
                  RK.g = !RK.g;
                  e.target.setAttribute('aria-pressed', String(RK.g));
                  ap();
                },
              },
            },
            '★ Solo guardados',
          ),
        ]
      : []),
    n,
  );
  out.replaceChildren(
    h('h3', { class: 'sub' }, sec[1]),
    ...(RK.s === 'presupuesto' ? [t === 'antartida' ? rkCalcA() : rkCalc(d)] : []),
    box,
    em,
  );
  const cr = [...box.querySelectorAll('.grid>.card')]
    .map((c) => {
      const n = (c.querySelector('h3') || {}).textContent || '';
      return [n, d.photos[c.dataset.id] || d.photos[n]];
    })
    .filter((x) => x[1]);
  if (cr.length) {
    out.append(
      h(
        'details',
        { class: 'cred' },
        h('summary', null, 'Créditos de las fotos (' + cr.length + ')'),
        ...cr.map(([k, f]) =>
          h(
            'div',
            null,
            IDM.rt(k) + ': ' + (f.a === 'Autor desconocido' ? IDM.t(f.a) : f.a) + ' · ' + rkLic(f.l) + ' · ',
            h('a', { href: f.p, target: '_blank', rel: 'noopener' }, 'Wikimedia Commons'),
          ),
        ),
      ),
    );
  }
  ap();
};

export let rkDet = async function (t, id) {
  let d;
  try {
    d = await rkLoad(t);
  } catch (e) {
    toast('No se pudo cargar. Revisa tu conexión.');
    return;
  }
  const x = h('div', { class: 'rk' });
  x.innerHTML = MCH(d.det[id]);
  rkRotulos(x);
  const T = (x.querySelector('h3') || {}).textContent || '',
    nm = ((B) => (B ? B[1].replace(/^\d+\. |^Fuera: /, '') : T))(d.bud.find((b) => b[0] === id)),
    f = d.photos[id],
    sh = $('sheet'),
    mp = x.querySelector('a[href*="google.com/maps"]');
  const t0 = x.querySelector('h3');
  if (t0) {
    t0.classList.add('dt');
    const m = t0.querySelector('.mut');
    if (m && /^· /.test(m.textContent)) m.textContent = m.textContent.slice(2);
  }
  x.querySelectorAll('.card').forEach((c) => {
    const g = [...c.children].filter((y) => y.matches('.tag'));
    if (g.length > 1) {
      const w = h('div', { class: 'tg' });
      g[0].before(w);
      w.append(...g);
    }
  });
  let q = nm;
  try {
    q = new URL(mp.href).searchParams.get('query') || nm;
  } catch (e) {}
  sh.classList.remove('fx');
  sh.replaceChildren(
    h('button', { class: 'x', 'aria-label': 'Cerrar', on: { click: closeSheet } }, '×'),
    ...(f ? [rkPhoto(d, id, nm)] : []),
    h(
      'div',
      { class: 'in' },
      h('div', { class: 'eyebrow' }, 'Ranking · ' + RKT.find((a) => a[0] === t)[1]),
      f
        ? h(
            'div',
            { class: 'cred' },
            'Foto: ' + f.a.replace(/\s+/g, ' ') + ' · ' + rkLic(f.l) + ' · ',
            h('a', { href: f.p, target: '_blank', rel: 'noopener' }, 'Wikimedia Commons'),
          )
        : null,
      h(
        'div',
        { class: 'links' },
        ((b) => {
          b.className = 'btn ghost sm';
          return b;
        })(rkFav(h('button'), t, id, nm, q, true)),
      ),
      x,
    ),
  );
  $('shade').classList.add('on');
  sh.classList.add('on');
  sh.scrollTop = 0;
  document.body.style.overflow = 'hidden';
};

export const rkLic = (l) => (IDM.l !== 'es' && l === 'Dominio público' ? 'Public domain' : l);

export function rkNum(l, v, ex) {
  return h(
    'label',
    { class: 'field' },
    l,
    h('input', {
      type: 'number',
      min: '0',
      step: 'any',
      inputmode: 'decimal',
      value: v,
      on: { input: (e) => ex(+e.target.value || 0) },
    }),
  );
}

export let rkCalc = function (d) {
  const s = { i: d.bud[0][0], nv: S.lv, p: 1, n: 7, v: IDM.l === 'es' && !d.r10 ? '1' : '' },
    T = h('div', { class: 'big' }),
    D2 = h('div', { class: 'mut' });
  const sel = (l, k, o) =>
    h(
      'label',
      { class: 'field' },
      l,
      (() => {
        const e = h(
          'select',
          {
            on: {
              change: (x) => {
                s[k] = x.target.value;
                c();
              },
            },
          },
          ...o.map(([v, n]) => h('option', { value: v }, n)),
        );
        e.value = s[k];
        return e;
      })(),
    );
  function c() {
    const x = d.bud.find((b) => b[0] === s.i),
      p = Math.max(1, s.p),
      n = Math.max(1, s.n),
      a = x[2][+s.nv] * p * n,
      v = s.v === '1' ? x[3] * p : 0;
    T.textContent = clpK(a + v, d.fx);
    D2.textContent =
      x[1] +
      ', ' +
      LVN[+s.nv] +
      ', ' +
      p +
      (p > 1 ? ' personas, ' : ' persona, ') +
      n +
      (n > 1 ? ' días: ' : ' día: ') +
      clpK(a, d.fx) +
      ' en tierra' +
      (v ? ' más ' + clpK(v, d.fx) + ' en vuelos estimados' : '') +
      ' (US$' +
      Math.round(a + v).toLocaleString(IDM.loc) +
      ').';
  }
  c();
  return h(
    'div',
    { class: 'box calc' },
    h(
      'div',
      { class: 'form' },
      sel(
        'Destino',
        'i',
        d.bud.map((b) => [b[0], b[1]]),
      ),
      sel(
        'Nivel',
        'nv',
        LVN.map((l, i) => [String(i), l]),
      ),
      rkNum('Personas', 1, (v) => {
        s.p = v;
        c();
      }),
      rkNum('Días', 7, (v) => {
        s.n = v;
        c();
      }),
      IDM.l === 'es'
        ? sel('Vuelos', 'v', [
            ['1', 'Incluir'],
            ['', 'Sin vuelos'],
          ])
        : null,
    ),
    T,
    D2,
  );
};

export function rkCalcA() {
  const s = { b: 11916, p: 1, d: 11, v: IDM.l === 'es' ? 400 : 0, s: 500, r: 400, t: 15, u: 1004.26 },
    T = h('div', { class: 'big' }),
    D2 = h('div', { class: 'mut' }),
    U = (n) => 'US$' + Math.round(n).toLocaleString(IDM.loc);
  function c() {
    const b = s.b * s.p,
      v = s.v * s.p,
      g = s.s * s.p,
      r = s.r * s.p,
      t = s.t * s.d * s.p,
      x = b + v + g + r + t;
    T.textContent = U(x) + ' · ' + clpK(x, s.u);
    D2.textContent =
      'Crucero ' +
      U(b) +
      ' · vuelos ' +
      U(v) +
      ' · seguro ' +
      U(g) +
      ' · equipo ' +
      U(r) +
      ' · propinas ' +
      U(t) +
      (MON.c === 'CLP' ? '. En pesos: crucero ' : '. En ' + MON.c + ': crucero ') +
      clpK(b, s.u) +
      '.';
  }
  const f = (l, k) =>
    rkNum(l, s[k], (v) => {
      s[k] = v;
      c();
    });
  const nv = h(
    'select',
    {
      on: {
        change: (e) => {
          s.b = +e.target.value;
          c();
        },
      },
    },
    ...[
      [7190, 'Low'],
      [11916, 'Mid'],
      [20000, 'High'],
    ].map(([v, n]) => h('option', { value: v }, n + ' (desde ' + U(v) + ')')),
  );
  nv.value = '11916';
  c();
  return h(
    'div',
    { class: 'box calc' },
    h(
      'div',
      { class: 'form' },
      h('label', { class: 'field' }, 'Nivel de crucero', nv),
      f('Personas', 'p'),
      f('Días de crucero', 'd'),
      f(
        IDM.l === 'es'
          ? 'Pasajes desde Santiago por persona (US$, supuesto)'
          : 'Pasajes hasta el puerto de salida, por persona (US$, escribe el tuyo)',
        'v',
      ),
      f('Seguro por persona (US$, supuesto)', 's'),
      f('Ropa y equipo por persona (US$, supuesto)', 'r'),
      f('Propinas por persona y día (US$)', 't'),
      MON.c === 'CLP' ? f('CLP por 1 USD', 'u') : null,
    ),
    T,
    D2,
  );
}

export const ponerRkPhoto = (v) => (rkPhoto = v);

export const ponerRkRender = (v) => (rkRender = v);

export const ponerRkDet = (v) => (rkDet = v);

export const ponerRkCalc = (v) => (rkCalc = v);
