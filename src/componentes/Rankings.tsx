/* Pantalla «Rankings» */
export function Rankings() {
  return (
    <section className="sec rk" id="s-rankings">
      <h2>Rankings</h2>
      <p className="lead">
        Lo mejor de todos los países, por tema, más la guía de la Antártida. Las estaciones son las de Chile.
      </p>
      <div className="chips" id="rkT" role="group" aria-label="Tema"></div>
      <div className="chips rks" id="rkS" role="group" aria-label="Parte"></div>
      <div id="rkF"></div>
      <div id="rkOut"></div>
    </section>
  );
}
