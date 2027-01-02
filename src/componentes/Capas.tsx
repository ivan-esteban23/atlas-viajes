/* Capas que se abren encima de la página y que llenan sus módulos: ficha, aviso y documento para imprimir */
export function Ficha() {
  return (
    <>
      <div className="shade" id="shade" />
      <aside className="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Detalle del lugar" />
    </>
  );
}

export function Aviso() {
  return <div className="toast" id="toast" role="status" />;
}

export function DocumentoImpreso() {
  return <div id="printDoc" aria-hidden="true" />;
}
