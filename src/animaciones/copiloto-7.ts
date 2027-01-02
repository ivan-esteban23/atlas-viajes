import { MOV } from './movimiento';

/* ===== Ronda 7: diez ayudas para el día a día y para volver. Cada una guarda sus marcas en su clave atlas-r7-*.
   El plan y los gastos solo cambian cuando la persona lo pide, y siempre con Deshacer ===== */
export const ACM6 = {
  m: {},
  /* verdadero solo la primera vez que se ve este valor en la ventana abierta */
  nuevo(k, v) {
    v = String(v);
    const c = ACM6.m[k] !== v;
    ACM6.m[k] = v;
    return c;
  },
  an(e, K, o, id) {
    return e.animate(
      K,
      Object.assign({ duration: 480, easing: MOV.curva, fill: 'backwards' }, o, { id: 'acm6-' + id }),
    );
  },
  /* 1. el rato libre se abre desde su centro */
  abre(e) {
    if (MOV.quieto()) return;
    if (e)
      ACM6.an(
        e,
        [
          { transform: 'scaleX(0)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 600, delay: 120 },
        'abre',
      );
  },
  /* 2. lo proyectado avanza desde lo ya gastado */
  avanza(e) {
    if (MOV.quieto()) return;
    if (e) ACM6.an(e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 900, delay: 200 }, 'avanza');
  },
  /* 3. las copias se separan */
  separa(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) => {
      if (i)
        ACM6.an(
          e,
          [
            { transform: `translateY(${-28 * i}px)`, opacity: 0.3 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 550, delay: 150 },
          'separa',
        );
    });
  },
  /* 4. las columnas suben desde la base */
  sube(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM6.an(
        e,
        [{ transform: 'scaleY(0)' }, { transform: 'none' }],
        { duration: 600, delay: 100 + Math.min(i, 14) * 40 },
        'sube',
      ),
    );
  },
  /* 5. el vehículo recorre el tramo */
  viaja(e) {
    if (MOV.quieto()) return;
    if (e)
      ACM6.an(
        e,
        [
          { transform: 'translateX(-70%)', opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 1100, delay: 150, easing: 'ease-in-out' },
        'viaja',
      );
  },
  /* 6. cada noche pendiente baja a su lugar */
  asienta(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM6.an(
        e,
        [
          { transform: 'translateY(-10px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 450, delay: 120 + Math.min(i, 14) * 60 },
        'asienta',
      ),
    );
  },
  /* 7. la etiqueta gira como una nota */
  gira(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM6.an(
        e,
        [
          { transform: 'rotate(-8deg)', opacity: 0 },
          { transform: 'rotate(2deg)', opacity: 1, offset: 0.7 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 520, delay: 100 + Math.min(i, 8) * 70 },
        'gira',
      ),
    );
  },
  /* 8. un halo se expande desde el punto */
  halo(L) {
    if (MOV.quieto()) return;
    L.forEach((e, i) =>
      ACM6.an(
        e,
        [
          { transform: 'scale(1)', opacity: 0.5 },
          { transform: 'scale(2.8)', opacity: 0 },
        ],
        { duration: 900, delay: 150 + Math.min(i, 8) * 90, easing: 'ease-out', fill: 'none' },
        'halo',
      ),
    );
  },
  /* 9. las dos columnas cruzan de lado (o de arriba abajo en el teléfono) */
  cruza(L) {
    if (MOV.quieto()) return;
    const v = matchMedia('(max-width:600px)').matches;
    L.forEach((e, i) => {
      const d = (i ? -1 : 1) * 36;
      ACM6.an(
        e,
        [
          { transform: v ? `translateY(${d}px)` : `translateX(${d}px)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 520 },
        'cruza',
      );
    });
  },
  /* 10. la tarea marcada se cierra con un pliegue */
  pliega(e) {
    if (MOV.quieto()) return;
    if (e)
      ACM6.an(
        e,
        [
          { transform: 'scaleY(1.12) scaleX(1.02)', opacity: 0.5 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 420 },
        'pliega',
      );
  },
};
