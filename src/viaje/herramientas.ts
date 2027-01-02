import { DES } from '../animaciones/deshacer';
import { MOV } from '../animaciones/movimiento';
import { byCode } from '../datos/paises';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { getData } from '../nucleo/datos-pais';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { PLAN, planCodes } from '../nucleo/plan';
import { IT } from '../pantallas/mi-viaje';
import { EQU } from './equipaje';
import { GAS } from './gastos';

/* ===== cuatro herramientas de Mi viaje: calendario, equipaje, gastos y diario =====
   Todo lo que se escribe aquí queda solo en este navegador: localStorage (atlas-valija, atlas-gastos, atlas-visitados,
   atlas-diario) y las fotos en IndexedDB (base atlas-diario). Nada de eso viaja en la página ni en el zip. */
export const HER = {
  /* guarda y avisa si no hay espacio */
  graba(k, v) {
    try {
      localStorage.setItem('atlas-' + k, JSON.stringify(v));
      return true;
    } catch (e) {
      toast('No se pudo guardar: falta espacio en este navegador');
      return false;
    }
  },
  id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  esF: (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(HER.fecha(s) as any),
  fecha(s) {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  },
  iso(d) {
    const p = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  },
  largo: (s, o?) =>
    HER.fecha(s).toLocaleDateString(IDM.loc, o || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  /* sin traducir ni expandir meses: lo que escribe la persona queda tal cual */
  nt: (t, ...x) => h(t, { 'data-nt': true }, ...x.map((y) => (typeof y === 'string' ? document.createTextNode(y) : y))),
  vacio: (t, p, ...x) => h('div', { class: 'vacio2' }, h('h3', null, t), h('p', null, p), ...x),
  btn: (t, f, c?) => h('button', { class: 'btn' + (c == null ? '' : ' ' + c), type: 'button', on: { click: f } }, t),
  /* se usa al leer y al cargar un respaldo: solo pasa lo que tiene la forma esperada */
  sano: {
    valija(v) {
      v = v && typeof v === 'object' ? v : {};
      const o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
      return {
        chk: o(v.chk),
        off: o(v.off),
        own: (Array.isArray(v.own) ? v.own : []).filter(
          (x) => x && typeof x.t === 'string' && typeof x.id === 'string' && EQU.G.includes(x.g),
        ),
        mes: Number.isInteger(v.mes) && v.mes >= 0 && v.mes < 12 ? v.mes : null,
      };
    },
    gastos(v) {
      v = v && typeof v === 'object' ? v : {};
      const n = (x) => typeof x === 'number' && isFinite(x) && x >= 0,
        ok = (x) => x && n(x.m) && n(x.u) && n(x.k) && /^[A-Z]{3}$/.test(x.cur);
      return {
        L: (Array.isArray(v.L) ? v.L : []).filter(
          (x) => ok(x) && typeof x.id === 'string' && HER.esF(x.f) && GAS.C.includes(x.cat) && (!x.c || byCode[x.c]),
        ),
        pre: ok(v.pre) ? v.pre : null,
      };
    },
    visitados: (v) =>
      Object.fromEntries(
        Object.entries(v && typeof v === 'object' ? v : {})
          .filter(([c]) => byCode[c])
          .map(([c]) => [c, 1]),
      ),
    diario: (v) =>
      (Array.isArray(v) ? v : [])
        .filter((x) => x && typeof x.id === 'string' && byCode[x.c] && HER.esF(x.f) && typeof x.t === 'string')
        .map((x) => ({
          id: x.id,
          c: x.c,
          f: x.f,
          t: x.t,
          ph: (Array.isArray(x.ph) ? x.ph : []).filter((p) => typeof p === 'string'),
        })),
  },
  lee: (k) => HER.sano[k](store.get(k, null)),
  hay: () =>
    HER.lee('gastos').L.length ||
    HER.lee('gastos').E.length ||
    HER.lee('diario').length ||
    Object.keys(HER.lee('visitados')).length ||
    HER.lee('valija').own.length ||
    Object.keys(HER.lee('valija').chk).length,
  /* sumar un respaldo a lo que ya hay */
  une: (() => {
    const lista = (a, b) => {
      const y = new Set(a.map((x) => x.id));
      return a.concat(b.filter((x) => !y.has(x.id)));
    };
    return {
      'atlas-valija': (a, b) => {
        a = HER.sano.valija(a);
        b = HER.sano.valija(b);
        return {
          chk: { ...b.chk, ...a.chk },
          off: { ...b.off, ...a.off },
          own: lista(a.own, b.own),
          mes: a.mes == null ? b.mes : a.mes,
        };
      },
      'atlas-gastos': (a, b) => {
        a = HER.sano.gastos(a);
        b = HER.sano.gastos(b);
        return { L: lista(a.L, b.L), pre: a.pre || b.pre };
      },
      'atlas-visitados': (a, b) => ({ ...HER.sano.visitados(b), ...HER.sano.visitados(a) }),
      'atlas-diario': (a, b) => lista(HER.sano.diario(a), HER.sano.diario(b)),
    };
  })(),
  async datos() {
    const C = [...planCodes()],
      D_ = await Promise.all(C.map(getData));
    return { C, D: Object.fromEntries(C.map((c, i) => [c, D_[i]])) };
  },
  /* un registro por día del viaje: país, día dentro del país y fecha si hay día de partida */
  dias({ C, D: X }) {
    const o = [],
      t = HER.esF(PLAN.ini) ? HER.fecha(PLAN.ini) : null;
    C.forEach((c, i) => {
      const n = IT.n(c, X[c]);
      for (let j = 0; j < n; j++) {
        const k = o.length;
        o.push({ c, i, j, f: t ? HER.iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() + k)) : '' });
      }
    });
    return o;
  },
  borde: (e) => e.scrollIntoView({ behavior: MOV.quieto() ? 'auto' : 'smooth', block: 'start' }),
  deshacer(m, fn) {
    DES.ofrece(m, { fn });
  },
};
