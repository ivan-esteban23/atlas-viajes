/* Pantalla «Confirmar» */
export function Confirmar() {
  return (
    <section className="sec" id="s-confirmar">
      <h2>Por confirmar</h2>
      <p className="lead">Todo dato del Atlas que no es oficial, viene de una fuente secundaria, tiene fuentes que no coinciden o falta. Se arma solo desde los datos: cuando se corrige uno, sale de esta lista. <b>Nunca lo tomes como confirmado.</b> <span id="cfN"></span></p>
      <div id="cfSum"></div>
      <div className="filt"><select className="pillsel" id="cfC" aria-label="País"></select><div className="chips" id="cfS"></div></div>
      <div id="cfOut"></div>
    </section>
  );
}
