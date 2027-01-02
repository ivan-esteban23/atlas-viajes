import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { HAL } from './encontrar-destino';
import { EQU } from './equipaje';
import { HER } from './herramientas';
import { VIS } from './vistas';

/* --- peso de la maleta: suma aproximada de la lista de equipaje frente al límite del pasaje --- */
export const PES = {
  /* gramos por unidad, orientativos */
  W: {
    pasaporte: 50,
    visa: 10,
    seguro: 10,
    reservas: 10,
    tarjetas: 100,
    copias: 20,
    poleras: 160,
    interior: 90,
    pantalones: 500,
    zapatillas: 800,
    pijama: 300,
    abrigo: 1200,
    termica: 200,
    gorro: 300,
    botas: 1400,
    chaqueta: 600,
    lluvia: 350,
    livianas: 600,
    sandalias: 400,
    aseo: 500,
    remedios: 200,
    botiquin: 300,
    vacunas: 0,
    solar: 200,
    repelente: 150,
    labial: 50,
    cargador: 350,
    bateria: 300,
    adaptador: 100,
    adaptador3: 80,
    adaptador0: 150,
    voltaje: 200,
    esim: 0,
    audifonos: 60,
    bano: 200,
    snorkel: 800,
    trekking: 2000,
    botella: 250,
    binoculares: 900,
    templos: 400,
    llaves: 100,
    bolsa: 50,
  },
  B: [
    ['m', 'Bolso de mano'],
    ['b', 'Maleta de bodega'],
    ['p', 'Lo llevo puesto'],
    ['n', 'No contar'],
  ],
  lee: () => HER.lee('peso'),
  g: (V, x) => (V.w[x.id] != null ? V.w[x.id] : PES.W[x.id] != null ? PES.W[x.id] : 300),
  /* la batería externa nunca va en bodega */
  d(V, x) {
    let b =
      V.b[x.id] ||
      (x.id === 'zapatillas'
        ? 'p'
        : x.g === 'Documentos' || x.g === 'Electrónica' || /^(aseo|remedios)$/.test(x.id)
          ? 'm'
          : 'b');
    if (b === 'b' && (!V.sb || x.id === 'bateria')) b = 'm';
    return b;
  },
  suma(V, T) {
    const o = { m: V.vm, b: V.sb ? V.vb : 0 };
    T.forEach((x) => {
      const b = PES.d(V, x);
      if (b in o) o[b] += PES.g(V, x) * (x.ca || 1);
    });
    return o;
  },
  kg: (g) => (g / 1000).toLocaleString(IDM.loc, { maximumFractionDigits: 1 }) + ' kg',
  barras(V, T) {
    const s = PES.suma(V, T);
    return h(
      'div',
      { class: 'psb' },
      ...[
        ['m', V.lm],
        ['b', V.lb],
      ]
        .filter((x) => x[0] === 'm' || V.sb)
        .map(([k, l]) => {
          const x = s[k] - l * 1000,
            Q = T.filter((y) => PES.d(V, y) === k)
              .sort((a, b) => PES.g(V, b) * (b.ca || 1) - PES.g(V, a) * (a.ca || 1))
              .slice(0, 3);
          return h(
            'div',
            { class: 'psx' + (x > 0 ? ' mal' : x > -1000 ? ' ojo' : '') },
            h(
              'div',
              null,
              h('span', null, PES.B.find((y) => y[0] === k)[1]),
              HER.nt('b', PES.kg(s[k]) + ' / ' + l + ' kg'),
            ),
            h(
              'div',
              { class: 'prog', 'aria-hidden': 'true' },
              h('i', { style: 'width:' + Math.min(100, s[k] / l / 10) + '%' }),
            ),
            h(
              'p',
              { class: 'm' },
              x > 0
                ? h(
                    'span',
                    null,
                    h('span', null, 'Te pasas por'),
                    HER.nt('b', ' ' + PES.kg(x) + '. '),
                    h('span', null, 'Lo más pesado:'),
                    ' ',
                    ...Q.flatMap((y, i) => [i ? ', ' : null, y.mio ? HER.nt('span', y.t) : h('span', null, y.t)]),
                  )
                : h('span', null, h('span', null, 'Te quedan'), HER.nt('b', ' ' + PES.kg(-x))),
            ),
          );
        }),
    );
  },
  caja(T) {
    const V = PES.lee();
    return h(
      'div',
      { class: 'box psc' },
      h(
        'div',
        { class: 'psh' },
        h(
          'div',
          null,
          h('h3', null, 'Peso de la maleta'),
          h('p', { class: 'm' }, 'Estimado con pesos típicos de cada cosa. Pésala de verdad antes de salir.'),
        ),
        HER.btn('Ajustar', () => PES.abre(T), 'ghost sm'),
      ),
      PES.barras(V, T),
    );
  },
  abre(T) {
    const V = PES.lee(),
      sal = h('div', { 'aria-live': 'polite' }),
      re = () => sal.replaceChildren(PES.barras(V, T)),
      gr = () => {
        HER.graba('peso', V);
        re();
      },
      num = (v, mx, pon, l, de?) =>
        h('input', {
          type: 'text',
          inputmode: 'decimal',
          autocomplete: 'off',
          'aria-label': l,
          value: v.toLocaleString(IDM.loc, { maximumFractionDigits: 2, useGrouping: false }),
          on: {
            focus: (e) => e.target.select(),
            change: (e) => {
              const n = +e.target.value.trim().replace(',', '.');
              if (e.target.value.trim() && n >= (de || 0) && n <= mx) {
                pon(n);
                gr();
              } else {
                toast('Escribe solo el número.');
                e.target.value = v;
              }
            },
          },
        }),
      ch = (L, k) => {
        const i = num(
            V[k],
            60,
            (n) => {
              V[k] = n;
              mar();
            },
            'Límite en kilos',
            1,
          ),
          c = h(
            'div',
            { class: 'chips' },
            ...L.map((n) =>
              h(
                'button',
                {
                  class: 'chip',
                  type: 'button',
                  'data-nt': true,
                  on: {
                    click: () => {
                      V[k] = n;
                      i.value = n;
                      mar();
                      gr();
                    },
                  },
                },
                n + ' kg',
              ),
            ),
          ),
          mar = () => [...c.children].forEach((b, j) => b.setAttribute('aria-pressed', V[k] === L[j]));
        mar();
        return h('div', null, c, h('label', { class: 'field' }, 'Otro límite (kg)', i));
      },
      lis = h('div', { class: 'psl' }),
      pl = () =>
        lis.replaceChildren(
          ...EQU.G.map((g) => [g, T.filter((x) => x.g === g)])
            .filter((x) => x[1].length)
            .flatMap(([g, L]) => [
              h('h4', null, g),
              ...L.map((x) => {
                const s = h(
                  'select',
                  {
                    'aria-label': 'Dónde va',
                    on: {
                      change: (e) => {
                        V.b[x.id] = e.target.value;
                        gr();
                      },
                    },
                  },
                  ...PES.B.filter((y) => y[0] !== 'b' || (V.sb && x.id !== 'bateria')).map(([v, t]) =>
                    h('option', { value: v }, t),
                  ),
                );
                s.value = PES.d(V, x);
                return h(
                  'div',
                  { class: 'psr' },
                  h(
                    'span',
                    null,
                    x.mio ? HER.nt('b', x.t) : h('b', null, x.t),
                    x.ca > 1 ? HER.nt('small', ' × ' + x.ca) : null,
                  ),
                  h(
                    'label',
                    null,
                    num(PES.g(V, x), 30000, (n) => (V.w[x.id] = Math.round(n)), 'Gramos por unidad'),
                    HER.nt('small', 'g'),
                  ),
                  s,
                );
              }),
            ]),
        ),
      bod = h(
        'div',
        null,
        h('h4', null, 'Maleta de bodega'),
        ch([15, 20, 23, 32], 'lb'),
        h(
          'label',
          { class: 'field' },
          'Peso de la maleta vacía (kg)',
          num(V.vb / 1000, 15, (n) => (V.vb = Math.round(n * 1000)), 'Peso de la maleta vacía (kg)'),
        ),
      );
    bod.hidden = !V.sb;
    const d = HAL.dia(
      'Peso de la maleta',
      sal,
      h(
        'div',
        { class: 'psf' },
        h(
          'div',
          null,
          h('h4', null, 'Bolso de mano'),
          ch([7, 8, 10, 12], 'lm'),
          h(
            'label',
            { class: 'field' },
            'Peso del bolso vacío (kg)',
            num(V.vm / 1000, 15, (n) => (V.vm = Math.round(n * 1000)), 'Peso del bolso vacío (kg)'),
          ),
        ),
        h(
          'div',
          null,
          h(
            'label',
            { class: 'trc' },
            h('input', {
              type: 'checkbox',
              checked: V.sb ? '' : null,
              on: {
                change: (e) => {
                  V.sb = e.target.checked ? 1 : 0;
                  bod.hidden = !V.sb;
                  pl();
                  gr();
                },
              },
            }),
            h('span', null, 'Llevo maleta de bodega'),
          ),
          bod,
        ),
      ),
      h('p', { class: 'nota2' }, 'El límite cambia según la aerolínea y la tarifa: míralo en tu pasaje.'),
      lis,
    );
    d.classList.add('psd');
    d.addEventListener('close', () => {
      if (VIS.v === 'equipaje') VIS.pinta();
    });
    pl();
    re();
  },
  async busca() {
    VIS.ver('equipaje');
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 100));
      const e = document.querySelector('#vw-equipaje .psc');
      if (e) {
        HER.borde(e);
        return;
      }
      if (VIS.v !== 'equipaje') return;
    }
    toast('Primero agrega un país a tu plan');
  },
};
