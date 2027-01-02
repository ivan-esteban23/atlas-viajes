/* Pantalla «Dormir» */
export function Dormir() {
  return (
    <section className="sec" id="s-dormir">
      <div className="filt"><div className="chips" id="dormTipo"></div><div className="chips" id="dormLv"></div><div className="chips" id="dormF"></div><button className="cfmini" id="cfDormir" type="button" hidden></button></div>
      <details className="reglas" id="dormReglas"></details>
      <div className="grid2" id="dormOut"></div>
    </section>
  );
}
