import { Alerta } from './componentes/Alerta';
import { Banda } from './componentes/Banda';
import { Buscador } from './componentes/Buscador';
import { Cabecera } from './componentes/Cabecera';
import { Aviso, DocumentoImpreso, Ficha } from './componentes/Capas';
import { Comer } from './componentes/Comer';
import { Confirmar } from './componentes/Confirmar';
import { Costos } from './componentes/Costos';
import { Cuando } from './componentes/Cuando';
import { Dormir } from './componentes/Dormir';
import { Inicio } from './componentes/Inicio';
import { Explorar } from './componentes/Explorar';
import { MiViaje } from './componentes/MiViaje';
import { Mundo } from './componentes/Mundo';
import { BarraInferior, MenuMas } from './componentes/Navegacion';
import { Pie } from './componentes/Pie';
import { Portada } from './componentes/Portada';
import { Rankings } from './componentes/Rankings';
import { Ruta } from './componentes/Ruta';

/* La página completa: una sola página con todas sus secciones */
export function App() {
  return (
    <>
      <Cabecera />
      <Portada />
      <div id="historia" hidden />
      <Banda />
      <main className="wrap">
        <Alerta />
        <Confirmar />
        <Inicio />
        <Mundo />
        <Explorar />
        <Ruta />
        <Comer />
        <Dormir />
        <Cuando />
        <Costos />
        <Rankings />
        <MiViaje />
      </main>
      <Pie />
      <BarraInferior />
      <MenuMas />
      <Ficha />
      <Buscador />
      <Aviso />
      <DocumentoImpreso />
    </>
  );
}
