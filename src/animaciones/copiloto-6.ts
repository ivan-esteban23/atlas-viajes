import { MOV } from './movimiento';

/* ===== Ronda 6: cinco funciones con su animación. Amplían lo que ya había (ARM, RUD, HAL, HOY, VIA y ALB).
   Lo guardado no cambia solo: cada función usa su propia clave y únicamente «Ordenar mi día» toca el plan, cuando la persona lo aplica ===== */
export const ACM5 = {
  an(e, K, o, id) {
    return e.animate(K, Object.assign({ duration: 420, easing: MOV.curva }, o, { id: 'acm5-' + id }));
  },
  /* 1. la parada cambia de número: el nuevo entra desde arriba o desde abajo */
  numero(e, de, a, i) {
    if (MOV.quieto()) return;
    if (!e || de === a) return;
    ACM5.an(
      e,
      [
        { transform: `translateY(${a < de ? 14 : -14}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 380, delay: 120 + Math.min(i, 10) * 50, fill: 'backwards' },
      'numero',
    );
  },
  mueve(e, dy) {
    if (MOV.quieto()) return;
    if (e && Math.abs(dy) > 2)
      ACM5.an(
        e,
        [{ transform: `translateY(${dy}px)` }, { transform: 'none' }],
        { duration: 520, easing: MOV.res },
        'mueve',
      );
  },
  /* la ruta se vuelve a dibujar de la primera parada a la última */
  ruta(e) {
    if (MOV.quieto()) return;
    if (!e) return;
    e.setAttribute('pathLength', '100');
    e.style.strokeDasharray = '100';
    const a = ACM5.an(
      e,
      [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }],
      { duration: 900, delay: 150, easing: 'ease-in-out', fill: 'backwards' },
      'ruta',
    );
    a.onfinish = a.oncancel = () => {
      e.style.strokeDasharray = '';
    };
  },
  /* 2. los países que calzan se encienden uno tras otro */
  enciende(L) {
    if (MOV.quieto()) return;
    const p = Math.min(40, 900 / (L.length || 1));
    L.forEach((e, i) =>
      ACM5.an(
        e,
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 450, delay: 150 + i * p, easing: 'ease-out', fill: 'backwards' },
        'enciende',
      ),
    );
  },
  /* 3. las barras crecen desde el centro hacia cada lado */
  barras(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM5.an(
        e,
        [{ transform: 'scaleX(0)' }, { transform: 'none' }],
        { duration: 700, delay: 100 + Math.floor(i / 2) * 90, fill: 'backwards' },
        'barras',
      ),
    );
  },
  /* 4. el anillo parte lleno y se vacía hasta lo que queda */
  anillo(e, f) {
    if (MOV.quieto()) return;
    if (e)
      ACM5.an(
        e,
        [{ strokeDashoffset: '0' }, { strokeDashoffset: String(100 - f * 100) }],
        { duration: 1100, delay: 150, fill: 'backwards' },
        'anillo',
      );
  },
  /* 5. cada escena de la película entra con un acercamiento suave */
  escena(t, f, ms) {
    if (MOV.quieto()) return;
    [...t.children]
      .filter((e) => !e.contains(f))
      .forEach((e, i) =>
        ACM5.an(
          e,
          [
            { transform: 'translateY(10px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 450, delay: i * 60, fill: 'backwards' },
          'escena',
        ),
      );
    if (f) {
      ACM5.an(f.parentNode, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }, 'escena');
      ACM5.an(f, [{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: ms, easing: 'ease-out' }, 'acerca');
    }
  },
  avance(e, ms, a, b) {
    if (MOV.quieto()) return null;
    return ACM5.an(
      e,
      [{ transform: `scaleX(${a})` }, { transform: `scaleX(${b})` }],
      { duration: ms, easing: 'linear' },
      'avance',
    );
  },
};
