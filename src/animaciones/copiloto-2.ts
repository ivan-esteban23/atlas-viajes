import { MOV } from './movimiento';
import { AGE } from '../viaje/agenda';

/* ===== Atlas Copiloto Ronda 2: 10 animaciones nuevas (solo transform y opacity, con guardia de cambio) ===== */
export const ACM2 = {
  esH: (x) => typeof x === 'string' && AGE.RE.test(x),
  /* 1. Destello de cifra actualizada */
  cifra(el, val) {
    if (!el) return;
    const k = String(val),
      prev = el.dataset.acVal;
    el.dataset.acVal = k;
    if (MOV.quieto() || prev == null || prev === k || !el.animate) return;
    el.animate(
      [
        { transform: 'scale(1)', opacity: 0.72 },
        { transform: 'scale(1.09)', opacity: 1 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 280, easing: MOV.curva },
    );
  },
  /* 2. Sello de verificación al marcar listo */
  sello(el, on) {
    if (!el) return;
    const k = on ? '1' : '0',
      prev = el.dataset.acSello;
    el.dataset.acSello = k;
    if (MOV.quieto() || !on || prev === k || !el.animate) return;
    el.animate(
      [
        { transform: 'scale(.62) rotate(-10deg)', opacity: 0 },
        { transform: 'scale(1.08) rotate(2deg)', opacity: 1, offset: 0.65 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1 },
      ],
      { duration: 300, easing: MOV.res },
    );
  },
  /* 3. Enfoque suave de tarjeta para mostrar */
  enfoque(el, on) {
    if (!el) return;
    const k = on ? '1' : '0',
      prev = el.dataset.acEnf;
    el.dataset.acEnf = k;
    el.classList.toggle('lg', !!on);
    if (MOV.quieto() || prev == null || prev === k || !el.animate) return;
    el.animate(
      [
        { transform: 'scale(.95) translateY(8px)', opacity: 0.45 },
        { transform: 'scale(1) translateY(0)', opacity: 1 },
      ],
      { duration: 280, easing: MOV.curva },
    );
  },
  /* 4. Respiro único de tiempo crítico (sin bucle infinito) */
  respiro(el, critico) {
    if (!el) return;
    const k = critico ? '1' : '0',
      prev = el.dataset.acResp;
    el.dataset.acResp = k;
    if (MOV.quieto() || !critico || prev === k || !el.animate) return;
    el.animate(
      [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.024)', opacity: 0.86 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 420, iterations: 1, easing: 'ease-in-out' },
    );
  },
  /* 5. Sacudida suave de validación */
  sacude(el) {
    if (MOV.quieto() || !el || !el.animate || el.dataset.acShk === '1') return;
    el.dataset.acShk = '1';
    const fin = () => {
      delete el.dataset.acShk;
    };
    const an = el.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-5px)' },
        { transform: 'translateX(5px)' },
        { transform: 'translateX(-3px)' },
        { transform: 'translateX(3px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 260, easing: 'ease-in-out' },
    );
    an.onfinish = fin;
    an.oncancel = fin;
  },
  /* 6. Pulso táctil de filtro activo */
  filtro(btn, active) {
    if (!btn) return;
    const k = active ? '1' : '0',
      prev = btn.dataset.acFil;
    btn.dataset.acFil = k;
    btn.classList.toggle('on', !!active);
    if (MOV.quieto() || !active || prev === k || !btn.animate) return;
    btn.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], {
      duration: 220,
      easing: MOV.curva,
    });
  },
  /* 7. Resaltado de fila recién agregada */
  nuevaFila(el, id) {
    if (!el || !id) return;
    if (el.dataset.acNew === id) return;
    el.dataset.acNew = id;
    if (MOV.quieto() || !el.animate) return;
    el.animate(
      [
        { opacity: 0, transform: 'translateY(-6px) scale(.98)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: MOV.curva },
    );
  },
  /* 8. Transición de vacío a lista activa */
  vacioLista(box, hasItems) {
    if (!box) return;
    const k = hasItems ? '1' : '0',
      prev = box.dataset.acHas;
    box.dataset.acHas = k;
    if (MOV.quieto() || prev == null || prev === k || !box.animate) return;
    box.animate(
      [
        { opacity: 0.35, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, easing: MOV.curva },
    );
  },
  /* 9. Avance de marcador de etapas */
  etapa(wrap, idx) {
    if (!wrap) return;
    const k = String(idx),
      prev = wrap.dataset.acStep;
    wrap.dataset.acStep = k;
    const btns = [...wrap.querySelectorAll('.ac2-step')];
    btns.forEach((b, i) => b.classList.toggle('on', i === idx));
    const act = btns[idx];
    if (MOV.quieto() || prev == null || prev === k || !act || !act.animate) return;
    act.animate(
      [
        { transform: 'scale(.86)', opacity: 0.65 },
        { transform: 'scale(1.08)', opacity: 1 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 260, easing: MOV.res },
    );
  },
  /* 10. Deslizamiento de banner contextual */
  banner(el, key) {
    if (!el) return;
    const k = String(key || ''),
      prev = el.dataset.acBan;
    el.dataset.acBan = k;
    if (MOV.quieto() || !k || prev === k || !el.animate) return;
    el.animate(
      [
        { opacity: 0, transform: 'translateY(-8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: MOV.curva },
    );
  },
};
