/* Pantalla «Comer» */
export function Comer() {
  return (
    <section className="sec" id="s-comer">
      <h3 className="sub" style={{ marginTop: '0' }}>Restaurantes</h3>
      <div className="filt"><div className="chips" id="comerLv"></div><button className="cfmini" id="cfComer" type="button" hidden></button></div>
      <div id="restOut"></div>
      <h3 className="sub">Qué probar</h3><div id="platos"></div>
      <h3 className="sub">La especialidad de cada ciudad</h3><div id="porCiudad"></div>
      <div className="noche" id="nocheB"><h3 className="sub">Mercados y calles de noche</h3><div id="noche"></div></div>
    </section>
  );
}
