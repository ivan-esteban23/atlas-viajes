import { Aviso, Buscador, DocumentoImpreso, Ficha, MenuMas } from './componentes/Capas';
import { Cabecera } from './componentes/Cabecera';
import { Comer } from './componentes/Comer';
import { Confirmar } from './componentes/Confirmar';
import { Costos } from './componentes/Costos';
import { Cuando } from './componentes/Cuando';
import { Dormir } from './componentes/Dormir';
import { Explorar } from './componentes/Explorar';
import { MiViaje } from './componentes/MiViaje';
import { Mundo } from './componentes/Mundo';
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
      <section className="banda" id="banda" hidden />
      <main className="wrap">
        <div className="alertbox" id="alertBox" hidden />
        <Confirmar />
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
      <nav className="bottom" id="bottom" aria-label="Secciones" />
      <MenuMas />
      <Ficha />
      <Buscador />
      <Aviso />
      <DocumentoImpreso />
    </>
  );
}
