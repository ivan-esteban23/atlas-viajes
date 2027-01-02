import { MOV } from './movimiento';
import { byCode } from '../datos/paises';
import { HER } from '../viaje/herramientas';
import { VJ } from '../viaje/preparar';
import { TRI } from '../viaje/varios-viajes';

/* ===== Ronda 3: 10 animaciones ACM3 + 10 funciones nuevas (151 -> 161) + mejora Compras + regla 6.9 ===== */
export const ACM3 = {
  _run(el, cls, sig) {
    if (!el || MOV.quieto() || localStorage.getItem('atlas-mov') === 'no' || localStorage.getItem('atlas-mov') === '0')
      return false;
    if (sig != null) {
      const k = 'data-sig-' + cls;
      if (el.getAttribute(k) === String(sig)) return false;
      el.setAttribute(k, String(sig));
    }
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
    return true;
  },
  alzar(el, on) {
    if (
      !el ||
      MOV.quieto() ||
      localStorage.getItem('atlas-mov') === 'no' ||
      localStorage.getItem('atlas-mov') === '0'
    ) {
      if (el) el.classList.remove('acm3-alzar');
      return;
    }
    el.classList.toggle('acm3-alzar', !!on);
  },
  posar(el, sig) {
    return ACM3._run(el, 'acm3-posar', sig);
  },
  columna(el, sig) {
    return ACM3._run(el, 'acm3-col', sig);
  },
  hoy(el, sig) {
    return ACM3._run(el, 'acm3-hoy', sig);
  },
  barraCrono(el, sig) {
    return ACM3._run(el, 'acm3-barra', sig);
  },
  descarga(el, sig) {
    return ACM3._run(el, 'acm3-desc', sig);
  },
  aeropuerto(el, sig) {
    return ACM3._run(el, 'acm3-aero', sig);
  },
  mapa(el, sig) {
    return ACM3._run(el, 'acm3-mapa', sig);
  },
  plazo(el, sig) {
    return ACM3._run(el, 'acm3-plazo', sig);
  },
  vistaCal(el, sig) {
    return ACM3._run(el, 'acm3-vcal', sig);
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarACM3() {
  /* --- Registro de archivos offline, claves de viaje y saneamiento de atlas-prioridad --- */
  (() => {
    const ar = VJ.archivos;
    VJ.archivos = () => [...new Set([...ar(), 'AIR', 'TIENDAS', 'REC-F'])];
    if (!TRI.K.includes('prioridad')) TRI.K.push('prioridad');
    (HER.sano as any).prioridad = (v) => {
      const o = {};
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [c, m] of Object.entries(v)) {
          if (!byCode[c] || !m || typeof m !== 'object' || Array.isArray(m)) continue;
          const sub = {};
          for (const [id, p] of Object.entries(m)) {
            if (typeof id === 'string' && id.length < 80 && (p === 'imp' || p === 'opc')) sub[id] = p;
          }
          if (Object.keys(sub).length) o[c] = sub;
        }
      }
      return o;
    };
    HER.une['atlas-prioridad'] = (a, b) => {
      a = (HER.sano as any).prioridad(a);
      b = (HER.sano as any).prioridad(b);
      const o = {};
      [...new Set([...Object.keys(a), ...Object.keys(b)])].forEach((c) => {
        o[c] = { ...(b[c] || {}), ...(a[c] || {}) };
      });
      return o;
    };
    VJ.propias.push('atlas-cierres', 'atlas-boletas', 'atlas-equipaje-pir');
  })();
}
