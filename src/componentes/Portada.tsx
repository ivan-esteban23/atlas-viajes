/* Portada del país */
export function Portada() {
  return (
    <section className="hero" id="hero">
    <div className="wrap">
      <div className="ttl"><h1 id="hName">Japón</h1><span className="nat" id="hNat" aria-hidden="true"></span></div>
      <p className="lead2" id="hP"></p>
      <div className="acts"><a className="btn" href="#explorar" id="hExp">Ver los lugares</a><a className="btn ghost" href="#ruta" id="hRuta">Ver itinerario</a><button className="cfbadge" id="cfBadge" hidden></button></div>
      <dl className="key" id="stats"></dl>
      <div className="credit" id="heroCredit"></div>
    </div>
    </section>
  );
}
