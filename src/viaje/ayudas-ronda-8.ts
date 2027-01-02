import { ACM7 } from '../animaciones/copiloto-8';
import { TBI } from '../funciones/tablero-de-ideas';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { R5 } from './ayudas-ronda-5';
import { R6 } from './ayudas-ronda-6';
import { R7 } from './ayudas-ronda-7';
import { VLO } from './dia-del-vuelo';
import { HER } from './herramientas';
import { HRR } from './horario-del-dia';
import { HOY } from './hoy';
import { RUD } from './ruta-del-dia';

export const R8 = {
  K: [
    'r8-liberar',
    'r8-alcanzo',
    'r8-descanso',
    'r8-excursion',
    'r8-hoja',
    'r8-ruta',
    'r8-equivocado',
    'r8-plata',
    'r8-reconfirmar',
    'r8-lecciones',
    'r8-plazos',
  ],
  async abre(t, p, k, fn, o) {
    ACM7.m = {};
    const d = await R7.abre(t, p, k, fn, o);
    if (d) d.classList.add('r8d');
    return d;
  },
  av(k, i, t, d, go, o = {}) {
    const L = R5.av(k, i, t, d, go, o);
    L[0].k = 'r8' + k;
    return L;
  },
  /* botón del aviso para callarlo */
  no: (k, id, t?) => ({ b: [t || 'Está bien así', () => R7.marca(k, id, 1, null, 'Aviso silenciado')] }),
  /* huella corta de unos datos: si cambian, la marca deja de valer */
  hu(v) {
    const s = typeof v === 'string' ? v : JSON.stringify(v);
    let a = 5381,
      b = 52711;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = ((a * 33) ^ c) >>> 0;
      b = ((b * 33) ^ c) >>> 0;
    }
    return a.toString(36) + b.toString(36);
  },
  dk: (x) => x.c + '|' + x.j + '|' + (x.f || ''),
  lista(x, q, H = HER.lee('hechos')) {
    return HOY.lista(x, q).map((y) => ({ ...y, he: !!H[y.id] }));
  },
  du: (c, y) => (y.p ? HRR.dura(c, y.p) : 60),
  pri: (c, y) => (y.p ? (TBI.lee()[c] || {})[y.p.id] || '' : ''),
  peso: (p) => (p === 'imp' ? 0 : p === 'opc' ? 2 : 1),
  pts: (x, q) => R7.lugares(x, q).filter((p) => p.lat != null),
  cerca(p, L) {
    const K = L.map((z) => RUD.km(p, z)).filter((k) => k != null);
    return K.length ? Math.min(...K) : null;
  },
  /* lo que ocupa un plan con hora, de ia a z (a es la actividad propia, no se pisa); un vuelo ocupa desde que hay que salir al aeropuerto */
  ocupa(y) {
    if (y.r && y.r.k === 'vuelo') {
      const d = VLO.dato(y.r.id);
      let e = y.s + 180;
      if (d.h && (!d.f || d.f === y.r.f) && HRR.min(d.h) > y.s) e = HRR.min(d.h) + 45;
      else if (d.f > y.r.f) e = 1440;
      return { ...y, ia: y.s - VLO.ant(d) - d.g, z: e };
    }
    return { ...y, ia: y.s, z: y.e };
  },
  mueve(V, I, c, y, j) {
    R5.hora(V, c, y, null);
    if (y.p) {
      I.forEach((L, i) => (I[i] = L.filter((id) => id !== y.p.id)));
      if (j >= 0) I[j].push(y.p.id);
    } else if (j >= 0) {
      const t = V.act.find((t) => t.id === y.a.id);
      if (t) t.j = j;
    }
  },
  copia(t) {
    const no = () => toast('No se pudo copiar');
    if (navigator.clipboard)
      return navigator.clipboard.writeText(t).then(() => {
        toast('Copiado');
        return true;
      }, no);
    no();
    return Promise.resolve();
  },
  /* selector con textos ya traducidos */
  sel(L, v, fn, al?) {
    const s = h(
      'select',
      { 'aria-label': al || null, on: { change: () => fn(+s.value) } },
      ...L.map(([n, t]) => h('option', { value: n, 'data-nt': true }, document.createTextNode(t))),
    );
    s.value = v;
    return s;
  },
  idx(P, c, j) {
    return c ? P.Q.findIndex((x) => x.c === c && x.j === j) : -1;
  },
  lugar: (p) => R6.mapa(p.q || p.n, 'Abrir en Google Maps'),
  res: (r, c) => (r.k === 'vuelo' ? null : R6.mapa(r.t + ', ' + IDM.nom(r.c || c), 'Abrir en Google Maps')),
  fin: () =>
    R5.vacio(
      '🧳',
      'Este viaje ya terminó.',
      '',
      HER.btn('Ir al plan', () => R5.ir('plan'), 'ghost sm'),
    ),
  tiempos: () =>
    R6.fuente(
      'duraciones aproximadas por tipo de lugar y distancias entre fichas del Atlas, revisadas el 29 de diciembre de 2026.',
    ),
};
