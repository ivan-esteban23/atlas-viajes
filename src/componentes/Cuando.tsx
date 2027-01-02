/* Pantalla «Cuando» */
export function Cuando() {
  return (
    <section className="sec" id="s-cuando">
      <h3 className="sub" style={{ marginTop: '0' }}>Mes a mes</h3><p className="m" style={{ color: 'var(--mut)' }}>Toca un mes para ver cómo es. El número indica cuántos lugares están en su mejor época. Es una recomendación editorial de temporada, no un pronóstico del tiempo. <span id="estLead"></span></p>
      <div className="anio" id="anio"></div>
      <div id="estOut"></div>
      <h3 className="sub" id="llegT" style={{ display: 'none' }}>Al llegar desde Chile</h3><p className="m" id="llegN" style={{ display: 'none', color: 'var(--mut)' }}>Con fuentes abiertas el 24-12-2026 (visas, el 26-12-2026; Hong Kong, Macao, Kazajistán, Kirguistán, Tayikistán, Azerbaiyán, Andorra y Moldavia, el 30-12-2026; Turcas y Caicos, Caimán, San Vicente, San Cristóbal y Nieves, Mónaco, San Marino, Esuatini y Mozambique, el 30-12-2026). Lo que dice «Sin confirmar» tiene fuentes que difieren o le falta una oficial: confírmalo con la embajada o el consulado antes de viajar.</p><div id="llegOut"></div>
      <h3 className="sub" id="antesT">Antes de viajar</h3><div className="grid2 antes" id="antesOut"></div>
      <h3 className="sub" id="rankT"></h3><p className="m" id="rankN" style={{ color: 'var(--mut)' }}></p><div id="rankOut"></div>
      <h3 className="sub">Guías en otras webs</h3><p className="m" style={{ color: 'var(--mut)' }}>Los precios de los planes pagados cambian; revísalos en cada sitio antes de comprar.</p>
      <div id="guiaOut"></div>
    </section>
  );
}
