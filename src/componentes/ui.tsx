import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/* Piezas comunes del sistema de diseño (estilos/tokens.css y estilos/ui.css).
   Lo nuevo se arma con ellas; lo antiguo sigue con sus clases hasta que se rediseñe. */

type Variante = 'primario' | 'suave' | 'foto';

export function Boton({
  variante = 'primario',
  chico,
  className = '',
  ...resto
}: { variante?: Variante; chico?: boolean } & ComponentPropsWithoutRef<'button'>) {
  const clase = ['ui-btn', variante === 'primario' ? '' : variante, chico ? 'chico' : '', className]
    .filter(Boolean)
    .join(' ');
  return <button className={clase} {...resto} />;
}

export function TarjetaUi({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={'ui-card ' + className}>{children}</div>;
}

export function Etiqueta({ children }: { children: ReactNode }) {
  return <span className="ui-eyebrow">{children}</span>;
}
