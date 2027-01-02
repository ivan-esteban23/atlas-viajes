import { MOV } from './movimiento';

/* ===== Ronda 9: diez funciones con su animación. Fechas, dinero de la persona, boletas e itinerario.
   Cada clave atlas-r9-* guarda {L:[…],ok:{}}. Lo de un viaje lleva su identificador en «v» ===== */
export const ACM8 = {
  m: {},
  nuevo(k, v) {
    v = String(v);
    const c = ACM8.m[k] !== v;
    ACM8.m[k] = v;
    return c;
  },
  an(e, K, o, id) {
    return e.animate(
      K,
      Object.assign({ duration: 450, easing: MOV.curva, fill: 'backwards' }, o, { id: 'acm8-' + id }),
    );
  },
  /* reparte los comienzos para que todo termine en 600 ms */
  paso: (i, n) => (n > 1 ? Math.round((Math.min(i, n - 1) * 300) / (n - 1)) : 0),
  /* 1. la línea se dibuja hacia abajo y cada fecha aparece al pasar */
  linea(l, L) {
    if (MOV.quieto()) return;
    ACM8.an(l, [{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 600, easing: 'linear' }, 'linea');
    L.forEach((e, i) =>
      ACM8.an(
        e,
        [
          { opacity: 0, transform: 'translateX(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 250, delay: Math.round((350 * i) / Math.max(1, L.length)) },
        'linea',
      ),
    );
  },
  /* 2. las hojas anteriores se dan vuelta hasta la fecha */
  hoja(L) {
    if (MOV.quieto()) {
      L.forEach((e) => e.remove());
      return;
    }
    L.forEach((e, i) => {
      const a = ACM8.an(
        e,
        [
          { transform: 'rotateX(0)', opacity: 1 },
          { transform: 'rotateX(95deg)', opacity: 0 },
        ],
        { duration: 260, delay: i * 150, fill: 'both', easing: 'ease-in' },
        'hoja',
      );
      a.onfinish = a.oncancel = () => e.remove();
    });
  },
  /* 3. el anillo se vacía hasta los días que faltan */
  aro(e, o) {
    if (MOV.quieto()) return;
    ACM8.an(e, [{ strokeDashoffset: 0 }, { strokeDashoffset: o }], { duration: 600 }, 'aro');
  },
  /* 4. la cuenta se pliega y sube la barra */
  pliega(e, b, de?) {
    if (MOV.quieto()) return;
    if (e)
      ACM8.an(
        e,
        [
          { transform: 'perspective(700px) rotateX(-70deg) scaleY(1.5)', opacity: 0.3 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 500 },
        'pliega',
      );
    if (b) ACM8.an(b, [{ transform: `scaleX(${de})` }, { transform: 'none' }], { duration: 500, delay: 100 }, 'pliega');
  },
  /* 5. las barras crecen en orden */
  barras(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM8.an(
        e,
        [{ transform: 'scaleX(0)' }, { transform: 'none' }],
        { duration: 300, delay: ACM8.paso(i, L.length) },
        'barras',
      ),
    );
  },
  /* 6. el talón se corta por la línea punteada */
  corta(a, b) {
    if (MOV.quieto()) return;
    ACM8.an(
      b,
      [
        { transform: 'translate(-12px,0)' },
        { transform: 'translate(-8px,6px) rotate(10deg)', offset: 0.45 },
        { transform: 'translate(8px,4px) rotate(4deg)' },
      ],
      { duration: 550 },
      'corta',
    );
    ACM8.an(
      a,
      [{ transform: 'none' }, { transform: 'translateX(-4px) rotate(-1deg)', offset: 0.4 }, { transform: 'none' }],
      { duration: 550 },
      'corta',
    );
  },
  /* 7. la boleta entra en el archivador y el contador sube */
  entra(b, n) {
    if (MOV.quieto()) return;
    ACM8.an(
      b,
      [
        { transform: 'translateY(-26px)', opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: 'translateY(14px)', offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 550 },
      'entra',
    );
    ACM8.an(
      n,
      [
        { transform: 'translateY(100%)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300, delay: 250 },
      'entra',
    );
  },
  /* 8. cada compra se desliza hasta su día */
  desliza(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM8.an(
        e,
        [
          { transform: 'translate(-24px,-18px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 300, delay: ACM8.paso(i, L.length) },
        'desliza',
      ),
    );
  },
  /* 9. los días que cambian se cruzan */
  cruza(L) {
    if (MOV.quieto()) return;
    L.forEach(([a, b], i) => {
      const d = ACM8.paso(i, L.length);
      ACM8.an(
        a,
        [
          { transform: 'translate(60%,-8px)', opacity: 0.2 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 300, delay: d },
        'cruza',
      );
      ACM8.an(
        b,
        [
          { transform: 'translate(-60%,8px)', opacity: 0.2 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 300, delay: d },
        'cruza',
      );
    });
  },
  /* 10. el escudo se completa */
  escudo(e, de, a) {
    if (MOV.quieto()) return;
    ACM8.an(e, [{ strokeDashoffset: de }, { strokeDashoffset: a }], { duration: 600 }, 'escudo');
  },
};
