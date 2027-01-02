/* Lo que se abre encima de la página: «Más» del teléfono, ficha, buscador, aviso y el documento para imprimir */
export function MenuMas() {
  return <div className="mas" id="mas" hidden />;
}

export function Ficha() {
  return (
    <>
      <div className="shade" id="shade" />
      <aside className="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Detalle del lugar" />
    </>
  );
}

export function Buscador() {
  return (
    <div className="gp" id="gp" hidden role="dialog" aria-modal="true" aria-label="Buscar en el Atlas">
      <div className="gpin">
        <div className="gph">
          <input id="gpq" type="search" placeholder="Buscar lugar, restaurante, hotel, ranking…" aria-label="Buscar en todo el Atlas" autoComplete="off" />
          <button className="iconbtn" id="gpx" aria-label="Cerrar">×</button>
        </div>
        <div className="gpr" id="gpr" />
      </div>
    </div>
  );
}

export function Aviso() {
  return <div className="toast" id="toast" role="status" />;
}

export function DocumentoImpreso() {
  return <div id="printDoc" aria-hidden="true" />;
}
