import { h } from '../nucleo/dom';
import { maps } from '../nucleo/enlaces';
import { PLAN } from '../nucleo/plan';
import { HER } from './herramientas';

/* ===== Ronda 4: 10 funciones nuevas (161 -> 171). Datos solo en este equipo. ===== */
export const R4 = {
  H: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  hm: () => new Date().toTimeString().slice(0, 5),
  src: (fecha, href, nom) =>
    h(
      'p',
      { class: 'r3-src' },
      h('span', null, 'Fuente:'),
      HER.nt('span', ' '),
      h('a', { href, target: '_blank', rel: 'noopener' }, nom),
      HER.nt('span', ' · '),
      h('span', null, fecha),
    ),
  /* textos y fuentes de Japón: solo si ese país está en el viaje */
  jp: (...x) => (PLAN.order.includes('JP') ? x : []),
  mapa: (q) =>
    q
      ? h('a', { class: 'btn ghost sm', href: maps(q), target: '_blank', rel: 'noopener' }, 'Abrir en Google Maps')
      : null,
};
