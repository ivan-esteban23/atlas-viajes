import { MOV } from './movimiento';
import { $, h } from '../nucleo/dom';
import { AVI } from '../viaje/avisos';
import { DZ } from '../viaje/ventana';

/* ===== Atlas Copiloto: 10 animaciones sutiles (solo transform y opacity, respetando MOV.quieto()) ===== */
export const ACM = {
  ultAv: 0,
  /* 1. Pulso de aviso urgente (.fza.ur y contador data-av al subir) */
  pulso(el) {
    if (MOV.quieto() || !el || !el.animate) return;
    el.animate(
      [
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.028)', opacity: 0.88 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 360, iterations: 2, easing: 'ease-in-out' },
    );
  },
  /* 2. Barra de progreso con avance elástico (scaleX desde la izquierda) */
  barra(wrap, pct, est) {
    if (!wrap) return;
    const p = Math.max(0, Math.min(1, isFinite(pct) ? pct : 0));
    wrap.className = 'ac-bar' + (est ? ' ' + est : '');
    const bar = wrap.firstElementChild;
    if (!bar) return;
    const prev = parseFloat(bar.dataset.p || '0');
    bar.dataset.p = String(p);
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (MOV.quieto() || !bar.animate) return;
    bar.animate([{ transform: 'scaleX(' + prev.toFixed(4) + ')' }, { transform: 'scaleX(' + p.toFixed(4) + ')' }], {
      duration: 440,
      easing: MOV.res,
    });
  },
  /* 3. Deslizamiento de pestaña activa en #vTabs y #vTem */
  pestana(nav, btn) {
    if (!nav || nav.hidden || !btn || btn.hidden) return;
    let ind = nav.querySelector(':scope>.ac-ind');
    if (!ind) {
      ind = h('span', { class: 'ac-ind', 'aria-hidden': 'true' });
      nav.append(ind);
    }
    const x = btn.offsetLeft + 8,
      w = Math.max(16, btn.offsetWidth - 16);
    const fin = 'translate(' + x + 'px,' + (btn.offsetTop + btn.offsetHeight - 3) + 'px) scaleX(' + w + ')';
    const prev = ind.dataset.t || '';
    ind.dataset.t = fin;
    ind.style.transform = fin;
    ind.style.opacity = '1';
    if (MOV.quieto() || !prev || prev === fin || !ind.animate) return;
    ind.animate([{ transform: prev }, { transform: fin }], { duration: 320, easing: MOV.res });
  },
  /* 4. Confirmación de guardado: tilde suave junto al botón */
  guardado(btn) {
    if (!btn || !btn.parentNode) return;
    const old = btn.parentNode.querySelector('.ac-ok');
    if (old) old.remove();
    const ok = h('span', { class: 'ac-ok', 'aria-hidden': 'true', 'data-nt': true }, '✓');
    btn.after(ok);
    if (MOV.quieto() || !ok.animate) {
      setTimeout(() => ok.remove(), 900);
      return;
    }
    const an = ok.animate(
      [
        { opacity: 0, transform: 'scale(.6) translateY(3px)' },
        { opacity: 1, transform: 'scale(1.06) translateY(0)', offset: 0.25 },
        { opacity: 1, transform: 'scale(1) translateY(0)', offset: 0.78 },
        { opacity: 0, transform: 'scale(.92) translateY(-4px)' },
      ],
      { duration: 950, easing: 'ease-out', fill: 'forwards' },
    );
    an.onfinish = () => ok.remove();
    an.oncancel = () => ok.remove();
  },
  /* 5. Tachado y asiento al completar ítem */
  hecho(row, on) {
    if (!row) return;
    row.classList.toggle('he', !!on);
    if (MOV.quieto() || !row.animate) return;
    row.animate(
      on
        ? [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(.982)', opacity: 0.78 },
            { transform: 'scale(1)', opacity: 1 },
          ]
        : [
            { transform: 'scale(.985)', opacity: 0.8 },
            { transform: 'scale(1.012)', opacity: 1 },
            { transform: 'scale(1)', opacity: 1 },
          ],
      { duration: 260, easing: MOV.curva },
    );
  },
  /* 6. Cruce suave de conversión: gira botón invertir y refresca resultado */
  convierte(btn, out) {
    if (MOV.quieto()) return;
    if (btn && btn.animate)
      btn.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], {
        duration: 280,
        easing: MOV.curva,
      });
    if (out && out.animate)
      out.animate(
        [
          { opacity: 0.35, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: 'ease-out' },
      );
  },
  /* 7. Semáforo de seguridad en medidor (bien / ojo / mal) */
  semaforo(box, est) {
    if (!box) return;
    const prev = box.dataset.est || '';
    box.dataset.est = est || '';
    if (MOV.quieto() || !est || prev === est || !box.animate) return;
    box.animate(
      [
        { transform: 'scale(.985)', opacity: 0.75 },
        { transform: 'scale(1.014)', opacity: 1 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 300, easing: MOV.curva },
    );
  },
  /* 8. Apertura y cierre suave de acordeones (solo transform y opacity) */
  det(sumNodes, bodyNodes, open?) {
    const body = h('div', { class: 'ac-detb' }, ...bodyNodes),
      d = h('details', { class: 'ac-det', open: open ? '' : null }, h('summary', null, ...sumNodes), body);
    d.addEventListener('toggle', () => {
      if (!d.open || MOV.quieto() || !body.animate) return;
      body.animate(
        [
          { opacity: 0, transform: 'translateY(-6px) scaleY(.96)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240, easing: MOV.curva },
      );
    });
    return d;
  },
  /* 9. Entrada escalonada de tarjetas en ventana (primeras 8 al abrir DZ.dia) */
  entrada(dlg) {
    if (MOV.quieto() || !dlg) return;
    requestAnimationFrame(() => {
      if (!dlg.open) return;
      const items = [...dlg.querySelectorAll('.pst,.fzi,.ac-det,.ac-card,.ac-res')].slice(0, 8);
      items.forEach((el, i) => {
        if (!el.animate) return;
        el.animate(
          [
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 260, delay: i * 30, easing: MOV.curva, fill: 'backwards' },
        );
      });
    });
  },
  /* 10. Salida limpia al borrar un registro */
  borra(row, fn) {
    if (MOV.quieto() || !row || !row.animate) {
      fn();
      return;
    }
    let ya = 0;
    const fin = () => {
      if (ya) return;
      ya = 1;
      fn();
    };
    const an = row.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateX(18px) scale(.97)' },
      ],
      { duration: 200, easing: 'ease-in', fill: 'forwards' },
    );
    an.onfinish = fin;
    an.oncancel = fin;
  },
};

/* lo que se pone en marcha al abrir la página; el orden lo lleva arranque.ts */
export function iniciarACM() {
  /* enganches de animaciones en DZ.dia y AVI.re */
  {
    const dia0 = DZ.dia;
    DZ.dia = function (...a) {
      const d = dia0.apply(DZ, a);
      ACM.entrada(d);
      return d;
    };
    const re0 = AVI.re;
    AVI.re = async function () {
      const u0 = AVI.ult;
      await re0.apply(AVI, arguments);
      if (AVI.ult === u0) return;
      const n = AVI.L.length;
      if (n > ACM.ultAv) {
        document.querySelectorAll('[data-k=viaje][data-av],[data-te=inicio][data-av]').forEach((b) => ACM.pulso(b));
      }
      ACM.ultAv = n;
      const e = $('aviL');
      if (e && !e.hidden) e.querySelectorAll('.fza.ur').forEach((x) => ACM.pulso(x));
    };
  }
}
