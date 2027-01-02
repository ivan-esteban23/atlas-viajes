import { MOV } from '../animaciones/movimiento';
import { store } from '../nucleo/almacen';
import { toast } from '../nucleo/aviso';
import { h } from '../nucleo/dom';
import { IDM } from '../nucleo/idiomas';
import { AVI } from './avisos';
import { VLO } from './dia-del-vuelo';
import { HER } from './herramientas';
import { RET } from './hora-de-volver';
import { VJ } from './preparar';

/* ===== diez funciones para el día a día: avisos de hoy, recordatorios, check-in, ¿llevo todo?, lavar la ropa, tarjeta de transporte, datos del teléfono, plata por recuperar, consigna y ¿dónde lo guardé? =====
   Cada una tiene aviso(X): devuelve lo que hoy necesita atención, o nada. AVI los junta. Todo queda solo en este equipo. */
export const FZ = {
  hoy: () => HER.iso(new Date()),
  entre: (a, b) => Math.round(((HER.fecha(b) as any) - (HER.fecha(a) as any)) / 864e5),
  corta: (f) => HER.largo(f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''),
  tx: (x, n) => (typeof x === 'string' ? x.slice(0, n) : ''),
  nu: (x, m?) => (typeof x === 'number' && isFinite(x) && x >= 0 && x <= (m || 1e12) ? x : null),
  n: (x, d?) => x.toLocaleString(IDM.loc, { maximumFractionDigits: d == null ? 2 : d }),
  obj: (k) => {
    const v = store.get(k, null);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  },
  lis: (k) => {
    const v = store.get(k, null);
    return (Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object' && typeof x.id === 'string');
  },
  gr(k, v) {
    const r = HER.graba(k, v);
    AVI.re();
    return r;
  },
  /* fecha y hora escritas, en la hora de este equipo */
  mom(f, hr) {
    const d = HER.fecha(f),
      [H, M] = hr.split(':').map(Number);
    return +new Date(d.getFullYear(), d.getMonth(), d.getDate(), H, M);
  },
  /* al calendario del teléfono, que sí avisa con la página cerrada */
  ics(n, L, t, dia?) {
    return VJ.bajar(
      n,
      VLO.ics(L, t)
        .replace(/TRIGGER:-PT15M/g, 'TRIGGER:PT0M')
        .replace(/DURATION:PT5M/g, dia ? 'DURATION:PT5M\r\nRRULE:FREQ=DAILY;COUNT=30' : 'DURATION:PT5M'),
      'text/calendar',
    ).catch(() => toast('No se pudo guardar'));
  },
  audio() {
    try {
      RET.au = RET.au || new (window.AudioContext || (window as any).webkitAudioContext)();
      RET.au.resume();
    } catch (e) {}
  },
  campo: (t, e) => h('label', { class: 'field' }, t, e),
  ancho(t, e) {
    const x = FZ.campo(t, e);
    x.classList.add('fzw');
    return x;
  },
  txt: (m, p?, v?) =>
    h('input', { type: 'text', maxlength: String(m), autocomplete: 'off', placeholder: p || null, value: v || null }),
  hora: (v?) => h('input', { type: 'time', value: v || null }),
  fecha: (v) => h('input', { type: 'date', value: v || null }),
  quita: (f) => h('button', { type: 'button', class: 'qx', 'aria-label': 'Quitar', on: { click: f } }, '✕'),
  form: (fn, ...c) =>
    h(
      'form',
      {
        class: 'form',
        on: {
          submit: (e) => {
            e.preventDefault();
            fn();
          },
        },
      },
      ...c,
    ),
  nota: (t) => h('p', { class: 'nota2' }, t),
  vuela(e) {
    if (!MOV.quieto())
      e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], {
        duration: 300,
        easing: MOV.curva,
      });
  },
};
