import { D } from '../nucleo/estado';
import { MC } from '../nucleo/meses';
import { Caja, useVista } from '../nucleo/vista';
import { cifrasPortada } from '../pantallas/portada';
import { PorConfirmar } from './Confirmar';
import { Enlace } from './piezas';
import { ResumenPais } from './ResumenPais';

/* Portada del país. El nombre, la frase y la foto de fondo los pone pantallas/portada.ts, que los mide y los anima */
export function Portada() {
  useVista('portada');
  const foto = D?.photos[D.meta.heroKey];
  return (
    <section className="hero" id="hero">
      <div className="wrap">
        <div className="ttl">
          <h1 id="hName">Japón</h1>
          <span className="nat" id="hNat" aria-hidden="true" />
        </div>
        <p className="lead2" id="hP" />
        <div className="acts">
          <a className="btn" href="#explorar" id="hExp">
            Ver los lugares
          </a>
          <a className="btn ghost" href="#ruta" id="hRuta">
            Ver itinerario
          </a>
          <PorConfirmar id="cfBadge" clase="cfbadge" />
        </div>
        <ResumenPais />
        <Caja vista="portada" como="dl" className="key" id="stats">
          {cifrasPortada.map(([que, valor, nota]) => (
            <div key={que}>
              <dt>{que}</dt>
              <dd>{MC(valor)}</dd>
              {nota && <small>{MC(nota)}</small>}
            </div>
          ))}
        </Caja>
        <Caja vista="portada" className="credit" id="heroCredit">
          {foto?.f && (
            <>
              {`Foto: ${foto.a}, ${foto.l}, `}
              <Enlace a={foto.p} clase="">
                Wikimedia Commons
              </Enlace>
            </>
          )}
        </Caja>
      </div>
    </section>
  );
}
