import { MOV } from './movimiento';

/* ===== Ronda 8: diez funciones con su animación. Conectan lo que ya está guardado.
   Cada una usa su propia clave atlas-r8-*. El plan solo cambia cuando la persona aplica algo, y siempre con Deshacer ===== */
export const ACM7 = {
  m: {},
  nuevo(k, v) {
    v = String(v);
    const c = ACM7.m[k] !== v;
    ACM7.m[k] = v;
    return c;
  },
  an(e, K, o, id) {
    return e.animate(
      K,
      Object.assign({ duration: 500, easing: MOV.curva, fill: 'backwards' }, o, { id: 'acm7-' + id }),
    );
  },
  /* 1. cada plan se desliza hacia su nuevo día */
  reparte(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM7.an(
        e,
        [
          { transform: 'translateX(-12px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { delay: 100 + Math.min(i, 8) * 70 },
        'reparte',
      ),
    );
  },
  /* 2. los bloques encajan en la línea del día */
  encaja(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM7.an(
        e,
        [
          { transform: 'translateY(-12px) scale(.8)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 420, delay: 150 + Math.min(i, 10) * 90, easing: MOV.res },
        'encaja',
      ),
    );
  },
  /* 3. la franja de descanso se encoge hasta su largo real */
  encoge(e, f) {
    if (MOV.quieto()) return;
    if (e && f > 0)
      ACM7.an(
        e,
        [{ transform: `scaleX(${Math.min(4, 1 / f)})` }, { transform: 'none' }],
        { duration: 800, delay: 200 },
        'encoge',
      );
  },
  /* 4. el punto va al destino y vuelve */
  ida(e) {
    if (MOV.quieto()) return;
    if (e)
      ACM7.an(
        e,
        [{ transform: 'none' }, { transform: 'translateX(calc(100% - 12px))', offset: 0.5 }, { transform: 'none' }],
        { duration: 1600, delay: 200, easing: 'ease-in-out' },
        'ida',
      );
  },
  /* 5. la hoja se despliega desde arriba */
  despliega(e) {
    if (MOV.quieto()) return;
    if (e)
      ACM7.an(
        e,
        [
          { transform: 'perspective(900px) rotateX(-14deg) scaleY(.94)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 560 },
        'despliega',
      );
  },
  /* 6. la ruta antigua se atenúa y la nueva aparece */
  endereza(a, b) {
    if (MOV.quieto()) return;
    if (a)
      ACM7.an(a, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0.35 }], { duration: 1100 }, 'endereza');
    if (b)
      ACM7.an(
        b,
        [
          { opacity: 0, transform: 'scale(.97)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 700, delay: 450 },
        'endereza',
      );
  },
  /* 7. la flecha empuja hacia el día sugerido */
  empuja(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM7.an(
        e,
        [
          { transform: 'none' },
          { transform: 'translateX(8px)' },
          { transform: 'none' },
          { transform: 'translateX(5px)' },
          { transform: 'none' },
        ],
        { duration: 900, delay: 200 + Math.min(i, 6) * 100, easing: 'ease-in-out' },
        'empuja',
      ),
    );
  },
  /* 8. lo comprometido entra y lo libre se reduce */
  reduce(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM7.an(
        e,
        [{ transform: 'scaleX(0)' }, { transform: 'none' }],
        { duration: 550, delay: 150 + i * 180 },
        'reduce',
      ),
    );
  },
  /* 9. el sello cae sobre la tarjeta */
  sella(e) {
    if (MOV.quieto()) return;
    if (e)
      ACM7.an(
        e,
        [
          { transform: 'scale(1.35) rotate(-6deg)', opacity: 0 },
          { transform: 'scale(.94) rotate(-2deg)', opacity: 1, offset: 0.7 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 420 },
        'sella',
      );
  },
  /* 10. cada lección se revela desde la izquierda */
  revela(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM7.an(
        e,
        [
          { transform: 'translateX(-14px) scaleX(.96)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 520, delay: 100 + Math.min(i, 8) * 80 },
        'revela',
      ),
    );
  },
};
