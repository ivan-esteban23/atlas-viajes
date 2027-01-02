import { MAN, byCode } from '../datos/paises';
import { getG } from '../nucleo/datos-pais';
import { $, h, sv } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { MCH } from '../nucleo/meses';
import { go } from '../nucleo/navegacion';
import { ic, lk } from '../nucleo/piezas';
import { clean } from '../nucleo/texto';
import { LLO } from '../pantallas/cuando';
import { BAN } from './banderas';
import { DIP } from './dias-permitidos';
import { SOS } from './ficha-emergencia';
import { HER } from './herramientas';
import { PTE } from './tu-pasaporte';
import { VIS } from './vistas';

/* ===== guía de visas, vacunas y enchufes para todo el viaje ===== */
export const GUI = {
  x: '',
  V: ['Sin visa', 'Permiso en línea o al llegar', 'Visa antes de viajar'],
  /* qué tomas aceptan cada clavija; la F de tres contactos se cuenta solo donde hace tierra */
  A: { A: 'AB', B: 'B', C: 'CEFJKLNO', F: 'EF', L: 'L', G: 'G', I: 'I' },
  tomas(c, t) {
    if (c === 'XI') return ['C', 'F', 'G'];
    if (['GB', 'SC', 'WA'].includes(c)) return ['G'];
    /* la fuente suma D y M, que allá ya no se instalan */ const m = /^Tipo ([A-Z/]+)/.exec(t || '');
    return m ? m[1].split('/') : [];
  },
  /* 0 sirve, 1 solo el de dos patas, 2 en algunas tomas, 3 adaptador, null sin datos */
  sirve(T, p) {
    const e = PTE.L[p].en;
    if (!e || !T.length) return null;
    const n = (k) => T.filter((t) => GUI.A[k].includes(t)).length,
      a = n(e[0]),
      b = n(e[1]);
    return a === T.length ? (b === T.length ? 0 : 1) : a || b ? 2 : 3;
  },
  R: [
    'Tu enchufe sirve',
    'Sirve el enchufe de dos patas; el de tres necesita adaptador',
    'Sirve en algunas tomas: lleva un adaptador',
    'Necesitas adaptador',
  ],
  /* dibujo de cada toma */
  toma(t) {
    const c = (x, y, r?) => `<circle cx="${x}" cy="${y}" r="${r || 3.2}"/>`,
      r = (x, y, w, a, g?) =>
        `<rect x="${x - w / 2}" y="${y - a / 2}" width="${w}" height="${a}" rx="1"${g ? ` transform="rotate(${g} ${x} ${y})"` : ''}/>`,
      D = {
        A: r(17, 24, 3, 12) + r(31, 24, 3, 12),
        B: r(17, 19, 3, 11) + r(31, 19, 3, 11) + c(24, 34, 3.4),
        C: c(16, 24) + c(32, 24),
        D: c(24, 14, 4) + c(15, 31) + c(33, 31),
        E: c(16, 25) + c(32, 25) + c(24, 14, 2.4),
        F: c(16, 24) + c(32, 24) + r(24, 9, 7, 3) + r(24, 39, 7, 3),
        G: r(24, 14, 4, 10) + r(15, 31, 9, 4) + r(33, 31, 9, 4),
        I: r(16, 20, 3, 11, 30) + r(32, 20, 3, 11, -30) + r(24, 34, 3, 10),
        J: c(15, 22) + c(33, 22) + c(24, 29),
        K: c(16, 21) + c(32, 21) + `<path d="M18 31h12a6 6 0 0 1-12 0z"/>`,
        L: c(13, 24) + c(24, 24) + c(35, 24),
        M: c(24, 14, 4.6) + c(14, 31, 4) + c(34, 31, 4),
        N: c(15, 26) + c(33, 26) + c(24, 18),
        O: c(16, 20) + c(32, 20) + c(24, 32),
      };
    const s = sv('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' });
    s.innerHTML = `<rect class="tm" x="2" y="2" width="44" height="44" rx="12"/>` + (D[t] || '');
    return h('div', { class: 'toma' }, s, h('span', null, 'Tipo ' + t));
  },
  /* resumen de la visa: solo hay ficha para el pasaporte chileno */
  visa(c, g) {
    const v = (g || {}).visa;
    if (PTE.c() === c) return [-1, 'Tu país'];
    if (PTE.c() !== 'CL' || !v) return [3, 'Revísala en el sitio oficial'];
    return v.k == null ? [3, c === 'XI' ? 'Depende de la isla' : 'Sin confirmar'] : [v.k, GUI.V[v.k]];
  },
  tarj(c, G) {
    const g = G[c] || {},
      p = PTE.c(),
      [k, t] = GUI.visa(c, g),
      es = IDM.l === 'es',
      v = g.visa || {},
      T = GUI.tomas(c, (g.enchufe || {}).t),
      s = GUI.sirve(T, p),
      vo = c === 'XI' ? '230 V' : (/· (\d+ V)/.exec((g.enchufe || {}).t || '') || [])[1] || '',
      bajo = (x) => x < 150,
      q = PTE.L[p],
      otro = vo && q.v && bajo(parseInt(vo)) !== bajo(q.v),
      ht = (x) => {
        const d = h('div', { class: 'lt' });
        d.innerHTML = MCH(clean(x));
        return d;
      },
      fu = (L) => {
        L = (L || []).filter((f) => f.u && /^https:/.test(f.u) && f.c !== false);
        return L.length
          ? h(
              'details',
              { class: 'guf' },
              h('summary', null, 'Fuentes'),
              h(
                'ul',
                null,
                ...L.map((f) =>
                  h(
                    'li',
                    null,
                    lk(f.u, f.n),
                    f.d ? HER.nt('span', ' (' + f.d.split('-').reverse().join('-') + ')') : null,
                  ),
                ),
              ),
            )
          : null;
      },
      Z = (i, n, ...x) => h('section', null, h('h4', null, ic(i), n), ...x);
    return h(
      'article',
      { class: 'box gui', 'data-c': c },
      h(
        'div',
        { class: 'guh' },
        BAN.e(c, 'gr'),
        h('h3', null, byCode[c].name),
        HER.btn('🆘 Emergencias', () => SOS.abre(c), 'ghost sm'),
      ),
      Z(
        'visa',
        'Visa',
        h('span', { class: 'gub v' + (k < 0 ? 0 : k) }, t),
        k < 3 && k >= 0 && v.ok === false ? h('span', { class: 'gub v3' }, 'Sin confirmar') : null,
        k < 0
          ? null
          : p === 'CL'
            ? es && v.t
              ? ht(v.t)
              : h(
                  'p',
                  { class: 'm' },
                  'Es un resumen para pasaporte chileno: confírmalo en el sitio oficial antes de comprar pasajes.',
                )
            : h(
                'p',
                { class: 'm' },
                'Las visas de esta guía son para pasaporte chileno. Con el tuyo, confírmala en el sitio oficial de inmigración del destino o en su embajada.',
              ),
        k >= 0 && p !== 'CL' && (q.s || q.e)
          ? h(
              'div',
              { class: 'links' },
              h(
                'a',
                { class: 'btn ghost sm', href: q.s || q.e, target: '_blank', rel: 'noopener' },
                q.s ? 'Consejos de viaje de tu país' : 'Sitio oficial de tu país',
              ),
            )
          : null,
        k >= 0 && p === 'CL' ? fu(v.f) : null,
      ),
      Z(
        'salud',
        'Vacunas y salud',
        ...(g.salud && g.salud.t
          ? es
            ? [ht(g.salud.t)]
            : LLO.salud(g.salud.t, c)
          : [
              h(
                'p',
                { class: 'm' },
                'No tenemos información para este destino: consulta en un centro de salud del viajero.',
              ),
            ]),
        g.salud ? fu(g.salud.f) : null,
      ),
      Z(
        'enchufe',
        'Enchufes',
        T.length
          ? h('div', { class: 'tomas' }, ...T.map(GUI.toma))
          : h('p', { class: 'm' }, 'No tenemos información para este destino: lleva un adaptador universal.'),
        s == null ? null : h('span', { class: 'gub v' + [0, 0, 1, 2][s] }, p === c ? 'Son los de tu casa' : GUI.R[s]),
        vo
          ? h(
              'p',
              { class: 'm' },
              HER.nt('b', vo),
              ' · ',
              h(
                'span',
                null,
                otro
                  ? 'Otro voltaje que en tu casa: usa solo aparatos que digan 100–240 V. Los que no lo digan pueden dañarse.'
                  : 'Parecido al de tu casa. Revisa igual que tu cargador diga 100–240 V.',
              ),
            )
          : null,
      ),
    );
  },
  async pinta(b, q) {
    let G;
    try {
      G = await getG();
    } catch (e) {
      b.replaceChildren(HER.vacio('No se pudo cargar esta parte', 'Revisa tu conexión y vuelve a abrirla.'));
      return;
    }
    if (VIS.v !== 'guia') return;
    const re = () => GUI.pinta(b, q);
    if (q.C.includes(GUI.x) || !byCode[GUI.x]) GUI.x = '';
    const C = GUI.x ? [GUI.x, ...q.C] : q.C.length ? q.C : [S.c],
      p = PTE.c(),
      n = [0, 0, 0, 0],
      A = [],
      W = [];
    C.forEach((c) => {
      const k = GUI.visa(c, G[c])[0];
      if (k >= 0) n[k]++;
      const T = GUI.tomas(c, ((G[c] || {}).enchufe || {}).t),
        s = GUI.sirve(T, p);
      if (s > 1 && c !== p) {
        const x = T.filter((t) => !PTE.L[p].en.some((e) => GUI.A[e].includes(t)));
        A.push([c, x]);
      }
    });
    const sel = h(
      'select',
      {
        class: 'pillsel',
        style: 'max-width:none;width:100%',
        'aria-label': 'Ver otro país',
        on: {
          change: (e) => {
            GUI.x = e.target.value;
            re();
          },
        },
      },
      h('option', { value: '' }, 'Ver otro país…'),
      ...[...MAN]
        .filter((m) => !q.C.includes(m.code))
        .sort((x, y) => IDM.ord(x, y))
        .map((m) => h('option', { value: m.code, 'data-nt': true }, IDM.nom(m.code))),
    );
    sel.value = GUI.x;
    b.replaceChildren(
      h(
        'div',
        { class: 'cab' },
        h(
          'div',
          null,
          h('h3', { class: 'sub' }, 'Visas, vacunas y enchufes'),
          h(
            'p',
            { class: 'm' },
            q.C.length
              ? 'Lo que pide cada país de tu plan, según tu pasaporte.'
              : 'Agrega países a tu plan y aquí aparece lo que pide cada uno.',
          ),
          h(
            'div',
            { class: 'links' },
            HER.btn('Ver días permitidos', () => DIP.abre(), 'ghost sm'),
          ),
        ),
        h('div', { class: 'guc' }, PTE.sel(re), sel),
      ),
      p === 'CL'
        ? h(
            'div',
            { class: 'gur' },
            ...[...GUI.V, 'Por confirmar'].map((t, i) =>
              h('div', { class: 'v' + i + (n[i] ? '' : ' ce') }, HER.nt('b', String(n[i])), h('span', null, t)),
            ),
          )
        : '',
      h(
        'div',
        { class: 'box gua' },
        h('h3', null, '🔌 Adaptadores para este viaje'),
        A.length
          ? h('ul', null, ...A.map(([c, x]) => h('li', null, BAN.n(c), h('span', null, 'Tipo ' + x.join('/')))))
          : h(
              'p',
              { class: 'm' },
              PTE.L[p].en
                ? 'Con tus enchufes te arreglas en todos los países de esta lista.'
                : 'Elige tu pasaporte para saber si tus enchufes sirven.',
            ),
      ),
      h('div', { class: 'gug' }, ...C.map((c) => GUI.tarj(c, G))),
      h(
        'div',
        { class: 'box' },
        h('h3', null, 'Centro práctico para salir desde Chile'),
        h(
          'p',
          { class: 'm' },
          'Visa, pasaporte, enchufe, salud y emergencias salen de las fichas con fuente y fecha. No es asesoría migratoria: si un dato no está confirmado, aparece como Por confirmar.',
        ),
        h(
          'div',
          { class: 'links' },
          HER.btn(
            'Al llegar desde Chile',
            () => {
              go('cuando');
              setTimeout(() => $('llegT') && HER.borde($('llegT')), 80);
            },
            'ghost sm',
          ),
          HER.btn('Emergencias', () => SOS.abre(GUI.x || q.C[0] || S.c), 'ghost sm'),
          HER.btn('Moneda y costos', () => go('costos'), 'ghost sm'),
        ),
      ),
      h(
        'p',
        { class: 'nota2' },
        'Las reglas cambian sin aviso. Las visas se revisaron en diciembre de 2026 para pasaporte chileno; la aerolínea y migración tienen la última palabra. Las vacunas son una orientación: decide con un centro de salud.',
      ),
    );
  },
};
