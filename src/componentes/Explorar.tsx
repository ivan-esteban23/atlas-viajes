/* Pantalla «Explorar» */
export function Explorar() {
  return (
    <section className="sec" id="s-explorar">
      <h2>Explorar</h2>
      <p className="lead">Toca un lugar para ver precios, horarios y enlaces. La estrella lo guarda en Mi viaje.</p>
      <div className="search"><svg viewBox="0 0 24 24" className="ic" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg><input id="q" type="search" placeholder="Buscar lugar, ciudad o tipo…" aria-label="Buscar" /></div>
      <div className="chips" id="fGrupo" role="group" aria-label="Tipo"></div>
      <div className="chips" id="fEst" role="group" aria-label="Estación"></div>
      <div className="vt" id="vt"><button className="chip" data-v="lista" aria-pressed="true">Lista</button><button className="chip" data-v="mapa" aria-pressed="false">Mapa</button></div>
      <div className="count" id="count"></div>
      <div className="split" id="split" data-v="lista">
        <div className="cards" id="cards"></div>
        <div className="mapbox" id="mapBox"></div>
      </div>
    </section>
  );
}
