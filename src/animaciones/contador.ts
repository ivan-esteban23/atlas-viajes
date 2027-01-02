import { POR } from './portada-pais';
import { clp } from '../nucleo/moneda';

/* ===== respuesta a cada acción: contar, animar y deshacer ===== */
export const CTA = (k, e, b) => {
  const a = CTA[k];
  CTA[k] = b;
  if (!e.isConnected || !e.offsetParent || document.hidden) {
    e._n = 0;
    e.textContent = clp(b);
    return;
  }
  POR.cuenta(e, a, b);
};
