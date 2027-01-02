/* Solo para las pruebas de pruebas/: con VITE_PRUEBAS=1 deja en window lo que exporta cada módulo (D, go, FUN…).
   La versión que se publica no lo lleva. */
export function exponer() {
  const modulos = import.meta.glob<Record<string, unknown>>(['./**/*.ts', '!./para-pruebas.ts', '!./**/*.d.ts'], {
    eager: true,
  });
  for (const m of Object.values(modulos))
    for (const nombre of Object.keys(m))
      if (!(nombre in window)) Object.defineProperty(window, nombre, { get: () => m[nombre], configurable: true });
}
