import {
  Fragment,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';

/* Une los módulos del Atlas con los componentes de React.
   Cada pantalla es una «vista» con nombre. Cuando cambian los datos, su módulo llama a actualiza('comer') y el
   componente que usa useVista('comer') se vuelve a pintar en el momento: al volver de la llamada la pantalla ya está
   al día, porque las animaciones y las mejoras que siguen miden y completan lo que se acaba de pintar. */
type Vista = { n: number; oyentes: Set<() => void>; cajas: Map<HTMLElement, ChildNode[]> };
const vistas = new Map<string, Vista>();
const de = (nombre: string) => {
  let v = vistas.get(nombre);
  if (!v) vistas.set(nombre, (v = { n: 0, oyentes: new Set(), cajas: new Map() }));
  return v;
};

export function actualiza(nombre: string) {
  const v = de(nombre);
  /* otros módulos agregan, mueven o sacan elementos de una caja; antes de repintar queda como React la dejó */
  v.cajas.forEach((hijos, caja) => {
    if (caja.childNodes.length !== hijos.length || hijos.some((x, i) => caja.childNodes[i] !== x))
      caja.replaceChildren(...hijos);
  });
  flushSync(() => {
    v.n++;
    v.oyentes.forEach((f) => f());
  });
}

/* número de la última actualización; 0 = todavía no hay datos */
export const useVista = (nombre: string) =>
  useSyncExternalStore(
    (f) => {
      const { oyentes } = de(nombre);
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => de(nombre).n,
  );

type PropsCaja<T extends ElementType> = { vista: string; como?: T; children?: ReactNode } & Omit<
  ComponentPropsWithoutRef<T>,
  'children'
>;

/* Contenedor cuyo contenido se arma de nuevo en cada actualización de su vista */
export function Caja<T extends ElementType = 'div'>({ vista, como, children, ...resto }: PropsCaja<T>) {
  const E = (como || 'div') as ElementType;
  const caja = useRef<HTMLElement>(null);
  const n = useVista(vista);
  useLayoutEffect(() => {
    const e = caja.current!;
    de(vista).cajas.set(e, [...e.childNodes]);
    return () => void de(vista).cajas.delete(e);
  });
  return (
    <E ref={caja} {...resto}>
      <Fragment key={n}>{n > 0 && children}</Fragment>
    </E>
  );
}
