import { ABO } from '../funciones/archivador-de-boletas';
import { CRU } from '../funciones/compras-en-tu-ruta';
import { CSA } from '../funciones/cuentas-de-la-casa';
import { CUO } from '../funciones/cuotas-del-viaje';
import { FIM } from '../funciones/fechas-importantes';
import { IMS } from '../funciones/imprescindibles-a-salvo';
import { LQV } from '../funciones/lo-que-viene';
import { SUS } from '../funciones/suscripciones-y-pruebas-gratis';
import { VCR } from '../funciones/vales-y-creditos-por-vencer';
import { VER } from '../funciones/versiones-del-itinerario';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { AVI } from './avisos';
import { CIE } from './avisos-cerrado';
import { R9A } from './avisos-ronda-9';
import { R9 } from './ayudas-ronda-9';
import { CAL } from './calendario';
import { CPR } from './compras';
import { FZ } from './formularios';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { NTF } from './notificaciones';
import { VJ } from './preparar';
import { REV } from './revision';
import { TRI } from './varios-viajes';
import { DZ } from './ventana';
import { VIS } from './vistas';

/* Llevar a otro equipo: no cuenta como función */
export const R9L = {
  pie: (pin) =>
    h(
      'div',
      { class: 'r9pie' },
      R9.nota('Esto se guarda solo en este equipo: no entra en el respaldo ni en la copia cifrada.'),
      R9.acc(R9.b('Llevar a otro equipo', () => R9L.abre(pin))),
    ),
  K: () => Object.keys(R9.S),
  async arma() {
    const datos = {},
      archivos = {};
    const vi = new Set(TRI.lee().L.map((x) => x.id));
    R9L.K().forEach((k) => (datos[k] = R9.lee(k).L.filter((x) => !x.v || vi.has(x.v))));
    for (const x of datos[ABO.k]) {
      const b = await ABO.lee(x.id);
      if (b) archivos[x.id] = await ABO.a64(b);
    }
    return { atlas: 'r9', v: 1, f: FZ.hoy(), datos, archivos };
  },
  /* une sin duplicar ni borrar; lo de aquí manda */
  async une(j) {
    if (!j || j.atlas !== 'r9' || j.v !== 1 || !j.datos || typeof j.datos !== 'object') throw new Error('formato');
    const V = TRI.lee(),
      ids = new Set(V.L.map((x) => x.id)),
      via = (v) => (ids.has(v) ? v : V.act),
      enl = (e) => {
        if (!e) return e;
        const i = e.indexOf('~');
        return via(e.slice(0, i)) + e.slice(i);
      },
      ar = R9.ob(j.archivos),
      firma = (x) => {
        const { id, ...r } = x;
        return JSON.stringify(r);
      };
    let n = 0,
      f = 0;
    for (const k of R9L.K()) {
      const A = R9.lee(k),
        B = R9.sano(k, { L: j.datos[k] }).L,
        ya = new Set(A.L.map((x) => x.id)),
        fi = new Set(A.L.map(firma));
      let c = 0;
      for (const x of B) {
        if (ya.has(x.id)) continue;
        if (x.v) x.v = via(x.v);
        ['g', 'co'].forEach((z) => {
          if (x[z]) x[z] = enl(x[z]);
        });
        const s = firma(x);
        if (fi.has(s)) continue;
        if (
          A.L.length >= R9.MAX ||
          (k === VER.k && A.L.filter((y) => y.v === x.v).length >= VER.MAX) ||
          (k === CRU.k && x.k === 'a' && A.L.some((y) => y.k === 'a' && y.v === x.v && y.r === x.r))
        ) {
          f++;
          continue;
        }
        if (k === ABO.k) {
          const u = ar[x.id];
          try {
            if (typeof u !== 'string' || !u.startsWith('data:' + x.ty + ';base64,')) throw 0;
            const b = ABO.de64(u);
            if (b.size > ABO.PDF || (x.ty === 'application/pdf' && !(await ABO.esPdf(b)))) throw 0;
            await ABO.pon(x.id, b);
            x.sz = b.size;
          } catch (e) {
            f++;
            continue;
          }
        }
        A.L.push(x);
        ya.add(x.id);
        fi.add(s);
        c++;
      }
      if (c) {
        if (!HER.graba(k, A)) throw new Error('espacio');
        n += c;
      }
    }
    AVI.re();
    return { n, f };
  },
  abre(pin) {
    const out = h('div', { role: 'status' }),
      fi = h('input', {
        type: 'file',
        accept: '.json,application/json',
        'aria-label': 'Archivo de otro equipo',
        style: 'display:none',
        on: {
          change: async () => {
            const f = fi.files[0];
            fi.value = '';
            if (!f) return;
            out.replaceChildren(h('p', { class: 'm' }, 'Cargando…'));
            try {
              const r = await R9L.une(JSON.parse(await f.text()));
              out.replaceChildren(
                r.n ? R9.lin('Datos agregados:', r.n) : h('p', null, 'No había nada nuevo que agregar.'),
                r.f ? R9.lin('No se pudieron agregar:', r.f) : '',
              );
              if (pin) pin();
            } catch (e) {
              out.replaceChildren(
                h(
                  'p',
                  { class: 'err' },
                  e.message === 'espacio'
                    ? 'Falta espacio en este navegador. Se cargó solo una parte.'
                    : 'Ese archivo no es una copia válida de estos datos.',
                ),
              );
            }
          },
        },
      });
    const d = DZ.dia(
      'Llevar a otro equipo',
      h(
        'p',
        { class: 'm' },
        'Descarga un archivo con tus fechas importantes, suscripciones, cuentas de la casa, cuotas, vales, boletas, compras en ruta, versiones e imprescindibles, y cárgalo en el otro equipo.',
      ),
      fi,
      R9.acc(
        HER.btn('Descargar archivo', async () => {
          try {
            await VJ.bajar('atlas-datos-' + FZ.hoy() + '.json', JSON.stringify(await R9L.arma()), 'application/json');
          } catch (e) {
            toast('No se pudo guardar');
          }
        }),
        HER.btn('Cargar archivo', () => fi.click(), 'ghost'),
      ),
      out,
      R9.nota(
        'Al cargar se agrega lo que falta. No se borra ni se reemplaza nada de lo que ya tienes. Si un viaje no existe en este equipo, sus datos pasan al viaje abierto.',
      ),
      R9.nota('El archivo no va cifrado y puede incluir códigos de vales y boletas. Guárdalo en un lugar seguro.'),
    );
    d.classList.add('r6d', 'r7d', 'r9d');
    return d;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarR9L() {
  {
    [
      ['r9fim', FIM],
      ['r9sus', SUS],
      ['r9csa', CSA],
      ['r9cuo', CUO],
      ['r9vcr', VCR],
      ['r9abo', ABO],
      ['r9cru', CRU],
    ].forEach(([k, o]) => (NTF.A[k as any] = () => (o as any).abre()));
    AVI.M.push(R9A, CRU, VER, IMS);
    VJ.propias.push(...R9.K.map((k) => 'atlas-' + k));
    const F = [
      ['🗓️', 'Lo que viene', LQV],
      ['🛍️', 'Compras en tu ruta', CRU],
      ['🗃️', 'Versiones del itinerario', VER],
      ['🛡️', 'Imprescindibles a salvo', IMS],
    ];
    const ab = AVI.abre;
    AVI.abre = function (...a) {
      const r = ab.apply(AVI, a),
        D_ = [...document.querySelectorAll('dialog[open]')].pop(),
        z: any = D_ && D_.querySelector('.fzk');
      if (z && !z.dataset.r9) {
        z.dataset.r9 = 1;
        z.append(
          ...F.map(([i, n, o]) =>
            h('button', { type: 'button', on: { click: () => (o as any).abre() } }, HER.nt('i', i), h('span', null, n)),
          ),
        );
      }
      return r;
    };
    const ag = NTF.agenda;
    NTF.agenda = async (a, b) => {
      const o = await ag(a, b);
      try {
        const X: any = CRU.previas().length ? await AVI.viaje() : {};
        o.push(...R9A.agenda(a, b, R9.viaje(X.Q)));
      } catch (e) {
        console.error(e);
      }
      return o.sort((x, y) => x.t - y.t);
    };
    /* lo de esta ronda no sale del equipo: queda fuera del envío de avisos con el Atlas cerrado */
    const ci = CIE.agenda;
    CIE.agenda = async function (...a) {
      return (await ci.apply(this, a)).filter((e) => !String(e.f).startsWith('r9'));
    };
    const AC = {
      calendario: [CAL, [['🗓️ Lo que viene', LQV]]],
      gastos: [
        GAS,
        [
          ['🗂️ Archivador de boletas', ABO],
          ['📆 Cuotas del viaje', CUO],
        ],
      ],
      compras: [CPR, [['🛍️ Compras en tu ruta', CRU]]],
      revision: [
        REV,
        [
          ['🛡️ Imprescindibles a salvo', IMS],
          ['🗃️ Versiones del itinerario', VER],
        ],
      ],
    };
    Object.entries(AC).forEach(([v, [M, L]]) => {
      const pi = (M as any).pinta;
      (M as any).pinta = async function (b, q, ...r) {
        const out = await pi.call(this, b, q, ...r);
        try {
          if (VIS.v !== v || !b || !q || !q.C.length || b.querySelector('[data-r9]')) return out;
          const B = (L as any).map(([t, o]) => HER.btn(t, () => o.abre(), 'ghost sm')),
            ya = b.querySelector('div[data-r7],div[data-r8]');
          if (ya) {
            ya.dataset.r9 = 1;
            ya.append(...B);
          } else {
            const z = h('div', { class: 'links', 'data-r9': 1, style: 'margin:0 0 14px' }, ...B),
              c = b.querySelector('.cab');
            if (c) c.after(z);
            else b.append(z);
          }
        } catch (e) {
          console.error(e);
        }
        return out;
      };
    });
  }
}
