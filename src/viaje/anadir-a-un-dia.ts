import { DES } from '../animaciones/deshacer';
import { ACMF } from '../animaciones/planificador';
import { refreshPins } from '../mapas/mapa-pais';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { $, h } from '../nucleo/dom';
import { D, S, byId, selId } from '../nucleo/estado';
import { IDM } from '../nucleo/idiomas';
import { PLAN, favsOf } from '../nucleo/plan';
import { renderExplore } from '../pantallas/explorar';
import { IT, renderFav } from '../pantallas/mi-viaje';
import { HAL } from './encontrar-destino';
import { GAS } from './gastos';
import { HER } from './herramientas';
import { PRE } from './presupuesto';
import { TRI } from './varios-viajes';
import { VIS } from './vistas';

export const ANAD = {
  plan(x) {
    try {
      const p = JSON.parse((x.d || {})['atlas-plan'] || 'null');
      if (p && typeof p === 'object') return p;
    } catch (_) {}
    return { order: [], days: {}, pers: 2, imp: 10, fly: 0 };
  },
  async abre(id) {
    const v = TRI.lee(),
      c = S.c;
    if (!byId[id]) return;
    let d;
    try {
      d = await getData(c);
    } catch (e) {
      toast('No se pudo cargar este país. Revisa tu conexión.');
      return;
    }
    const viaje = h('select', null, ...v.L.map((x) => h('option', { value: x.id, 'data-nt': true }, TRI.nom(x)))),
      dia = h('select'),
      pinta = () => {
        const x = v.L.find((y) => y.id === viaje.value),
          ab = x.id === v.act,
          p = ab ? PLAN : ANAD.plan(x),
          n = p.days && p.days[c] != null ? p.days[c] : d.itin.length,
          A = ab ? IT.dias(c, d) : p.it && Array.isArray(p.it[c]) ? p.it[c] : [];
        dia.replaceChildren(
          h('option', { value: '-1' }, 'Sin día, solo guardarlo'),
          ...Array.from({ length: n }, (_, i) => h('option', { value: String(i) }, 'Día ' + (i + 1))),
        );
        dia.value = String(A.slice(0, n).findIndex((z) => Array.isArray(z) && z.includes(id)));
      };
    viaje.value = v.act;
    viaje.addEventListener('change', pinta);
    pinta();
    const dl = HAL.dia(
      'Añadir a un día',
      HER.nt('p', IDM.t(byId[id].n)),
      h(
        'p',
        { class: 'm' },
        'Guarda el lugar en el viaje y, si quieres, lo pone en un día. Todo queda en este equipo.',
      ),
      h(
        'div',
        { class: 'form' },
        v.L.length > 1 ? h('label', { class: 'field' }, 'Viaje', viaje) : null,
        h('label', { class: 'field' }, 'Día', dia),
      ),
      h(
        'div',
        { class: 'links' },
        HER.btn('Añadir', () => ANAD.pon(id, c, d, viaje.value, +dia.value, dl)),
        HER.btn('Ahora no', () => dl.close(), 'ghost'),
      ),
    );
  },
  pon(id, c, d, viajeId, j, dl) {
    const v = TRI.lee(),
      x = v.L.find((y) => y.id === viajeId),
      m = j >= 0 ? 'Añadido al día ' + (j + 1) : 'Guardado en Mi viaje';
    if (!x) return;
    if (x.id === v.act) {
      const f = DES.foto(c);
      if (!favsOf(c).includes(id)) {
        const a = [...favsOf(c), id];
        store.set('favs-' + c, a);
        if (c === S.c) {
          S.favs = new Set(a);
          refreshPins();
        }
      }
      if (!PLAN.order.includes(c)) PLAN.order.push(c);
      const a = IT.dias(c, d).map((z) => z.filter((y) => y !== id));
      if (j >= 0 && a[j]) a[j].push(id);
      IT.guarda(c, a);
      const b = $('sheet').querySelector('.ctl button[aria-pressed]');
      if (b && selId === id) {
        b.textContent = '★ Guardado';
        b.setAttribute('aria-pressed', true);
      }
      dl.close();
      if (S.tab === 'explorar') renderExplore();
      if (S.tab === 'viaje') renderFav();
      DES.ofrece(m, f);
      return;
    }
    const A = JSON.stringify(v),
      d0 = (x.d = x.d && typeof x.d === 'object' ? x.d : {}),
      k = 'atlas-favs-' + c,
      p = ANAD.plan(x);
    let F = [];
    try {
      F = JSON.parse(d0[k] || '[]');
    } catch (_) {}
    if (!Array.isArray(F)) F = [];
    if (!F.includes(id)) F.push(id);
    d0[k] = JSON.stringify(F);
    p.order = Array.isArray(p.order) ? p.order : [];
    if (!p.order.includes(c)) p.order.push(c);
    p.it = p.it && typeof p.it === 'object' ? p.it : {};
    const n = p.days && p.days[c] != null ? p.days[c] : d.itin.length,
      D_ = Array.from({ length: n }, (_, i) =>
        Array.isArray(p.it[c] && p.it[c][i]) ? p.it[c][i].filter((y) => y !== id) : [],
      );
    if (j >= 0 && D_[j]) D_[j].push(id);
    p.it[c] = D_;
    d0['atlas-plan'] = JSON.stringify(p);
    if (!HER.graba('viajes', v)) return;
    dl.close();
    HER.deshacer('Añadido al viaje', () => HER.graba('viajes', JSON.parse(A)));
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarANAD() {
  {
    const off = h(
      'div',
      { class: 'offb', id: 'offB', role: 'status' },
      h(
        'span',
        null,
        'Sin internet: ves lo guardado en este equipo. El pronóstico, el promedio histórico y Google Maps necesitan conexión.',
      ),
      h(
        'button',
        {
          class: 'qx',
          type: 'button',
          'aria-label': 'Cerrar',
          on: {
            click: () => {
              off.hidden = true;
            },
          },
        },
        '✕',
      ),
    );
    const pinta = () => {
      off.hidden = navigator.onLine !== false;
    };
    pinta();
    (document.querySelector('header.top') || document.body).after(off);
    addEventListener('online', pinta);
    addEventListener('offline', pinta);
    const vp = VIS.pinta;
    VIS.pinta = async function () {
      if (VIS.v !== ACMF.vi) ACMF.vi = null;
      return vp.apply(this, arguments);
    };
    const gp = GAS.pinta;
    GAS.pinta = function (b, q) {
      gp.call(GAS, b, q);
      ACMF.barras(b);
    };
    const pp = PRE.pinta;
    PRE.pinta = function (b, q) {
      pp.call(PRE, b, q);
      ACMF.barras(b);
    };
    if (typeof D !== 'undefined' && D) ACMF.parallax();
  }
}
