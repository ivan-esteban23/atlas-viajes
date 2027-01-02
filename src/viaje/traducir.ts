import { byCode } from '../datos/paises';
import { h } from '../nucleo/dom';
import { S } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { OPC } from './comparar-opciones';
import { EFE } from './efectivo';
import { FRA } from './frases';
import { HER } from './herramientas';
import { NUB } from './nube';
import { VJ } from './preparar';
import { RSV } from './reservas';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

/* --- traducir: abre el Traductor de Google con los idiomas ya puestos --- */
export const TRD = {
  t: '',
  al: 1,
  g: (t) => ({ nb: 'no', fil: 'tl', 'pt-BR': 'pt', 'sr-ME': 'sr' })[t] || t,
  mio: () => IDM.l,
  url: (a, b, x, op) =>
    'https://translate.google.com/?sl=' + a + '&tl=' + b + (x ? '&text=' + encodeURIComponent(x) : '') + '&op=' + op,
  caja(t) {
    if (FRA.mio(t)) return '';
    const yo = TRD.mio(),
      su = TRD.g(t),
      a = h('textarea', { rows: '3', maxlength: '1000', 'aria-label': 'Texto para traducir' }),
      ir = h('a', { class: 'btn', target: '_blank', rel: 'noopener' }, 'Traducir'),
      ca = h(
        'a',
        { class: 'btn ghost', target: '_blank', rel: 'noopener', href: TRD.url('auto', yo, '', 'images') },
        '📷 ' + IDM.t('Traducir una foto'),
      ),
      p = () => {
        const [x, y] = TRD.al ? [yo, su] : [su, yo];
        ir.href = TRD.url(x, y, a.value.trim(), 'translate');
        a.placeholder = IDM.t(TRD.al ? 'Escribe lo que quieres decir' : 'Escribe o pega lo que te dijeron');
      },
      ch = h(
        'div',
        { class: 'chips', role: 'group', 'aria-label': 'Hacia qué idioma' },
        ...[
          [1, FRA.nom(yo) + ' → ' + FRA.nom(t)],
          [0, FRA.nom(t) + ' → ' + FRA.nom(yo)],
        ].map(([v, n]) =>
          h(
            'button',
            {
              class: 'chip',
              type: 'button',
              'data-nt': true,
              'aria-pressed': v === TRD.al,
              on: {
                click: (e) => {
                  TRD.al = v as any;
                  [...ch.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
                  p();
                },
              },
            },
            n,
          ),
        ),
      );
    a.value = TRD.t;
    a.addEventListener('input', () => {
      TRD.t = a.value;
      p();
    });
    p();
    return h(
      'div',
      { class: 'box trdc' },
      h('h3', null, 'Traducir'),
      h('p', { class: 'm' }, 'Para lo que no está en las frases: un mensaje, un menú o un cartel.'),
      ch,
      a,
      h('div', { class: 'links' }, ir, ca),
      h(
        'p',
        { class: 'nota2' },
        'Abre el Traductor de Google y necesita internet. El texto se envía a Google solo cuando aprietas el botón.',
      ),
    );
  },
  async abre() {
    VIS.ver('frases');
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 100));
      const e = document.querySelector('#vw-frases .trdc');
      if (e) {
        HER.borde(e);
        const a = e.querySelector('textarea');
        a.focus({ preventScroll: true });
        return;
      }
      if (VIS.v !== 'frases') return;
    }
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarTRD() {
  /* --- conexión con lo que ya existe --- */
  (() => {
    TRI.K.push('opciones', 'efectivo');
    /* los puntos marcados son ubicaciones: no salen de este equipo */
    VJ.propias.push('atlas-volver');
    const tx = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
      nu = (x) => typeof x === 'number' && isFinite(x),
      mo = (x) =>
        x && nu(x.m) && x.m >= 0 && nu(x.u) && x.u >= 0 && nu(x.k) && x.k >= 0 && /^[A-Z]{3}$/.test(x.cur)
          ? { m: x.m, cur: x.cur, u: x.u, k: x.k }
          : null,
      li = (v) => (v && Array.isArray(v.L) ? v.L : []),
      fe = (s) => (HER.esF(s) ? s : ''),
      solo = (L) => {
        const y = new Set();
        return L.filter((x) => !y.has(x.id) && y.add(x.id));
      },
      va = (x) => x && typeof x.id === 'string' && x.id;
    (HER.sano as any).opciones = (v) => ({
      L: solo(
        li(v)
          .filter((x) => va(x) && RSV.K[x.k] && byCode[x.c] && typeof x.t === 'string' && x.t.trim())
          .slice(0, 500)
          .map((x) => ({
            id: x.id,
            k: x.k,
            g: tx(x.g, 60),
            t: tx(x.t, 80),
            c: x.c,
            p: mo(x.p),
            f: fe(x.f),
            f2: fe(x.f2),
            u: OPC.url(tx(x.u, 600)) || '',
            n: tx(x.n, 300),
            r: [1, 2, 3, 4, 5].includes(x.r) ? x.r : 0,
            el: x.el ? 1 : 0,
          })),
      ),
    });
    (HER.sano as any).efectivo = (v) => ({
      L: solo(
        li(v)
          .filter((x) => va(x) && HER.esF(x.f) && nu(x.m) && /^[A-Z]{3}$/.test(x.cur) && EFE.K[x.k])
          .slice(0, 2000)
          .map((x) => ({ id: x.id, f: x.f, cur: x.cur, m: x.m, k: x.k, t: tx(x.t, 60) })),
      ),
    });
    ['opciones', 'efectivo'].forEach(
      (k) => (HER.une['atlas-' + k] = (a, b) => ({ L: solo([...HER.sano[k](a).L, ...HER.sano[k](b).L]) })),
    );
    const hy = HER.hay;
    HER.hay = () => hy() || OPC.lee().L.length || EFE.lee().L.length;
    /* lo que una página anterior no conoce y borraría de la copia */
    NUB.v4 = (e) =>
      Object.values(e.vi || {}).some(
        (x) =>
          (x as any).d && ['opciones', 'efectivo'].some((k) => (x as any).d[k] && ((x as any).d[k].L || []).length),
      );
    const vc = NUB.vacio;
    NUB.vacio = (d) => vc(d) && !['opciones', 'efectivo'].some((k) => d[k] && (d[k].L || []).length);
    addEventListener('storage', (e) => {
      if (e.key === 'atlas-volver' && VIS.v === 'hoy' && S.tab === 'viaje' && !document.querySelector('dialog[open]'))
        VIS.pinta();
    });
  })();
}
