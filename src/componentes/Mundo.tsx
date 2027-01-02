/* Pantalla «Mundo» */
export function Mundo() {
  return (
    <section className="sec" id="s-mundo">
      <div className="mh"><div><h2>¿A dónde vamos?</h2><p className="lead">Gira el globo y toca un país para volar hasta él, o elige una foto. Los puntos rojos ya están en tu plan.</p></div><button className="btn" id="mBuscar">Buscar en todo el Atlas</button></div>
      <div className="wmw"><div className="wm" id="wm"></div><div className="wr" id="wReg"></div><div id="wInfo"></div></div>
      <div id="wList"></div>
    </section>
  );
}
