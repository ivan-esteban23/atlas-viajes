import { VerPorConfirmar } from './Confirmar';

/* Pie de página */
export function Pie() {
  return (
    <footer>
      <div className="wrap">
        <p>
          <b>Atlas de Viajes</b>Países, rankings y la Antártida en un solo lugar, con mapas, hoteles, comidas y
          presupuesto en pesos chilenos.
        </p>
        <p>
          <b>Precios y datos</b>Los precios son estimados salvo donde se indica la fuente. Verifica las ubicaciones
          aproximadas en Google Maps antes de ir.
          <br />
          <VerPorConfirmar />
        </p>
        <p>
          <b>Créditos</b>Fotos de Wikimedia Commons, con autor y licencia en cada una. Mapas: Natural Earth (dominio
          público). Posición de las ciudades: GeoNames (CC BY 4.0).
        </p>
      </div>
    </footer>
  );
}
